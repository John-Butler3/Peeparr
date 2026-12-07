import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { HealthController } from './health.controller';
import { MemoryGuardService } from './memory-guard.service';

@Module({
  imports: [AuthModule],
  controllers: [HealthController],
  providers: [MemoryGuardService],
})
export class HealthModule {}
