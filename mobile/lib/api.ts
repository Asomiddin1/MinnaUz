import Constants from 'expo-constants';

function normalizeBaseUrl(raw: string): string {
  const clean = raw.trim().replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
}

function resolveApiUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;

  if (envUrl) {
    return normalizeBaseUrl(envUrl);
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (
      Constants as {
        manifest2?: { extra?: { expoClient?: { hostUri?: string } } };
      }
    ).manifest2?.extra?.expoClient?.hostUri;

  // Metro host is where the API generally lives during local development
  // (e.g. 192.168.1.28:8081 -> http://192.168.1.28:3001/api).
  const host = hostUri?.split(':')[0];

  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:3001/api`;
  }

  return 'http://localhost:3001/api';
}

export const API_URL = resolveApiUrl();
export const API_ORIGIN = API_URL.replace(/\/api$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Kutilmagan xatolik yuz berdi. Qayta urinib koʻring.';
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: unknown };

    if (Array.isArray(data?.message)) {
      return data.message.join(' ');
    }

    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
  } catch {
    // Response body is not JSON.
  }

  return `Server xatosi (${response.status})`;
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE' | 'PATCH';
  body?: unknown;
  token?: string | null;
  timeoutMs?: number;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 15000);
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body
        ? isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body)
        : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError(await parseErrorMessage(response), response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if ((error as Error)?.name === 'AbortError') {
      throw new ApiError('Server javobi kechikdi. Qayta urinib koʻring.', 0);
    }

    console.warn(`[api] ${API_URL}${path}`, error);
    throw new ApiError('Serverga ulanib boʻlmadi. Internet aloqasini tekshiring.', 0);
  } finally {
    clearTimeout(timeout);
  }
}

export type AuthUser = {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  googleAvatarUrl?: string | null;
  avatarFrame?: string | null;
  coins?: number;
  role: string;
  isVerified?: boolean;
  isPro?: boolean;
  deviceId?: string;
};

export type AuthDevice = {
  id?: string;
  deviceId: string;
  deviceName: string;
  os: string;
  browser: string;
  ipAddress: string;
  lastActiveAt: string;
  createdAt?: string;
  isCurrent?: boolean;
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  needsOnboarding?: boolean;
  user: AuthUser;
  device?: AuthDevice;
};

export type SendOtpResponse = {
  success: boolean;
  message: string;
  expiresInSeconds: number;
  devCode?: string;
};

export type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
};

export type UserStudyPlan = {
  targetLevel: 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | 'OTHER';
  weeklyGoalHours: number;
  dailyMinutes: number;
  targetMonths: number;
  isConfigured: boolean;
  japanReason?: string | null;
  learningGoal?: string | null;
  currentLevel?: string | null;
  studyRhythm?: string | null;
  mainCourseId?: string | null;
  completedAt?: string | null;
};

export type WeeklyActivityDay = {
  day: string;
  date: string;
  minutes: number;
  height: string;
  active: boolean;
};

export type UserStudyTimeStats = {
  totalMinutes: number;
  totalHours: number;
  totalMinutesRemainder: number;
  todayMinutes: number;
  todayHours: number;
  todayMinutesRemainder: number;
  weeklyMinutes: number;
  weeklyGoalMinutes: number;
  weeklyProgressPercent: number;
  weeklyActivity: WeeklyActivityDay[];
};

export type ActiveCourseStats = {
  id: string;
  slug: string;
  title: string;
  level: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  nextLesson: {
    id: string;
    title: string;
    japaneseTitle?: string | null;
    order: number;
    summary?: string | null;
    category: string;
    progressPercent: number;
  } | null;
};

export type UserDashboardStats = {
  streakDays: number;
  wordsLearned: number;
  completedLessons: number;
  totalLessons: number;
  n5ProgressPercent: number;
  recentLessons: {
    id: string;
    title: string;
    japaneseTitle?: string;
    courseTitle: string;
    courseSlug: string;
    isCompleted: boolean;
    quizScore?: number | null;
  }[];
  activeCourse?: ActiveCourseStats | null;
  studyTime?: UserStudyTimeStats;
  studyPlan?: UserStudyPlan;
  activeDates?: number[];
};

export type JlptLevel = 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type JlptCategory = 'MOCK_EXAM' | 'VOCABULARY_KANJI' | 'GRAMMAR_READING' | 'LISTENING';

export interface JlptTestItem {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  level: JlptLevel;
  category: JlptCategory;
  durationMinutes: number;
  passingScore: number;
  totalScore: number;
  audioUrl?: string | null;
  order: number;
  isPublished: boolean;
  isPremium: boolean;
  questionCount: number;
  latestResult?: {
    id: string;
    score: number;
    percentage: number;
    isPassed: boolean;
    timeSpentSeconds: number;
    completedAt: string;
  } | null;
}

export interface JlptQuestionItem {
  id: string;
  section: string;
  mondaiTitle?: string | null;
  questionNumber: number;
  questionText: string;
  contextText?: string | null;
  imageUrl?: string | null;
  imageUrls?: string[];
  options: string[];
  points: number;
  order: number;
}

export interface JlptTestDetail extends Omit<JlptTestItem, 'questionCount'> {
  questions: JlptQuestionItem[];
}

export type JlptTestStats = {
  totalTestsTaken: number;
  passedCount: number;
  avgPercentage: number;
  totalQuestionsAnswered: number;
};

export interface EvaluatedAnswerItem {
  questionId: string;
  section: string;
  questionNumber: number;
  questionText: string;
  contextText?: string | null;
  imageUrl?: string | null;
  imageUrls?: string[];
  options: string[];
  selectedAnswer: string | null;
  correctAnswer: string;
  explanation?: string | null;
  whyWrong?: string | null;
  whyCorrect?: string | null;
  relatedRule?: string | null;
  isCorrect: boolean;
  points: number;
}

export interface TestSubmitResponse {
  resultId: string;
  testTitle: string;
  testSlug?: string;
  level?: JlptLevel;
  score: number;
  totalScore: number;
  passingScore?: number;
  percentage: number;
  isPassed: boolean;
  timeSpentSeconds: number;
  completedAt: string;
  coinsEarned?: number;
  answers: EvaluatedAnswerItem[];
}

export interface JlptUserTestHistoryItem {
  id: string;
  testId: string;
  testTitle: string;
  testSlug: string;
  level: JlptLevel;
  category: JlptCategory;
  score: number;
  totalScore: number;
  passingScore: number;
  percentage: number;
  isPassed: boolean;
  timeSpentSeconds: number;
  completedAt: string;
}

export type AvailableDiscountItem = {
  id: string;
  code: string;
  title: string;
  discountPercent: number;
  expiresAt?: string | null;
};

export type SubscriptionTier = 'FREE' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'LIFETIME';
export type SubscriptionStatus = 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'EXPIRED';
export type PaymentProvider = 'PAYME' | 'CLICK' | 'UZUM' | 'STRIPE' | 'ADMIN_MANUAL';

export type SubscriptionPlanItem = {
  id: string;
  tier: SubscriptionTier;
  name: string;
  nameRu?: string | null;
  priceUzs: number;
  durationDays: number;
  features: string[];
  popular: boolean;
  tag?: string | null;
  order: number;
  isActive?: boolean;
};

export type MySubscriptionResponse = {
  isPro: boolean;
  isPrivileged: boolean;
  subscription: {
    id: string;
    tier: string;
    status: string;
    startDate: string;
    endDate: string;
    daysRemaining: number;
    autoRenew: boolean;
    paymentMethod?: PaymentProvider;
    plan?: {
      id: string;
      name: string;
      nameRu?: string | null;
      tier: string;
      durationDays: number;
      priceUzs: number;
    } | null;
  } | null;
  availableDiscounts?: AvailableDiscountItem[];
};

export type UserCoinsState = {
  id: string;
  coins: number;
  streakDays: number;
  streakFrozen: boolean;
  avatarFrame?: string | null;
  claimedSocials?: string[];
  todayBonusClaimed?: boolean;
  activeBoost?: { active: boolean; expiresAt: string | null };
  vipMockTickets?: number;
  aiKaiwaExpiresAt?: string | null;
  proExpiresAt?: string | null;
  economy?: {
    cheapestItemCoins: number;
    dailyLadder: number[];
    monthlyBonus: number;
    socialReward: number;
    dailyQuestTotal: number;
    lessonReward: number;
    lessonPerfectBonus: number;
    kaiwaReward: number;
    testPassReward: number;
    testExcellentReward: number;
  };
};

export type UploadAvatarFile = {
  uri: string;
  name: string;
  type: string;
};

export type CourseListItem = {
  id: string;
  title: string;
  slug: string;
  description?: string;
  level: 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | 'OTHER';
  coverImage?: string;
  totalLessons: number;
  totalModules: number;
  progress: number;
  isMain?: boolean;
};

export type CourseLessonSummary = {
  id: string;
  title: string;
  japaneseTitle?: string;
  slug?: string;
  order: number;
  summary?: string;
  videoUrl?: string | null;
  hasVideo?: boolean;
  status: 'COMPLETED' | 'CURRENT' | 'LOCKED' | 'AVAILABLE';
  isCompleted: boolean;
  isLocked?: boolean;
  lockReason?: string;
  isFree?: boolean;
  isProRequired?: boolean;
  quizScore?: number | null;
  completedSections: string[];
  counts: {
    kotobaItems: number;
    bunpouItems: number;
    kanjiItems: number;
    renshuuItems: number;
  };
};

export type CourseModuleDetails = {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: CourseLessonSummary[];
};

export type StageReviewQuestionItem = {
  id?: string;
  prompt: string;
  options: string[];
  correctAnswer?: string;
  explanation?: string | null;
  grammarRef?: string | null;
};

export type StageReviewItem = {
  id: string;
  courseId?: string;
  moduleId?: string | null;
  stageNumber: number;
  title: string;
  subtitle?: string | null;
  rewardCoins: number;
  passingPercent: number;
  questions: StageReviewQuestionItem[];
  order?: number;
  isPublished?: boolean;
};

export type CourseDetailsResponse = {
  id: string;
  title: string;
  slug: string;
  description?: string;
  level: 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | 'OTHER';
  coverImage?: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  modules: CourseModuleDetails[];
  stageReviews?: StageReviewItem[];
  passedStageNumbers?: number[];
};

export type StageReviewSubmitResponse = {
  attemptId: string;
  stageNumber: number;
  score: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  passingPercent: number;
  earnedCoins: number;
  alreadyProcessed?: boolean;
  answers: {
    questionIndex: number;
    prompt: string;
    options: string[];
    selectedAnswer: string | null;
    correctAnswer: string;
    isCorrect: boolean;
    explanation?: string | null;
    grammarRef?: string | null;
  }[];
};

export type DailyCheckinResponse = {
  alreadyClaimed: boolean;
  earnedCoins?: number;
  streakDays: number;
  coins: number;
  message: string;
};

export type KotobaItem = {
  id: string;
  lessonId: string;
  word: string;
  furigana?: string;
  romaji?: string;
  meaningUz: string;
  meaningRu?: string;
  meaningEn?: string;
  partOfSpeech?: string;
  audioUrl?: string;
  sampleSentence?: string;
  sampleSentenceUz?: string;
  order: number;
};

export type BunpouItem = {
  id: string;
  lessonId: string;
  title: string;
  structure?: string;
  explanationUz: string;
  explanationRu?: string;
  examples: { japanese: string; romaji?: string; uzbek: string; russian?: string }[];
  order: number;
};

export type KanjiItem = {
  id: string;
  lessonId: string;
  character: string;
  onyomi?: string;
  kunyomi?: string;
  meaningUz: string;
  meaningRu?: string;
  strokeCount?: number;
  strokeOrderData?: string;
  radical?: string;
  examples: { word: string; reading: string; meaning: string }[];
  order: number;
};

export type RenshuuItem = {
  id: string;
  lessonId: string;
  type: 'QUIZ' | 'AUDIO_LISTENING' | 'FILL_BLANK' | 'MATCHING';
  question: string;
  audioUrl?: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  order: number;
};

export type LessonReviewSectionItem = {
  id: string;
  lessonId: string;
  title: string;
  content: string;
  japaneseNote?: string | null;
  uzbekNote?: string | null;
  afterQuestionOrder: number;
  order: number;
  isPublished: boolean;
};

export type LessonQuizEvaluatedAnswer = {
  questionId: string;
  questionNumber?: number;
  type?: string;
  question: string;
  options: string[];
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  whyWrong?: string | null;
  whyCorrect?: string | null;
  relatedRule?: string | null;
  explanationUz?: string | null;
};

export type LessonQuizAttemptItem = {
  id: string;
  score: number;
  correctCount: number;
  totalCount: number;
  isPassed: boolean;
  answers: LessonQuizEvaluatedAnswer[];
  createdAt: string;
};

export type LessonQuizSubmitResponse = {
  attemptId: string;
  lessonId: string;
  score: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  perfect: boolean;
  passingScore: number;
  earnedCoins: number;
  alreadyProcessed?: boolean;
  isCompleted: boolean;
  answers: LessonQuizEvaluatedAnswer[];
  createdAt: string;
};

export type LessonDetailsResponse = {
  id: string;
  title: string;
  japaneseTitle?: string;
  slug?: string;
  order: number;
  videoUrl?: string;
  summary?: string;
  kaiwaScenario?: {
    topic?: string;
    partnerName?: string;
    goal?: string;
    sampleDialog?: { speaker: string; text: string; uz: string }[];
  };
  isLocked?: boolean;
  lockReason?: string;
  isProRequired?: boolean;
  module: {
    id: string;
    title: string;
    courseId: string;
    courseTitle: string;
    courseSlug: string;
  };
  navigation: {
    prevLesson: { id: string; title: string; order: number } | null;
    nextLesson: { id: string; title: string; order: number } | null;
  };
  content: {
    kotoba: KotobaItem[];
    bunpou: BunpouItem[];
    kanji: KanjiItem[];
    renshuu: RenshuuItem[];
    reviewSections?: LessonReviewSectionItem[];
  };
  userProgress: {
    completedSections: string[];
    lastSection?: string | null;
    quizScore?: number | null;
    isCompleted: boolean;
    completedAt?: string | null;
    lastStudiedAt?: string;
  };
  quizAttempts?: LessonQuizAttemptItem[];
};

export type KaiwaResponse = {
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
};

export type ExplainMistakeResponse = {
  whyWrong: string;
  whyCorrect: string;
  tip: string;
};

export const authApi = {
  sendOtp: (email: string) =>
    apiRequest<SendOtpResponse>('/auth/otp/send', {
      method: 'POST',
      body: { email },
    }),

  verifyOtp: (payload: { email: string; code: string; deviceName?: string }) =>
    apiRequest<AuthSession>('/auth/otp/verify', {
      method: 'POST',
      body: payload,
    }),

  googleAuth: (payload: { token: string; deviceName?: string }) =>
    apiRequest<AuthSession>('/auth/google', {
      method: 'POST',
      body: payload,
    }),

  me: (token: string) => apiRequest<AuthUser>('/auth/me', { token }),

  refresh: (refreshToken: string) =>
    apiRequest<RefreshResponse>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    }),

  logout: (token: string) =>
    apiRequest<{ success?: boolean; message?: string }>('/auth/logout', {
      method: 'POST',
      token,
    }),

  updateProfile: (token: string, payload: { fullName?: string }) =>
    apiRequest<AuthUser>('/auth/profile', {
      method: 'PATCH',
      token,
      body: payload,
    }),

  uploadAvatar: (token: string, file: UploadAvatarFile) => {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);

    return apiRequest<AuthUser>('/auth/avatar', {
      method: 'POST',
      token,
      body: formData,
      timeoutMs: 30000,
    });
  },

  selectGoogleAvatar: (token: string) =>
    apiRequest<AuthUser>('/auth/avatar/google', {
      method: 'POST',
      token,
    }),

  removeAvatar: (token: string) =>
    apiRequest<AuthUser>('/auth/avatar', {
      method: 'DELETE',
      token,
    }),

  getDevices: (token: string) => apiRequest<AuthDevice[]>('/auth/devices', { token }),

  revokeDevice: (token: string, deviceId: string) =>
    apiRequest<{ success: boolean; message: string }>(`/auth/devices/${deviceId}`, {
      method: 'DELETE',
      token,
    }),
};

export const profileApi = {
  getUserStats: (token: string) => apiRequest<UserDashboardStats>('/courses/user/stats', { token }),

  getTestStats: (token: string) => apiRequest<JlptTestStats>('/tests/stats', { token }),

  getMySubscription: (token: string) =>
    apiRequest<MySubscriptionResponse>('/subscriptions/my-status', { token }),

  getCoinsBalance: (token: string) => apiRequest<UserCoinsState>('/coins/balance', { token }),

  dailyCheckin: (token: string) =>
    apiRequest<DailyCheckinResponse>('/coins/daily-checkin', {
      method: 'POST',
      token,
    }),
};

export const coursesApi = {
  getCourses: (token: string) => apiRequest<CourseListItem[]>('/courses', { token }),

  getCourseDetails: (token: string, courseIdOrSlug: string) =>
    apiRequest<CourseDetailsResponse>(`/courses/${courseIdOrSlug}`, { token }),

  selectMainCourse: (token: string, courseId: string) =>
    apiRequest<{ studyPlan: UserStudyPlan }>('/courses/user/main-course', {
      method: 'POST',
      token,
      body: { courseId },
    }),

  submitStageReview: (
    token: string,
    courseId: string,
    stageNumber: number,
    data: {
      answers: { questionIndex: number; selectedAnswer: string }[];
      idempotencyKey?: string;
    }
  ) =>
    apiRequest<StageReviewSubmitResponse>(`/courses/${courseId}/stages/${stageNumber}/submit`, {
      method: 'POST',
      token,
      body: data,
    }),

  getLesson: (token: string, courseId: string, lessonId: string) =>
    apiRequest<LessonDetailsResponse>(`/courses/${courseId}/lessons/${lessonId}`, { token }),

  updateLessonProgress: (
    token: string,
    courseId: string,
    lessonId: string,
    data: { completedSections?: string[]; lastSection?: string }
  ) =>
    apiRequest<{ success: boolean; earnedCoins?: number; progress: unknown }>(
      `/courses/${courseId}/lessons/${lessonId}/progress`,
      {
        method: 'POST',
        token,
        body: data,
      }
    ),

  submitLessonQuiz: (
    token: string,
    courseId: string,
    lessonId: string,
    data: {
      answers: { questionId: string; selectedAnswer: string }[];
      idempotencyKey?: string;
    }
  ) =>
    apiRequest<LessonQuizSubmitResponse>(
      `/courses/${courseId}/lessons/${lessonId}/renshuu/submit`,
      {
        method: 'POST',
        token,
        body: data,
      }
    ),
};

export const aiApi = {
  sendKaiwaMessage: (
    token: string,
    data: {
      lessonId: string;
      lessonTitle?: string;
      topic?: string;
      goal?: string;
      partnerName?: string;
      kotobaWords?: string[];
      history: { sender: 'ai' | 'user'; japanese: string; romaji?: string; uzbek?: string }[];
      userMessage: string;
      step: number;
    }
  ) =>
    apiRequest<KaiwaResponse>('/ai/kaiwa', {
      method: 'POST',
      token,
      body: data,
      timeoutMs: 30000,
    }),

  explainMistake: (
    token: string,
    data: {
      question: string;
      userAnswer: string;
      correctAnswer: string;
      explanation?: string;
      level?: string;
    }
  ) =>
    apiRequest<ExplainMistakeResponse>('/ai/explain-mistake', {
      method: 'POST',
      token,
      body: data,
      timeoutMs: 30000,
    }),

  translate: (token: string, text: string, direction: 'ja-uz' | 'uz-ja') =>
    apiRequest<TranslateResponse>('/ai/translate', {
      method: 'POST',
      token,
      body: { text, direction },
      timeoutMs: 30000,
    }),

  generateDokkai: (token: string, data: { level: 'N5' | 'N4' | 'N3'; topic: string }) =>
    apiRequest<GeneratedDokkaiResponse>('/ai/generate-dokkai', {
      method: 'POST',
      token,
      body: data,
      timeoutMs: 45000,
    }),
};

export type FlashcardStatus = 'LEARNING' | 'MASTERED';
export type MediaCategory = 'PODCAST' | 'ANIME' | 'SONG';
export type SubtitleLanguage = 'JA' | 'UZ' | 'EN' | 'RU';

export interface MediaSubtitleCueWord {
  text: string;
  startTime: number;
  endTime: number;
}

export interface MediaSubtitleCue {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
  furiganaText?: string;
  romaji?: string;
  note?: string;
  words?: MediaSubtitleCueWord[];
}

export interface MediaSubtitleTrack {
  id: string;
  language: SubtitleLanguage;
  label: string;
  isDefault: boolean;
  cues: MediaSubtitleCue[];
}

export interface MediaVocabularyItem {
  id: string;
  word: string;
  reading?: string;
  romaji?: string;
  meaningUz: string;
  meaningEn?: string;
  meaningRu?: string;
  timestamp?: number;
  exampleSentence?: string;
}

export interface MediaVideoProgress {
  watchedSeconds: number;
  durationSeconds: number;
  progressPercent: number;
  isCompleted: boolean;
  shadowedCuesCount?: number;
  lastWatchedAt: string;
}

export interface MediaVideoItem {
  id: string;
  slug: string;
  category: MediaCategory;
  level: 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | 'OTHER';
  title: string;
  titleRu?: string | null;
  titleEn?: string | null;
  japaneseTitle?: string | null;
  description?: string | null;
  descriptionRu?: string | null;
  descriptionEn?: string | null;
  videoUrl: string;
  youtubeId?: string | null;
  thumbnailUrl?: string | null;
  durationSeconds: number;
  defaultSpeed?: number;
  shadowingPauseSeconds?: number;
  shadowingTip?: string | null;
  order: number;
  isFeatured: boolean;
  viewCount: number;
  availableLanguages: SubtitleLanguage[];
  cueCount: number;
  vocabularyCount: number;
  userProgress?: MediaVideoProgress | null;
  createdAt: string;
}

export interface PersonalVocabularyVideoRef {
  id: string;
  slug: string;
  title: string;
  level: string;
  category: MediaCategory;
  youtubeId?: string | null;
  thumbnailUrl?: string | null;
}

export interface PersonalVocabularyItem {
  id: string;
  userId: string;
  videoId?: string | null;
  word: string;
  baseForm?: string | null;
  reading?: string | null;
  romaji?: string | null;
  meaningUz: string;
  meaningRu?: string | null;
  meaningEn?: string | null;
  partOfSpeech?: string | null;
  exampleSentence?: string | null;
  exampleTranslationUz?: string | null;
  cueTimestamp?: number | null;
  status: FlashcardStatus;
  reviewCount: number;
  lastReviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  video?: PersonalVocabularyVideoRef | null;
}

export interface PersonalWordLookupResponse {
  word: string;
  baseForm: string;
  reading: string;
  romaji: string;
  meaningUz: string;
  meaningRu?: string;
  meaningEn?: string;
  partOfSpeech?: string;
  exampleTranslationUz?: string;
  source: 'course_dictionary' | 'groq_ai';
}

export interface PersonalVocabularyListResponse {
  items: PersonalVocabularyItem[];
  stats: {
    total: number;
    learning: number;
    mastered: number;
  };
}

export interface MediaVideoDetail extends Omit<MediaVideoItem, 'cueCount' | 'vocabularyCount'> {
  resolvedVideoUrl: string;
  vocabulary: MediaVocabularyItem[];
  personalVocabulary?: PersonalVocabularyItem[];
  subtitleTracks: MediaSubtitleTrack[];
  isPublished?: boolean;
  channelTitle?: string | null;
  channelId?: string | null;
  channelUrl?: string | null;
  publishedAt?: string | null;
  defaultAudioLanguage?: string | null;
  hasCaptions?: boolean;
}

export const videosApi = {
  getVideos: (
    token?: string | null,
    params?: {
      category?: 'ALL' | MediaCategory;
      level?: string;
      search?: string;
    }
  ) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'ALL') query.set('category', params.category);
    if (params?.level && params.level !== 'ALL') query.set('level', params.level);
    if (params?.search?.trim()) query.set('search', params.search.trim());
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<MediaVideoItem[]>(`/videos${qs}`, { token });
  },

  getVideo: (token: string | null | undefined, idOrSlug: string) =>
    apiRequest<MediaVideoDetail>(`/videos/${encodeURIComponent(idOrSlug)}`, { token }),

  saveProgress: (
    token: string,
    videoId: string,
    data: {
      watchedSeconds: number;
      durationSeconds?: number;
      isCompleted?: boolean;
      shadowedCuesCount?: number;
    }
  ) =>
    apiRequest<MediaVideoProgress>(`/videos/${videoId}/progress`, {
      method: 'POST',
      token,
      body: data,
    }),

  lookupWord: (
    token: string | null | undefined,
    data: {
      word: string;
      reading?: string;
      sentence?: string;
      translationHint?: string;
      level?: string;
    }
  ) =>
    apiRequest<PersonalWordLookupResponse>('/videos/vocabulary/lookup', {
      method: 'POST',
      token,
      body: data,
      timeoutMs: 25000,
    }),

  getMyVocabulary: (
    token: string,
    params?: {
      videoId?: string;
      status?: 'ALL' | FlashcardStatus;
      search?: string;
    }
  ) => {
    const query = new URLSearchParams();
    if (params?.videoId) query.set('videoId', params.videoId);
    if (params?.status && params.status !== 'ALL') query.set('status', params.status);
    if (params?.search?.trim()) query.set('search', params.search.trim());
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<PersonalVocabularyListResponse>(`/videos/my-vocabulary${qs}`, { token });
  },

  saveMyVocabulary: (
    token: string,
    data: {
      word: string;
      baseForm?: string;
      reading?: string;
      romaji?: string;
      meaningUz?: string;
      meaningRu?: string;
      meaningEn?: string;
      partOfSpeech?: string;
      exampleSentence?: string;
      exampleTranslationUz?: string;
      videoId?: string;
      cueTimestamp?: number;
      status?: FlashcardStatus;
    }
  ) =>
    apiRequest<PersonalVocabularyItem>('/videos/my-vocabulary', {
      method: 'POST',
      token,
      body: data,
    }),

  updateMyVocabulary: (
    token: string,
    id: string,
    data: {
      meaningUz?: string;
      meaningRu?: string;
      meaningEn?: string;
      reading?: string;
      romaji?: string;
      exampleSentence?: string;
      status?: FlashcardStatus;
    }
  ) =>
    apiRequest<PersonalVocabularyItem>(`/videos/my-vocabulary/${id}`, {
      method: 'PATCH',
      token,
      body: data,
    }),

  deleteMyVocabulary: (token: string, id: string) =>
    apiRequest<{ success: boolean; id: string }>(`/videos/my-vocabulary/${id}`, {
      method: 'DELETE',
      token,
    }),
};

export const testsApi = {
  getTests: (
    token?: string | null,
    params?: {
      level?: JlptLevel;
      category?: JlptCategory;
    }
  ) => {
    const query = new URLSearchParams();
    if (params?.level) query.set('level', params.level);
    if (params?.category) query.set('category', params.category);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<JlptTestItem[]>(`/tests${qs}`, { token });
  },

  getStats: (token: string) => apiRequest<JlptTestStats>('/tests/stats', { token }),

  getHistory: (token: string, limit?: number) => {
    const qs = limit ? `?limit=${limit}` : '';
    return apiRequest<JlptUserTestHistoryItem[]>(`/tests/history${qs}`, { token });
  },

  getTestBySlug: (token: string | null | undefined, slug: string) =>
    apiRequest<JlptTestDetail>(`/tests/${encodeURIComponent(slug)}`, { token }),

  submitTest: (
    token: string,
    testId: string,
    data: {
      answers: { questionId: string; selectedAnswer: string }[];
      timeSpentSeconds: number;
    }
  ) =>
    apiRequest<TestSubmitResponse>(`/tests/${testId}/submit`, {
      method: 'POST',
      token,
      body: data,
      timeoutMs: 30000,
    }),

  getResultById: (token: string, resultId: string) =>
    apiRequest<TestSubmitResponse>(`/tests/results/${encodeURIComponent(resultId)}`, { token }),
};

export type TranslateResponse = {
  translation: string;
  romaji?: string;
  furigana?: string;
  notes?: string;
};

export type GeneratedDokkaiResponse = {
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
};

export type UserKotobaWordItem = {
  id: string;
  word: string;
  furigana: string;
  romaji: string;
  meaningUz: string;
  meaningRu: string;
  meaningEn: string;
  partOfSpeech: string;
  audioUrl?: string | null;
  sampleSentence?: string | null;
  sampleSentenceUz?: string | null;
  order: number;
  lessonId: string;
  lessonTitle: string;
  lessonJapaneseTitle?: string | null;
  lessonOrder: number;
  courseId: string;
  courseTitle: string;
  courseLevel: string;
  flashcardStatus: FlashcardStatus | null;
  reviewCount: number;
};

export type UserVocabResponse = {
  words: UserKotobaWordItem[];
  totalCount: number;
  lockedWordCount: number;
  isPro: boolean;
};

export type VocabStatsResponse = {
  totalLearning: number;
  totalMastered: number;
  totalSaved: number;
};

export type UserKanjiItem = {
  id: string;
  character: string;
  onyomi: string;
  kunyomi: string;
  meaningUz: string;
  meaningRu: string;
  strokeCount: number;
  strokeOrderData?: string | null;
  radical: string;
  examples: { word: string; reading: string; meaning: string }[];
  order: number;
  lessonId: string;
  lessonTitle: string;
  lessonJapaneseTitle?: string | null;
  lessonOrder: number;
  courseId: string;
  courseTitle: string;
  courseLevel: string;
  flashcardStatus: FlashcardStatus | null;
  reviewCount: number;
};

export type UserKanjiResponse = {
  kanji: UserKanjiItem[];
  totalCount: number;
  lockedKanjiCount: number;
  isPro: boolean;
};

export type KanjiStatsResponse = {
  totalLearning: number;
  totalMastered: number;
  totalSaved: number;
};

export type StoreCategory = 'DISCOUNT' | 'POWERUP' | 'AI_PERK' | 'COSMETIC';

export type StoreItem = {
  id: string;
  title: string;
  description: string;
  category: StoreCategory;
  costCoins: number;
  icon: string;
  badge?: string | null;
  discountPercent?: number | null;
  durationDays?: number | null;
  actionKey?: string | null;
  isAvailable: boolean;
  order: number;
};

export type UserInventoryItem = {
  id: string;
  userId: string;
  itemId: string;
  code?: string | null;
  isUsed: boolean;
  expiresAt?: string | null;
  purchasedAt: string;
  item: StoreItem;
};

export type CoinTransaction = {
  id: string;
  userId: string;
  amount: number;
  type: string;
  description: string;
  createdAt: string;
};

export type PurchaseResponse = {
  success: boolean;
  message: string;
  remainingCoins: number;
  streakDays?: number;
  streakFrozen?: boolean;
  avatarFrame?: string | null;
  inventoryItem: UserInventoryItem;
};

export type SocialRewardResponse = {
  alreadyClaimed: boolean;
  channel: string;
  earnedCoins: number;
  coins: number;
  message: string;
};

export type StoreDiagnosticsResponse = {
  totalTestsAnalyzed: number;
  avgPercentage: number;
  breakdown: {
    section: string;
    correct: number;
    total: number;
    accuracy: number;
  }[];
  recentMistakes: {
    testTitle: string;
    section: string;
    questionText: string;
    selectedAnswer: string | null;
    correctAnswer: string;
    explanation: string | null;
  }[];
  recommendation: string;
};

export type ValidateCodeResponse = {
  valid: boolean;
  code: string;
  discountPercent: number;
  originalPrice: number;
  discountAmount: number;
  finalPrice: number;
  inventoryItemId?: string | null;
};

export type CheckoutResponse = {
  transactionId: string;
  plan: {
    tier: SubscriptionTier;
    name: string;
    durationDays: number;
  };
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  promoCode?: string;
  provider: PaymentProvider;
  status: string;
};

export const vocabApi = {
  getAllVocab: (token: string) => apiRequest<UserVocabResponse>('/courses/vocab/all', { token }),

  getVocabStats: (token: string) => apiRequest<VocabStatsResponse>('/courses/vocab/stats', { token }),

  toggleVocabFlashcard: (token: string, kotobaId: string, status?: FlashcardStatus) =>
    apiRequest<{ success?: boolean; flashcardStatus?: FlashcardStatus }>(
      '/courses/vocab/flashcards',
      {
        method: 'POST',
        token,
        body: { kotobaId, status },
      }
    ),

  batchAddVocabFlashcards: (token: string, kotobaIds: string[], status?: FlashcardStatus) =>
    apiRequest<{ success: boolean; count: number }>('/courses/vocab/flashcards/batch', {
      method: 'POST',
      token,
      body: { kotobaIds, status },
    }),

  removeVocabFlashcard: (token: string, kotobaId: string) =>
    apiRequest<{ success: boolean }>(`/courses/vocab/flashcards/${kotobaId}`, {
      method: 'DELETE',
      token,
    }),

  batchRemoveVocabFlashcards: (token: string, kotobaIds: string[]) =>
    apiRequest<{ success: boolean; count: number }>('/courses/vocab/flashcards/batch-remove', {
      method: 'POST',
      token,
      body: { kotobaIds },
    }),
};

export const kanjiApi = {
  getAllKanji: (token: string) => apiRequest<UserKanjiResponse>('/courses/kanji/all', { token }),

  getKanjiStats: (token: string) => apiRequest<KanjiStatsResponse>('/courses/kanji/stats', { token }),

  toggleKanjiFlashcard: (token: string, kanjiId: string, status?: FlashcardStatus) =>
    apiRequest<{ success?: boolean; flashcardStatus?: FlashcardStatus }>(
      '/courses/kanji/flashcards',
      {
        method: 'POST',
        token,
        body: { kanjiId, status },
      }
    ),

  batchAddKanjiFlashcards: (token: string, kanjiIds: string[], status?: FlashcardStatus) =>
    apiRequest<{ success: boolean; count: number }>('/courses/kanji/flashcards/batch', {
      method: 'POST',
      token,
      body: { kanjiIds, status },
    }),

  removeKanjiFlashcard: (token: string, kanjiId: string) =>
    apiRequest<{ success: boolean }>(`/courses/kanji/flashcards/${kanjiId}`, {
      method: 'DELETE',
      token,
    }),

  batchRemoveKanjiFlashcards: (token: string, kanjiIds: string[]) =>
    apiRequest<{ success: boolean; count: number }>('/courses/kanji/flashcards/batch-remove', {
      method: 'POST',
      token,
      body: { kanjiIds },
    }),
};

export const storeApi = {
  getStoreItems: (token: string) => apiRequest<StoreItem[]>('/shop/items', { token }),

  getUserInventory: (token: string) => apiRequest<UserInventoryItem[]>('/shop/inventory', { token }),

  purchaseStoreItem: (token: string, itemId: string) =>
    apiRequest<PurchaseResponse>(`/shop/purchase/${itemId}`, {
      method: 'POST',
      token,
    }),

  equipAvatarFrame: (token: string, frameKey: string | null) =>
    apiRequest<{ id: string; avatarFrame: string | null }>('/shop/equip-frame', {
      method: 'POST',
      token,
      body: { frameKey },
    }),

  getStoreDiagnostics: (token: string) =>
    apiRequest<StoreDiagnosticsResponse>('/shop/diagnostics', { token }),

  getCoinHistory: (token: string) => apiRequest<CoinTransaction[]>('/coins/history', { token }),

  claimSocialReward: (token: string, channel: 'telegram' | 'youtube' | 'instagram') =>
    apiRequest<SocialRewardResponse>('/coins/social-reward', {
      method: 'POST',
      token,
      body: { channel },
    }),
};

export const subscriptionApi = {
  getSubscriptionPlans: (token: string) =>
    apiRequest<SubscriptionPlanItem[]>('/subscriptions/plans', { token }),

  validateSubscriptionCode: (token: string, code: string, tier: SubscriptionTier) =>
    apiRequest<ValidateCodeResponse>('/subscriptions/validate-code', {
      method: 'POST',
      token,
      body: { code, tier },
    }),

  checkoutSubscription: (
    token: string,
    data: { tier: SubscriptionTier; provider: PaymentProvider; promoCode?: string }
  ) =>
    apiRequest<CheckoutResponse>('/subscriptions/checkout', {
      method: 'POST',
      token,
      body: data,
    }),

  simulatePayment: (token: string, transactionId: string) =>
    apiRequest<{ success: boolean; message: string; subscription: unknown }>(
      '/subscriptions/simulate-payment',
      {
        method: 'POST',
        token,
        body: { transactionId },
      }
    ),

  cancelSubscription: (token: string) =>
    apiRequest<{ success: boolean; message: string }>('/subscriptions/cancel', {
      method: 'POST',
      token,
    }),
};
