import { Controller, Get, Query } from '@nestjs/common';
import {
  AcquisitionQueueDto,
  AcquisitionScenesFeedDto,
} from './dto/acquisition-scene-feed.dto';
import { AcquisitionScenesQueryDto } from './dto/acquisition-scenes-query.dto';
import { AcquisitionService } from './acquisition.service';

@Controller('api/acquisition')
export class AcquisitionController {
  constructor(private readonly acquisitionService: AcquisitionService) {}

  /** Whisparr's download queue, live: progress and time left for each. */
  @Get('queue')
  getQueue(): Promise<AcquisitionQueueDto> {
    return this.acquisitionService.getQueue();
  }

  @Get('scenes')
  getAcquisitionScenes(
    @Query() query: AcquisitionScenesQueryDto,
  ): Promise<AcquisitionScenesFeedDto> {
    return this.acquisitionService.getScenesFeed(
      query.page,
      query.perPage,
      query.lifecycle,
    );
  }
}
