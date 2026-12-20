import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  LEVEL_RANK,
  LIVE_BUDGETS,
  SupportedLevel,
  estimateTokens,
  validateLiveLevel,
} from './ai-live.config';

export interface RetrievalItem {
  key: string;
  kind: 'KOTOBA' | 'BUNPOU' | 'KANJI' | 'MISTAKE' | 'MEMORY' | 'DIAGNOSTIC_FOUNDATION';
  level?: string;
  lessonOrder?: number;
  lessonTitle?: string;
  text: string;
  score: number;
}

export interface RetrievalResult {
  budgetExhausted: boolean;
  selectedLevel?: SupportedLevel;
  realLevel?: SupportedLevel;
  isChallengeMode?: boolean;
  retrievalMode?: 'PRIMARY' | 'DIAGNOSE_FOUNDATION';
  primaryCurriculumAvailable?: boolean;
  items: RetrievalItem[];
  foundationDiagnostics?: RetrievalItem[];
  retrievalTokens: number;
  remainingSessionTokens: number;
  remainingToolCalls: number;
  notice?: string;
}

export interface AuthorizedSessionScope {
  id: string;
  userId: string;
  tutorScope: string;
  level?: string;
  selectedLevel?: string | null;
  realLevel?: string | null;
  lessonId: string | null;
  retrievalTokens: number;
  retrievalCallsCount: number;
  retrievedKeys: unknown;
}

