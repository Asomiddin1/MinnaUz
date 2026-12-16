import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { UploadModule } from '../upload/upload.module';
import { AdminVideosController } from './admin-videos.controller';
import { FreeTranscriptService } from './free-transcript.service';
import { VideosSeedService } from './videos-seed.service';
import { VideosController } from './videos.controller';
import { VideosService } from './videos.service';
import { YouTubeMetadataService } from './youtube-metadata.service';

@Module({
  imports: [PrismaModule, AuthModule, UploadModule, AiModule],
  controllers: [VideosController, AdminVideosController],
  providers: [
    VideosService,
    VideosSeedService,
    YouTubeMetadataService,
    FreeTranscriptService,
  ],
  exports: [VideosService, YouTubeMetadataService, FreeTranscriptService],
})
export class VideosModule {}
