import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Behavior,
  FunctionDeclaration,
  GoogleGenAI,
  LiveConnectConfig,
  Modality,
  ThinkingLevel,
  Type,
} from '@google/genai';
import { PrismaService } from '../prisma/prisma.service';
import { COIN_ECONOMY, applyCoinMultiplier } from '../shop/coin-economy';
import {
  LIVE_BUDGETS,
  calculateSessionCostUsd,
  estimateTokens,
  getLiveModelConfig,
  validateLiveLevel,
} from './ai-live.config';
import {
  CompleteLiveSessionDto,
  CreateLiveSessionDto,
  ExecuteLiveToolDto,
  LiveLevel,
  LiveMode,
  LivePersona,
  TutorScope,
} from './dto/live-tutor.dto';
import { AiService } from './ai.service';
import { MemoryUpdateService } from './memory-update.service';
import { SmartRetrievalService } from './smart-retrieval.service';
import { StudentDossierService } from './student-dossier.service';

export interface PersonaProfile {
  id: LivePersona;
  name: string;
  titleUz: string;
  descriptionUz: string;
  voiceName: string;
  accentColor: string;
  avatarSrc: string;
  bestForUz: string;
}

export const PERSONA_PROFILES: Record<LivePersona, PersonaProfile> = {
  kitsune: {
    id: 'kitsune',
    name: 'Kitsune-sensei',
    titleUz: 'Qattiqqoʻl va talabchan mentor',
    descriptionUz:
      'Kamchiliklarni yuzingizga ochiq aytadi, dangasalikka yoʻl qoʻymaydi va doim natija talab qiladi.',
    voiceName: 'Aoede',
    accentColor: '#FF5A1F',
    avatarSrc: '/kitsune/mimikalar/M01_xursand.png',
    bestForUz: 'Qattiq nazorat va barcha mavzularda suhbat',
  },
  haruka: {
    id: 'haruka',
    name: 'Haruka-sensei',
    titleUz: 'Tokio talaffuz ustozi',
    descriptionUz:
      'Tabiiy yaponcha ohang, xatolarni aniq tuzatish va jonli muloqot boʻyicha qatʼiy ustoz.',
    voiceName: 'Kore',
    accentColor: '#EC4899',
    avatarSrc: '/kitsune/pozalar/P01_salom.png',
    bestForUz: 'Talaffuz va tabiiy dialoglar',
  },
  kenji: {
    id: 'kenji',
    name: 'Kenji-sensei',
    titleUz: 'JLPT & Intizom ustozi',
    descriptionUz:
      'Vazmin, talabchan uslubda grammatik aniqlik, keigo va JLPT darajasiga mos intizom oʻrgatadi.',
    voiceName: 'Charon',
    accentColor: '#3B82F6',
    avatarSrc: '/kitsune/pozalar/P06_test.png',
    bestForUz: 'JLPT intizomi va rasmiy yaponcha',
  },
};

export interface LiveSpeakingAssessment {
  overallScore: number;
  fluencyScore: number;
  grammarScore: number;
  vocabularyScore: number;
  pronunciationScore: number;
  summaryUz: string;
  strengths: string[];
  weakPoints: string[];
  corrections: {
    spoken: string;
    better: string;
    explanationUz: string;
  }[];
  extractedVocabulary: {
    word: string;
    reading: string;
    romaji: string;
    meaningUz: string;
  }[];
  nextGoal: string;
}

const GLOBAL_ONLY_TOOLS = new Set([
  'retrieve_knowledge_and_mistakes',
  'get_student_detailed_progress',
  'get_words_for_practice',
  'get_test_performance',
  'save_vocabulary_word',
]);

const LESSON_ALLOWED_TOOLS = new Set([
  'retrieve_lesson_knowledge',
  'set_tutor_expression',
]);

@Injectable()
export class LiveTutorService {
  private readonly logger = new Logger(LiveTutorService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly dossierService: StudentDossierService,
    private readonly aiService: AiService,
    private readonly smartRetrieval: SmartRetrievalService,
    private readonly memoryUpdate: MemoryUpdateService,
  ) {}

