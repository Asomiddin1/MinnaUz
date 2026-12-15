'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  Layers,
  BookOpen,
  Trash2,
  Edit,
  Clock,
  Play,
  FileText,
  PenTool,
  HelpCircle,
  Eye,
  Video,
  UploadCloud,
  Film,
  CheckCircle,
  Loader2,
  ExternalLink,
  Crown,
  Lock,
  Trophy,
} from 'lucide-react';
import { api, StageReviewItem } from '@/lib/api';
import { invalidateDashboardCache } from '@/lib/dashboard-cache';
import { useLang } from '@/lib/i18n';

function YoutubeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  );
}

export default function AdminCourseModulesPage() {
  const { lang } = useLang();
  const params = useParams();
  const courseId = params.courseId as string;

  const [course, setCourse] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  // Module modal
  const [moduleModalOpen, setModuleModalOpen] = React.useState(false);
  const [editingModuleId, setEditingModuleId] = React.useState<string | null>(null);
  const [moduleForm, setModuleForm] = React.useState({ title: '', description: '', order: 1 });

  // Lesson modal
  const [lessonModalOpen, setLessonModalOpen] = React.useState(false);
  const [editingLessonId, setEditingLessonId] = React.useState<string | null>(null);
  const [selectedModuleId, setSelectedModuleId] = React.useState<string | null>(null);
  const [videoSourceType, setVideoSourceType] = React.useState<'youtube' | 'upload'>('youtube');
  const [uploadingVideo, setUploadingVideo] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState<string | null>(null);
  const [togglingLessonId, setTogglingLessonId] = React.useState<string | null>(null);
  const [settingUpBeginner, setSettingUpBeginner] = React.useState(false);

  const [lessonForm, setLessonForm] = React.useState({
    title: '',
    japaneseTitle: '',
    slug: '',
    summary: '',
    videoUrl: '',
    order: 1,
    isFree: false,
  });

  // Stage Review state
  const [stageReviews, setStageReviews] = React.useState<StageReviewItem[]>([]);
  const [stageModalOpen, setStageModalOpen] = React.useState(false);
  const [savingStageReview, setSavingStageReview] = React.useState(false);
  const [stageForm, setStageForm] = React.useState<Partial<StageReviewItem>>({
    stageNumber: 1,
    title: '',
    subtitle: '',
    rewardCoins: 50,
    passingPercent: 70,
    isPublished: true,
    questions: [
      { prompt: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', grammarRef: '' },
    ],
  });

  const loadCourse = async () => {
    try {
      const [data, srData] = await Promise.all([
        api.getAdminCourse(courseId),
        api.getAdminStageReviews(courseId).catch(() => []),
      ]);
      setCourse(data);
      setStageReviews(srData || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openStageModal = (sr?: StageReviewItem) => {
    if (sr) {
      setStageForm({
        ...sr,
        questions:
          sr.questions && sr.questions.length > 0
            ? sr.questions.map((q) => ({
                ...q,
                options: q.options?.length ? [...q.options] : ['', '', '', ''],
              }))
            : [{ prompt: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', grammarRef: '' }],
      });
    } else {
      const nextNum = stageReviews.length + 1;
      setStageForm({
        stageNumber: nextNum,
        title: `${nextNum}-bosqich testi`,
        subtitle: '',
        rewardCoins: 50,
        passingPercent: 70,
        isPublished: true,
        questions: [
          { prompt: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', grammarRef: '' },
        ],
      });
    }
    setStageModalOpen(true);
  };

  const handleSaveStageReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageForm.title?.trim() || savingStageReview) return;
    setSavingStageReview(true);
    try {
      const cleanQuestions = (stageForm.questions || [])
        .filter((q) => q.prompt?.trim())
        .map((q) => ({
          prompt: q.prompt.trim(),
          options: (q.options || []).map((o) => o.trim()).filter(Boolean),
          correctAnswer: q.correctAnswer?.trim() || '',
          explanation: q.explanation?.trim() || undefined,
          grammarRef: q.grammarRef?.trim() || undefined,
        }));

      await api.saveAdminStageReview(courseId, {
        ...(stageForm.id ? { id: stageForm.id } : {}),
        stageNumber: Number(stageForm.stageNumber) || 1,
        title: stageForm.title.trim(),
        subtitle: stageForm.subtitle?.trim() || undefined,
        rewardCoins: Number(stageForm.rewardCoins) || 50,
        passingPercent: Number(stageForm.passingPercent) || 70,
        isPublished: stageForm.isPublished !== false,
        questions: cleanQuestions,
      });
      setStageModalOpen(false);
      invalidateDashboardCache();
      await loadCourse();
    } catch (err) {
      console.error(err);
    } finally {
      setSavingStageReview(false);
    }
  };

  const handleDeleteStageReview = async (id: string) => {
    try {
      await api.deleteAdminStageReview(courseId, id);
      await loadCourse();
    } catch (err) {
      console.error(err);
    }
  };

  React.useEffect(() => {
    loadCourse();
  }, [courseId]);

  // Open Create/Edit Module modal
  const openModuleModal = (mod?: any) => {
    if (mod) {
      setEditingModuleId(mod.id);
      setModuleForm({
        title: mod.title || '',
        description: mod.description || '',
        order: mod.order || 1,
      });
    } else {
      setEditingModuleId(null);
      setModuleForm({
        title: '',
        description: '',
        order: (course?.modules?.length || 0) + 1,
      });
    }
    setModuleModalOpen(true);
  };

  const handleSetupBeginnerModules = async () => {
    if (settingUpBeginner) return;
    setSettingUpBeginner(true);
    try {
      await api.createAdminModule(courseId, {
        title: '1-modul: Hiragana (ひらがな)',
        description: 'Hiragana harflari, talaffuz va yozish tartibi',
        order: 1,
      });
      await api.createAdminModule(courseId, {
        title: '2-modul: Katakana (カタカナ)',
        description: 'Katakana harflari, uzun unlilar va oʻzlashma soʻzlar',
        order: 2,
      });
      invalidateDashboardCache('BEGINNER');
      await loadCourse();
    } catch (e: any) {
      console.error(e);
      alert(e?.message || 'Modullarni yaratishda xatolik yuz berdi');
    } finally {
      setSettingUpBeginner(false);
    }
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduleForm.title) return;
    try {
      if (editingModuleId) {
        await api.updateAdminModule(courseId, editingModuleId, moduleForm);
      } else {
        await api.createAdminModule(courseId, moduleForm);
      }
      setModuleModalOpen(false);
      await loadCourse();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm('Modul va uning barcha darslarini oʻchirmoqchimisiz?')) return;
    try {
      await api.deleteAdminModule(courseId, moduleId);
      await loadCourse();
    } catch (e) {
      console.error(e);
    }
  };

  // Quick Toggle Lesson Free / Pro
  const handleToggleLessonFree = async (lesson: any) => {
    try {
      setTogglingLessonId(lesson.id);
      const newIsFree = !lesson.isFree;
      await api.updateAdminLesson(courseId, lesson.id, { isFree: newIsFree });
      await loadCourse();
    } catch (e) {
      console.error(e);
      alert('Dars tarifini oʻzgartirishda xatolik yuz berdi');
    } finally {
      setTogglingLessonId(null);
    }
  };

  // Open Create/Edit Lesson modal
  const openLessonModal = (moduleId: string, lesson?: any) => {
    setSelectedModuleId(moduleId);
    if (lesson) {
      setEditingLessonId(lesson.id);
      const isUpload =
        Boolean(lesson.videoUrl) && !String(lesson.videoUrl).toLowerCase().includes('youtu');
      setVideoSourceType(isUpload ? 'upload' : 'youtube');
      setLessonForm({
        title: lesson.title || '',
        japaneseTitle: lesson.japaneseTitle || '',
        slug: lesson.slug || '',
        summary: lesson.summary || '',
        videoUrl: lesson.videoUrl || '',
        order: lesson.order || 1,
        isFree: !!lesson.isFree,
      });
    } else {
      setEditingLessonId(null);
      setVideoSourceType('youtube');
      const currentModule = course?.modules?.find((m: any) => m.id === moduleId);
      setLessonForm({
        title: '',
        japaneseTitle: '',
        slug: '',
        summary: '',
        videoUrl: '',
        order: (currentModule?.lessons?.length || 0) + 1,
        isFree: false,
      });
    }
    setLessonModalOpen(true);
  };

  // Video File Upload Handler
  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit: 500MB
    if (file.size > 500 * 1024 * 1024) {
      alert('Video fayl hajmi 500 MB dan oshmasligi kerak');
      return;
    }

    setUploadingVideo(true);
    setUploadProgress(`Yuklanmoqda: ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)...`);

    try {
      const res = await api.uploadVideo(file);
      setLessonForm((prev) => ({ ...prev, videoUrl: res.url }));
      setUploadProgress(`Muvaffaqiyatli yuklandi: ${res.originalName}`);
    } catch (err: any) {
      alert(err.message || 'Video yuklashda xatolik yuz berdi');
      setUploadProgress(null);
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModuleId || !lessonForm.title) return;
    try {
      if (editingLessonId) {
        await api.updateAdminLesson(courseId, editingLessonId, lessonForm);
      } else {
        await api.createAdminLesson(courseId, selectedModuleId, lessonForm);
      }
      setLessonModalOpen(false);
      await loadCourse();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('Darsni oʻchirmoqchimisiz?')) return;
    try {
      await api.deleteAdminLesson(courseId, lessonId);
      await loadCourse();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="space-y-3">
        <Link
          href={`/${lang}/admin/courses`}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kurslar roʻyxatiga qaytish</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                {course?.level === 'BEGINNER' ? 'Boshlangʻich' : `JLPT ${course?.level}`}
              </span>
              <h1 className="headline text-[24px] font-bold text-foreground">
                {course?.title}
              </h1>
            </div>
            <p className="text-[14px] text-muted-foreground mt-0.5">
              Modullar, darslar, video darsliklar va oʻquv materiallarini boshqarish
            </p>
          </div>

          <button
            type="button"
            onClick={() => openModuleModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-4 py-2 text-[13px] font-semibold text-white shadow-md hover:bg-[#0077ed]"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi modul qoʻshish</span>
          </button>
        </div>
      </div>

      {/* Modules List */}
      <div className="space-y-6">
        {course?.modules?.length === 0 && (
          <div className="rounded-3xl border border-dashed border-border bg-card/70 p-8 sm:p-10 text-center space-y-4">
            <Layers className="h-10 w-10 text-primary mx-auto opacity-80" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-foreground">
                Hozircha modullar mavjud emas
              </h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                {course?.level === 'BEGINNER'
                  ? 'Boshlangʻich yapon tili kursi uchun tayyor Hiragana va Katakana modullarini bir tugma bilan yaratib, soʻng har biriga video darslar qoʻshishingiz mumkin.'
                  : 'Darslar va video darsliklarni joylash uchun avval modul yarating.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {course?.level === 'BEGINNER' && (
                <button
                  type="button"
                  onClick={handleSetupBeginnerModules}
                  disabled={settingUpBeginner}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF5A1F] hover:bg-[#FF7A45] px-4 py-2 text-[13px] font-bold text-white shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {settingUpBeginner ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Layers className="h-4 w-4" />
                  )}
                  <span>Hiragana va Katakana modullarini tayyorlash</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openModuleModal()}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary hover:bg-secondary/80 px-4 py-2 text-[13px] font-semibold text-foreground cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Yangi modul qoʻshish</span>
              </button>
            </div>
          </div>
        )}

        {course?.modules?.map((mod: any, mIdx: number) => (
          <div
            key={mod.id}
            className="rounded-3xl border border-border bg-card p-6 shadow-xs space-y-4"
          >
            {/* Module Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase text-primary tracking-wider">
                    {mIdx + 1}-Modul
                  </span>
                </div>
                <h3 className="text-[18px] font-bold text-foreground">{mod.title}</h3>
                {mod.description && (
                  <p className="text-[13px] text-muted-foreground mt-0.5">{mod.description}</p>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => openLessonModal(mod.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-[12px] font-semibold hover:bg-primary/90 shadow-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Dars qoʻshish</span>
                </button>
                <button
                  type="button"
                  onClick={() => openModuleModal(mod)}
                  className="p-2 rounded-xl bg-secondary text-foreground hover:bg-secondary/80 text-[12px]"
                  title="Modulni tahrirlash"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteModule(mod.id)}
                  className="p-2 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  title="Modulni oʻchirish"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Lessons Inside Module */}
            <div className="divide-y divide-border/60">
              {mod.lessons?.length === 0 ? (
                <div className="py-6 text-center text-[13px] text-muted-foreground">
                  Ushbu modulda hozircha darslar yoʻq. "Dars qoʻshish" tugmasini bosing.
                </div>
              ) : (
                mod.lessons?.map((lesson: any) => {
                  const hasVideo = !!lesson.videoUrl;
                  const isUploadedVideo = hasVideo && lesson.videoUrl.startsWith('/uploads/');

                  return (
                    <div
                      key={lesson.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 hover:bg-secondary/30 px-3 rounded-2xl transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary font-bold text-[12px]">
                          {lesson.order}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-bold text-primary font-japanese">
                              {lesson.japaneseTitle || `${lesson.order}-dars`}
                            </span>
                            {hasVideo && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-600 dark:text-purple-400">
                                {isUploadedVideo ? <Film className="h-3 w-3" /> : <Video className="h-3 w-3" />}
                                <span>{isUploadedVideo ? 'Server video' : 'YouTube'}</span>
                              </span>
                            )}
                          </div>
                          <h4 className="text-[14px] font-semibold text-foreground">{lesson.title}</h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        {/* Content summary badges */}
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-medium mr-2 hidden md:flex">
                          <span>{lesson._count?.kotobaItems || 0} Kotoba</span> •
                          <span>{lesson._count?.bunpouItems || 0} Bunpou</span> •
                          <span>{lesson._count?.kanjiItems || 0} Kanji</span> •
                          <span>{lesson._count?.renshuuItems || 0} Renshuu</span>
                        </div>

                        {/* Free / Pro Quick Toggle Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleLessonFree(lesson)}
                          disabled={togglingLessonId === lesson.id}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer shadow-2xs active:scale-95 disabled:opacity-50 ${
                            lesson.isFree
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/20'
                              : 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/25'
                          }`}
                          title="Dars tarifini oʻzgartirish uchun bosing (Bepul ⇄ Pro)"
                        >
                          {togglingLessonId === lesson.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : lesson.isFree ? (
                            <>
                              <span>🔓 Bepul</span>
                            </>
                          ) : (
                            <>
                              <Crown className="h-3 w-3 text-yellow-500" />
                              <span>👑 Pro</span>
                            </>
                          )}
                        </button>

                        {/* Edit Lesson Info & Video */}
                        <button
                          type="button"
                          onClick={() => openLessonModal(mod.id, lesson)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-secondary text-foreground text-[12px] font-semibold hover:bg-secondary/80 transition-colors"
                          title="Dars nomi va videosini tahrirlash"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          <span>Darsni tahrirlash</span>
                        </button>

                        {/* Edit Content Sections (Kotoba, Bunpou, etc) */}
                        <Link
                          href={`/${lang}/admin/courses/${courseId}/lessons/${lesson.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-foreground text-background text-[12px] font-semibold hover:bg-primary hover:text-white transition-colors"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Materiallar</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(lesson.id)}
                          className="p-2 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          title="Darsni oʻchirish"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>

      {/* STAGE REVIEWS (5-LESSON CHECKPOINTS) */}
      <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-xs">
        <div className="bg-secondary/40 p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-foreground">
                Bosqich testlari (Har 5 darslik yakuniy sinov)
              </h3>
              <p className="text-[12px] text-muted-foreground">
                Yoʻl xaritasidagi Torii darvozasi bosqich testlarini kodga tegmasdan boshqaring.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openStageModal()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-[12px] font-semibold hover:bg-primary/90 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Bosqich testi qoʻshish</span>
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {stageReviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-[13px] text-muted-foreground">
              Hali maxsus bosqich testlari yaratilmagan. Standart testlar qoʻllanilmoqda.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {stageReviews.map((sr) => (
                <div
                  key={sr.id}
                  className="rounded-2xl border border-border bg-secondary/20 p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="rounded-lg bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400">
                        {sr.stageNumber}-bosqich
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {sr.questions?.length || 0} savol • +{sr.rewardCoins} tanga • {sr.passingPercent}%+
                      </span>
                    </div>
                    <h4 className="font-bold text-[14px] text-foreground truncate">{sr.title}</h4>
                    {sr.subtitle && (
                      <p className="text-[12px] text-muted-foreground truncate">{sr.subtitle}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openStageModal(sr)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-primary cursor-pointer"
                      title="Tahrirlash"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStageReview(sr.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive cursor-pointer"
                      title="Oʻchirish"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CREATE / EDIT MODULE MODAL */}
      {moduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-foreground">
                {editingModuleId ? 'Modulni tahrirlash' : 'Yangi modul'}
              </h3>
              <button onClick={() => setModuleModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveModule} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                  Modul nomi *
                </label>
                <input
                  type="text"
                  required
                  value={moduleForm.title}
                  onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                  placeholder="1-Modul: Tanishtiruv va asoslar"
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                  Tavsif
                </label>
                <textarea
                  rows={2}
                  value={moduleForm.description}
                  onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                  placeholder="Modul mazmuni haqida..."
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary resize-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                  Tartib raqami
                </label>
                <input
                  type="number"
                  value={moduleForm.order}
                  onChange={(e) => setModuleForm({ ...moduleForm, order: parseInt(e.target.value) || 1 })}
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModuleModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-border text-[12px] font-semibold"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0071e3] text-white text-[12px] font-semibold"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / EDIT LESSON MODAL */}
      {lessonModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between">
              <h3 className="text-[20px] font-bold text-foreground">
                {editingLessonId ? 'Dars maʼlumotlarini tahrirlash' : 'Yangi dars qoʻshish'}
              </h3>
              <button
                type="button"
                onClick={() => setLessonModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLesson} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Dars nomi *
                  </label>
                  <input
                    type="text"
                    required
                    value={lessonForm.title}
                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                    placeholder="1-dars: Oʻzini tanishtirish"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Yaponcha sarlavha
                  </label>
                  <input
                    type="text"
                    value={lessonForm.japaneseTitle}
                    onChange={(e) => setLessonForm({ ...lessonForm, japaneseTitle: e.target.value })}
                    placeholder="第1課"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-japanese"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                  Qisqacha mazmun (Summary)
                </label>
                <textarea
                  rows={2}
                  value={lessonForm.summary}
                  onChange={(e) => setLessonForm({ ...lessonForm, summary: e.target.value })}
                  placeholder="Darsda oʻrganiladigan asosiy bilimlar..."
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary resize-none"
                />
              </div>

              {/* VIDEO SECTION (YOUTUBE LINK YOKI SERVERGA UPLOAD) */}
              <div className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Video className="h-4 w-4 text-primary" />
                    <label className="text-[12px] font-bold uppercase text-foreground">
                      Dars Videosi (2 xil usul)
                    </label>
                  </div>

                  {/* Video Type Selector */}
                  <div className="flex items-center gap-1 bg-secondary p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setVideoSourceType('youtube')}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        videoSourceType === 'youtube'
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <YoutubeIcon className="h-3.5 w-3.5" />
                      <span>YouTube link</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoSourceType('upload')}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        videoSourceType === 'upload'
                          ? 'bg-[#0071e3] text-white shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <UploadCloud className="h-3.5 w-3.5" />
                      <span>Serverga yuklash</span>
                    </button>
                  </div>
                </div>

                {videoSourceType === 'youtube' ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={lessonForm.videoUrl}
                      onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=... yoki https://youtu.be/..."
                      className="w-full px-3.5 py-2 rounded-xl bg-background border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      YouTube videoning toʻliq havolasini kiriting. Oʻquvchiga toʻgʻridan-toʻgʻri player ochiladi.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/50 p-5 text-center transition-colors hover:border-primary/50">
                      <UploadCloud className="h-8 w-8 text-primary mb-2" />
                      <div className="text-[13px] font-semibold text-foreground">
                        Video faylni tanlang yoki shu yerga tashlang
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        MP4, WebM, MOV formatlar (Maksimal 500 MB)
                      </p>

                      <label className="mt-3 cursor-pointer inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-1.5 text-[12px] font-semibold text-background hover:bg-primary hover:text-white transition-colors">
                        <span>Fayl tanlash</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                          onChange={handleVideoFileUpload}
                          className="hidden"
                          disabled={uploadingVideo}
                        />
                      </label>
                    </div>

                    {uploadingVideo && (
                      <div className="flex items-center gap-2 text-[12px] text-primary font-medium animate-pulse">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{uploadProgress}</span>
                      </div>
                    )}

                    {!uploadingVideo && lessonForm.videoUrl && (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-background border border-border text-[12px]">
                        <div className="flex items-center gap-2 truncate font-mono text-foreground">
                          <Film className="h-4 w-4 text-emerald-500 shrink-0" />
                          <span className="truncate">{lessonForm.videoUrl}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setLessonForm({ ...lessonForm, videoUrl: '' })}
                          className="text-destructive font-semibold hover:underline ml-2"
                        >
                          Oʻchirish
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Tartib raqami
                  </label>
                  <input
                    type="number"
                    value={lessonForm.order}
                    onChange={(e) => setLessonForm({ ...lessonForm, order: parseInt(e.target.value) || 1 })}
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={lessonForm.slug}
                    onChange={(e) => setLessonForm({ ...lessonForm, slug: e.target.value })}
                    placeholder="lesson-1"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Lesson Tariff: Free vs Pro */}
              <div className="rounded-2xl border border-border/70 bg-secondary/20 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-bold text-foreground flex items-center gap-1.5">
                    <span>Dars Tarifi</span>
                  </label>
                  <span className="text-[11px] text-muted-foreground font-medium">
                    {lessonForm.isFree ? '🔓 Barcha foydalanuvchilarga ochiq' : '👑 Faqat Pro obuna talab qilinadi'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLessonForm({ ...lessonForm, isFree: true })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                      lessonForm.isFree
                        ? 'bg-emerald-500 text-white border-emerald-500 shadow-xs'
                        : 'bg-card text-muted-foreground border-border/60 hover:text-foreground'
                    }`}
                  >
                    <span>🔓 Bepul dars</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLessonForm({ ...lessonForm, isFree: false })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                      !lessonForm.isFree
                        ? 'bg-yellow-500 text-black border-yellow-500 shadow-xs font-black'
                        : 'bg-card text-muted-foreground border-border/60 hover:text-foreground'
                    }`}
                  >
                    <Crown className="h-3.5 w-3.5" />
                    <span>👑 Pullik (Pro)</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setLessonModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-[13px] font-semibold text-foreground hover:bg-secondary"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={uploadingVideo}
                  className="px-5 py-2 rounded-xl bg-[#0071e3] text-white text-[13px] font-semibold shadow-md hover:bg-[#0077ed] disabled:opacity-50"
                >
                  {editingLessonId ? 'Saqlash' : 'Darsni yaratish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STAGE REVIEW MODAL */}
      {stageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-foreground">
                {stageForm.id ? 'Bosqich testini tahrirlash' : 'Yangi bosqich testi'}
              </h3>
              <button
                type="button"
                onClick={() => setStageModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStageReview} className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Bosqich # *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={stageForm.stageNumber ?? 1}
                    onChange={(e) => setStageForm({ ...stageForm, stageNumber: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Oʻtish (%)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={stageForm.passingPercent ?? 70}
                    onChange={(e) => setStageForm({ ...stageForm, passingPercent: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Mukofot (tanga)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={stageForm.rewardCoins ?? 50}
                    onChange={(e) => setStageForm({ ...stageForm, rewardCoins: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Holati
                  </label>
                  <select
                    value={stageForm.isPublished === false ? 'draft' : 'published'}
                    onChange={(e) => setStageForm({ ...stageForm, isPublished: e.target.value === 'published' })}
                    className="w-full px-3 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground"
                  >
                    <option value="published">Nashr qilingan</option>
                    <option value="draft">Qoralama</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Test nomi *
                  </label>
                  <input
                    type="text"
                    required
                    value={stageForm.title || ''}
                    onChange={(e) => setStageForm({ ...stageForm, title: e.target.value })}
                    placeholder="1-bosqich yakuniy testi"
                    className="w-full px-3 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Qisqa izoh
                  </label>
                  <input
                    type="text"
                    value={stageForm.subtitle || ''}
                    onChange={(e) => setStageForm({ ...stageForm, subtitle: e.target.value })}
                    placeholder="1–5-darslar boʻyicha takrorlash"
                    className="w-full px-3 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold text-foreground">
                    Savollar ({stageForm.questions?.length || 0})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setStageForm({
                        ...stageForm,
                        questions: [
                          ...(stageForm.questions || []),
                          { prompt: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', grammarRef: '' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Savol qoʻshish</span>
                  </button>
                </div>

                {(stageForm.questions || []).map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="rounded-2xl border border-border bg-secondary/30 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-muted-foreground">
                        {qIdx + 1}-savol
                      </span>
                      {(stageForm.questions?.length || 0) > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setStageForm({
                              ...stageForm,
                              questions: (stageForm.questions || []).filter((_, i) => i !== qIdx),
                            })
                          }
                          className="text-[11px] text-destructive hover:underline cursor-pointer"
                        >
                          Oʻchirish
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      placeholder="Savol matni *"
                      value={q.prompt}
                      onChange={(e) => {
                        const next = [...(stageForm.questions || [])];
                        next[qIdx] = { ...next[qIdx], prompt: e.target.value };
                        setStageForm({ ...stageForm, questions: next });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-card border border-border text-[13px] text-foreground"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      {[0, 1, 2, 3].map((optIdx) => (
                        <input
                          key={optIdx}
                          type="text"
                          placeholder={`Variant ${optIdx + 1}`}
                          value={q.options?.[optIdx] || ''}
                          onChange={(e) => {
                            const next = [...(stageForm.questions || [])];
                            const opts = [...(next[qIdx].options || ['', '', '', ''])];
                            opts[optIdx] = e.target.value;
                            next[qIdx] = { ...next[qIdx], options: opts };
                            setStageForm({ ...stageForm, questions: next });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-card border border-border text-[12px] text-foreground"
                        />
                      ))}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Toʻgʻri javob (aniq matn) *"
                        value={q.correctAnswer || ''}
                        onChange={(e) => {
                          const next = [...(stageForm.questions || [])];
                          next[qIdx] = { ...next[qIdx], correctAnswer: e.target.value };
                          setStageForm({ ...stageForm, questions: next });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-card border border-border text-[12px] text-foreground"
                      />
                      <input
                        type="text"
                        placeholder="Oʻzbekcha izoh"
                        value={q.explanation || ''}
                        onChange={(e) => {
                          const next = [...(stageForm.questions || [])];
                          next[qIdx] = { ...next[qIdx], explanation: e.target.value };
                          setStageForm({ ...stageForm, questions: next });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-card border border-border text-[12px] text-foreground"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setStageModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-[13px] font-semibold text-foreground hover:bg-secondary cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={savingStageReview}
                  className="px-5 py-2 rounded-xl bg-[#0071e3] text-white text-[13px] font-semibold shadow-md hover:bg-[#0077ed] disabled:opacity-50 cursor-pointer"
                >
                  {savingStageReview ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
