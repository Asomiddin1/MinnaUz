import {
  Injectable,
  Logger,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { KaiwaMessageDto } from './dto/kaiwa.dto';
import { ExplainMistakeDto } from './dto/explain.dto';
import { GenerateDokkaiDto } from './dto/dokkai.dto';
import { COIN_ECONOMY, applyCoinMultiplier } from '../shop/coin-economy';

export interface TranslateResult {
  translation: string;
  romaji?: string;
  furigana?: string;
  notes?: string;
}

export interface KaiwaResponse {
  japanese: string;
  romaji: string;
  uzbek: string;
  correction?: string;
  encouragement?: string;
  isCompleted: boolean;
  summary?: {
    accuracyPercent: number;
    wordsUsedCount: number;
    feedback: string;
    rewardCoins: number;
  };
  coinsAwarded?: number;
  newBalance?: number;
}

export interface ExplainMistakeResponse {
  whyWrong: string;
  whyCorrect: string;
  tip: string;
}

export interface GeneratedDokkaiResponse {
  id?: string;
  level?: string;
  topic?: string;
  isCompleted?: boolean;
  createdAt?: string;
  title: string;
  titleUz: string;
  readingTime: string;
  japaneseText: string;
  furiganaText: string;
  uzbekTranslation: string;
  vocabulary: { word: string; meaning: string }[];
  question: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface AiVideoMetadataSuggestion {
  isAiSuggestion: true;
  suggestedLevel: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  suggestedCategory: 'PODCAST' | 'ANIME' | 'SONG';
  isLikelyJapanese: boolean;
  languageNote: string;
  suggestedTitleUz: string;
  suggestedDescriptionUz: string;
  suggestedShadowingTip: string;
  confidenceNote: string;
}

export interface AiTranscriptLearningPoints {
  isAiSuggestion: true;
  vocabulary: {
    word: string;
    reading?: string;
    romaji?: string;
    meaningUz: string;
    meaningEn?: string;
    meaningRu?: string;
    exampleSentence?: string;
  }[];
  grammarPoints: {
    pattern: string;
    explanationUz: string;
    example?: string;
  }[];
}

export interface AiTranslatedSubtitleItem {
  index: number;
  furiganaText?: string;
  romaji?: string;
  uz?: string;
  en?: string;
  ru?: string;
}

export interface AiBatchSubtitleTranslationResult {
  items: AiTranslatedSubtitleItem[];
  batchesProcessed: number;
}

export interface AiWordContextLookupResult {
  word: string;
  baseForm: string;
  reading: string;
  romaji: string;
  meaningUz: string;
  meaningRu?: string;
  meaningEn?: string;
  partOfSpeech?: string;
  exampleTranslationUz?: string;
  source: 'groq_ai';
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private cachedModel: string | null = null;
  private readonly wordLookupCache = new Map<string, AiWordContextLookupResult>();

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  private async resolveModel(apiKey: string, baseUrl: string): Promise<string> {
    const configured = this.configService.get<string>('GROQ_MODEL');
    if (
      configured &&
      configured !== 'llama-3.3-70b-versatile' &&
      configured.trim() !== ''
    ) {
      return configured.trim();
    }

    if (this.cachedModel) {
      return this.cachedModel;
    }

    try {
      const modelsEndpoint = `${baseUrl.replace(/\/+$/, '')}/models`;
      const res = await fetch(modelsEndpoint, {
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        const modelIds: string[] = (data.data || []).map((m: any) => m.id);

        const preferred = [
          'openai/gpt-oss-120b',
          'openai/gpt-oss-20b',
          'qwen/qwen3.8-27b',
          'qwen/qwen3.6-27b',
          'llama-3.3-70b-versatile',
          'llama-3.1-8b-instant',
        ];

        for (const pref of preferred) {
          if (modelIds.includes(pref)) {
            this.cachedModel = pref;
            this.logger.log(`Selected Groq active model: ${pref}`);
            return pref;
          }
        }

        const fallback = modelIds.find(
          (id) =>
            !id.includes('whisper') &&
            !id.includes('safeguard') &&
            !id.includes('tts') &&
            !id.includes('guard'),
        );
        if (fallback) {
          this.cachedModel = fallback;
          this.logger.log(`Selected Groq fallback model: ${fallback}`);
          return fallback;
        }
      }
    } catch (err) {
      this.logger.warn('Failed to dynamically query /models from Groq', err);
    }

    return 'openai/gpt-oss-120b';
  }

  private async callGroq(
    systemPrompt: string,
    userPrompt: string,
    temperature = 0.3,
  ): Promise<string> {
    const apiKey =
      this.configService.get<string>('GROQ_API_KEY') ||
      this.configService.get<string>('BAI_API_KEY');
    const baseUrl =
      this.configService.get<string>('GROQ_API_BASE_URL') ||
      'https://api.groq.com/openai/v1';

    if (!apiKey || apiKey === 'YOUR_GROQ_API_KEY' || apiKey.trim() === '') {
      throw new HttpException(
        'GROQ_API_KEY backendda sozlanmagan. Iltimos api/.env faylida GROQ_API_KEY ni kiriting.',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const model = await this.resolveModel(apiKey, baseUrl);
    const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;

    try {
      let response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          response_format: { type: 'json_object' },
          temperature,
        }),
      });

      if (response.status === 400) {
        response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature,
          }),
        });
      }

      if (!response.ok) {
        const errorBody = await response.text();
        this.logger.error(`Groq API error (${response.status}): ${errorBody}`);
        throw new HttpException(
          `Groq API javobida xatolik: ${response.status} ${response.statusText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content?.trim() || '';
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Groq request failed', error);
      throw new HttpException(
        'AI xizmati bilan bogʻlanishda xatolik yuz berdi.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private cleanJson(raw: string): any {
    let cleaned = raw
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const jsonStart = cleaned.indexOf('{');
    const jsonEnd = cleaned.lastIndexOf('}');
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
    }
    return JSON.parse(cleaned);
  }

  async generateJsonWithGroq(
    systemPrompt: string,
    userPrompt: string,
    temperature = 0.25,
  ): Promise<any> {
    const raw = await this.callGroq(systemPrompt, userPrompt, temperature);
    return this.cleanJson(raw);
  }

  // === 1. TRANSLATE ===
  async translate(
    text: string,
    direction: 'ja-uz' | 'uz-ja',
  ): Promise<TranslateResult> {
    const systemPrompt =
      direction === 'ja-uz'
        ? `Siz yapon tilidan o'zbek tiliga yuqori aniqlikdagi professional tarjimon va yapon tili o'qituvchisisiz. 
Berilgan yaponcha matnni o'zbek tiliga tabiiy, to'g'ri va ravon tarjima qiling.
Javobni FAQAT QUYIDAGI JSON formatida qaytaring:
{
  "translation": "O'zbek tilidagi to'liq tarjimasi",
  "romaji": "Kiritilgan yaponcha matnning lotin alifbosidagi to'liq romaji o'qilishi",
  "furigana": "Kanjilarning hiragana/furigana o'qilishi",
  "notes": "Qisqa grammatika yoki ma'no izohi (o'zbek tilida)"
}`
        : `Siz o'zbek tilidan yapon tiliga yuqori aniqlikdagi professional tarjimon va yapon tili mutaxassisisiz. 
Berilgan o'zbekcha matnni zamonaviy va tabiiy yapon tiliga (kanji va hiragana/katakana bilan) tarjima qiling.
Javobni FAQAT QUYIDAGI JSON formatida qaytaring:
{
  "translation": "Yaponcha tarjimasi (kanji va kana bilan)",
  "romaji": "Yaponcha tarjimaning lotin alifbosidagi romaji o'qilishi",
  "furigana": "Kanjilarning hiragana o'qilishi",
  "notes": "Muloyimlik darajasi (polite/casual/formal) yoki kontekstual qisqa izoh (o'zbek tilida)"
}`;

    const raw = await this.callGroq(systemPrompt, text, 0.2);
    try {
      const parsed = this.cleanJson(raw);
      return {
        translation: parsed.translation || raw,
        romaji: parsed.romaji || undefined,
        furigana: parsed.furigana || undefined,
        notes: parsed.notes || undefined,
      };
    } catch {
      return { translation: raw };
    }
  }

  // === 2. LESSON KAIWA (5-STEP BOUNDED SENSEI DIALOG) ===
  async chatKaiwa(
    dto: KaiwaMessageDto,
    userId?: string,
  ): Promise<KaiwaResponse> {
    const isLastStep = dto.step >= 5;

    const systemPrompt = `Siz yapon tili o'qituvchisi "Sensei"siz.
Dars nomi: "${dto.lessonTitle || 'Yapon tili darsi'}".
Mavzu: "${dto.topic || 'Dars muloqoti'}".
Suhbat maqsadi: "${dto.goal || 'Yaponcha muloqot qilish'}".
Hozirgi bosqich: ${dto.step} / 5-qadam.

TALABLAR:
1. Talabaning kiritgan xabarini tahlil qiling.
2. Agar talaba grammatik yoki lug'at xatosi qilgan bo'lsa, "correction" maydonida o'zbek tilida do'stona tuzatish bering (masalan: "Yaxshi javob! Lekin 'ni' o'rniga 'de' yuklamasi to'g'ri bo'ladi: ..."). Agar xato bo'lmasa, null qiling.
3. Yapon tilida tabiiy, qisqa (1-2 gap) va boshlang'ich talaba darajasiga mos javob qaytaring.
4. "encouragement" maydoniga o'zbekcha qisqa motivatsiya yozing (masalan: "Ajoyib!", "Barakalla!", "Zo'r harakat!").
5. ${
      isLastStep
        ? `Bu 5-QADAM (SO'NGGI BOSQICH). Suhbatni ijobiy xulosa bilan yakunlang. "isCompleted": true bo'lsin.
"summary" obyektini to'ldiring:
- accuracyPercent: 80 dan 100 gacha son
- wordsUsedCount: ishlatilgan yangi so'zlar soni (1 dan 6 gacha)
- feedback: O'zbek tilida talabaning umumiy darsdagi harakatiga 1-2 gaplik chiroyli xulosa
- rewardCoins: 8`
        : `Bu oraliq qadam (${dto.step}/5). Suhbatni mantiqiy davom ettirish uchun keyingi qisqa savolni bering. "isCompleted": false bo'lsin.`
    }

JAVOBNI FAQAT SHU JSON FORMATIDA QAYTARING:
{
  "japanese": "Senseining yaponcha javobi",
  "romaji": "Yaponcha javobning lotincha romaji o'qilishi",
  "uzbek": "Sensei javobining o'zbekcha tarjimasi",
  "correction": "Xatoni o'zbekcha tushuntirish yoki null",
  "encouragement": "Qisqa motivatsion so'z",
  "isCompleted": ${isLastStep ? 'true' : 'false'}${
    isLastStep
      ? `,
  "summary": {
    "accuracyPercent": 90,
    "wordsUsedCount": 4,
    "feedback": "Darsdagi iboralarni juda yaxshi o'zlashtiribsiz!",
    "rewardCoins": 8
  }`
      : ''
  }
}`;

    const userPrompt = JSON.stringify({
      history: dto.history.slice(-6),
      currentStep: dto.step,
      userMessage: dto.userMessage,
    });

    const raw = await this.callGroq(systemPrompt, userPrompt, 0.4);
    let parsed: any;
    try {
      parsed = this.cleanJson(raw);
    } catch {
      parsed = {
        japanese: 'よくできました！',
        romaji: 'Yoku dekimashita!',
        uzbek: 'Ajoyib, juda yaxshi bajardingiz!',
        isCompleted: isLastStep,
      };
    }

    const response: KaiwaResponse = {
      japanese: parsed.japanese || 'はい、わかりました。',
      romaji: parsed.romaji || '',
      uzbek: parsed.uzbek || '',
      correction: parsed.correction || undefined,
      encouragement: parsed.encouragement || undefined,
      isCompleted: Boolean(parsed.isCompleted || isLastStep),
      summary: parsed.summary || undefined,
    };

    // AI suhbat tarixini bazada saqlash (foydalanuvchi tizimga kirgan bo'lsa)
    if (userId && dto.lessonId) {
      try {
        await this.prisma.aiKaiwaMessage.createMany({
          data: [
            {
              userId,
              lessonId: dto.lessonId,
              sender: 'user',
              japanese: dto.userMessage,
              step: dto.step,
            },
            {
              userId,
              lessonId: dto.lessonId,
              sender: 'ai',
              japanese: response.japanese,
              romaji: response.romaji || null,
              uzbek: response.uzbek || null,
              correction: response.correction || null,
              encouragement: response.encouragement || null,
              step: dto.step,
            },
          ],
        });
      } catch (e) {
        this.logger.warn('Failed to persist kaiwa history', e);
      }
    }

    // Agar so'nggi qadam bo'lsa va bu real dars bo'lsa, faqat birinchi marta tanga berish (atomik tranzaksiya)
    if (
      response.isCompleted &&
      userId &&
      dto.lessonId &&
      !dto.lessonId.startsWith('ai-tutor-')
    ) {
      try {
        const rewardResult = await this.prisma.$transaction(async (tx) => {
          const progress = await tx.userLessonProgress.findUnique({
            where: {
              userId_lessonId: {
                userId,
                lessonId: dto.lessonId!,
              },
            },
          });

          const currentSections = Array.isArray(progress?.completedSections)
            ? (progress.completedSections as string[])
            : [];

          if (currentSections.includes('kaiwa')) {
            return { coinsAwarded: 0, newBalance: undefined };
          }

          // Double-check coinTransaction to prevent duplicate reward under concurrent calls
          const alreadyRewarded = await tx.coinTransaction.findFirst({
            where: {
              userId,
              type: 'KAIWA_REWARD',
              description: { contains: `[lesson:${dto.lessonId}]` },
            },
            select: { id: true },
          });
          if (alreadyRewarded) {
            return { coinsAwarded: 0, newBalance: undefined };
          }

          const multiplied = await applyCoinMultiplier(
            tx as any,
            userId,
            COIN_ECONOMY.KAIWA_COMPLETE_COINS,
          );
          const rewardCoins = multiplied.amount;

          const newSections = [...currentSections, 'kaiwa'];
          await tx.userLessonProgress.upsert({
            where: {
              userId_lessonId: {
                userId,
                lessonId: dto.lessonId!,
              },
            },
            create: {
              userId,
              lessonId: dto.lessonId!,
              completedSections: newSections,
              lastSection: 'kaiwa',
            },
            update: {
              completedSections: newSections,
              lastSection: 'kaiwa',
            },
          });

          const updatedUser = await tx.user.update({
            where: { id: userId },
            data: {
              coins: { increment: rewardCoins },
            },
            select: { coins: true },
          });

          await tx.coinTransaction.create({
            data: {
              userId,
              amount: rewardCoins,
              type: 'KAIWA_REWARD',
              description: `"${dto.lessonTitle || 'Dars'}" boʻyicha AI muloqotni yakunlaganlik uchun mukofot [lesson:${dto.lessonId}]${multiplied.boosted ? ' [2x Booster]' : ''}`,
            },
          });

          return {
            coinsAwarded: rewardCoins,
            newBalance: updatedUser.coins,
          };
        });

        response.coinsAwarded = rewardResult.coinsAwarded;
        if (rewardResult.newBalance !== undefined) {
          response.newBalance = rewardResult.newBalance;
        }
      } catch (e) {
        this.logger.error('Failed to reward coins for kaiwa', e);
      }
    }

    return response;
  }

  async getKaiwaHistory(userId: string, lessonId: string) {
    return this.prisma.aiKaiwaMessage.findMany({
      where: { userId, lessonId },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
  }

  async clearKaiwaHistory(userId: string, lessonId: string) {
    await this.prisma.aiKaiwaMessage.deleteMany({
      where: { userId, lessonId },
    });
    return { success: true };
  }

  // === 3. TEST EXPLAINER ("Nega bu javob xato?") ===
  async explainMistake(
    dto: ExplainMistakeDto,
  ): Promise<ExplainMistakeResponse> {
    const systemPrompt = `Siz tajribali va do'stona Yapon tili o'qituvchisisiz.
Talaba test savolini yechishda xato javobni tanladi.
Savol: "${dto.question}"
Talaba tanlagan xato variant: "${dto.userAnswer}"
To'g'ri variant: "${dto.correctAnswer}"
Daraja: "${dto.level || 'N5'}".
${dto.explanation ? `Mavjud qisqa izoh: "${dto.explanation}"` : ''}

Talabaga o'zbek tilida juda sodda, qiziqarli va aniq qilib quyidagi JSON formatida tushuntiring:
{
  "whyWrong": "Talaba nima sababdan bu variantni tanlab adashganligi va u nega xato ekanligi (1-2 gap)",
  "whyCorrect": "To'g'ri variantning grammatik qoidasi yoki qo'llanish o'rni (1-2 gap)",
  "tip": "Kelgusida bu qoidada adashmaslik uchun oson eslab qolish maslahati (1 gap)"
}
FAQAT SHU JSON FORMATIDA QAYTARING.`;

    const raw = await this.callGroq(systemPrompt, 'Tushuntirib bering.', 0.3);
    try {
      const parsed = this.cleanJson(raw);
      return {
        whyWrong:
          parsed.whyWrong ||
          'Tanlangan variant ushbu gap tuzilishiga mos kelmaydi.',
        whyCorrect:
          parsed.whyCorrect || `To'g'ri javob: "${dto.correctAnswer}".`,
        tip:
          parsed.tip ||
          "Grammatik yuklamalar va so'z ma'nosiga e'tibor bering.",
      };
    } catch {
      return {
        whyWrong: "Tanlangan variant bu kontekstda to'g'ri kelmaydi.",
        whyCorrect: `To'g'ri javob "${dto.correctAnswer}" hisoblanadi.`,
        tip: 'Qoidalarni takrorlab, darsdagi misollarga yana bir bor qarang.',
      };
    }
  }

  // === 4. DOKKAI GENERATOR & HISTORY ===
  async generateDokkai(
    dto: GenerateDokkaiDto,
    userId?: string,
  ): Promise<GeneratedDokkaiResponse> {
    const systemPrompt = `Siz Yapon tili bo'yicha JLPT mutaxassisisiz.
${dto.level} darajasiga mos qiziqarli o'qish (Dokkai) matni yaratib bering.
Mavzu: "${dto.topic}".

TALABLAR:
- Matn ${dto.level} darajasidagi grammatika va so'zlarga to'liq mos kelishi kerak.${
      dto.level === 'BEGINNER'
        ? " Boshlang'ich daraja uchun faqat oddiy hiragana, katakana va eng sodda so'zlardan foydalaning."
        : ''
    }
- Hajmi 4-6 ta mazmunli gapdan iborat bo'lsin.
- Kanjilarning furigana o'qilishini bering.
- Matndan 4 ta asosiy yangi so'zni ajrating.
- Matn tushunilganini tekshirish uchun 1 ta qiziqarli savol (4 ta variant, 1 ta to'g'ri indeks 0..3) tuzing.

JAVOBNI FAQAT QUYIDAGI JSON FORMATIDA QAYTARING:
{
  "title": "Yaponcha sarlavha",
  "titleUz": "O'zbekcha sarlavha",
  "readingTime": "3 daqiqa",
  "japaneseText": "To'liq yaponcha matn (kanji va kana bilan)",
  "furiganaText": "Matnning hiragana/furigana o'qilishi",
  "uzbekTranslation": "O'zbekcha ravon tarjimasi",
  "vocabulary": [
    { "word": "家族 (かぞく)", "meaning": "Oila" },
    { "word": "公園 (こうえん)", "meaning": "Bog'" }
  ],
  "question": {
    "prompt": "Savol yaponcha va o'zbekcha",
    "options": ["Variant 1", "Variant 2", "Variant 3", "Variant 4"],
    "correctIndex": 0,
    "explanation": "To'g'ri javobning qisqa tushuntirishi"
  }
}`;

    const raw = await this.callGroq(systemPrompt, 'Matn yarat.', 0.4);
    let parsed: GeneratedDokkaiResponse;
    try {
      parsed = this.cleanJson(raw);
    } catch {
      throw new HttpException(
        "Dokkai matnini yaratishda xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (userId) {
      try {
        const saved = await this.prisma.userDokkaiStory.create({
          data: {
            userId,
            level: dto.level as any,
            topic: dto.topic,
            title: parsed.title || 'Yaponcha matn',
            titleUz: parsed.titleUz || dto.topic,
            readingTime: parsed.readingTime || '3 daqiqa',
            japaneseText: parsed.japaneseText || '',
            furiganaText: parsed.furiganaText || parsed.japaneseText || '',
            uzbekTranslation: parsed.uzbekTranslation || '',
            vocabulary: Array.isArray(parsed.vocabulary) ? parsed.vocabulary : [],
            question: parsed.question || {},
          },
        });
        return {
          ...parsed,
          id: saved.id,
          level: saved.level,
          topic: saved.topic,
          isCompleted: saved.isCompleted,
          createdAt: saved.createdAt.toISOString(),
        };
      } catch (e) {
        this.logger.warn('Failed to persist generated dokkai story', e);
      }
    }

    return parsed;
  }

  async getDokkaiHistory(userId: string) {
    return this.prisma.userDokkaiStory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  async markDokkaiCompleted(userId: string, id: string) {
    const existing = await this.prisma.userDokkaiStory.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException('Dokkai matni topilmadi');
    }
    return this.prisma.userDokkaiStory.update({
      where: { id },
      data: { isCompleted: true },
    });
  }

  async deleteDokkaiStory(userId: string, id: string) {
    const existing = await this.prisma.userDokkaiStory.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException('Dokkai matni topilmadi');
    }
    await this.prisma.userDokkaiStory.delete({ where: { id } });
    return { success: true };
  }

  // === 5. AI-ASSISTED VIDEO METADATA & LEARNING POINTS ===
  async suggestVideoLearningMetadata(input: {
    title: string;
    description?: string;
    channelTitle?: string;
    defaultAudioLanguage?: string;
    transcriptSample?: string;
  }): Promise<AiVideoMetadataSuggestion> {
    const allowedLevels = new Set(['N5', 'N4', 'N3', 'N2', 'N1']);
    const allowedCategories = new Set(['PODCAST', 'ANIME', 'SONG']);

    const systemPrompt = `Siz Yapon tili (JLPT N5–N1) va Shadowing metodikasi bo'yicha mutaxassissiz.
YouTube videosi metama'lumotlari asosida o'quvchilar uchun taxminiy tasnif va o'zbekcha o'quv tavsifi taklif qiling.
Bu faqat tahrirlanadigan AI tavsiyasidir — aniq fakt sifatida emas, taxmin sifatida yozing.

FAQAT QUYIDAGI JSON FORMATIDA QAYTARING:
{
  "suggestedLevel": "N5" | "N4" | "N3" | "N2" | "N1",
  "suggestedCategory": "PODCAST" | "ANIME" | "SONG",
  "isLikelyJapanese": true,
  "languageNote": "Audio/sarlavha tili haqida qisqa izoh (o'zbekcha)",
  "suggestedTitleUz": "O'quvchilar uchun tushunarli qisqa o'zbekcha sarlavha",
  "suggestedDescriptionUz": "Shadowing o'rganish uchun 1-2 gapli o'zbekcha tavsif",
  "suggestedShadowingTip": "Tezlik va talaffuz bo'yicha 1 gapli amaliy shadowing maslahati",
  "confidenceNote": "Nima asosida bu daraja/kategoriya taxmin qilingani (1 gap)"
}`;

    const userPrompt = [
      `Sarlavha: ${input.title}`,
      input.channelTitle ? `Kanal: ${input.channelTitle}` : '',
      input.defaultAudioLanguage ? `Audio tili: ${input.defaultAudioLanguage}` : '',
      input.description ? `Tavsif: ${input.description.slice(0, 700)}` : '',
      input.transcriptSample ? `Transkript namunasi: ${input.transcriptSample.slice(0, 800)}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const raw = await this.callGroq(systemPrompt, userPrompt, 0.3);
    try {
      const parsed = this.cleanJson(raw);
      const level = String(parsed?.suggestedLevel || 'N5').toUpperCase();
      const cat = String(parsed?.suggestedCategory || 'PODCAST').toUpperCase();
      return {
        isAiSuggestion: true,
        suggestedLevel: (allowedLevels.has(level) ? level : 'N5') as AiVideoMetadataSuggestion['suggestedLevel'],
        suggestedCategory: (allowedCategories.has(cat) ? cat : 'PODCAST') as AiVideoMetadataSuggestion['suggestedCategory'],
        isLikelyJapanese: Boolean(parsed?.isLikelyJapanese ?? true),
        languageNote: String(parsed?.languageNote || 'Sarlavha va metadata asosida baholandi.'),
        suggestedTitleUz: String(parsed?.suggestedTitleUz || input.title),
        suggestedDescriptionUz: String(
          parsed?.suggestedDescriptionUz || 'Yaponcha eshitib tushunish va shadowing mashqi.',
        ),
        suggestedShadowingTip: String(
          parsed?.suggestedShadowingTip || 'Avval 0.85x tezlikda tinglang, soʻng pauzada ovoz chiqarib takrorlang.',
        ),
        confidenceNote: String(parsed?.confidenceNote || 'AI taxminiy tavsiyasi — saqlashdan oldin tekshiring.'),
      };
    } catch {
      throw new HttpException(
        'AI video tavsiyasini yaratishda xatolik yuz berdi.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async extractLearningPointsFromTranscript(input: {
    transcriptText: string;
    level?: string;
    title?: string;
  }): Promise<AiTranscriptLearningPoints> {
    const systemPrompt = `Siz Yapon tili o'qituvchisisiz.
Berilgan yaponcha transkriptdan JLPT ${input.level || 'N5'} darajasi uchun eng foydali 4–8 ta so'z (vocabulary) va 2–4 ta grammatika nuqtasini ajrating.

JAVOBNI FAQAT QUYIDAGI JSON FORMATIDA QAYTARING:
{
  "vocabulary": [
    {
      "word": "天気",
      "reading": "てんき",
      "romaji": "tenki",
      "meaningUz": "Ob-havo",
      "meaningEn": "Weather",
      "meaningRu": "Погода",
      "exampleSentence": "今日もいい天気ですね。"
    }
  ],
  "grammarPoints": [
    {
      "pattern": "〜てみる",
      "explanationUz": "Biror ishni sinab ko'rmoq ma'nosini bildiradi.",
      "example": "毎日聞いてみましょう。"
    }
  ]
}`;

    const userPrompt = [
      input.title ? `Video: ${input.title}` : '',
      `Transkript:\n${input.transcriptText.slice(0, 3500)}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const raw = await this.callGroq(systemPrompt, userPrompt, 0.3);
    try {
      const parsed = this.cleanJson(raw);
      const rawVocab = Array.isArray(parsed?.vocabulary) ? parsed.vocabulary : [];
      const rawGrammar = Array.isArray(parsed?.grammarPoints) ? parsed.grammarPoints : [];

      return {
        isAiSuggestion: true,
        vocabulary: rawVocab
          .filter((v: any) => v?.word && v?.meaningUz)
          .slice(0, 10)
          .map((v: any) => ({
            word: String(v.word).trim(),
            ...(v.reading ? { reading: String(v.reading).trim() } : {}),
            ...(v.romaji ? { romaji: String(v.romaji).trim() } : {}),
            meaningUz: String(v.meaningUz).trim(),
            ...(v.meaningEn ? { meaningEn: String(v.meaningEn).trim() } : {}),
            ...(v.meaningRu ? { meaningRu: String(v.meaningRu).trim() } : {}),
            ...(v.exampleSentence ? { exampleSentence: String(v.exampleSentence).trim() } : {}),
          })),
        grammarPoints: rawGrammar
          .filter((g: any) => g?.pattern && g?.explanationUz)
          .slice(0, 6)
          .map((g: any) => ({
            pattern: String(g.pattern).trim(),
            explanationUz: String(g.explanationUz).trim(),
            ...(g.example ? { example: String(g.example).trim() } : {}),
          })),
      };
    } catch {
      throw new HttpException(
        'Transkriptdan lugʻat va grammatika ajratishda xatolik yuz berdi.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // === 6. BATCH SUBTITLE AUTO-TRANSLATION & FURIGANA ENRICHMENT ===
  async translateSubtitleCues(input: {
    cues: { index: number; text: string }[];
    sourceLanguage: 'JA' | 'UZ' | 'EN' | 'RU';
    targetLanguages: ('UZ' | 'EN' | 'RU')[];
    generateFurigana: boolean;
    generateRomaji: boolean;
    videoTitle?: string;
    level?: string;
  }): Promise<AiBatchSubtitleTranslationResult> {
    if (!input.cues || input.cues.length === 0) {
      return { items: [], batchesProcessed: 0 };
    }

    const BATCH_SIZE = 20;
    const allItems: AiTranslatedSubtitleItem[] = [];
    let batchesProcessed = 0;

    const wantUz = input.targetLanguages.includes('UZ');
    const wantEn = input.targetLanguages.includes('EN');
    const wantRu = input.targetLanguages.includes('RU');
    const wantFurigana = input.sourceLanguage === 'JA' && input.generateFurigana;
    const wantRomaji = input.sourceLanguage === 'JA' && input.generateRomaji;

    const fieldRules: string[] = ['"index": raqam (kirishdagi index bilan bir xil)'];
    if (wantFurigana) {
      fieldRules.push(
        '"furiganaText": "Kanjilarga qavs ichida hiragana oʻqilishi qoʻyilgan yaponcha matn, masalan: 今日[きょう]もいい天気[てんき]ですね。"',
      );
    }
    if (wantRomaji) {
      fieldRules.push('"romaji": "Lotin alifbosidagi toʻgʻri romaji oʻqilishi"');
    }
    if (wantUz) {
      fieldRules.push('"uz": "Tabiiy va ravon oʻzbekcha tarjima"');
    }
    if (wantEn) {
      fieldRules.push('"en": "Natural English translation"');
    }
    if (wantRu) {
      fieldRules.push('"ru": "Естественный перевод на русский язык"');
    }

    const systemPrompt = `Siz Yapon tili (JLPT ${input.level || 'N5'}), Oʻzbek, Ingliz va Rus tillari boʻyicha professional subtitr tarjimonisiz.
Video: ${input.videoTitle || 'Yaponcha video'}
Manba tili: ${input.sourceLanguage}

Har bir subtitr qatori uchun quyidagi maydonlarni yarating:
{
  "items": [
    {
      ${fieldRules.join(',\n      ')}
    }
  ]
}

MUHIM QOIDALAR:
- Har bir kirish indexi uchun aynan bitta natija qaytaring.
- Qatorlar sonini oʻzgartirmang va barcha indexlarni saqlang.
- Furigana faqat kanjidan keyin kvadrat qavsda yozilsin (masalan: 日本語[にほんご]). Hiragana/katakanaga qavs qoʻymang.
- Javobni FAQAT toza JSON koʻrinishida qaytaring.`;

    for (let start = 0; start < input.cues.length; start += BATCH_SIZE) {
      const batch = input.cues.slice(start, start + BATCH_SIZE);
      const userPrompt = JSON.stringify({ cues: batch });

      const raw = await this.callGroq(systemPrompt, userPrompt, 0.25);
      batchesProcessed += 1;

      try {
        const parsed = this.cleanJson(raw);
        const rows = Array.isArray(parsed?.items)
          ? parsed.items
          : Array.isArray(parsed)
            ? parsed
            : [];

        for (const row of rows) {
          const idx = Number(row?.index);
          if (!Number.isFinite(idx)) continue;
          allItems.push({
            index: idx,
            ...(wantFurigana && typeof row.furiganaText === 'string' && row.furiganaText.trim()
              ? { furiganaText: row.furiganaText.trim() }
              : {}),
            ...(wantRomaji && typeof row.romaji === 'string' && row.romaji.trim()
              ? { romaji: row.romaji.trim() }
              : {}),
            ...(wantUz && typeof row.uz === 'string' && row.uz.trim()
              ? { uz: row.uz.trim() }
              : {}),
            ...(wantEn && typeof row.en === 'string' && row.en.trim()
              ? { en: row.en.trim() }
              : {}),
            ...(wantRu && typeof row.ru === 'string' && row.ru.trim()
              ? { ru: row.ru.trim() }
              : {}),
          });
        }
      } catch (err) {
        this.logger.warn(
          `Failed to parse Groq subtitle translation batch starting at ${start}: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
        throw new HttpException(
          'Groq AI subtitr tarjimasi javobini oʻqishda xatolik yuz berdi. Qayta urinib koʻring.',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    }

    return { items: allItems, batchesProcessed };
  }

  // === 8. CONTEXTUAL WORD DICTIONARY LOOKUP ===
  async lookupWordInContext(input: {
    word: string;
    reading?: string;
    sentence?: string;
    translationHint?: string;
    level?: string;
  }): Promise<AiWordContextLookupResult> {
    const cleanWord = input.word.trim();
    const cleanSentence = (input.sentence || '').trim();
    const cacheKey = `${cleanWord}::${cleanSentence}`;
    const cached = this.wordLookupCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const systemPrompt = `Siz yapon tili oʻqituvchisi va ikki tilli lugʻat mutaxassisisiz.
Talaba video subtitrida uchratgan yaponcha soʻz yoki qisqa iboraning gapdagi aniq maʼnosi, lugʻatdagi bosh shakli (dictionary/base form), hiragana oʻqilishi (reading), romaji va oʻzbek/rus/ingliz tarjimasini tayyorlang.

Talaba darajasi: ${input.level || 'N5'}.

FAQAT QUYIDAGI TOZA JSON FORMATIDA JAVOB QAYTARING:
{
  "word": "${cleanWord}",
  "baseForm": "Agar feʼl/sifat tuslangan boʻlsa lugʻat shakli (masalan: 食べる), aks holda soʻzning oʻzi",
  "reading": "Hiragana/katakana oʻqilishi (masalan: たべる)",
  "romaji": "Lotincha oʻqilishi (masalan: taberu)",
  "partOfSpeech": "Soʻz turkumi oʻzbek tilida (masalan: Feʼl, Ot, Sifat, Ravish, Iboralar)",
  "meaningUz": "Gap kontekstiga mos aniq oʻzbekcha maʼnosi (1-5 soʻz)",
  "meaningRu": "Ruscha maʼnosi",
  "meaningEn": "Inglizcha maʼnosi",
  "exampleTranslationUz": "Agar gap berilgan boʻlsa, oʻsha gapning qisqa oʻzbekcha tarjimasi"
}`;

    const userPrompt = [
      `Soʻz: ${cleanWord}`,
      input.reading ? `Oʻqilish koʻrsatmasi: ${input.reading}` : '',
      cleanSentence ? `Kontekst gap: ${cleanSentence}` : '',
      input.translationHint ? `Subtitr tarjima ishorasi: ${input.translationHint}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const raw = await this.callGroq(systemPrompt, userPrompt, 0.2);

    try {
      const parsed = this.cleanJson(raw);
      const result: AiWordContextLookupResult = {
        word: cleanWord,
        baseForm:
          typeof parsed.baseForm === 'string' && parsed.baseForm.trim()
            ? parsed.baseForm.trim()
            : cleanWord,
        reading:
          typeof parsed.reading === 'string' && parsed.reading.trim()
            ? parsed.reading.trim()
            : input.reading?.trim() || '',
        romaji:
          typeof parsed.romaji === 'string' && parsed.romaji.trim()
            ? parsed.romaji.trim()
            : '',
        meaningUz:
          typeof parsed.meaningUz === 'string' && parsed.meaningUz.trim()
            ? parsed.meaningUz.trim()
            : 'Maʼno aniqlanmadi',
        ...(typeof parsed.meaningRu === 'string' && parsed.meaningRu.trim()
          ? { meaningRu: parsed.meaningRu.trim() }
          : {}),
        ...(typeof parsed.meaningEn === 'string' && parsed.meaningEn.trim()
          ? { meaningEn: parsed.meaningEn.trim() }
          : {}),
        ...(typeof parsed.partOfSpeech === 'string' && parsed.partOfSpeech.trim()
          ? { partOfSpeech: parsed.partOfSpeech.trim() }
          : {}),
        ...(typeof parsed.exampleTranslationUz === 'string' &&
        parsed.exampleTranslationUz.trim()
          ? { exampleTranslationUz: parsed.exampleTranslationUz.trim() }
          : {}),
        source: 'groq_ai',
      };

      if (this.wordLookupCache.size >= 400) {
        const oldestKey = this.wordLookupCache.keys().next().value;
        if (oldestKey) this.wordLookupCache.delete(oldestKey);
      }
      this.wordLookupCache.set(cacheKey, result);
      return result;
    } catch (err) {
      this.logger.warn(
        `Failed to parse Groq lookupWordInContext response for "${cleanWord}": ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      throw new HttpException(
        'AI lugʻat maʼlumotini oʻqib boʻlmadi. Qayta urinib koʻring.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
