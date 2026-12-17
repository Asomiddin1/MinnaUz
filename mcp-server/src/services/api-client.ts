import axios, { AxiosInstance, AxiosError } from 'axios';
import { env } from '../config/env.js';
import type {
  CourseListItem,
  CourseDetail,
  LessonDetail,
  UserStatsDto,
  UserStudyPlanDto,
  UserSubscriptionDto,
  JlptTestSummary,
  JlptTestDetail,
  GlobalSearchResultItem,
  TranslateResultDto,
  KotobaItemDto,
  KanjiItemDto,
} from '../types/api.types.js';
import type { AuthenticatedUserClaims } from '../types/security.js';

export function resolveApiPath(path: string): string {
  let clean = path.startsWith('/') ? path.slice(1) : path;
  if (clean.startsWith('api/')) {
    clean = clean.slice(4);
  }
  return `/${clean}`;
}

export class MinnaUzApiClient {
  private readonly client: AxiosInstance;

  constructor(baseURL = env.MINNAUZ_API_URL, timeout = env.API_TIMEOUT_MS) {
    this.client = axios.create({
      baseURL,
      timeout,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });
  }

  private handleError(error: unknown, action: string): never {
    const isAxios =
      axios.isAxiosError(error) ||
      (error && typeof error === 'object' && ('isAxiosError' in error || 'response' in error || 'code' in error));

    if (isAxios) {
      const err = error as AxiosError<{ message?: string | string[]; statusCode?: number }>;
      const status = err.response?.status;
      const responseData = err.response?.data;
      const msg = Array.isArray(responseData?.message)
        ? responseData?.message.join(', ')
        : responseData?.message || err.message;

      if (status === 401) {
        throw new Error(`Authentication required for ${action}: ${msg}`);
      }
      if (status === 403) {
        throw new Error(`Access forbidden for ${action}: ${msg}`);
      }
      if (status === 404) {
        throw new Error(`Resource not found for ${action}`);
      }
      if (err.code === 'ECONNABORTED' || (err.message && err.message.includes('timeout'))) {
        throw new Error(`MinnaUz API timed out while attempting to ${action}. Please try again.`);
      }
      throw new Error(`MinnaUz API error during ${action} (${status || 'network'}): ${msg}`);
    }
    throw new Error(`Unexpected error during ${action}: ${String(error)}`);
  }

  private async fetchUserClaims(
    path: string,
    token: string,
    action: string
  ): Promise<AuthenticatedUserClaims> {
    try {
      const response = await this.client.get(resolveApiPath(path), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = response.data;
      return {
        id: data.id,
        email: data.email,
        fullName: data.fullName,
        role: data.role,
        isPro: Boolean(data.isPro || data.subscription),
        coins: data.coins,
        streakDays: data.streakDays,
      };
    } catch (error) {
      this.handleError(error, action);
    }
  }

  /**
   * Validates a Bearer token by querying /api/oauth/userinfo (falls back to /api/auth/me on 404).
   */
  async validateToken(token: string): Promise<AuthenticatedUserClaims> {
    try {
      return await this.fetchUserClaims('/oauth/userinfo', token, 'token validation');
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('Resource not found for token validation')
      ) {
        return this.fetchUserClaims('/auth/me', token, 'token validation');
      }
      throw error;
    }
  }

  // === USER ENDPOINTS ===
  async getMyProfile(token: string) {
    return this.fetchUserClaims('/auth/me', token, 'profile lookup');
  }

  async getMySubscription(token: string): Promise<UserSubscriptionDto> {
    try {
      const response = await this.client.get(resolveApiPath('/subscriptions/my-status'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = response.data;
      return {
        tier: data.subscription?.tier || 'FREE',
        status: data.subscription?.status || 'INACTIVE',
        startDate: data.subscription?.startDate,
        endDate: data.subscription?.endDate,
        daysRemaining: data.daysRemaining ?? 0,
        planName: data.plan?.name,
        isPro: Boolean(data.isPro),
      };
    } catch (error) {
      this.handleError(error, 'fetching user subscription');
    }
  }

  async getMyStats(token?: string): Promise<UserStatsDto> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await this.client.get(resolveApiPath('/courses/user/stats'), { headers });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching learning statistics');
    }
  }