@Injectable()
export class SmartRetrievalService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeQueryTerms(query: string): string[] {
    return Array.from(
      new Set(
        String(query || '')
          .toLowerCase()
          .split(/[\s,.;:!?()「」『』/]+/)
          .map((t) => t.trim())
          .filter((t) => t.length >= 2 || /[\u3040-\u30ff\u4e00-\u9faf]/.test(t)),
      ),
    ).slice(0, 8);
  }

  private scoreMatch(haystack: string, terms: string[]): number {
    if (!terms.length) return 1;
    const lower = haystack.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (lower.includes(term)) score += 25;
    }
    return score;
  }

  private packWithinBudget(
    candidates: RetrievalItem[],
    alreadySent: Set<string>,
    maxTokens: number,
  ): { selected: RetrievalItem[]; tokensUsed: number } {
    const sorted = [...candidates]
      .filter((c) => !alreadySent.has(c.key))
      .sort((a, b) => b.score - a.score);

    const selected: RetrievalItem[] = [];
    let tokensUsed = 0;

    for (const item of sorted) {
      if (selected.length >= 6) break;
      const itemTokens = estimateTokens(item.text);
      if (tokensUsed + itemTokens > maxTokens && selected.length > 0) {
        continue;
      }
      if (itemTokens > maxTokens && selected.length === 0) {
        const trimmed = item.text.slice(0, Math.floor(maxTokens * 2.5));
        selected.push({ ...item, text: trimmed });
        tokensUsed += estimateTokens(trimmed);
        break;
      }
      selected.push(item);
      tokensUsed += itemTokens;
      alreadySent.add(item.key);
    }

    return { selected, tokensUsed };
  }

  private async checkAndReserveBudget(session: AuthorizedSessionScope) {
    const callsUsed = session.retrievalCallsCount || 0;
    const tokensUsed = session.retrievalTokens || 0;

    if (
      callsUsed >= LIVE_BUDGETS.MAX_TOOL_CALLS_PER_SESSION ||
      tokensUsed >= LIVE_BUDGETS.MAX_RETRIEVAL_TOKENS_PER_SESSION
    ) {
      return {
        exhausted: true,
        remainingTokens: 0,
        remainingCalls: 0,
      };
    }

    return {
      exhausted: false,
      remainingTokens: LIVE_BUDGETS.MAX_RETRIEVAL_TOKENS_PER_SESSION - tokensUsed,
      remainingCalls: LIVE_BUDGETS.MAX_TOOL_CALLS_PER_SESSION - callsUsed,
    };
  }

  private async persistSessionRetrieval(
    sessionId: string,
    tokensAdded: number,
    updatedKeys: string[],
  ) {
    await this.prisma.aiLiveSession.update({
      where: { id: sessionId },
      data: {
        retrievalCallsCount: { increment: 1 },
        retrievalTokens: { increment: tokensAdded },
        retrievedKeys: updatedKeys,
      },
    });
  }

  /**
   * Server-authoritative retrieval for LESSON_STRICT.
   * Ignores any client/model lessonId — strictly uses session.lessonId & session.userId
   * and enforces SQL filter: module/lesson order <= currentLessonOrder.
   */
  async retrieveForLesson(
    session: AuthorizedSessionScope,
    query: string,
  ): Promise<RetrievalResult> {
    const budget = await this.checkAndReserveBudget(session);
    if (budget.exhausted) {
      return {
        budgetExhausted: true,
        items: [],
        retrievalTokens: 0,
        remainingSessionTokens: 0,
        remainingToolCalls: 0,
        notice:
          'Sessiya uchun retrieval limiti tugadi. Mavjud dars konteksti asosida davom eting.',
      };
    }

    if (!session.lessonId) {
      return {
        budgetExhausted: false,
        items: [],
        retrievalTokens: 0,
        remainingSessionTokens: budget.remainingTokens,
        remainingToolCalls: budget.remainingCalls,
        notice: 'Sessiyaga dars biriktirilmagan.',
      };
    }

    const currentLesson = await this.prisma.lesson.findUnique({
      where: { id: session.lessonId },
      select: {
        id: true,
        order: true,
        module: {
          select: {
            id: true,
            order: true,
            courseId: true,
          },
        },
      },
    });

    if (!currentLesson) {
      return {
        budgetExhausted: false,
        items: [],
        retrievalTokens: 0,
        remainingSessionTokens: budget.remainingTokens,
        remainingToolCalls: budget.remainingCalls,
        notice: 'Joriy dars topilmadi.',
      };
    }

    const courseId = currentLesson.module.courseId;
    const currentModuleOrder = currentLesson.module.order;
    const currentLessonOrder = currentLesson.order;

    const allowedLessonFilter = {
      isPublished: true,
      module: { courseId },
      OR: [
        { module: { courseId, order: { lt: currentModuleOrder } } },
        {
          module: { courseId, order: currentModuleOrder },
          order: { lte: currentLessonOrder },
        },
      ],
    };

    const terms = this.normalizeQueryTerms(query);
    const searchOr = (fields: string[]) =>
      terms.length > 0
        ? {
            OR: terms.flatMap((term) =>
              fields.map((f) => ({
                [f]: { contains: term, mode: 'insensitive' as const },
              })),
            ),
          }
        : {};

    const [kotobaRows, bunpouRows, kanjiRows, learningKotoba, recentAttempts] =
      await Promise.all([
        this.prisma.kotobaItem.findMany({
          where: {
            lesson: allowedLessonFilter,
            ...searchOr(['word', 'furigana', 'romaji', 'meaningUz', 'sampleSentence']),
          },
          take: 18,
          include: {
            lesson: { select: { id: true, title: true, order: true } },
          },
        }),
        this.prisma.bunpouItem.findMany({
          where: {
            lesson: allowedLessonFilter,
            ...searchOr(['title', 'structure', 'explanationUz']),
          },
          take: 12,
          include: {
            lesson: { select: { id: true, title: true, order: true } },
          },
        }),
        this.prisma.kanjiItem.findMany({
          where: {
            lesson: allowedLessonFilter,
            ...searchOr(['character', 'onyomi', 'kunyomi', 'meaningUz']),
          },
          take: 10,
          include: {
            lesson: { select: { id: true, title: true, order: true } },
          },
        }),
        this.prisma.userKotobaProgress.findMany({
          where: { userId: session.userId, status: 'LEARNING' },
          select: { kotobaId: true },
        }),
        this.prisma.userLessonQuizAttempt.findMany({
          where: {
            userId: session.userId,
            lesson: allowedLessonFilter,
          },
          orderBy: { createdAt: 'desc' },
          take: 4,
          include: { lesson: { select: { id: true, title: true, order: true } } },
        }),
      ]);

    const learningIds = new Set(learningKotoba.map((k) => k.kotobaId));
    const candidates: RetrievalItem[] = [];

    for (const k of kotobaRows) {
      const isCurrent = k.lessonId === session.lessonId;
      const text = `${k.word}${k.furigana ? `(${k.furigana})` : ''}: ${k.meaningUz}${
        k.sampleSentence ? ` | Misol: ${k.sampleSentence}` : ''
      }`;
      const score =
        (isCurrent ? 40 : 15) +
        (learningIds.has(k.id) ? 20 : 0) +
        this.scoreMatch(text, terms);
      candidates.push({
        key: `kotoba:${k.id}`,
        kind: 'KOTOBA',
        lessonOrder: k.lesson.order,
        lessonTitle: k.lesson.title,
        text,
        score,
      });
    }

    for (const b of bunpouRows) {
      const isCurrent = b.lessonId === session.lessonId;
      const text = `${b.title}${b.structure ? ` [${b.structure}]` : ''}: ${b.explanationUz.slice(0, 140)}`;
      const score = (isCurrent ? 50 : 20) + this.scoreMatch(text, terms);
      candidates.push({
        key: `bunpou:${b.id}`,
        kind: 'BUNPOU',
        lessonOrder: b.lesson.order,
        lessonTitle: b.lesson.title,
        text,
        score,
      });
    }

    for (const kj of kanjiRows) {
      const isCurrent = kj.lessonId === session.lessonId;
      const text = `Kanji ${kj.character} (${kj.onyomi || '-'}/${kj.kunyomi || '-'}): ${kj.meaningUz}`;
      const score = (isCurrent ? 35 : 10) + this.scoreMatch(text, terms);
      candidates.push({
        key: `kanji:${kj.id}`,
        kind: 'KANJI',
        lessonOrder: kj.lesson.order,
        lessonTitle: kj.lesson.title,
        text,
        score,
      });
    }

    for (const attempt of recentAttempts) {
      const answers = Array.isArray(attempt.answers) ? (attempt.answers as any[]) : [];
      for (const ans of answers) {
        if (ans && ans.isCorrect === false) {
          const text = `Oldingi quiz xatosi (${attempt.lesson.title}): "${String(
            ans.question || '',
          ).slice(0, 60)}" -> toʻgʻri javob: ${ans.correctAnswer || '?'}`;
          candidates.push({
            key: `mistake:${attempt.lessonId}:${String(ans.questionId || ans.question).slice(0, 20)}`,
            kind: 'MISTAKE',
            lessonOrder: attempt.lesson.order,
            lessonTitle: attempt.lesson.title,
            text,
            score: 30 + this.scoreMatch(text, terms),
          });
        }
      }
    }

    const alreadySent = new Set<string>(
      Array.isArray(session.retrievedKeys)
        ? (session.retrievedKeys as string[])
        : [],
    );

    const perCallMax = Math.min(
      LIVE_BUDGETS.MAX_RETRIEVAL_TOKENS_PER_CALL,
      budget.remainingTokens,
    );
    const { selected, tokensUsed } = this.packWithinBudget(
      candidates,
      alreadySent,
      perCallMax,
    );

    await this.persistSessionRetrieval(
      session.id,
      tokensUsed,
      Array.from(alreadySent),
    );

    return {
      budgetExhausted: false,
      items: selected,
      retrievalTokens: tokensUsed,
      remainingSessionTokens: Math.max(0, budget.remainingTokens - tokensUsed),
      remainingToolCalls: Math.max(0, budget.remainingCalls - 1),
    };
  }

  /**
   * Server-authoritative retrieval for GLOBAL_MENTOR.
   * Uses persisted session.selectedLevel & session.realLevel snapshot (never trusts model args).
   * In Challenge Mode (selectedLevel > realLevel):
   * - PRIMARY mode strictly filters curriculum & memories to selectedLevel ONLY.
   * - DIAGNOSE_FOUNDATION mode separately retrieves lower-level missing foundations for diagnosis.
   */
  async retrieveForGlobalMentor(
    session: AuthorizedSessionScope,
    query: string,
    mode: 'PRIMARY' | 'DIAGNOSE_FOUNDATION' = 'PRIMARY',
  ): Promise<RetrievalResult> {
    const budget = await this.checkAndReserveBudget(session);
    if (budget.exhausted) {
      return {
        budgetExhausted: true,
        items: [],
        retrievalTokens: 0,
        remainingSessionTokens: 0,
        remainingToolCalls: 0,
        notice: 'Sessiya uchun qidiruv byudjeti tugadi.',
      };
    }

    const selectedLevel: SupportedLevel =
      validateLiveLevel(session.selectedLevel || session.level) || 'N5';
    const realLevel: SupportedLevel =
      validateLiveLevel(session.realLevel) || 'BEGINNER';
    const isChallengeMode = LEVEL_RANK[selectedLevel] > LEVEL_RANK[realLevel];

    const terms = this.normalizeQueryTerms(query);
    const searchOr = (fields: string[]) =>
      terms.length > 0
        ? {
            OR: terms.flatMap((term) =>
              fields.map((f) => ({
                [f]: { contains: term, mode: 'insensitive' as const },
              })),
            ),
          }
        : {};

    const alreadySent = new Set<string>(
      Array.isArray(session.retrievedKeys)
        ? (session.retrievedKeys as string[])
        : [],
    );
    const perCallMax = Math.min(
      LIVE_BUDGETS.MAX_RETRIEVAL_TOKENS_PER_CALL,
      budget.remainingTokens,
    );

    if (mode === 'DIAGNOSE_FOUNDATION') {
      const lowerLevels = (Object.keys(LEVEL_RANK) as SupportedLevel[]).filter(
        (lvl) => LEVEL_RANK[lvl] <= LEVEL_RANK[realLevel],
      );
      const lowerScopeKeys = lowerLevels.map((l) => `GLOBAL:${l}`);

      const [diagMemories, diagAttempts] = await Promise.all([
        this.prisma.aiLiveMemory.findMany({
          where: {
            userId: session.userId,
            status: 'ACTIVE',
            scopeKey: { in: lowerScopeKeys },
          },
          orderBy: [{ priorityScore: 'desc' }, { lastSeenAt: 'desc' }],
          take: 8,
        }),
        this.prisma.userLessonQuizAttempt.findMany({
          where: {
            userId: session.userId,
            lesson: { module: { course: { level: { in: lowerLevels } } } },
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            lesson: {
              select: {
                title: true,
                order: true,
                module: { select: { course: { select: { level: true } } } },
              },
            },
          },
        }),
      ]);

      const diagCandidates: RetrievalItem[] = [];
      for (const m of diagMemories) {
        const text = `[Past poydevor xotirasi · ${m.scopeKey}]: ${m.summary}`;
        diagCandidates.push({
          key: `diag-mem:${m.id}`,
          kind: 'DIAGNOSTIC_FOUNDATION',
          level: m.scopeKey.replace('GLOBAL:', ''),
          text,
          score: 35 + Math.round(m.priorityScore / 4) + this.scoreMatch(text, terms),
        });
      }
      for (const attempt of diagAttempts) {
        const answers = Array.isArray(attempt.answers) ? (attempt.answers as any[]) : [];
        const lvl = attempt.lesson?.module?.course?.level;
        for (const ans of answers) {
          if (ans && ans.isCorrect === false) {
            const text = `[Poydevor quiz xatosi · ${lvl} · ${attempt.lesson.title}]: "${String(
              ans.question || '',
            ).slice(0, 60)}" -> siz: ${ans.selectedAnswer || '?'}, toʻgʻri: ${
              ans.correctAnswer || '?'
            }`;
            diagCandidates.push({
              key: `diag-mistake:${attempt.id}:${String(ans.questionId || ans.question).slice(0, 20)}`,
              kind: 'DIAGNOSTIC_FOUNDATION',
              level: lvl,
              lessonOrder: attempt.lesson.order,
              lessonTitle: attempt.lesson.title,
              text,
              score: 30 + this.scoreMatch(text, terms),
            });
          }
        }
      }

      const { selected, tokensUsed } = this.packWithinBudget(
        diagCandidates,
        alreadySent,
        perCallMax,
      );
      await this.persistSessionRetrieval(
        session.id,
        tokensUsed,
        Array.from(alreadySent),
      );

      return {
        budgetExhausted: false,
        selectedLevel,
        realLevel,
        isChallengeMode,
        retrievalMode: 'DIAGNOSE_FOUNDATION',
        items: [],
        foundationDiagnostics: selected,
        retrievalTokens: tokensUsed,
        remainingSessionTokens: Math.max(0, budget.remainingTokens - tokensUsed),
        remainingToolCalls: Math.max(0, budget.remainingCalls - 1),
        notice: `Faqat pastki poydevor (${lowerLevels.join(', ')}) tashxisi. Suhbatni ${selectedLevel} dan pastga tushirmang!`,
      };
    }

    // PRIMARY retrieval: STRICTLY filtered to selectedLevel courses & GLOBAL:<selectedLevel> + GLOBAL:HABIT
    const strictCourseWhere = {
      isPublished: true,
      module: { course: { level: selectedLevel } },
    };

    const [coursesCountAtLevel, bunpouRows, kotobaRows, memories, attempts] =
      await Promise.all([
        this.prisma.course.count({
          where: { isPublished: true, level: selectedLevel },
        }),
        this.prisma.bunpouItem.findMany({
          where: {
            lesson: strictCourseWhere,
            ...searchOr(['title', 'structure', 'explanationUz']),
          },
          take: 10,
          include: { lesson: { select: { title: true, order: true } } },
        }),
        this.prisma.kotobaItem.findMany({
          where: {
            lesson: strictCourseWhere,
            ...searchOr(['word', 'furigana', 'romaji', 'meaningUz']),
          },
          take: 12,
          include: { lesson: { select: { title: true, order: true } } },
        }),
        this.prisma.aiLiveMemory.findMany({
          where: {
            userId: session.userId,
            status: 'ACTIVE',
            scopeKey: {
              in: ['GLOBAL:HABIT', `GLOBAL:${selectedLevel}`],
            },
          },
          orderBy: [{ priorityScore: 'desc' }, { lastSeenAt: 'desc' }],
          take: 10,
        }),
        this.prisma.userLessonQuizAttempt.findMany({
          where: {
            userId: session.userId,
            lesson: strictCourseWhere,
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: { lesson: { select: { title: true, order: true } } },
        }),
      ]);

    const candidates: RetrievalItem[] = [];

    for (const m of memories) {
      const text = `[Xotira ${m.category} (${m.scopeKey}), ${m.occurrenceCount}x]: ${m.summary}`;
      candidates.push({
        key: `mem:${m.id}`,
        kind: 'MEMORY',
        level: selectedLevel,
        text,
        score: 40 + Math.round(m.priorityScore / 4) + this.scoreMatch(text, terms),
      });
    }

    for (const b of bunpouRows) {
      const text = `[${selectedLevel}] ${b.lesson.title} · ${b.title}${
        b.structure ? ` [${b.structure}]` : ''
      }: ${b.explanationUz.slice(0, 140)}`;
      candidates.push({
        key: `bunpou:${b.id}`,
        kind: 'BUNPOU',
        level: selectedLevel,
        lessonOrder: b.lesson.order,
        lessonTitle: b.lesson.title,
        text,
        score: 30 + this.scoreMatch(text, terms),
      });
    }

    for (const k of kotobaRows) {
      const text = `[${selectedLevel}] ${k.word}${k.furigana ? `(${k.furigana})` : ''}: ${k.meaningUz}`;
      candidates.push({
        key: `kotoba:${k.id}`,
        kind: 'KOTOBA',
        level: selectedLevel,
        lessonOrder: k.lesson.order,
        lessonTitle: k.lesson.title,
        text,
        score: 25 + this.scoreMatch(text, terms),
      });
    }

    for (const attempt of attempts) {
      const answers = Array.isArray(attempt.answers) ? (attempt.answers as any[]) : [];
      for (const ans of answers) {
        if (ans && ans.isCorrect === false) {
          const text = `[${selectedLevel} Quiz] ${attempt.lesson.title}: "${String(
            ans.question || '',
          ).slice(0, 60)}" -> siz: ${ans.selectedAnswer || '?'}, toʻgʻri: ${
            ans.correctAnswer || '?'
          }`;
          candidates.push({
            key: `mistake:${attempt.id}:${String(ans.questionId || ans.question).slice(0, 20)}`,
            kind: 'MISTAKE',
            level: selectedLevel,
            lessonOrder: attempt.lesson.order,
            lessonTitle: attempt.lesson.title,
            text,
            score: 32 + this.scoreMatch(text, terms),
          });
        }
      }
    }

    const { selected, tokensUsed } = this.packWithinBudget(
      candidates,
      alreadySent,
      perCallMax,
    );

    await this.persistSessionRetrieval(
      session.id,
      tokensUsed,
      Array.from(alreadySent),
    );

    const primaryCurriculumAvailable = coursesCountAtLevel > 0;
    return {
      budgetExhausted: false,
      selectedLevel,
      realLevel,
      isChallengeMode,
      retrievalMode: 'PRIMARY',
      primaryCurriculumAvailable,
      items: selected,
      retrievalTokens: tokensUsed,
      remainingSessionTokens: Math.max(0, budget.remainingTokens - tokensUsed),
      remainingToolCalls: Math.max(0, budget.remainingCalls - 1),
      ...(primaryCurriculumAvailable
        ? {}
        : {
            notice: `MinnaUz bazasida hozircha ${selectedLevel} darslari yuklanmagan; ${selectedLevel} JLPT standarti boʻyicha oʻzingizning chuqur bilimingiz bilan davom eting (past darajaga tushmang).`,
          }),
    };
  }
}
