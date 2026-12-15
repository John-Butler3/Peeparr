import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  IntegrationConfig,
  IntegrationStatus,
  IntegrationType,
  Prisma,
} from '@prisma/client';
import {
  StashAdapter,
  StashAdapterBaseConfig,
} from '../providers/stash/stash.adapter';
import {
  StashdbAdapter,
  StashdbAdapterBaseConfig,
} from '../providers/stashdb/stashdb.adapter';
import { TpdbAdapter } from '../providers/tpdb/tpdb.adapter';
import {
  WhisparrAdapter,
  WhisparrAdapterBaseConfig,
} from '../providers/whisparr/whisparr.adapter';
import {
  CATALOG_PROVIDER_KEYS,
  type CatalogProviderIntegrationType,
  buildCatalogProviderSelectionConfig,
  configuredCatalogProviderTypeFromIntegrations,
  getCatalogProviderLabel,
  instanceCatalogProviderTypeFromIntegrations,
  isCatalogProviderIntegrationType,
} from '../providers/catalog/catalog-provider.util';
import { PrismaService } from '../prisma/prisma.service';
import { RuntimeHealthService } from '../runtime-health/runtime-health.service';
import { RuntimeHealthResponse } from '../runtime-health/runtime-health.types';
import { runtimeHealthServiceForIntegration } from './integration-runtime-health.util';
import { UpdateIntegrationDto } from './dto/update-integration.dto';

type PersistedIntegrationValues = {
  enabled: boolean;
  name: string | null;
  baseUrl: string | null;
  apiKey: string | null;
};

type PersistedIntegrationState = {
  status: IntegrationStatus;
  lastHealthyAt: Date | null;
  lastErrorAt: Date | null;
  lastErrorMessage: string | null;
};

type TestedIntegrationConfig = IntegrationConfig & {
  status: Extract<IntegrationStatus, 'CONFIGURED' | 'ERROR'>;
};