  async getMyStudyPlan(token: string): Promise<UserStudyPlanDto> {
    try {
      const response = await this.client.get(resolveApiPath('/courses/user/study-plan'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching user study plan');
    }
  }

  // === COURSES & LESSONS ===
  async getCourses(token?: string): Promise<CourseListItem[]> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await this.client.get(resolveApiPath('/courses'), { headers });
      const list = response.data;
      return list.map((item: any) => ({
        id: item.id,
        title: item.title,
        slug: item.slug,
        description: item.description,
        level: item.level,
        coverImage: item.coverImage,
        modulesCount: item.modulesCount ?? item.modules?.length ?? 0,
        lessonsCount: item.lessonsCount ?? 0,
        ...(token ? { progressPercentage: item.progressPercentage ?? 0 } : {}),
      }));
    } catch (error) {
      this.handleError(error, 'fetching course list');
    }
  }

  async getCourseDetails(idOrSlug: string, token?: string): Promise<CourseDetail> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await this.client.get(resolveApiPath(`/courses/${idOrSlug}`), { headers });
      const c = response.data;
      return {
        id: c.id,
        title: c.title,
        slug: c.slug,
        description: c.description,
        level: c.level,
        coverImage: c.coverImage,
        modules: (c.modules || []).map((m: any) => ({
          id: m.id,
          title: m.title,
          description: m.description,
          order: m.order,
          lessons: (m.lessons || []).map((l: any) => ({
            id: l.id,
            title: l.title,
            japaneseTitle: l.japaneseTitle,
            slug: l.slug,
            order: l.order,
            isFree: l.isFree,
            ...(token ? { isCompleted: Boolean(l.isCompleted) } : {}),
          })),
        })),
        totalLessons: c.totalLessons,
        ...(token ? { completedLessons: c.completedLessons } : {}),
      };
    } catch (error) {
      this.handleError(error, `fetching course details for ${idOrSlug}`);
    }
  }

  async getLessonDetails(courseId: string, lessonId: string, token?: string): Promise<LessonDetail> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await this.client.get(resolveApiPath(`/courses/${courseId}/lessons/${lessonId}`), { headers });
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching lesson ${lessonId}`);
    }
  }

  // === VOCABULARY & KANJI ===
  async getAllVocab(token?: string): Promise<{ vocab: KotobaItemDto[]; totalCount: number; lockedWordCount?: number }> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await this.client.get(resolveApiPath('/courses/vocab/all'), { headers });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching vocabulary list');
    }
  }

  async getVocabStats(token: string): Promise<{ total: number; mastered: number; learning: number; notStarted: number }> {
    try {
      const response = await this.client.get(resolveApiPath('/courses/vocab/stats'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching vocabulary statistics');
    }
  }

  async getAllKanji(token?: string): Promise<{ kanji: KanjiItemDto[]; totalCount: number; lockedKanjiCount?: number }> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await this.client.get(resolveApiPath('/courses/kanji/all'), { headers });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching kanji list');
    }
  }

  async getAllGrammar(token?: string): Promise<{ grammar: any[]; totalCount: number; lockedGrammarCount?: number }> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await this.client.get(resolveApiPath('/courses/grammar/all'), { headers });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching grammar list');
    }
  }

  async getKanjiStats(token: string): Promise<{ total: number; mastered: number; learning: number; notStarted: number }> {
    try {
      const response = await this.client.get(resolveApiPath('/courses/kanji/stats'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching kanji statistics');
    }
  }

  // === SEARCH & TRANSLATION ===
  async search(query: string): Promise<GlobalSearchResultItem> {
    try {
      const response = await this.client.get(resolveApiPath('/search'), {
        params: { q: query },
      });
      const data = response.data?.results || {};
      return {
        courses: data.courses || [],
        lessons: data.lessons || [],
        vocab: data.vocab || [],
        kanji: data.kanji || [],
        grammar: data.grammar || [],
        tests: data.tests || [],
      };
    } catch (error) {
      this.handleError(error, `searching for "${query}"`);
    }
  }

  async translate(text: string, direction: 'ja-uz' | 'uz-ja'): Promise<TranslateResultDto> {
    try {
      const response = await this.client.post(resolveApiPath('/ai/translate'), { text, direction });
      return response.data;
    } catch (error) {
      this.handleError(error, 'translating text');
    }
  }

  // === JLPT TESTS ===
  async getAvailableTests(level?: string, category?: string, token?: string): Promise<JlptTestSummary[]> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const params: Record<string, string> = {};
      if (level) params.level = level;
      if (category) params.category = category;

      const response = await this.client.get(resolveApiPath('/tests'), { headers, params });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching JLPT tests');
    }
  }

  async getTestDetails(slugOrId: string, token?: string): Promise<JlptTestDetail> {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await this.client.get(resolveApiPath(`/tests/${slugOrId}`), { headers });
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching test details for ${slugOrId}`);
    }
  }

  async getTestResults(resultId: string, token: string) {
    try {
      const response = await this.client.get(resolveApiPath(`/tests/results/${resultId}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching test results for ${resultId}`);
    }
  }

  async getTestHistory(limit = 10, token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/tests/history'), {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching test history');
    }
  }

  async getTestStats(token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/tests/stats'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching test statistics');
    }
  }

  async submitTestAnswers(
    testId: string,
    dto: { answers: Array<{ questionId: string; selectedAnswer: string }>; timeSpentSeconds?: number },
    token: string
  ) {
    try {
      const response = await this.client.post(resolveApiPath(`/tests/${testId}/submit`), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `submitting answers for test ${testId}`);
    }
  }

  // === USER COINS, INVENTORY & TIER 2 WRITES ===
  async getCoinsAndInventory(token: string) {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [balance, history, inventory] = await Promise.all([
        this.client.get(resolveApiPath('/coins/balance'), { headers }),
        this.client.get(resolveApiPath('/coins/history'), { headers }),
        this.client.get(resolveApiPath('/shop/inventory'), { headers }),
      ]);
      return {
        balance: balance.data,
        recentTransactions: Array.isArray(history.data) ? history.data.slice(0, 20) : history.data,
        inventory: inventory.data,
      };
    } catch (error) {
      this.handleError(error, 'fetching coins and inventory');
    }
  }

  async updateLessonProgress(
    courseId: string,
    lessonId: string,
    dto: { completedSections?: string[]; lastSection?: string },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/courses/${courseId}/lessons/${lessonId}/progress`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `updating lesson progress for ${lessonId}`);
    }
  }

  async submitLessonQuiz(
    courseId: string,
    lessonId: string,
    dto: {
      answers: Array<{ questionId: string; selectedAnswer: string }>;
      idempotencyKey?: string;
    },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/courses/${courseId}/lessons/${lessonId}/renshuu/submit`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `submitting quiz for lesson ${lessonId}`);
    }
  }

  async getLessonQuizAttempts(courseId: string, lessonId: string, token: string) {
    try {
      const response = await this.client.get(
        resolveApiPath(`/courses/${courseId}/lessons/${lessonId}/renshuu/attempts`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching quiz attempts for lesson ${lessonId}`);
    }
  }

  async logStudyTime(minutes: number, token: string) {
    try {
      const response = await this.client.post(
        resolveApiPath('/courses/user/study-time'),
        { minutes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, 'logging study time');
    }
  }

  async saveStudyPlan(
    dto: {
      targetLevel?: string;
      weeklyGoalHours?: number;
      dailyMinutes?: number;
      targetMonths?: number;
    },
    token: string
  ) {
    try {
      const response = await this.client.post(resolveApiPath('/courses/user/study-plan'), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'saving study plan');
    }
  }

  async manageVocabFlashcard(
    action: 'set' | 'remove',
    kotobaId: string,
    status: 'LEARNING' | 'MASTERED' | undefined,
    token: string
  ) {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      if (action === 'remove') {
        const response = await this.client.delete(
          resolveApiPath(`/courses/vocab/flashcards/${kotobaId}`),
          { headers }
        );
        return response.data;
      }
      const response = await this.client.post(
        resolveApiPath('/courses/vocab/flashcards'),
        { kotobaId, status },
        { headers }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `managing vocab flashcard ${kotobaId}`);
    }
  }

  async manageKanjiFlashcard(
    action: 'set' | 'remove',
    kanjiId: string,
    status: 'LEARNING' | 'MASTERED' | undefined,
    token: string
  ) {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      if (action === 'remove') {
        const response = await this.client.delete(
          resolveApiPath(`/courses/kanji/flashcards/${kanjiId}`),
          { headers }
        );
        return response.data;
      }
      const response = await this.client.post(
        resolveApiPath('/courses/kanji/flashcards'),
        { kanjiId, status },
        { headers }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `managing kanji flashcard ${kanjiId}`);
    }
  }

  async claimDailyCheckin(token: string) {
    try {
      const response = await this.client.post(
        resolveApiPath('/coins/daily-checkin'),
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, 'claiming daily check-in');
    }
  }

  // === TIER 3: TEACHER PORTAL ===
  async getTeacherStats(token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/teacher/stats'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching teacher stats');
    }
  }

  async getTeacherStudents(courseId: string | undefined, search: string | undefined, token: string) {
    try {
      const params: Record<string, string> = {};
      if (courseId) params.courseId = courseId;
      if (search) params.search = search;
      const response = await this.client.get(resolveApiPath('/teacher/students'), {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching teacher students');
    }
  }

  async getTeacherStudentDetail(studentId: string, token: string) {
    try {
      const response = await this.client.get(
        resolveApiPath(`/teacher/students/${studentId}`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching student detail for ${studentId}`);
    }
  }

  async getTeacherAnalytics(token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/teacher/analytics'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching teacher analytics');
    }
  }

  async getTeacherGroups(token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/teacher/groups'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching teacher groups');
    }
  }

  async createTeacherGroup(
    dto: { name: string; description?: string; courseId?: string },
    token: string
  ) {
    try {
      const response = await this.client.post(resolveApiPath('/teacher/groups'), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'creating teacher group');
    }
  }

  async getTeacherCourses(token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/teacher/courses'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching teacher courses');
    }
  }

  async sendTeacherFeedback(
    dto: {
      studentId: string;
      courseId?: string;
      lessonId?: string;
      title?: string;
      comment: string;
      rating?: number;
    },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath('/teacher/students/feedback'),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, 'sending student feedback');
    }
  }

  async sendTeacherAnnouncement(
    dto: { courseId: string; title: string; message: string },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath('/teacher/announcements'),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, 'sending course announcement');
    }
  }

  // === TIER 4: SUPER ADMIN ===
  async adminGetPlatformAnalytics(token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/admin/mcp/analytics'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching platform analytics');
    }
  }

  async adminGetAuditLogs(limit: number, action: string | undefined, token: string) {
    try {
      const params: Record<string, string | number> = { limit };
      if (action) params.action = action;
      const response = await this.client.get(resolveApiPath('/admin/mcp/audit-logs'), {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'fetching audit logs');
    }
  }

  async adminListUsers(
    query: { search?: string; role?: string; page?: number; limit?: number },
    token: string
  ) {
    try {
      const response = await this.client.get(resolveApiPath('/admin/users'), {
        headers: { Authorization: `Bearer ${token}` },
        params: query,
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'listing users');
    }
  }

  async adminUpdateUser(
    id: string,
    dto: { fullName?: string; role?: string; isVerified?: boolean },
    token: string
  ) {
    try {
      const response = await this.client.patch(resolveApiPath(`/admin/users/${id}`), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `updating user ${id}`);
    }
  }

  async adminListVouchers(token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/admin/mcp/vouchers'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'listing vouchers');
    }
  }

  async adminCreateVoucher(
    dto: {
      code: string;
      discountPercent?: number;
      bonusCoins?: number;
      maxUses?: number;
      expiresAt?: string;
    },
    token: string
  ) {
    try {
      const response = await this.client.post(resolveApiPath('/admin/mcp/vouchers'), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'creating voucher');
    }
  }

  async adminUpdateVoucher(
    id: string,
    dto: {
      discountPercent?: number | null;
      bonusCoins?: number | null;
      maxUses?: number;
      expiresAt?: string | null;
    },
    token: string
  ) {
    try {
      const response = await this.client.patch(resolveApiPath(`/admin/mcp/vouchers/${id}`), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `updating voucher ${id}`);
    }
  }

  async adminListUserCoinTransactions(userId: string, limit: number, token: string) {
    try {
      const response = await this.client.get(
        resolveApiPath(`/admin/mcp/users/${userId}/coin-transactions`),
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { limit },
        }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `listing coin transactions for user ${userId}`);
    }
  }

  async adminAdjustUserCoins(
    dto: { userId: string; delta: number; reason: string },
    token: string
  ) {
    try {
      const response = await this.client.post(resolveApiPath('/admin/mcp/coins/adjust'), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `adjusting coins for user ${dto.userId}`);
    }
  }

  async adminGrantSubscription(
    dto: { userId: string; planId?: string; tier?: string; durationDays?: number; notes?: string },
    token: string
  ) {
    try {
      const response = await this.client.post(resolveApiPath('/admin/subscriptions/grant'), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `granting subscription to ${dto.userId}`);
    }
  }

  // === TIER 4: ADMIN COURSE AUTHORING ===
  async adminListCourses(token: string) {
    try {
      const response = await this.client.get(resolveApiPath('/admin/courses'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'listing admin courses');
    }
  }

  async adminGetCourse(courseId: string, token: string) {
    try {
      const response = await this.client.get(resolveApiPath(`/admin/courses/${courseId}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching admin course ${courseId}`);
    }
  }

  async adminCreateCourse(dto: Record<string, unknown>, token: string) {
    try {
      const response = await this.client.post(resolveApiPath('/admin/courses'), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'creating course');
    }
  }

  async adminUpdateCourse(courseId: string, dto: Record<string, unknown>, token: string) {
    try {
      const response = await this.client.patch(resolveApiPath(`/admin/courses/${courseId}`), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `updating course ${courseId}`);
    }
  }

  async adminDeleteCourse(courseId: string, token: string) {
    try {
      const response = await this.client.delete(resolveApiPath(`/admin/courses/${courseId}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `deleting course ${courseId}`);
    }
  }

  async adminCreateModule(courseId: string, dto: Record<string, unknown>, token: string) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/courses/${courseId}/modules`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `creating module in course ${courseId}`);
    }
  }

  async adminUpdateModule(
    courseId: string,
    moduleId: string,
    dto: Record<string, unknown>,
    token: string
  ) {
    try {
      const response = await this.client.patch(
        resolveApiPath(`/admin/courses/${courseId}/modules/${moduleId}`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `updating module ${moduleId}`);
    }
  }

  async adminDeleteModule(courseId: string, moduleId: string, token: string) {
    try {
      const response = await this.client.delete(
        resolveApiPath(`/admin/courses/${courseId}/modules/${moduleId}`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `deleting module ${moduleId}`);
    }
  }

  async adminCreateLesson(
    courseId: string,
    moduleId: string,
    dto: Record<string, unknown>,
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/courses/${courseId}/modules/${moduleId}/lessons`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `creating lesson in module ${moduleId}`);
    }
  }

  async adminUpdateLesson(
    courseId: string,
    lessonId: string,
    dto: Record<string, unknown>,
    token: string
  ) {
    try {
      const response = await this.client.patch(
        resolveApiPath(`/admin/courses/${courseId}/lessons/${lessonId}`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `updating lesson ${lessonId}`);
    }
  }

  async adminDeleteLesson(courseId: string, lessonId: string, token: string) {
    try {
      const response = await this.client.delete(
        resolveApiPath(`/admin/courses/${courseId}/lessons/${lessonId}`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `deleting lesson ${lessonId}`);
    }
  }

  async adminGetLessonContent(courseId: string, lessonId: string, token: string) {
    try {
      const response = await this.client.get(
        resolveApiPath(`/admin/courses/${courseId}/lessons/${lessonId}/content`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching content for lesson ${lessonId}`);
    }
  }

  async adminBulkSaveLessonContent(
    courseId: string,
    lessonId: string,
    dto: Record<string, unknown>,
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/courses/${courseId}/lessons/${lessonId}/content/bulk`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `saving bulk content for lesson ${lessonId}`);
    }
  }

  async adminSaveContentItem(
    courseId: string,
    lessonId: string,
    type: 'kotoba' | 'bunpou' | 'kanji' | 'renshuu' | 'reviews',
    data: Record<string, unknown>,
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/courses/${courseId}/lessons/${lessonId}/${type}`),
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `saving ${type} item for lesson ${lessonId}`);
    }
  }

  async adminDeleteContentItem(
    courseId: string,
    lessonId: string,
    type: 'kotoba' | 'bunpou' | 'kanji' | 'renshuu' | 'reviews',
    id: string,
    token: string
  ) {
    try {
      const response = await this.client.delete(
        resolveApiPath(`/admin/courses/${courseId}/lessons/${lessonId}/${type}/${id}`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `deleting ${type} item ${id}`);
    }
  }

  // === Admin Tests API ===
  async adminListTests(
    token: string,
    params?: { level?: string; category?: string; search?: string; published?: boolean }
  ) {
    try {
      const response = await this.client.get(resolveApiPath('/admin/tests'), {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          ...(params?.level ? { level: params.level } : {}),
          ...(params?.category ? { category: params.category } : {}),
          ...(params?.search ? { search: params.search } : {}),
          ...(params?.published !== undefined
            ? { isPublished: String(params.published) }
            : {}),
        },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'listing tests');
    }
  }

  async adminGetTest(testId: string, token: string) {
    try {
      const response = await this.client.get(resolveApiPath(`/admin/tests/${testId}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching test ${testId}`);
    }
  }

  async adminCreateTest(dto: Record<string, unknown>, token: string) {
    try {
      const response = await this.client.post(resolveApiPath('/admin/tests'), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, 'creating test');
    }
  }

  async adminUpdateTest(testId: string, dto: Record<string, unknown>, token: string) {
    try {
      const response = await this.client.put(resolveApiPath(`/admin/tests/${testId}`), dto, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `updating test ${testId}`);
    }
  }

  async adminDuplicateTest(testId: string, token: string) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/tests/${testId}/duplicate`),
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `duplicating test ${testId}`);
    }
  }

  async adminDeleteTest(testId: string, token: string) {
    try {
      const response = await this.client.delete(resolveApiPath(`/admin/tests/${testId}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      this.handleError(error, `deleting test ${testId}`);
    }
  }

  async adminAddQuestion(testId: string, dto: Record<string, unknown>, token: string) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/tests/${testId}/questions`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `adding question to test ${testId}`);
    }
  }

  async adminBulkSaveTestQuestions(
    testId: string,
    dto: Record<string, unknown>,
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/tests/${testId}/questions/bulk`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `bulk saving questions for test ${testId}`);
    }
  }

  async adminUpdateQuestion(
    questionId: string,
    dto: Record<string, unknown>,
    token: string
  ) {
    try {
      const response = await this.client.put(
        resolveApiPath(`/admin/tests/questions/${questionId}`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `updating test question ${questionId}`);
    }
  }

  async adminDeleteQuestion(questionId: string, token: string) {
    try {
      const response = await this.client.delete(
        resolveApiPath(`/admin/tests/questions/${questionId}`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `deleting test question ${questionId}`);
    }
  }

  async adminUploadTestImage(
    dto: {
      filename: string;
      base64Data?: string;
      sourceUrl?: string;
      mimeType?: string;
      importSessionId?: string;
      expectedSha256?: string;
      expectedByteSize?: number;
      expectedWidth?: number;
      expectedHeight?: number;
      sourceKind?: 'original_attachment' | 'original_url' | 'preview';
      allowSmallImage?: boolean;
    },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath('/upload/image-from-source'),
        dto,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: Math.max(env.API_TIMEOUT_MS, 30_000),
        }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `uploading test image ${dto.filename}`);
    }
  }

  async adminCreateImageUploadTickets(
    dto: {
      importSessionId: string;
      files: Array<{ filename: string; mimetype: string; size: number }>;
    },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath('/upload/test-image-tickets'),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `creating image upload tickets for session ${dto.importSessionId}`);
    }
  }

  async adminCompleteImageTicket(
    dto: { fileId: string; importSessionId?: string },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath('/upload/test-image-tickets/complete'),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `completing image upload ${dto.fileId}`);
    }
  }

  async adminGetTestImportStatus(testId: string, sessionId: string | undefined, token: string) {
    try {
      const response = await this.client.get(
        resolveApiPath(`/admin/tests/${testId}/import-status`),
        {
          headers: { Authorization: `Bearer ${token}` },
          params: sessionId ? { sessionId } : undefined,
        }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `fetching import status for test ${testId}`);
    }
  }

  async adminStartTestImportSession(
    testId: string,
    dto: { mode?: 'merge' | 'replace'; totalBatches?: number; expectedQuestions?: number },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/tests/${testId}/import-sessions`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `starting import session for test ${testId}`);
    }
  }

  async adminStageTestImportBatch(
    testId: string,
    sessionId: string,
    dto: { batchNumber: number; questions: unknown[] },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/tests/${testId}/import-sessions/${sessionId}/batches`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `staging batch ${dto.batchNumber} for session ${sessionId}`);
    }
  }

  async adminValidateImportSession(testId: string, sessionId: string, token: string) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/tests/${testId}/import-sessions/${sessionId}/validate`),
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `validating import session ${sessionId}`);
    }
  }

  async adminCommitImportSession(
    testId: string,
    sessionId: string,
    dto: { approveUnverifiedImport?: boolean },
    token: string
  ) {
    try {
      const response = await this.client.post(
        resolveApiPath(`/admin/tests/${testId}/import-sessions/${sessionId}/commit`),
        dto,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `committing import session ${sessionId}`);
    }
  }

  async adminCancelImportSession(testId: string, sessionId: string, token: string) {
    try {
      const response = await this.client.delete(
        resolveApiPath(`/admin/tests/${testId}/import-sessions/${sessionId}`),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `cancelling import session ${sessionId}`);
    }
  }
}
