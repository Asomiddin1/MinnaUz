import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { StudentDossierService } from './student-dossier.service';
import { SmartRetrievalService } from './smart-retrieval.service';
import { MemoryUpdateService } from './memory-update.service';
import { LiveTutorService } from './live-tutor.service';

@Module({
  controllers: [AiController],
  providers: [
    AiService,
    StudentDossierService,
    SmartRetrievalService,
    MemoryUpdateService,
    LiveTutorService,
  ],
  exports: [
    AiService,
    StudentDossierService,
    SmartRetrievalService,
    MemoryUpdateService,
    LiveTutorService,
  ],
})
export class AiModule {}