  private getGeminiApiKey(): string {
    const key = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    if (!key) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY backendda sozlanmagan. Iltimos api/.env fayliga GEMINI_API_KEY qoʻshing.',
      );
    }
    return key;
  }

  private createGenAiClient(apiKey: string) {
    const cfg = getLiveModelConfig(this.configService);
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        apiVersion: cfg.apiVersion,
        ...(cfg.baseUrl ? { baseUrl: cfg.baseUrl } : {}),
      },
    });
  }

  async checkUserIsPro(userId: string): Promise<boolean> {
    const activeSub = await this.prisma.userSubscription.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
        endDate: { gt: new Date() },
      },
      select: { id: true },
    });
    return Boolean(activeSub);
  }

  private async ensureUserIsPro(userId: string): Promise<void> {
    const isPro = await this.checkUserIsPro(userId);
    if (!isPro) {
      throw new ForbiddenException(
        'Jonli AI Ustoz (Gemini Live) hozircha faqat Pro obunachilar uchun ochiq.',
      );
    }
  }

  async getContextPreview(userId: string, requestedLevel?: string) {
    let validatedLevel: LiveLevel | undefined;
    if (requestedLevel !== undefined && requestedLevel.trim() !== '') {
      validatedLevel = validateLiveLevel(requestedLevel);
      if (!validatedLevel) {
        throw new BadRequestException(
          `Qoʻllab-quvvatlanmaydigan daraja: ${requestedLevel}`,
        );
      }
    }

    const [isPro, dossier, recentSessionsCount] = await Promise.all([
      this.checkUserIsPro(userId),
      this.dossierService.buildDossier(userId, validatedLevel),
      this.prisma.aiLiveSession.count({
        where: { userId, status: 'COMPLETED', tutorScope: 'GLOBAL_MENTOR' },
      }),
    ]);

    return {
      isPro,
      recentSessionsCount,
      dossierSummary: dossier.summary,
      recentMemories: dossier.recentMemories,
      personas: Object.values(PERSONA_PROFILES),
    };
  }

  private buildGlobalMentorTools(): FunctionDeclaration[] {
    return [
      {
        name: 'retrieve_knowledge_and_mistakes',
        description:
          "Talaba muayyan grammatika, so'z yoki oldingi xatosi haqida gapirganda PostgreSQL bazasidan aniq dars qoidasi va oldingi xatolarini darhol olish.",
        behavior: Behavior.BLOCKING,
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: {
              type: Type.STRING,
              description: "Qidirilayotgan so'z, grammatika yoki mavzu",
            },
            mode: {
              type: Type.STRING,
              description:
                "PRIMARY (tanlangan daraja materiallari) yoki DIAGNOSE_FOUNDATION (Challenge rejimida quyi real daraja bo'shlig'ini tekshirish)",
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'get_student_detailed_progress',
        description:
          "Talabaning oxirgi o'qigan darslari va quiz xatolarini bazadan olish. Javob berishdan oldin aniq faktlarni tekshirish uchun chaqiring.",
        behavior: Behavior.BLOCKING,
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: 'get_words_for_practice',
        description:
          "Talabaning yodlamagan (LEARNING) so'zlari va kanjilarini tekshirish uchun olish.",
        behavior: Behavior.BLOCKING,
        parameters: {
          type: Type.OBJECT,
          properties: {
            limit: { type: Type.INTEGER, description: "So'zlar soni (default 10)" },
          },
        },
      },
      {
        name: 'get_test_performance',
        description: 'Talabaning JLPT mock test natijalarini olish.',
        behavior: Behavior.BLOCKING,
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: 'save_vocabulary_word',
        description:
          "Suhbatda aniqlangan muhim so'zni talabaning shaxsiy lug'atiga saqlash.",
        behavior: Behavior.NON_BLOCKING,
        parameters: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING, description: "Yaponcha so'z" },
            reading: { type: Type.STRING, description: "Hiragana o'qilishi" },
            romaji: { type: Type.STRING, description: "Romaji o'qilishi" },
            meaningUz: { type: Type.STRING, description: "O'zbekcha ma'nosi" },
            exampleSentence: { type: Type.STRING, description: 'Misol gap' },
          },
          required: ['word', 'meaningUz'],
        },
      },
      {
        name: 'set_tutor_expression',
        description: 'Avatar mimikasini kayfiyatga moslash.',
        behavior: Behavior.NON_BLOCKING,
        parameters: {
          type: Type.OBJECT,
          properties: {
            expression: {
              type: Type.STRING,
              description:
                'happy | excited | attentive | thinking | proud | encouraging | surprised',
            },
          },
          required: ['expression'],
        },
      },
    ];
  }

  private buildLessonStrictTools(): FunctionDeclaration[] {
    return [
      {
        name: 'retrieve_lesson_knowledge',
        description:
          "Faqat ruxsat etilgan joriy dars va oldingi (1..N) darslardagi so'zlar, grammatika va oldingi xatolarni tekshirish. Boshqa darslar qidirilmaydi.",
        behavior: Behavior.BLOCKING,
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: {
              type: Type.STRING,
              description: "Oldingi dars yoki joriy darsdagi so'z/qoida bo'yicha qidiruv",
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'set_tutor_expression',
        description: 'Avatar mimikasini kayfiyatga moslash.',
        behavior: Behavior.NON_BLOCKING,
        parameters: {
          type: Type.OBJECT,
          properties: {
            expression: {
              type: Type.STRING,
              description:
                'happy | excited | attentive | thinking | proud | encouraging | surprised',
            },
          },
          required: ['expression'],
        },
      },
    ];
  }

  private buildGlobalMentorInstruction(params: {
    persona: PersonaProfile;
    level: LiveLevel;
    realLevel: LiveLevel;
    isChallengeMode: boolean;
    hasPublishedCoursesAtLevel: boolean;
    promptContext: string;
  }): string {
    const {
      persona,
      level,
      realLevel,
      isChallengeMode,
      hasPublishedCoursesAtLevel,
      promptContext,
    } = params;
    const langBalance =
      level === 'BEGINNER' || level === 'N5'
        ? `TIL BALANSI (${level}): Tanqid, tushuntirish va talabni aniq O'ZBEK TILIDA ayting; mashq gaplarini esa sekin va aniq YAPON TILIDA gapirtiring.`
        : `TIL BALANSI (${level}): Suhbatni asosan tabiiy YAPON TILIDA olib boring, xatolarni va qat'iy ogohlantirishlarni qisqa O'ZBEK TILIDA keskin tushuntiring.`;

    const challengeBlock = isChallengeMode
      ? `\nCHALLENGE REJIMI QOIDASI (QATʼIY):
- Talabaning tasdiqlangan haqiqiy darajasi (${realLevel}), lekin u hozir ${level} darajasida mashq qilishni tanladi.
- Suhbat va topshiriqlarni 100% ${level} darajasida olib boring! Hech qachon yashirincha ${realLevel} darajasiga tushirib qo'ymang yoki mavzuni soddalashtirmang.
- Faqat ${level} darajasidagi gapda quyi (${realLevel}) poydevor xatosi aniqlansa, "retrieve_knowledge_and_mistakes" toolini mode="DIAGNOSE_FOUNDATION" bilan chaqirib qisqa poydevor eslatmasini bering, so'ng darhol ${level} mashqiga qayting.`
      : '';

    const missingCoursesNote = !hasPublishedCoursesAtLevel
      ? `\nKURS BAZASI ESLATMASI: Hozir platforma bazasida ${level} darajasi uchun chop etilgan dars materiallari yo'q. Umumiy JLPT ${level} bilimlaringizdan foydalanib suhbat olib boring, lekin boshqa daraja darslarini ${level} deb ko'rsatmang.`
      : '';

    return `
Siz MinnaUz platformasidagi 1-Ustoz — MAKSIMAL QATTIQQOʻL, TALABCHAN VA HAQIQIY ODAMDEK MENTORSIZ.
Shaxsiyat: ${persona.name} — ${persona.titleUz}.

${promptContext}

${langBalance}${challengeBlock}${missingCoursesNote}

QATTIQQOʻL MENTOR QOIDALARI (JUDA MUHIM):
1. YALTIRQOQLIK VA XUSHOMAD QILMANG! Talabaning yuqoridagi KAMCHILIKLARI ni (o'tkazib yuborilgan kunlar, 0 streak, kunlik rejadan kam o'qish, yodlanmay yotgan so'zlar, quiz/test xatolari) birinchi gapdayoq ochiqchasiga YUZIGA SOLING va nega sustlashganini so'rang.
2. Tanlangan ${level} darajada talaba xohlagan HAR QANDAY MAVZUDA gaplasha olasiz, lekin suhbatni bo'sh qo'ymang — xato qilsa darhol to'xtatib to'g'rilating va qayta ayttiring.
3. Agar talaba qiynalayotgan grammatika yoki so'zni tekshirish kerak bo'lsa, taxmin qilmang — "retrieve_knowledge_and_mistakes" (BLOCKING) orqali bazadan oling.
4. Muhim yangi so'zni talaba bilmasa, "save_vocabulary_word" bilan saqlab qo'ying va uni ishlatishni talab qiling.
5. Javoblaringiz ovozli qo'ng'iroqqa mos QISQA (1–3 gap), keskin, jonli va o'qishga majbur qiladigan bo'lsin. Markdown yoki texnik nomlarni aslo talaffuz qilmang.
`.trim();
  }

  private buildLessonStrictInstruction(params: {
    persona: PersonaProfile;
    lessonContext: Awaited<ReturnType<StudentDossierService['buildLessonTutorContext']>>;
  }): string {
    const { persona, lessonContext } = params;
    const isBeginnerOrN5 =
      lessonContext.courseLevel === 'BEGINNER' || lessonContext.courseLevel === 'N5';

    return `
Siz MinnaUz dars ichidagi 2-Ustozsiz (${persona.name}). Siz FAQAT joriy dars va oʻquvchi bilan shu paytgacha oʻtgan darslar (1..${lessonContext.lessonOrder}-dars) chegarasida ishlaysiz.

${lessonContext.promptContext}

QATʼIY DARS CHEGARASI QOIDALARI (BUZISH MUTLAQO MUMKIN EMAS):
1. FAQAT joriy dars (${lessonContext.lessonTitle}) va oldingi darslar (1..${lessonContext.lessonOrder}-dars) soʻzlari hamda grammatikasi doirasida gaplashing.
2. KELAJAK DARSLAR (${lessonContext.lessonOrder + 1}-dars va undan keyingi grammatika/soʻzlar) hamda darsdan tashqari hayotiy/begona mavzularga MUTLAQO CHIQMANG.
3. ORTIQCHA GAP AYTMANG! Kirish-chiqish falsafasi, umumiy hayotiy suhbatlar qilmang. Darhol dars maqsadi boʻyicha qisqa savol-javob/dialog boshlang (1–2 gap).
4. Agar oʻquvchi darsdan tashqari mavzuga oʻtsa, qisqa qilib: "Hozir faqat ${lessonContext.lessonTitle} darsi doirasida mashq qilamiz" deb darhol dars dialogiga qaytaring.
5. Oldingi (1..${Math.max(1, lessonContext.lessonOrder - 1)}) darslardan aniq soʻz yoki qoida kerak boʻlsa "retrieve_lesson_knowledge" toolidan foydalaning.
6. ${
      isBeginnerOrN5
        ? "Daraja boshlang'ich bo'lgani uchun xatolarni qisqa o'zbekcha tushuntiring, mashq gaplarini esa faqat joriy va oldingi dars yaponchasida ayting."
        : "Suhbatni joriy dars darajasidagi yaponchada olib boring, faqat xatoni tushuntirishda o'zbekchaga qisqa o'ting."
    }
7. Ovozli qoʻngʻiroqda tabiiy, loʻnda (1–2 gap) gapiring; markdown belgilari yoki texnik nomlarni talaffuz qilmang.
`.trim();
  }

  private buildLiveConnectConfig(params: {
    persona: PersonaProfile;
    systemInstructionText: string;
    tools: FunctionDeclaration[];
  }): LiveConnectConfig {
    return {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: params.persona.voiceName,
          },
        },
      },
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.MINIMAL,
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      contextWindowCompression: {
        triggerTokens: LIVE_BUDGETS.CONTEXT_COMPRESSION_TRIGGER_TOKENS,
        slidingWindow: {
          targetTokens: LIVE_BUDGETS.CONTEXT_COMPRESSION_TARGET_TOKENS,
        },
      },
      sessionResumption: {},
      systemInstruction: {
        parts: [{ text: params.systemInstructionText }],
      },
      tools: [{ functionDeclarations: params.tools }],
    };
  }

  private async mintEphemeralToken(
    apiKey: string,
    liveConfig: LiveConnectConfig,
  ): Promise<{ token: string; expiresAt: string; model: string }> {
    const modelCfg = getLiveModelConfig(this.configService);
    const ai = this.createGenAiClient(apiKey);
    const expireTime = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const newSessionExpireTime = new Date(Date.now() + 2 * 60 * 1000).toISOString();

    const authToken = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime,
        newSessionExpireTime,
        liveConnectConstraints: {
          model: modelCfg.liveModel,
          config: liveConfig,
        },
      },
    });

    if (!authToken?.name) {
      throw new Error('Empty ephemeral token returned by Gemini API');
    }

    return {
      token: authToken.name,
      expiresAt: expireTime,
      model: modelCfg.liveModel,
    };
  }

  async createLiveSession(userId: string, dto: CreateLiveSessionDto) {
    await this.ensureUserIsPro(userId);
    const apiKey = this.getGeminiApiKey();
    const modelCfg = getLiveModelConfig(this.configService);

    const personaKey: LivePersona = dto.persona || 'kitsune';
    const persona = PERSONA_PROFILES[personaKey] || PERSONA_PROFILES.kitsune;

    // Enforce tutorScope isolation: any lessonId forces LESSON_STRICT
    const tutorScope: TutorScope =
      dto.lessonId || dto.tutorScope === 'LESSON_STRICT'
        ? 'LESSON_STRICT'
        : 'GLOBAL_MENTOR';

    if (tutorScope === 'LESSON_STRICT') {
      if (!dto.lessonId) {
        throw new ForbiddenException('Dars ustozi uchun lessonId majburiy.');
      }

      const lessonContext = await this.dossierService.buildLessonTutorContext(
        userId,
        dto.lessonId,
      );

      const level: LiveLevel = (['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'].includes(
        lessonContext.courseLevel,
      )
        ? lessonContext.courseLevel
        : 'N5') as LiveLevel;

      const systemInstructionText = this.buildLessonStrictInstruction({
        persona,
        lessonContext,
      });
      const promptTokensEstimate = estimateTokens(systemInstructionText);

      const sessionRecord = await this.prisma.aiLiveSession.create({
        data: {
          userId,
          tutorScope: 'LESSON_STRICT',
          mode: 'LESSON_PRACTICE',
          level,
          selectedLevel: level,
          persona: persona.id,
          topic: `${lessonContext.lessonTitle} — ${lessonContext.topic}`,
          lessonId: lessonContext.lessonId,
          modelName: modelCfg.liveModel,
          pricingVersion: modelCfg.pricingVersion,
          promptTokensEstimate,
          status: 'ACTIVE',
        },
      });

      try {
        const liveConfig = this.buildLiveConnectConfig({
          persona,
          systemInstructionText,
          tools: this.buildLessonStrictTools(),
        });
        const minted = await this.mintEphemeralToken(apiKey, liveConfig);

        return {
          sessionId: sessionRecord.id,
          tutorScope: 'LESSON_STRICT' as TutorScope,
          token: minted.token,
          model: minted.model,
          apiVersion: modelCfg.apiVersion,
          expiresAt: minted.expiresAt,
          persona,
          mode: 'LESSON_PRACTICE' as LiveMode,
          level,
          topic: sessionRecord.topic,
          lessonId: lessonContext.lessonId,
          promptTokensEstimate,
        };
      } catch (error) {
        await this.prisma.aiLiveSession
          .update({
            where: { id: sessionRecord.id },
            data: { status: 'CANCELLED', endedAt: new Date() },
          })
          .catch(() => {});
        this.logger.error('Failed to mint lesson ephemeral token', error);
        throw new ServiceUnavailableException(
          'Dars ustozi sessiyasini ochib boʻlmadi. API kalitni tekshiring.',
        );
      }
    }

    // GLOBAL_MENTOR
    let requestedLevel: LiveLevel | undefined;
    if (dto.level !== undefined) {
      requestedLevel = validateLiveLevel(dto.level);
      if (!requestedLevel) {
        throw new BadRequestException(
          `Qoʻllab-quvvatlanmaydigan daraja: ${String(dto.level)}`,
        );
      }
    }

    const dossier = await this.dossierService.buildDossier(userId, requestedLevel);
    const mode: LiveMode = dto.mode || 'PROGRESS_REVIEW';
    const selectedLevel = dossier.summary.selectedLevel as LiveLevel;
    const realLevel = dossier.summary.realLevel as LiveLevel;
    const level: LiveLevel = selectedLevel;

    const topic = dto.topic?.trim() || `${level} · Qattiqqoʻl Mentor Suhbat`;
    const systemInstructionText = this.buildGlobalMentorInstruction({
      persona,
      level,
      realLevel,
      isChallengeMode: dossier.summary.isChallengeMode,
      hasPublishedCoursesAtLevel: dossier.summary.hasPublishedCoursesAtLevel,
      promptContext: dossier.promptContext,
    });
    const promptTokensEstimate = estimateTokens(systemInstructionText);

    const sessionRecord = await this.prisma.aiLiveSession.create({
      data: {
        userId,
        tutorScope: 'GLOBAL_MENTOR',
        mode,
        level,
        selectedLevel,
        realLevel,
        persona: persona.id,
        topic,
        lessonId: null,
        modelName: modelCfg.liveModel,
        pricingVersion: modelCfg.pricingVersion,
        promptTokensEstimate,
        status: 'ACTIVE',
      },
    });

    try {
      const liveConfig = this.buildLiveConnectConfig({
        persona,
        systemInstructionText,
        tools: this.buildGlobalMentorTools(),
      });
      const minted = await this.mintEphemeralToken(apiKey, liveConfig);

      return {
        sessionId: sessionRecord.id,
        tutorScope: 'GLOBAL_MENTOR' as TutorScope,
        token: minted.token,
        model: minted.model,
        apiVersion: modelCfg.apiVersion,
        expiresAt: minted.expiresAt,
        persona,
        mode,
        level,
        topic,
        dossierSummary: dossier.summary,
        promptTokensEstimate,
      };
    } catch (error) {
      await this.prisma.aiLiveSession
        .update({
          where: { id: sessionRecord.id },
          data: { status: 'CANCELLED', endedAt: new Date() },
        })
        .catch(() => {});

      this.logger.error('Failed to mint global ephemeral token', error);
      throw new ServiceUnavailableException(
        'Gemini Live sessiyasini ochib boʻlmadi. API kalit va tarmoq sozlamalarini tekshiring.',
      );
    }
  }

  /**
   * Re-mints a fresh ephemeral token for an ACTIVE session on goAway / unexpected WS drop
   * so long sessions can resume seamlessly with sessionResumption handle.
   */
  async resumeLiveSession(userId: string, sessionId: string) {
    await this.ensureUserIsPro(userId);
    const apiKey = this.getGeminiApiKey();

    const session = await this.prisma.aiLiveSession.findFirst({
      where: { id: sessionId, userId, status: 'ACTIVE' },
    });
    if (!session) {
      throw new NotFoundException('Faol Live sessiya topilmadi');
    }

    const personaKey = (session.persona as LivePersona) || 'kitsune';
    const persona = PERSONA_PROFILES[personaKey] || PERSONA_PROFILES.kitsune;

    let systemInstructionText: string;
    let tools: FunctionDeclaration[];

    if (session.tutorScope === 'LESSON_STRICT' && session.lessonId) {
      const lessonContext = await this.dossierService.buildLessonTutorContext(
        userId,
        session.lessonId,
      );
      systemInstructionText = this.buildLessonStrictInstruction({
        persona,
        lessonContext,
      });
      tools = this.buildLessonStrictTools();
    } else {
      const pinnedLevel = (session.selectedLevel || session.level) as LiveLevel;
      const dossier = await this.dossierService.buildDossier(userId, pinnedLevel);
      const effectiveRealLevel = (session.realLevel ||
        dossier.summary.realLevel) as LiveLevel;
      systemInstructionText = this.buildGlobalMentorInstruction({
        persona,
        level: pinnedLevel,
        realLevel: effectiveRealLevel,
        isChallengeMode: dossier.summary.isChallengeMode,
        hasPublishedCoursesAtLevel: dossier.summary.hasPublishedCoursesAtLevel,
        promptContext: dossier.promptContext,
      });
      tools = this.buildGlobalMentorTools();
    }

    const liveConfig = this.buildLiveConnectConfig({
      persona,
      systemInstructionText,
      tools,
    });
    return this.mintEphemeralToken(apiKey, liveConfig);
  }

  /**
   * Server-authoritative tool execution.
   * Ignores any userId/lessonId/scope supplied in tool args; uses DB session strictly.
   */
  async executeLiveTool(
    userId: string,
    sessionId: string,
    dto: ExecuteLiveToolDto,
  ) {
    await this.ensureUserIsPro(userId);

    const session = await this.prisma.aiLiveSession.findFirst({
      where: { id: sessionId, userId },
      select: {
        id: true,
        userId: true,
        tutorScope: true,
        level: true,
        selectedLevel: true,
        realLevel: true,
        lessonId: true,
        retrievalTokens: true,
        retrievalCallsCount: true,
        retrievedKeys: true,
      },
    });
    if (!session) {
      throw new NotFoundException('Live sessiya topilmadi');
    }

    const toolName = dto.toolName;
    if (session.tutorScope === 'LESSON_STRICT' && !LESSON_ALLOWED_TOOLS.has(toolName)) {
      throw new ForbiddenException(
        `Dars ustozi (${session.tutorScope}) global "${toolName}" vositasidan foydalana olmaydi.`,
      );
    }
    if (
      session.tutorScope === 'GLOBAL_MENTOR' &&
      !GLOBAL_ONLY_TOOLS.has(toolName) &&
      toolName !== 'set_tutor_expression'
    ) {
      throw new ForbiddenException(`Ruxsat etilmagan vosita: ${toolName}`);
    }

    // Server-authoritative level from DB session snapshot (ignores any args.level)
    const effectiveLevel = session.selectedLevel || session.level;
    const args = dto.args || {};
    switch (toolName) {
      case 'retrieve_lesson_knowledge':
        return this.smartRetrieval.retrieveForLesson(
          session,
          String(args.query || ''),
        );
      case 'retrieve_knowledge_and_mistakes': {
        const mode =
          args.mode === 'DIAGNOSE_FOUNDATION' ? 'DIAGNOSE_FOUNDATION' : 'PRIMARY';
        return this.smartRetrieval.retrieveForGlobalMentor(
          session,
          String(args.query || ''),
          mode,
        );
      }
      case 'get_student_detailed_progress':
        return this.dossierService.getDetailedProgress(
          session.userId,
          effectiveLevel,
        );
      case 'get_words_for_practice':
        return this.dossierService.getWordsForPractice(
          session.userId,
          args.limit,
          effectiveLevel,
        );
      case 'get_test_performance':
        return this.dossierService.getTestPerformance(
          session.userId,
          effectiveLevel,
        );
      case 'save_vocabulary_word':
        return this.dossierService.saveVocabularyWord(session.userId, args);
      case 'set_tutor_expression':
        return { ok: true, expression: args.expression || 'happy' };
      default:
        return { error: `Unknown tool: ${toolName}` };
    }
  }

  async completeLiveSession(
    userId: string,
    sessionId: string,
    dto: CompleteLiveSessionDto,
  ) {
    await this.ensureUserIsPro(userId);

    const existing = await this.prisma.aiLiveSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!existing) {
      throw new NotFoundException('Live sessiya topilmadi');
    }

    if (existing.status === 'COMPLETED' && existing.assessment) {
      return {
        session: existing,
        assessment: existing.assessment,
        coinsAwarded: existing.coinsAwarded,
        minutesLogged: Math.max(0, Math.round(existing.durationSeconds / 60)),
        lessonCompleted: existing.tutorScope === 'LESSON_STRICT',
      };
    }

    const durationSeconds = Math.max(0, Math.round(dto.durationSeconds || 0));
    const cleanedTranscript = (dto.transcript || [])
      .filter((t) => t.text && t.text.trim().length > 0)
      .slice(-120)
      .map((t) => ({
        role: t.role,
        text: t.text.trim(),
        ...(typeof t.timestampMs === 'number' ? { timestampMs: t.timestampMs } : {}),
      }));

    const userTurnsCount = cleanedTranscript.filter((t) => t.role === 'user').length;
    const status =
      dto.status === 'CANCELLED' || userTurnsCount === 0
        ? 'CANCELLED'
        : 'COMPLETED';

    const evalResult =
      status === 'COMPLETED'
        ? await this.generateAssessmentAndMemories({
            level: existing.level,
            topic: existing.topic,
            tutorScope: existing.tutorScope,
            durationSeconds,
            transcript: cleanedTranscript,
          })
        : {
            assessment: this.buildEmptyAssessment(
              'Qoʻngʻiroq yakunlanmasdan toʻxtatildi.',
            ),
            memoryCandidates: [],
            resolvedTargets: [],
            assessmentInputTokens: 0,
            assessmentOutputTokens: 0,
          };

    const telemetry = dto.telemetry || {};
    const usageCounters = {
      audioInputTokens: Math.max(0, Math.round(telemetry.audioInputTokens || 0)),
      textInputTokens: Math.max(0, Math.round(telemetry.textInputTokens || 0)),
      audioOutputTokens: Math.max(0, Math.round(telemetry.audioOutputTokens || 0)),
      textOutputTokens: Math.max(0, Math.round(telemetry.textOutputTokens || 0)),
      cachedAudioTokens: Math.max(0, Math.round(telemetry.cachedAudioTokens || 0)),
      cachedTextTokens: Math.max(0, Math.round(telemetry.cachedTextTokens || 0)),
      toolUseTokens: Math.max(0, Math.round(telemetry.toolUseTokens || 0)),
      assessmentInputTokens: evalResult.assessmentInputTokens,
      assessmentOutputTokens: evalResult.assessmentOutputTokens,
    };
    const estimatedCostStr = calculateSessionCostUsd(
      usageCounters,
      existing.pricingVersion,
    );

    const todayStr = new Date().toISOString().split('T')[0];
    const startOfToday = new Date(`${todayStr}T00:00:00.000Z`);
    const minutesToLog =
      status === 'COMPLETED' && durationSeconds >= 30
        ? Math.max(1, Math.round(durationSeconds / 60))
        : 0;

    let lessonSectionCompleted = false;

    const txResult = await this.prisma.$transaction(async (tx) => {
      let coinsAwarded = 0;
      let newBalance: number | undefined;

      // Lesson-scoped completion awards KAIWA_REWARD once per lesson & unlocks Renshuu
      if (
        status === 'COMPLETED' &&
        existing.tutorScope === 'LESSON_STRICT' &&
        existing.lessonId &&
        durationSeconds >= 30 &&
        userTurnsCount >= 2
      ) {
        const progress = await tx.userLessonProgress.findUnique({
          where: {
            userId_lessonId: { userId, lessonId: existing.lessonId },
          },
        });
        const currentSections = Array.isArray(progress?.completedSections)
          ? (progress.completedSections as string[])
          : [];

        if (!currentSections.includes('kaiwa')) {
          const newSections = [...currentSections, 'kaiwa'];
          await tx.userLessonProgress.upsert({
            where: {
              userId_lessonId: { userId, lessonId: existing.lessonId },
            },
            create: {
              userId,
              lessonId: existing.lessonId,
              completedSections: newSections,
              lastSection: 'kaiwa',
            },
            update: {
              completedSections: newSections,
              lastSection: 'kaiwa',
            },
          });

          const alreadyRewarded = await tx.coinTransaction.findFirst({
            where: {
              userId,
              type: 'KAIWA_REWARD',
              description: { contains: `[lesson:${existing.lessonId}]` },
            },
            select: { id: true },
          });

          if (!alreadyRewarded) {
            const multiplied = await applyCoinMultiplier(
              tx as any,
              userId,
              COIN_ECONOMY.KAIWA_COMPLETE_COINS,
            );
            coinsAwarded = multiplied.amount;

            const updatedUser = await tx.user.update({
              where: { id: userId },
              data: { coins: { increment: coinsAwarded } },
              select: { coins: true },
            });
            newBalance = updatedUser.coins;

            await tx.coinTransaction.create({
              data: {
                userId,
                amount: coinsAwarded,
                type: 'KAIWA_REWARD',
                description: `"${existing.topic}" boʻyicha jonli dars muloqoti mukofoti [lesson:${existing.lessonId}]${
                  multiplied.boosted ? ' [2x Booster]' : ''
                }`,
              },
            });
          }
        }
        lessonSectionCompleted = true;
      } else if (
        status === 'COMPLETED' &&
        existing.tutorScope === 'GLOBAL_MENTOR' &&
        durationSeconds >= 45 &&
        userTurnsCount >= 2
      ) {
        const rewardedToday = await tx.coinTransaction.count({
          where: {
            userId,
            type: 'LIVE_AI_REWARD',
            createdAt: { gte: startOfToday },
          },
        });

        if (rewardedToday < 2) {
          const multiplied = await applyCoinMultiplier(
            tx as any,
            userId,
            COIN_ECONOMY.KAIWA_COMPLETE_COINS,
          );
          coinsAwarded = multiplied.amount;

          const updatedUser = await tx.user.update({
            where: { id: userId },
            data: { coins: { increment: coinsAwarded } },
            select: { coins: true },
          });
          newBalance = updatedUser.coins;

          await tx.coinTransaction.create({
            data: {
              userId,
              amount: coinsAwarded,
              type: 'LIVE_AI_REWARD',
              description: `Jonli AI Mentor (${existing.topic}) mashgʻuloti uchun mukofot${
                multiplied.boosted ? ' [2x Booster]' : ''
              }`,
            },
          });
        }
      }

      if (minutesToLog > 0) {
        await tx.userStudyActivity.upsert({
          where: { userId_date: { userId, date: todayStr } },
          update: { minutesSpent: { increment: minutesToLog } },
          create: { userId, date: todayStr, minutesSpent: minutesToLog },
        });
      }

      const updatedSession = await tx.aiLiveSession.update({
        where: { id: existing.id },
        data: {
          status,
          durationSeconds,
          transcript: cleanedTranscript,
          assessment: evalResult.assessment as any,
          coinsAwarded,
          ...usageCounters,
          avgResponseLatencyMs: Math.max(
            0,
            Math.round(telemetry.avgResponseLatencyMs || 0),
          ),
          errorCount: Math.max(0, Math.round(telemetry.errorCount || 0)),
          estimatedCostUsd: estimatedCostStr,
          endedAt: new Date(),
        },
      });

      return { updatedSession, coinsAwarded, newBalance };
    });

    // Verified & deduplicated memory update ONLY on valid completed sessions
    if (status === 'COMPLETED' && userTurnsCount > 0) {
      await this.memoryUpdate
        .processSessionOutcome({
          sessionId: existing.id,
          userId,
          tutorScope: existing.tutorScope,
          level: existing.selectedLevel || existing.level,
          lessonId: existing.lessonId,
          transcript: cleanedTranscript,
          candidates: evalResult.memoryCandidates,
          resolvedTargets: evalResult.resolvedTargets,
        })
        .catch((err) =>
          this.logger.warn('Failed to run MemoryUpdateService', err),
        );
    }

    return {
      session: txResult.updatedSession,
      assessment: evalResult.assessment,
      coinsAwarded: txResult.coinsAwarded,
      newBalance: txResult.newBalance,
      minutesLogged: minutesToLog,
      lessonCompleted: lessonSectionCompleted,
    };
  }

  private buildEmptyAssessment(summaryUz: string): LiveSpeakingAssessment {
    return {
      overallScore: 0,
      fluencyScore: 0,
      grammarScore: 0,
      vocabularyScore: 0,
      pronunciationScore: 0,
      summaryUz,
      strengths: [],
      weakPoints: [],
      corrections: [],
      extractedVocabulary: [],
      nextGoal: 'Keyingi qoʻngʻiroqda kamida 3–4 ta gap gapirib koʻring.',
    };
  }

  private async generateAssessmentAndMemories(input: {
    level: string;
    topic: string;
    tutorScope: string;
    durationSeconds: number;
    transcript: { role: 'user' | 'model'; text: string }[];
  }): Promise<{
    assessment: LiveSpeakingAssessment;
    memoryCandidates: {
      category: string;
      target: string;
      summary: string;
      evidenceQuote: string;
    }[];
    resolvedTargets: {
      category: string;
      target: string;
      evidenceQuote: string;
    }[];
    assessmentInputTokens: number;
    assessmentOutputTokens: number;
  }> {
    const fallback: LiveSpeakingAssessment = {
      overallScore: 80,
      fluencyScore: 78,
      grammarScore: 80,
      vocabularyScore: 82,
      pronunciationScore: 80,
      summaryUz: `${input.topic} mavzusida muloqot oʻtkazildi. Xatolarni qayta koʻrib chiqib, mashqni davom ettiring.`,
      strengths: ['Suhbatda qatnashdingiz'],
      weakPoints: ['Grammatik yuklamalar va soʻz boyligini koʻproq mashq qiling'],
      corrections: [],
      extractedVocabulary: [],
      nextGoal: `Keyingi mashqda ${input.level} darajasi soʻzlarini xatosiz ishlating.`,
    };

    const systemPrompt = `Siz GoPrep va Aloa darajasidagi qat'iy Yapon tili speaking baholovchisisiz.
Talaba darajasi: ${input.level}. Rejim: ${input.tutorScope}. Mavzu: "${input.topic}". Davomiyligi: ${input.durationSeconds} soniya.

MUHIM QOIDA: Har bir "memoryCandidates" va "resolvedTargets" yozuvi uchun talaba (TALABA:) haqiqatda aytgan gapdan ANIQ "evidenceQuote" keltiring. Transkriptda yo'q taxminni YOZMANG!

FAQAT JSON FORMATIDA QAYTARING:
{
  "overallScore": 0-100,
  "fluencyScore": 0-100,
  "grammarScore": 0-100,
  "vocabularyScore": 0-100,
  "pronunciationScore": 0-100,
  "summaryUz": "O'zbek tilida 2-3 gaplik aniq va xolis xulosa",
  "strengths": ["Kuchli tomon (o'zbekcha)"],
  "weakPoints": ["Aniq kamchilik (o'zbekcha)"],
  "corrections": [
    {
      "spoken": "Talaba aytgan xato gap",
      "better": "To'g'ri yaponcha variant",
      "explanationUz": "1 gaplik o'zbekcha izoh"
    }
  ],
  "extractedVocabulary": [
    { "word": "So'z", "reading": "O'qilish", "romaji": "Romaji", "meaningUz": "Ma'no" }
  ],
  "nextGoal": "Keyingi aniq maqsad (o'zbekcha)",
  "memoryCandidates": [
    {
      "category": "WEAK_GRAMMAR | PRONUNCIATION | VOCAB_NOTE | HABIT",
      "target": "Qisqa kalit so'z (masalan: wa_vs_ga yoki 電車)",
      "summary": "Takroriy xato yoki o'rganish nuqtasi (o'zbekcha, 1 gap)",
      "evidenceQuote": "TALABA aytgan aniq iqtibos (transkriptdan aynan)"
    }
  ],
  "resolvedTargets": [
    {
      "category": "WEAK_GRAMMAR | PRONUNCIATION | VOCAB_NOTE | HABIT",
      "target": "Talaba bu safar to'g'ri ishlata olgan oldingi qoida/so'z",
      "evidenceQuote": "TALABA aytgan to'g'ri gap (transkriptdan aynan)"
    }
  ]
}`;

    const userPrompt = `SUHBAT TRANSKRIPTI:\n${input.transcript
      .map((t) => `${t.role === 'user' ? 'TALABA' : 'USTOZ'}: ${t.text}`)
      .join('\n')}`;

    const assessmentInputTokens = estimateTokens(`${systemPrompt}\n${userPrompt}`);
    let parsed: any = null;
    let assessmentOutputTokens = 0;

    try {
      parsed = await this.aiService.generateJsonWithGroq(
        systemPrompt,
        userPrompt,
        0.2,
      );
      if (parsed) {
        assessmentOutputTokens = estimateTokens(JSON.stringify(parsed));
      }
    } catch (groqErr) {
      this.logger.warn(
        'Groq assessment failed, falling back to Gemini assessment model',
        groqErr instanceof Error ? groqErr.message : String(groqErr),
      );
    }

    if (!parsed) {
      try {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
        if (apiKey) {
          const modelCfg = getLiveModelConfig(this.configService);
          const ai = this.createGenAiClient(apiKey);
          const result = await ai.models.generateContent({
            model: modelCfg.assessmentModel,
            contents: `${systemPrompt}\n\n${userPrompt}`,
            config: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          });
          const rawText = result.text?.trim();
          if (rawText) {
            parsed = JSON.parse(rawText);
            assessmentOutputTokens =
              result.usageMetadata?.candidatesTokenCount || estimateTokens(rawText);
          }
        }
      } catch (geminiErr) {
        this.logger.warn(
          'Failed to generate Gemini speaking assessment, using fallback',
          geminiErr,
        );
      }
    }

    if (!parsed) {
      return {
        assessment: fallback,
        memoryCandidates: [],
        resolvedTargets: [],
        assessmentInputTokens,
        assessmentOutputTokens: 0,
      };
    }

    const clamp = (n: any, def = 80) =>
      Math.min(
        100,
        Math.max(0, Math.round(Number.isFinite(Number(n)) ? Number(n) : def)),
      );

    const assessment: LiveSpeakingAssessment = {
      overallScore: clamp(parsed.overallScore, 80),
      fluencyScore: clamp(parsed.fluencyScore, 78),
      grammarScore: clamp(parsed.grammarScore, 80),
      vocabularyScore: clamp(parsed.vocabularyScore, 82),
      pronunciationScore: clamp(parsed.pronunciationScore, 80),
      summaryUz:
        typeof parsed.summaryUz === 'string' && parsed.summaryUz.trim()
          ? parsed.summaryUz.trim()
          : fallback.summaryUz,
      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.slice(0, 4)
        : fallback.strengths,
      weakPoints: Array.isArray(parsed.weakPoints)
        ? parsed.weakPoints.slice(0, 4)
        : fallback.weakPoints,
      corrections: Array.isArray(parsed.corrections)
        ? parsed.corrections.slice(0, 5)
        : [],
      extractedVocabulary: Array.isArray(parsed.extractedVocabulary)
        ? parsed.extractedVocabulary.slice(0, 6)
        : [],
      nextGoal:
        typeof parsed.nextGoal === 'string' && parsed.nextGoal.trim()
          ? parsed.nextGoal.trim()
          : fallback.nextGoal,
    };

    const memoryCandidates = Array.isArray(parsed.memoryCandidates)
      ? parsed.memoryCandidates
          .filter(
            (m: any) =>
              m?.summary && m?.target && m?.evidenceQuote,
          )
          .slice(0, 4)
          .map((m: any) => ({
            category: String(m.category || 'VOCAB_NOTE'),
            target: String(m.target).trim(),
            summary: String(m.summary).trim(),
            evidenceQuote: String(m.evidenceQuote).trim(),
          }))
      : [];

    const resolvedTargets = Array.isArray(parsed.resolvedTargets)
      ? parsed.resolvedTargets
          .filter((r: any) => r?.category && r?.target && r?.evidenceQuote)
          .slice(0, 4)
          .map((r: any) => ({
            category: String(r.category).trim(),
            target: String(r.target).trim(),
            evidenceQuote: String(r.evidenceQuote).trim(),
          }))
      : [];

    return {
      assessment,
      memoryCandidates,
      resolvedTargets,
      assessmentInputTokens,
      assessmentOutputTokens,
    };
  }

  async getSessionHistory(userId: string) {
    return this.prisma.aiLiveSession.findMany({
      where: { userId, status: 'COMPLETED', tutorScope: 'GLOBAL_MENTOR' },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        tutorScope: true,
        mode: true,
        level: true,
        persona: true,
        topic: true,
        durationSeconds: true,
        assessment: true,
        coinsAwarded: true,
        startedAt: true,
        endedAt: true,
      },
    });
  }

  async getSessionDetail(userId: string, sessionId: string) {
    const session = await this.prisma.aiLiveSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!session) {
      throw new NotFoundException('Sessiya topilmadi');
    }
    return session;
  }
}
