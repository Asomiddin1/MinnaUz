import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role } from '../auth/roles.enum';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import {
  AiTranslateSubtitlesDto,
  CreateMediaVideoDto,
  ExtractLearningPointsDto,
  FetchFreeTranscriptDto,
  ImportSubtitleTrackDto,
  SaveMediaVocabularyDto,
  SaveSubtitleMatrixDto,
  SuggestVideoMetadataDto,
  UpdateMediaVideoDto,
  UpsertSubtitleTrackDto,
} from './dto/admin-video.dto';
import { VideosService } from './videos.service';

@ApiTags('Admin Panel - Media Videolar va Subtitrlar')
@ApiBearerAuth()
@UseGuards(UnifiedJwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@Controller('admin/videos')
export class AdminVideosController {
  constructor(private readonly videosService: VideosService) {}

  @Get()
  @ApiOperation({ summary: 'Barcha media videolar roʻyxati (Admin)' })
  async getAllVideos() {
    return this.videosService.adminGetVideos();
  }

  @Get('youtube-meta')
  @ApiOperation({
    summary: 'YouTube Data API v3 (yoki oEmbed fallback) orqali toʻliq metadata va subtitr holatini olish',
  })
  async getYouTubeMeta(
    @Query('url') url: string,
    @Query('excludeId') excludeId?: string,
    @Query('refresh') refresh?: string,
  ) {
    return this.videosService.getYouTubeMetadata(url, {
      excludeVideoId: excludeId,
      forceRefresh: refresh === 'true' || refresh === '1',
    });
  }

  @Post('ai-suggest-metadata')
  @ApiOperation({
    summary: 'YouTube metadata asosida AI yordamida JLPT darajasi, kategoriya va oʻzbekcha tavsif taklif qilish',
  })
  async aiSuggestMetadata(@Body() dto: SuggestVideoMetadataDto) {
    return this.videosService.aiSuggestVideoMetadata(dto);
  }

  @Post(':id/ai-extract-learning-points')
  @ApiOperation({
    summary: 'Transkriptdan AI yordamida lugʻat va grammatika nuqtalarini ajratish',
  })
  async aiExtractLearningPoints(
    @Param('id') id: string,
    @Body() dto: ExtractLearningPointsDto,
  ) {
    return this.videosService.aiExtractVideoLearningPoints(id, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta media video va uning barcha subtitrlari (Admin)' })
  async getVideo(@Param('id') id: string) {
    return this.videosService.adminGetVideoById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Yangi media video yaratish' })
  async createVideo(@Body() dto: CreateMediaVideoDto) {
    return this.videosService.adminCreateVideo(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Media video maʼlumotlarini tahrirlash' })
  async updateVideo(
    @Param('id') id: string,
    @Body() dto: UpdateMediaVideoDto,
  ) {
    return this.videosService.adminUpdateVideo(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Media videoni oʻchirish' })
  async deleteVideo(@Param('id') id: string) {
    return this.videosService.adminDeleteVideo(id);
  }

  @Put(':id/subtitles/:language')
  @ApiOperation({ summary: 'Maʼlum til uchun subtitr qatorlarini saqlash' })
  async upsertSubtitleTrack(
    @Param('id') id: string,
    @Param('language') language: string,
    @Body() dto: UpsertSubtitleTrackDto,
  ) {
    return this.videosService.adminUpsertSubtitleTrack(id, language, dto);
  }

  @Post(':id/subtitles/:language/import')
  @ApiOperation({ summary: 'SRT, VTT yoki JSON subtitr faylini import qilish' })
  async importSubtitleTrack(
    @Param('id') id: string,
    @Param('language') language: string,
    @Body() dto: ImportSubtitleTrackDto,
  ) {
    return this.videosService.adminImportSubtitleTrack(id, language, dto);
  }

  @Post(':id/subtitles/fetch-freetranscript')
  @ApiOperation({
    summary: 'FreeTranscriptAPI orqali YouTube video transkriptini avtomatik yuklash',
  })
  async fetchFreeTranscript(
    @Param('id') id: string,
    @Body() dto: FetchFreeTranscriptDto,
  ) {
    return this.videosService.adminFetchFreeTranscript(id, dto);
  }

  @Post(':id/subtitles/ai-translate')
  @ApiOperation({
    summary:
      'Groq AI orqali subtitr qatorlariga Furigana, Romaji va UZ/EN/RU tarjimalarini yaratish',
  })
  async aiTranslateSubtitles(
    @Param('id') id: string,
    @Body() dto: AiTranslateSubtitlesDto,
  ) {
    return this.videosService.adminAiTranslateSubtitles(id, dto);
  }

  @Put(':id/subtitles-matrix')
  @ApiOperation({
    summary: 'Barcha tillar (JA, UZ, EN, RU) uchun birlashtirilgan subtitr jadvalini saqlash',
  })
  async saveSubtitleMatrix(
    @Param('id') id: string,
    @Body() dto: SaveSubtitleMatrixDto,
  ) {
    return this.videosService.adminSaveSubtitleMatrix(id, dto.rows);
  }

  @Delete(':id/subtitles/:language')
  @ApiOperation({ summary: 'Maʼlum til subtitr trekini oʻchirish' })
  async deleteSubtitleTrack(
    @Param('id') id: string,
    @Param('language') language: string,
  ) {
    return this.videosService.adminDeleteSubtitleTrack(id, language);
  }

  @Put(':id/vocabulary')
  @ApiOperation({ summary: 'Video uchun lugʻat soʻzlarini saqlash' })
  async saveVocabulary(
    @Param('id') id: string,
    @Body() dto: SaveMediaVocabularyDto,
  ) {
    return this.videosService.adminSaveVocabulary(id, dto.items);
  }
}
