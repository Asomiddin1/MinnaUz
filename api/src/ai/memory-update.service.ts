import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { validateLiveLevel } from './ai-live.config';

export interface CandidateMemoryNote {
  category: string;
  target: string;
  summary: string;
  evidenceQuote: string;
}

export interface ResolvedTargetCandidate {
  category: string;
  target: string;
  evidenceQuote: string;
}

export interface MemoryUpdateOutcome {
  savedCount: number;
  updatedCount: number;
  skippedUnverifiedCount: number;
  resolvedCount: number;
  progressedMasteryCount: number;
}

@Injectable()
export class MemoryUpdateService {
  private readonly logger = new Logger(MemoryUpdateService.name);

  constructor(private readonly prisma: PrismaService) {}

  normalizeCategory(category?: string): string {
    return String(category || 'VOCAB_NOTE')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, '_')
      .slice(0, 24);
  }

  normalizeMemoryKey(category: string, target: string): string {
    const cleanCat = this.normalizeCategory(category);
    const cleanTarget = String(target || '')
      .trim()
      .toLowerCase()
      .replace(/[\s\-.,!?;:()「」『』]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48);

    return `${cleanCat}:${cleanTarget || 'general'}`;
  }

  buildScopeKey(
    tutorScope: string,
    lessonId?: string | null,
    level?: string | null,
    category?: string | null,
  ): {
    scope: 'GLOBAL' | 'LESSON';
    scopeKey: string;
  } {
    if (tutorScope === 'LESSON_STRICT' && lessonId && lessonId.trim()) {
      return {
        scope: 'LESSON',
        scopeKey: `LESSON:${lessonId.trim()}`,
      };
    }

    const cleanCat = this.normalizeCategory(category || '');
    if (cleanCat === 'HABIT') {
      return {
        scope: 'GLOBAL',
        scopeKey: 'GLOBAL:HABIT',
      };
    }

    const validLevel = validateLiveLevel(level) || 'N5';
    return {
      scope: 'GLOBAL',
      scopeKey: `GLOBAL:${validLevel}`,
    };
  }

  /**
   * Anti-hallucination Evidence Gate:
   * Only accepts memory candidates backed by actual text from user's transcript turns
   * or recorded lesson quiz mistakes.
   */
  verifyEvidenceAgainstCorpus(
    evidenceQuote: string,
    userTranscriptCorpus: string,
    quizMistakeCorpus: string,
  ): boolean {
    const quote = String(evidenceQuote || '').trim().toLowerCase();
    if (!quote || quote.length < 2) return false;

    const combined = `${userTranscriptCorpus}\n${quizMistakeCorpus}`.toLowerCase();
    if (combined.includes(quote)) return true;

    const tokens = quote
      .split(/[\s,.;:!?「」『』]+/)
      .map((t) => t.trim())
      .filter(
        (t) =>
          t.length >= 3 ||
          /[\u3040-\u30ff\u4e00-\u9faf]{2,}/.test(t),
      );

    if (tokens.length === 0) return false;
    const matched = tokens.filter((t) => combined.includes(t));
    return matched.length >= Math.max(1, Math.ceil(tokens.length * 0.5));
  }

  async processSessionOutcome(params: {
    sessionId: string;
    userId: string;
    tutorScope: string;
    level?: string | null;
    lessonId?: string | null;
    transcript: { role: 'user' | 'model'; text: string }[];
    candidates: CandidateMemoryNote[];
    resolvedTargets?: ResolvedTargetCandidate[];
  }): Promise<MemoryUpdateOutcome> {
    const userTurns = (params.transcript || []).filter(
      (t) => t.role === 'user' && t.text.trim().length > 0,
    );

    if (userTurns.length === 0) {
      return {
        savedCount: 0,
        updatedCount: 0,
        skippedUnverifiedCount: 0,
        resolvedCount: 0,
        progressedMasteryCount: 0,
      };
    }

    const userCorpus = userTurns.map((t) => t.text.trim()).join('\n');

    const quizAttempts = await this.prisma.userLessonQuizAttempt.findMany({
      where: {
        userId: params.userId,
        ...(params.tutorScope === 'LESSON_STRICT' && params.lessonId
          ? { lessonId: params.lessonId }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 4,
      select: { answers: true },
    });

    const quizMistakeChunks: string[] = [];
    for (const attempt of quizAttempts) {
      const answers = Array.isArray(attempt.answers) ? (attempt.answers as any[]) : [];
      for (const ans of answers) {
        if (ans && ans.isCorrect === false) {
          quizMistakeChunks.push(
            `${ans.question || ''} ${ans.selectedAnswer || ''} ${ans.correctAnswer || ''}`,
          );
        }
      }
    }
    const quizCorpus = quizMistakeChunks.join('\n');

    let savedCount = 0;
    let updatedCount = 0;
    let skippedUnverifiedCount = 0;
    let resolvedCount = 0;
    let progressedMasteryCount = 0;

    // 1. Verify and deduplicate/upsert new weakness or observation candidates
    for (const cand of (params.candidates || []).slice(0, 4)) {
      if (!cand?.summary || !cand?.target) {
        skippedUnverifiedCount += 1;
        continue;
      }

      const verified = this.verifyEvidenceAgainstCorpus(
        cand.evidenceQuote,
        userCorpus,
        quizCorpus,
      );
      if (!verified) {
        skippedUnverifiedCount += 1;
        continue;
      }

      const category = this.normalizeCategory(cand.category);
      const { scope, scopeKey } = this.buildScopeKey(
        params.tutorScope,
        params.lessonId,
        params.level,
        category,
      );
      const memoryKey = this.normalizeMemoryKey(category, cand.target);

      try {
        const existing = await this.prisma.aiLiveMemory.findUnique({
          where: {
            userId_scopeKey_memoryKey: {
              userId: params.userId,
              scopeKey,
              memoryKey,
            },
          },
        });

        if (existing) {
          await this.prisma.aiLiveMemory.update({
            where: { id: existing.id },
            data: {
              summary: cand.summary.trim().slice(0, 300),
              occurrenceCount: { increment: 1 },
              correctStreak: 0,
              priorityScore: Math.min(100, existing.priorityScore + 12),
              status: 'ACTIVE',
              verifiedByEvidence: true,
              sourceSessionId: params.sessionId,
              lastSeenAt: new Date(),
            },
          });
          updatedCount += 1;
        } else {
          await this.prisma.aiLiveMemory.create({
            data: {
              userId: params.userId,
              scopeKey,
              scope,
              lessonId: scope === 'LESSON' ? params.lessonId || null : null,
              memoryKey,
              category,
              summary: cand.summary.trim().slice(0, 300),
              sourceSessionId: params.sessionId,
              occurrenceCount: 1,
              correctStreak: 0,
              requiredMasteryStreak: 3,
              priorityScore: 55,
              status: 'ACTIVE',
              verifiedByEvidence: true,
              lastSeenAt: new Date(),
            },
          });
          savedCount += 1;
        }
      } catch (err) {
        this.logger.warn(`Failed to upsert memory ${memoryKey}`, err);
      }
    }

    // 2. Scope-specific exact resolution (exact scopeKey + memoryKey, never wildcards)
    for (const resItem of (params.resolvedTargets || []).slice(0, 4)) {
      if (!resItem?.target || !resItem?.category || !resItem?.evidenceQuote) continue;
      if (!this.verifyEvidenceAgainstCorpus(resItem.evidenceQuote, userCorpus, '')) {
        continue;
      }

      const category = this.normalizeCategory(resItem.category);
      const { scopeKey } = this.buildScopeKey(
        params.tutorScope,
        params.lessonId,
        params.level,
        category,
      );
      const memoryKey = this.normalizeMemoryKey(category, resItem.target);

      const mem = await this.prisma.aiLiveMemory.findUnique({
        where: {
          userId_scopeKey_memoryKey: {
            userId: params.userId,
            scopeKey,
            memoryKey,
          },
        },
      });

      if (!mem || mem.status !== 'ACTIVE') continue;
      if (mem.lastConfirmedSessionId === params.sessionId) continue;

      const nextStreak = mem.correctStreak + 1;
      const shouldResolve = nextStreak >= mem.requiredMasteryStreak;

      await this.prisma.aiLiveMemory.update({
        where: { id: mem.id },
        data: {
          correctStreak: nextStreak,
          lastConfirmedSessionId: params.sessionId,
          priorityScore: Math.max(15, mem.priorityScore - 10),
          status: shouldResolve ? 'RESOLVED' : 'ACTIVE',
        },
      });

      if (shouldResolve) resolvedCount += 1;
      else progressedMasteryCount += 1;
    }

    return {
      savedCount,
      updatedCount,
      skippedUnverifiedCount,
      resolvedCount,
      progressedMasteryCount,
    };
  }
}
