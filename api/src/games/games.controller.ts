import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { GamesService } from './games.service';
import { SubmitGameScoreDto } from './dto/game-score.dto';

@ApiTags('Mini Games')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Foydalanuvchining mini-oʻyin natijalari va rekordlari' })
  async getStats(@CurrentUser('id') userId: string) {
    return this.gamesService.getStats(userId);
  }

  @Post('score')
  @ApiOperation({ summary: 'Mini-oʻyin natijasini saqlash va XP/tanga olish' })
  async submitScore(
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitGameScoreDto,
  ) {
    return this.gamesService.submitScore(userId, dto);
  }
}
