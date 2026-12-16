import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OptionalUnifiedJwtAuthGuard } from '../oauth/guards/optional-unified-jwt-auth.guard';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import {
  LookupPersonalWordDto,
  QueryPersonalVocabularyDto,
  SavePersonalWordDto,
  UpdatePersonalWordDto,
} from './dto/personal-vocabulary.dto';
import { QueryMediaVideosDto, SaveMediaProgressDto } from './dto/video.dto';
import { VideosService } from './videos.service';

@ApiTags('Media Videolar (Podkastlar, Animelar, Qoʻshiqlar)')
@Controller('videos')
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Get()
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({ summary: 'Nashr qilingan media videolar roʻyxatini olish' })
  async getPublicVideos(
    @Query() query: QueryMediaVideosDto,
    @CurrentUser('id') userId?: string,
  ) {
    return this.videosService.getPublicVideos(query, userId);
  }

  @Post('vocabulary/lookup')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Video subtitr soʻzining kontekst maʼnosi va furiganasini aniqlash',
  })
  async lookupWord(@Body() dto: LookupPersonalWordDto) {
    return this.videosService.lookupPersonalWord(dto);
  }

  @Get('my-vocabulary')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Foydalanuvchining shaxsiy lugʻatini olish' })
  async getMyVocabulary(
    @CurrentUser('id') userId: string,
    @Query() query: QueryPersonalVocabularyDto,
  ) {
    return this.videosService.getPersonalVocabulary(userId, query);
  }

  @Post('my-vocabulary')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Video matnidan soʻzni shaxsiy lugʻatga qoʻshish' })
  async saveMyVocabularyWord(
    @CurrentUser('id') userId: string,
    @Body() dto: SavePersonalWordDto,
  ) {
    return this.videosService.savePersonalWord(userId, dto);
  }

  @Patch('my-vocabulary/:id')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Shaxsiy lugʻatdagi soʻzni tahrirlash yoki holatini oʻzgartirish' })
  async updateMyVocabularyWord(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdatePersonalWordDto,
  ) {
    return this.videosService.updatePersonalWord(userId, id, dto);
  }

  @Delete('my-vocabulary/:id')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Shaxsiy lugʻatdan soʻzni oʻchirish' })
  async deleteMyVocabularyWord(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.videosService.deletePersonalWord(userId, id);
  }

  @Get(':idOrSlug')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary: 'Bitta media video tafsilotlari, subtitrlar va lugʻatni olish',
  })
  async getVideoDetail(
    @Param('idOrSlug') idOrSlug: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.videosService.getVideoByIdOrSlug(idOrSlug, userId);
  }

  @Post(':id/progress')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Video koʻrish jarayonini saqlash' })
  async saveProgress(
    @Param('id') videoId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SaveMediaProgressDto,
  ) {
    return this.videosService.saveProgress(userId, videoId, dto);
  }
}