@Injectable()
export class IntegrationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stashAdapter: StashAdapter,
    private readonly stashdbAdapter: StashdbAdapter,
    private readonly tpdbAdapter: TpdbAdapter,
    private readonly whisparrAdapter: WhisparrAdapter,
    private readonly runtimeHealthService: RuntimeHealthService,
  ) {}

  findAll(): Promise<IntegrationConfig[]> {
    return this.prisma.integrationConfig.findMany({
      orderBy: { type: 'asc' },
    });
  }

  async upsert(
    type: IntegrationType,
    dto: UpdateIntegrationDto,
  ): Promise<IntegrationConfig> {
    const existing = await this.prisma.integrationConfig.findUnique({
      where: { type },
    });
    const isCatalogProvider = isCatalogProviderIntegrationType(type);
    const persistedValues = this.resolvePersistedValues(type, dto, existing);
    const configured = this.hasSavedConfig(type, persistedValues);
    const runtimeHealthInvalidated = this.runtimeHealthInvalidatedBySave(
      existing,
      persistedValues,
      configured,
    );

    if (isCatalogProvider) {
      await this.assertCatalogProviderSaveAllowed(type, configured);
    }

    const healthState = this.resolveSavedHealthState(
      existing,
      persistedValues,
      configured,
    );
    const selectionConfig =
      isCatalogProvider && configured
        ? this.catalogProviderSelectionConfig()
        : undefined;
    const updateData = {
      ...persistedValues,
      ...healthState,
      ...(selectionConfig ? { config: selectionConfig } : {}),
    } satisfies Prisma.IntegrationConfigUpdateInput;
    const createData = {
      type,
      ...persistedValues,
      status: IntegrationStatus.NOT_CONFIGURED,
      lastHealthyAt: null,
      lastErrorAt: null,
      lastErrorMessage: null,
      ...(selectionConfig ? { config: selectionConfig } : {}),
    } satisfies Prisma.IntegrationConfigCreateInput;
    const upsertArgs = {
      where: { type },
      update: updateData,
      create: createData,
    } satisfies Prisma.IntegrationConfigUpsertArgs;

    if (isCatalogProvider && configured) {
      const [, integration] = await this.prisma.$transaction([
        this.prisma.integrationConfig.updateMany({
          where: {
            type: {
              in: this.otherCatalogProviderTypes(type),
            },
          },
          data: this.resetPayload(),
        }),
        this.prisma.integrationConfig.upsert(upsertArgs),
      ]);

      if (runtimeHealthInvalidated) {
        await this.clearRuntimeHealth(type);
      }

      return integration;
    }

    const integration = await this.prisma.integrationConfig.upsert(upsertArgs);

    if (runtimeHealthInvalidated) {
      await this.clearRuntimeHealth(type);
    }

    return integration;
  }

  async findOne(type: IntegrationType): Promise<IntegrationConfig> {
    const integration = await this.prisma.integrationConfig.findUnique({
      where: { type },
    });

    if (!integration) {
      throw new NotFoundException(`Integration ${type} not found`);
    }

    return integration;
  }

  async testIntegration(
    type: IntegrationType,
    dto: UpdateIntegrationDto,
  ): Promise<TestedIntegrationConfig> {
    if (isCatalogProviderIntegrationType(type)) {
      await this.assertCatalogProviderMutationAllowed(type);
    }

    const existing = await this.prisma.integrationConfig.findUnique({
      where: { type },
    });
    const persistedValues = this.resolvePersistedValues(type, dto, existing);
    const selectionConfig = isCatalogProviderIntegrationType(type)
      ? this.catalogProviderSelectionConfig()
      : undefined;
    const configChanged = this.connectionDetailsChanged(
      existing,
      persistedValues,
    );
    const runtimeService = runtimeHealthServiceForIntegration(type);

    try {
      const config = this.resolveTestConfig(persistedValues);

      switch (type) {
        case IntegrationType.STASH:
          await this.stashAdapter.testConnection(config);
          break;
        case IntegrationType.STASHDB:
        case IntegrationType.FANSDB:
          await this.stashdbAdapter.testConnection(config);
          break;
        case IntegrationType.TPDB:
          await this.tpdbAdapter.testConnection(config);
          break;
        case IntegrationType.WHISPARR:
          await this.whisparrAdapter.testConnection(config);
          break;
      }

      const now = new Date();
      const integration = (await this.persistIntegration(
        type,
        {
          ...persistedValues,
          status: IntegrationStatus.CONFIGURED,
          lastHealthyAt: now,
          lastErrorAt: null,
          lastErrorMessage: null,
        },
        selectionConfig,
      )) as TestedIntegrationConfig;
      await this.runtimeHealthService.recordManualRecovery(runtimeService);
      return integration;
    } catch (error) {
      const message = this.resolveErrorMessage(error);
      const integration = (await this.persistIntegration(
        type,
        {
          ...persistedValues,
          status: IntegrationStatus.ERROR,
          lastHealthyAt:
            configChanged || !existing?.lastHealthyAt
              ? null
              : existing.lastHealthyAt,
          lastErrorAt: new Date(),
          lastErrorMessage: message,
        },
        selectionConfig,
      )) as TestedIntegrationConfig;

      if (configChanged) {
        await this.runtimeHealthService.clearService(runtimeService);
      }

      return integration;
    }
  }

  async reset(type: IntegrationType): Promise<IntegrationConfig> {
    if (isCatalogProviderIntegrationType(type)) {
      const resetRecords = await this.prisma.$transaction(
        CATALOG_PROVIDER_KEYS.map((providerType) =>
          this.prisma.integrationConfig.upsert({
            where: { type: providerType },
            update: this.resetPayload(),
            create: {
              type: providerType,
              ...this.resetPayload(),
            },
          }),
        ),
      );

      await this.clearCatalogProviderDerivedIndex();

      const resetIntegration = resetRecords.find(
        (integration) => integration.type === type,
      );
      if (resetIntegration) {
        await this.clearRuntimeHealth(type);
        return resetIntegration;
      }
    }

    const integration = await this.prisma.integrationConfig.upsert({
      where: { type },
      update: this.resetPayload(),
      create: {
        type,
        ...this.resetPayload(),
      },
    });

    await this.clearRuntimeHealth(type);

    return integration;
  }

  async resetAll(): Promise<IntegrationConfig[]> {
    const types = Object.values(IntegrationType);

    const resetRecords = await this.prisma.$transaction(
      types.map((type) =>
        this.prisma.integrationConfig.upsert({
          where: { type },
          update: this.resetPayload(),
          create: {
            type,
            ...this.resetPayload(),
          },
        }),
      ),
    );

    await this.runtimeHealthService.clearAllServices();

    // Same reasoning as reset()'s catalog-provider branch: the derived index
    // is keyed off the (now-cleared) catalog provider's id space, so it
    // would otherwise be left behind as stale/unreadable data.
    await this.clearCatalogProviderDerivedIndex();

    return resetRecords.sort((a, b) => a.type.localeCompare(b.type));
  }

  /**
   * Scene/performer/studio ids from the old catalog provider never match
   * the new one's id space, so anything indexed against the previous
   * provider would otherwise sit around as permanently broken links (e.g.
   * "waiting for import" on scenes that are actually in the library, dead
   * performer links inside old scene records).
   *
   * Only wipes SceneIndex rows with no associated Request — those are pure
   * browse/discovery cache and rebuild naturally from the new provider on
   * the next sync. Rows tied to an actual Request are kept: their cached
   * title/description/images are still accurate (a scene's title doesn't
   * change because the catalog provider changed) and that data can no
   * longer be re-fetched once the old provider's credentials are gone —
   * only their "is this now matched in my library" status is reset to
   * unknown, via the same sync that already recomputes it.
   *
   * Request rows themselves are never touched here: they're real user
   * history, not a derived cache.
   */
  private async clearCatalogProviderDerivedIndex(): Promise<void> {
    const activeRequests = await this.prisma.request.findMany({
      select: { stashId: true },
    });
    const activeRequestStashIds = activeRequests.map(
      (request) => request.stashId,
    );

    await this.prisma.$transaction([
      this.prisma.sceneIndex.deleteMany({
        where: { stashId: { notIn: activeRequestStashIds } },
      }),
      this.prisma.sceneIndex.updateMany({
        where: { stashId: { in: activeRequestStashIds } },
        data: { stashAvailable: null },
      }),
      this.prisma.sceneIndexSummary.deleteMany({}),
      this.prisma.librarySceneIndex.updateMany({
        data: {
          linkedStashId: null,
          linkedCatalogRefs: [],
          hasFavoritePerformer: false,
          favoriteStudio: false,
          hasFavoriteTag: false,
        },
      }),
    ]);
  }

  /**
   * Every open tab asks for this every 30 seconds; the checks behind it go
   * out at most this often, and tabs asking meanwhile share the last result.
   */
  private static readonly HEALTH_REFRESH_MIN_MS = 60_000;
  private healthRefresh: {
    at: number;
    promise: Promise<RuntimeHealthResponse>;
  } | null = null;

  async refreshRuntimeHealth(): Promise<RuntimeHealthResponse> {
    const now = Date.now();
    if (
      this.healthRefresh &&
      now - this.healthRefresh.at < IntegrationsService.HEALTH_REFRESH_MIN_MS
    ) {
      // Whatever's been recorded since (e.g. a recovery) still shows.
      await this.healthRefresh.promise.catch(() => undefined);
      return this.runtimeHealthService.getSummary();
    }
    const promise = this.probeAllRuntimeHealth();
    this.healthRefresh = { at: now, promise };
    try {
      return await promise;
    } catch (error) {
      this.healthRefresh = null;
      throw error;
    }
  }

  private async probeAllRuntimeHealth(): Promise<RuntimeHealthResponse> {
    const integrations = await this.findAll();
    const activeCatalogProviderType =
      configuredCatalogProviderTypeFromIntegrations(integrations);
    const probes = integrations
      .filter((integration) =>
        this.shouldProbeRuntimeHealth(integration, activeCatalogProviderType),
      )
      .map((integration) =>
        this.probeRuntimeHealthForIntegration(
          integration.type,
          this.resolveTestConfig(integration),
        ),
      );

    await Promise.allSettled(probes);

    return this.runtimeHealthService.getSummary();
  }

  private resetPayload() {
    return {
      enabled: true,
      name: null,
      baseUrl: null,
      apiKey: null,
      config: Prisma.JsonNull,
      status: IntegrationStatus.NOT_CONFIGURED,
      lastHealthyAt: null,
      lastErrorAt: null,
      lastErrorMessage: null,
    };
  }

  private async assertCatalogProviderSaveAllowed(
    type: CatalogProviderIntegrationType,
    nextConfigured: boolean,
  ): Promise<void> {
    const configuredType =
      await this.assertCatalogProviderMutationAllowed(type);

    if (!configuredType) {
      return;
    }

    if (configuredType !== type) {
      throw new ConflictException(
        `This Peeparr instance is configured for ${getCatalogProviderLabel(configuredType)}. Reset catalog setup before configuring ${getCatalogProviderLabel(type)}.`,
      );
    }

    if (!nextConfigured) {
      throw new ConflictException(
        `This Peeparr instance is configured for ${getCatalogProviderLabel(type)}. Reset catalog setup before clearing or changing the catalog provider.`,
      );
    }
  }

  private async assertCatalogProviderMutationAllowed(
    type: CatalogProviderIntegrationType,
  ): Promise<CatalogProviderIntegrationType | null> {
    const configuredType = await this.getInstanceCatalogProviderType();

    if (!configuredType) {
      return null;
    }

    if (configuredType !== type) {
      throw new ConflictException(
        `This Peeparr instance is configured for ${getCatalogProviderLabel(configuredType)}. Reset catalog setup before configuring ${getCatalogProviderLabel(type)}.`,
      );
    }

    return configuredType;
  }

  private otherCatalogProviderTypes(
    type: CatalogProviderIntegrationType,
  ): CatalogProviderIntegrationType[] {
    return CATALOG_PROVIDER_KEYS.filter(
      (providerType) => providerType !== type,
    );
  }

  private resolveTestConfig(
    values: PersistedIntegrationValues,
  ):
    | StashAdapterBaseConfig
    | StashdbAdapterBaseConfig
    | WhisparrAdapterBaseConfig {
    const baseUrl = values.baseUrl;
    const apiKey = values.apiKey;

    if (!baseUrl) {
      throw new Error('Base URL is required to test this integration.');
    }

    return {
      baseUrl,
      apiKey,
    };
  }

  private resolvePersistedValues(
    type: IntegrationType,
    dto: UpdateIntegrationDto,
    existing: IntegrationConfig | null,
  ): PersistedIntegrationValues {
    return {
      enabled: isCatalogProviderIntegrationType(type)
        ? true
        : (dto.enabled ?? existing?.enabled ?? true),
      name: this.mergeNormalizedInput(existing?.name, dto.name),
      baseUrl: this.mergeNormalizedInput(existing?.baseUrl, dto.baseUrl),
      apiKey: this.mergeNormalizedInput(existing?.apiKey, dto.apiKey),
    };
  }

  private resolveSavedHealthState(
    existing: IntegrationConfig | null,
    values: PersistedIntegrationValues,
    configured: boolean,
  ): PersistedIntegrationState {
    if (
      !configured ||
      !existing ||
      this.connectionDetailsChanged(existing, values)
    ) {
      return {
        status: IntegrationStatus.NOT_CONFIGURED,
        lastHealthyAt: null,
        lastErrorAt: null,
        lastErrorMessage: null,
      };
    }

    return {
      status: existing.status,
      lastHealthyAt: existing.lastHealthyAt,
      lastErrorAt: existing.lastErrorAt,
      lastErrorMessage: existing.lastErrorMessage,
    };
  }

  private async persistIntegration(
    type: IntegrationType,
    state: PersistedIntegrationValues & PersistedIntegrationState,
    selectionConfig?: Prisma.InputJsonValue,
  ): Promise<IntegrationConfig> {
    const updateData = {
      ...state,
      ...(selectionConfig ? { config: selectionConfig } : {}),
    } satisfies Prisma.IntegrationConfigUpdateInput;
    const createData = {
      type,
      ...state,
      ...(selectionConfig ? { config: selectionConfig } : {}),
    } satisfies Prisma.IntegrationConfigCreateInput;
    const upsertArgs = {
      where: { type },
      update: updateData,
      create: createData,
    } satisfies Prisma.IntegrationConfigUpsertArgs;

    if (
      isCatalogProviderIntegrationType(type) &&
      this.hasSavedConfig(type, state)
    ) {
      const [, integration] = await this.prisma.$transaction([
        this.prisma.integrationConfig.updateMany({
          where: {
            type: {
              in: this.otherCatalogProviderTypes(type),
            },
          },
          data: this.resetPayload(),
        }),
        this.prisma.integrationConfig.upsert(upsertArgs),
      ]);

      return integration as IntegrationConfig;
    }

    return this.prisma.integrationConfig.upsert(upsertArgs);
  }

  private hasSavedConfig(
    type: IntegrationType,
    values: Pick<PersistedIntegrationValues, 'name' | 'baseUrl' | 'apiKey'>,
  ): boolean {
    if (isCatalogProviderIntegrationType(type)) {
      return !!values.baseUrl;
    }

    return !!values.baseUrl || !!values.apiKey || !!values.name;
  }

  private connectionDetailsChanged(
    existing: IntegrationConfig | null,
    values: Pick<PersistedIntegrationValues, 'baseUrl' | 'apiKey'>,
  ): boolean {
    return (
      (existing?.baseUrl ?? null) !== values.baseUrl ||
      (existing?.apiKey ?? null) !== values.apiKey
    );
  }

  private runtimeHealthInvalidatedBySave(
    existing: IntegrationConfig | null,
    values: Pick<PersistedIntegrationValues, 'baseUrl' | 'apiKey'>,
    configured: boolean,
  ): boolean {
    return !configured || this.connectionDetailsChanged(existing, values);
  }

  private async clearRuntimeHealth(type: IntegrationType): Promise<void> {
    await this.runtimeHealthService.clearService(
      runtimeHealthServiceForIntegration(type),
    );
  }

  private shouldProbeRuntimeHealth(
    integration: IntegrationConfig,
    activeCatalogProviderType: CatalogProviderIntegrationType | null,
  ): boolean {
    if (
      !integration.enabled ||
      integration.status !== IntegrationStatus.CONFIGURED ||
      !integration.baseUrl?.trim()
    ) {
      return false;
    }

    if (
      isCatalogProviderIntegrationType(integration.type) &&
      integration.type !== activeCatalogProviderType
    ) {
      return false;
    }

    return true;
  }

  private async probeRuntimeHealthForIntegration(
    type: IntegrationType,
    config:
      | StashAdapterBaseConfig
      | StashdbAdapterBaseConfig
      | WhisparrAdapterBaseConfig,
  ): Promise<void> {
    switch (type) {
      case IntegrationType.STASH:
        await this.stashAdapter.probeConnection(
          config as StashAdapterBaseConfig,
        );
        return;
      case IntegrationType.STASHDB:
      case IntegrationType.FANSDB:
        await this.stashdbAdapter.probeConnection(
          config as StashdbAdapterBaseConfig,
        );
        return;
      case IntegrationType.TPDB:
        await this.tpdbAdapter.probeConnection(
          config as StashdbAdapterBaseConfig,
        );
        return;
      case IntegrationType.WHISPARR:
        await this.whisparrAdapter.probeConnection(
          config as WhisparrAdapterBaseConfig,
        );
        return;
    }
  }

  private mergeNormalizedInput(
    existingValue: string | null | undefined,
    nextValue: string | null | undefined,
  ): string | null {
    return this.normalizeInput(nextValue) ?? existingValue ?? null;
  }

  private async getInstanceCatalogProviderType(): Promise<CatalogProviderIntegrationType | null> {
    const catalogIntegrations = await this.prisma.integrationConfig.findMany({
      where: {
        type: {
          in: [...CATALOG_PROVIDER_KEYS],
        },
      },
      orderBy: { type: 'asc' },
    });

    return instanceCatalogProviderTypeFromIntegrations(catalogIntegrations);
  }

  private catalogProviderSelectionConfig(): Prisma.InputJsonValue {
    return buildCatalogProviderSelectionConfig() as Prisma.InputJsonValue;
  }

  private normalizeInput(value: string | null | undefined): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Integration test failed.';
  }
}
