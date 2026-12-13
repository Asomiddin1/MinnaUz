'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  HelpCircle,
  BookOpen,
  FileCheck2,
  Headphones,
  Sparkles,
  Loader2,
  Check,
  X,
  UploadCloud,
  Image as ImageIcon,
  FileJson,
  ArrowUp,
  ArrowDown,
  Copy,
  Settings,
  Play,
  Pause,
  Link as LinkIcon,
  Crown,
} from 'lucide-react';
import {
  api,
  AdminJlptTestDetail,
  AdminJlptQuestionItem,
  JlptCategory,
  JlptLevel,
} from '@/lib/api';
import { useLang } from '@/lib/i18n';
import { getMediaUrl } from '@/components/shared/user-avatar';

const BULK_TEMPLATE = JSON.stringify(
  {
    questions: [
      {
        section: 'MODULE_1_VOCAB',
        mondaiTitle: '問題1: 漢字の 読み方',
        questionNumber: 1,
        questionText: '毎朝、しんぶんを 読みます。',
        contextText: null,
        imageUrl: null,
        imageUrls: [],
        needsReview: false,
        reviewNote: null,
        options: ['まいあさ', 'まいばん', 'まいあざ', 'まいしゅう'],
        correctAnswer: 'まいあさ',
        explanation: '「毎朝」soʻzi "まいあさ" (har kuni ertalab) deb oʻqiladi.',
        points: 3,
        order: 1,
      },
    ],
  },
  null,
  2
);

export default function AdminTestQuestionsPage() {
  const { lang } = useLang();
  const params = useParams();
  const testId = params?.id as string;

  const [test, setTest] = React.useState<AdminJlptTestDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = React.useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Active module filter
  const [activeModule, setActiveModule] = React.useState<string>('ALL');

  // Audio player state
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = React.useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = React.useState(0);
  const [audioDuration, setAudioDuration] = React.useState(0);

  // Question Modal state
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingQuestion, setEditingQuestion] = React.useState<AdminJlptQuestionItem | null>(null);
  const [modalLoading, setModalLoading] = React.useState(false);
  const [modalError, setModalError] = React.useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = React.useState(false);
  const imageInputRef = React.useRef<HTMLInputElement | null>(null);

  // Question Form fields
  const [formData, setFormData] = React.useState({
    section: 'MODULE_1_VOCAB',
    mondaiTitle: '',
    questionNumber: 1,
    questionText: '',
    contextText: '',
    imageUrl: '',
    imageUrls: [] as string[],
    needsReview: false,
    reviewNote: '',
    needsImageUpload: false,
    options: ['', '', '', ''],
    correctAnswerIndex: 0,
    explanation: '',
    points: 3,
    order: 1,
  });
  const [newImageUrlInput, setNewImageUrlInput] = React.useState('');
  const [inlineUploadingQId, setInlineUploadingQId] = React.useState<string | null>(null);
  const [verifyingQId, setVerifyingQId] = React.useState<string | null>(null);

  // Test Edit Modal state
  const [testModalOpen, setTestModalOpen] = React.useState(false);
  const [testForm, setTestForm] = React.useState({
    title: '',
    slug: '',
    description: '',
    level: 'N5' as JlptLevel,
    category: 'MOCK_EXAM' as JlptCategory,
    durationMinutes: 105,
    passingScore: 80,
    totalScore: 180,
    audioUrl: '',
    order: 1,
    isPublished: true,
    isPremium: false,
  });
  const [testModalLoading, setTestModalLoading] = React.useState(false);
  const [testModalError, setTestModalError] = React.useState<string | null>(null);
  const [isUploadingTestAudio, setIsUploadingTestAudio] = React.useState(false);
  const testAudioInputRef = React.useRef<HTMLInputElement | null>(null);

  // Bulk JSON Import Modal state
  const [bulkModalOpen, setBulkModalOpen] = React.useState(false);
  const [bulkJson, setBulkJson] = React.useState('');
  const [bulkMode, setBulkMode] = React.useState<'merge' | 'replace'>('merge');
  const [bulkLoading, setBulkLoading] = React.useState(false);
  const [bulkError, setBulkError] = React.useState<string | null>(null);
  const [bulkPreview, setBulkPreview] = React.useState<{
    valid: boolean;
    count: number;
    mode: string;
  } | null>(null);
  const jsonFileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Reorder loading
  const [reordering, setReordering] = React.useState(false);

  // Delete modal state
  const [deletingQuestionId, setDeletingQuestionId] = React.useState<string | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const loadTest = React.useCallback(async () => {
    if (!testId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.adminGetTest(testId);
      setTest(data);
    } catch (err: any) {
      setError(err?.message || 'Testni yuklashda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }, [testId]);

  React.useEffect(() => {
    loadTest();
  }, [loadTest]);

  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs)) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => {});
    }
  };

  const handleOpenEditTest = () => {
    if (!test) return;
    setTestForm({
      title: test.title,
      slug: test.slug,
      description: test.description || '',
      level: test.level,
      category: test.category || 'MOCK_EXAM',
      durationMinutes: test.durationMinutes,
      passingScore: test.passingScore,
      totalScore: test.totalScore,
      audioUrl: test.audioUrl || '',
      order: test.order || 1,
      isPublished: test.isPublished,
      isPremium: test.isPremium ?? false,
    });
    setTestModalError(null);
    setTestModalOpen(true);
  };

  const handleUploadTestAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingTestAudio(true);
    setTestModalError(null);
    try {
      const res = await api.uploadAudio(file);
      if (res.url) {
        setTestForm((prev) => ({ ...prev, audioUrl: res.url }));
      }
    } catch (err: any) {
      setTestModalError(err?.message || 'Audio yuklashda xatolik');
    } finally {
      setIsUploadingTestAudio(false);
      if (testAudioInputRef.current) testAudioInputRef.current.value = '';
    }
  };

  const handleSaveTestSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testForm.title.trim() || !testForm.slug.trim()) {
      setTestModalError('Test nomi va slug kiritilishi shart');
      return;
    }

    setTestModalLoading(true);
    setTestModalError(null);
    try {
      await api.adminUpdateTest(testId, {
        title: testForm.title.trim(),
        slug: testForm.slug.trim(),
        description: testForm.description.trim() || null,
        level: testForm.level,
        category: testForm.category,
        durationMinutes: Number(testForm.durationMinutes),
        passingScore: Number(testForm.passingScore),
        totalScore: Number(testForm.totalScore),
        audioUrl: testForm.audioUrl.trim() || null,
        order: Number(testForm.order) || 1,
        isPublished: testForm.isPublished,
        isPremium: testForm.isPremium,
      });
      setTestModalOpen(false);
      setBannerMsg({ type: 'success', text: 'Test sozlamalari yangilandi!' });
      await loadTest();
    } catch (err: any) {
      setTestModalError(err?.message || 'Testni saqlashda xatolik');
    } finally {
      setTestModalLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingQuestion(null);
    const nextNumber = (test?.questions?.length || 0) + 1;
    setFormData({
      section: activeModule !== 'ALL' && activeModule !== 'NEEDS_REVIEW' ? activeModule : 'MODULE_1_VOCAB',
      mondaiTitle: '',
      questionNumber: nextNumber,
      questionText: '',
      contextText: '',
      imageUrl: '',
      imageUrls: [],
      needsReview: false,
      reviewNote: '',
      needsImageUpload: false,
      options: ['', '', '', ''],
      correctAnswerIndex: 0,
      explanation: '',
      points: 3,
      order: 1,
    });
    setNewImageUrlInput('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (q: AdminJlptQuestionItem) => {
    setEditingQuestion(q);
    const opts = Array.isArray(q.options) ? q.options : [];
    const normalized = opts.length >= 4 ? opts.slice(0, 4) : [...opts, '', '', '', ''].slice(0, 4);
    const correctIdx = normalized.indexOf(q.correctAnswer);
    const existingImgs =
      q.imageUrls && q.imageUrls.length > 0
        ? q.imageUrls
        : q.imageUrl
          ? [q.imageUrl]
          : [];
    setFormData({
      section: q.section,
      mondaiTitle: q.mondaiTitle || '',
      questionNumber: q.questionNumber,
      questionText: q.questionText,
      contextText: q.contextText || '',
      imageUrl: existingImgs[0] || '',
      imageUrls: existingImgs,
      needsReview: Boolean(q.needsReview),
      reviewNote: q.reviewNote || '',
      needsImageUpload: Boolean(q.needsImageUpload),
      options: normalized,
      correctAnswerIndex: correctIdx >= 0 ? correctIdx : 0,
      explanation: q.explanation || '',
      points: q.points || 3,
      order: q.order || q.questionNumber,
    });
    setNewImageUrlInput('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleDuplicateQuestion = async (q: AdminJlptQuestionItem) => {
    const nextNum = (test?.questions?.length || 0) + 1;
    const existingImgs =
      q.imageUrls && q.imageUrls.length > 0
        ? q.imageUrls
        : q.imageUrl
          ? [q.imageUrl]
          : [];
    try {
      await api.adminAddQuestion(testId, {
        section: q.section,
        mondaiTitle: q.mondaiTitle || undefined,
        questionNumber: nextNum,
        questionText: `${q.questionText} (Nusxa)`,
        contextText: q.contextText || undefined,
        imageUrl: existingImgs[0] || undefined,
        imageUrls: existingImgs,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation || undefined,
        points: q.points || 3,
        order: nextNum,
      });
      setBannerMsg({ type: 'success', text: 'Savol nusxalandi!' });
      await loadTest();
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Savolni nusxalashda xatolik' });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (formData.imageUrls.length + files.length > 10) {
      setModalError('Bitta savolga maksimal 10 ta rasm biriktirish mumkin');
      return;
    }
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        setModalError(`Rasm hajmi 10 MB dan oshmasligi kerak: ${file.name}`);
        return;
      }
      if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
        setModalError('SVG fayllarga xavfsizlik sababli ruxsat berilmaydi (PNG/JPEG/WebP/GIF yuklang)');
        return;
      }
    }
    setIsUploadingImage(true);
    setModalError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await api.uploadImage(file);
        if (res.url) uploadedUrls.push(res.url);
      }
      if (uploadedUrls.length > 0) {
        setFormData((prev) => {
          const next = Array.from(new Set([...prev.imageUrls, ...uploadedUrls])).slice(0, 10);
          return {
            ...prev,
            imageUrls: next,
            imageUrl: next[0] || '',
            needsImageUpload: false,
          };
        });
      }
    } catch (err: any) {
      setModalError(err?.message || 'Rasm yuklashda xatolik');
    } finally {
      setIsUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrlInput.trim();
    if (!trimmed) return;
    if (formData.imageUrls.length >= 10) {
      setModalError('Maksimal 10 ta rasm qoʻshish mumkin');
      return;
    }
    setFormData((prev) => {
      const next = Array.from(new Set([...prev.imageUrls, trimmed])).slice(0, 10);
      return {
        ...prev,
        imageUrls: next,
        imageUrl: next[0] || '',
        needsImageUpload: false,
      };
    });
    setNewImageUrlInput('');
  };

  const handleRemoveImage = (idx: number) => {
    setFormData((prev) => {
      const next = prev.imageUrls.filter((_, i) => i !== idx);
      return { ...prev, imageUrls: next, imageUrl: next[0] || '' };
    });
  };

  const handleInlineImageUpload = async (
    q: AdminJlptQuestionItem,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setBannerMsg({ type: 'error', text: 'Rasm hajmi 10 MB dan oshmasligi kerak' });
      return;
    }
    if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
      setBannerMsg({ type: 'error', text: 'SVG fayllarga ruxsat berilmaydi' });
      return;
    }
    setInlineUploadingQId(q.id);
    try {
      const res = await api.uploadImage(file);
      if (res.url) {
        const existingImgs =
          q.imageUrls && q.imageUrls.length > 0
            ? q.imageUrls
            : q.imageUrl
              ? [q.imageUrl]
              : [];
        const nextImgs = Array.from(new Set([...existingImgs, res.url])).slice(0, 10);
        await api.adminUpdateQuestion(q.id, {
          imageUrl: nextImgs[0],
          imageUrls: nextImgs,
          needsImageUpload: false,
          pendingImageAssets: [],
        });
        setBannerMsg({ type: 'success', text: `№${q.questionNumber} savolga rasm biriktirildi!` });
        await loadTest();
      }
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Rasm yuklashda xatolik' });
    } finally {
      setInlineUploadingQId(null);
    }
  };

  const handleVerifyQuestion = async (qId: string) => {
    setVerifyingQId(qId);
    try {
      await api.adminVerifyQuestion(qId, {
        needsReview: false,
        needsImageUpload: false,
        reviewNote: null,
      });
      setBannerMsg({ type: 'success', text: 'Savol tekshirildi va tasdiqlandi!' });
      await loadTest();
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Tasdiqlashda xatolik' });
    } finally {
      setVerifyingQId(null);
    }
  };

  const handleOptionChange = (idx: number, val: string) => {
    setFormData((prev) => {
      const next = [...prev.options];
      next[idx] = val;
      return { ...prev, options: next };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.questionText.trim()) {
      setModalError('Savol matni kiritilishi shart');
      return;
    }

    const filledOptions = formData.options.map((o) => o.trim()).filter(Boolean);
    if (filledOptions.length < 2) {
      setModalError('Kamida 2 ta (odatda 4 ta) variant toʻldirilishi shart');
      return;
    }

    const selectedOption = formData.options[formData.correctAnswerIndex]?.trim();
    if (!selectedOption) {
      setModalError('Toʻgʻri javob sifatida boʻsh boʻlmagan variantni tanlang');
      return;
    }

    setModalLoading(true);
    setModalError(null);

    try {
      const nextImages = formData.imageUrls.map((u) => u.trim()).filter(Boolean);
      const payload = {
        section: formData.section,
        mondaiTitle: formData.mondaiTitle.trim() || null,
        questionNumber: Number(formData.questionNumber) || 1,
        questionText: formData.questionText.trim(),
        contextText: formData.contextText.trim() || null,
        imageUrl: nextImages[0] || null,
        imageUrls: nextImages,
        needsReview: formData.needsReview,
        reviewNote: formData.reviewNote.trim() || null,
        needsImageUpload: nextImages.length > 0 ? false : formData.needsImageUpload,
        options: filledOptions,
        correctAnswer: selectedOption,
        explanation: formData.explanation.trim() || null,
        points: Number(formData.points) || 3,
        order: Number(formData.order) || Number(formData.questionNumber) || 1,
      };

      if (editingQuestion) {
        await api.adminUpdateQuestion(editingQuestion.id, payload);
        setBannerMsg({ type: 'success', text: 'Savol muvaffaqiyatli yangilandi!' });
      } else {
        await api.adminAddQuestion(testId, payload);
        setBannerMsg({ type: 'success', text: 'Yangi savol qoʻshildi!' });
      }

      setIsModalOpen(false);
      await loadTest();
    } catch (err: any) {
      setModalError(err?.message || 'Saqlashda xatolik yuz berdi');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingQuestionId) return;
    setIsDeleting(true);
    try {
      await api.adminDeleteQuestion(deletingQuestionId);
      setDeletingQuestionId(null);
      setBannerMsg({ type: 'success', text: 'Savol oʻchirildi.' });
      await loadTest();
    } catch (err: any) {
      alert(err?.message || 'Savolni oʻchirishda xatolik yuz berdi');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMoveQuestion = async (questionId: string, direction: 'UP' | 'DOWN') => {
    if (!test?.questions || reordering) return;
    const all = [...test.questions];
    const index = all.findIndex((q) => q.id === questionId);
    if (index < 0) return;
    const swapIndex = direction === 'UP' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= all.length) return;

    const [moved] = all.splice(index, 1);
    all.splice(swapIndex, 0, moved);

    setReordering(true);
    try {
      await api.adminReorderQuestions(
        testId,
        all.map((q) => q.id)
      );
      await loadTest();
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Tartiblashda xatolik' });
    } finally {
      setReordering(false);
    }
  };

  const parseBulkPayload = () => {
    const parsed = JSON.parse(bulkJson);
    const questions = Array.isArray(parsed) ? parsed : parsed?.questions;
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error('JSON ichida kamida 1 ta savoldan iborat "questions" massivi boʻlishi kerak');
    }
    return questions;
  };

  const handleBulkValidate = async () => {
    setBulkError(null);
    setBulkPreview(null);
    setBulkLoading(true);
    try {
      const questions = parseBulkPayload();
      const res = await api.adminBulkImportQuestions(testId, {
        dryRun: true,
        mode: bulkMode,
        questions,
      });
      setBulkPreview({
        valid: !!res.valid,
        count: res.count ?? questions.length,
        mode: res.mode,
      });
    } catch (err: any) {
      setBulkError(err?.message || 'JSON formati yoki savollar validatsiyadan oʻtmadi');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkImport = async () => {
    setBulkError(null);
    setBulkLoading(true);
    try {
      const questions = parseBulkPayload();
      const res = await api.adminBulkImportQuestions(testId, {
        dryRun: false,
        mode: bulkMode,
        questions,
      });
      setBulkModalOpen(false);
      setBannerMsg({
        type: 'success',
        text: `Bulk import yakunlandi: ${res.created ?? 0} ta yaratildi, ${res.updated ?? 0} ta yangilandi.`,
      });
      await loadTest();
    } catch (err: any) {
      setBulkError(err?.message || 'Bulk importda xatolik yuz berdi');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleJsonFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setBulkJson(text);
      setBulkError(null);
      setBulkPreview(null);
    } catch {
      setBulkError('Faylni oʻqib boʻlmadi');
    } finally {
      if (jsonFileInputRef.current) jsonFileInputRef.current.value = '';
    }
  };

  const moduleCounts = React.useMemo(() => {
    if (!test?.questions) return { m1: 0, m2: 0, m3: 0, needsReview: 0, needsImage: 0 };
    let m1 = 0,
      m2 = 0,
      m3 = 0,
      needsReview = 0,
      needsImage = 0;
    for (const q of test.questions) {
      if (q.section === 'MODULE_1_VOCAB' || q.section === 'KOTOBA') m1++;
      else if (
        q.section === 'MODULE_2_GRAMMAR_READING' ||
        q.section === 'BUNPOU' ||
        q.section === 'DOKKAI'
      )
        m2++;
      else if (q.section === 'MODULE_3_LISTENING' || q.section === 'CHOUKAI') m3++;
      if (q.needsReview || q.needsImageUpload) needsReview++;
      if (q.needsImageUpload) needsImage++;
    }
    return { m1, m2, m3, needsReview, needsImage };
  }, [test?.questions]);

  const filteredQuestions = React.useMemo(() => {
    if (!test?.questions) return [];
    if (activeModule === 'ALL') return test.questions;
    if (activeModule === 'NEEDS_REVIEW') {
      return test.questions.filter((q) => q.needsReview || q.needsImageUpload);
    }
    return test.questions.filter((q) => {
      if (activeModule === 'MODULE_1_VOCAB')
        return q.section === 'MODULE_1_VOCAB' || q.section === 'KOTOBA';
      if (activeModule === 'MODULE_2_GRAMMAR_READING')
        return (
          q.section === 'MODULE_2_GRAMMAR_READING' ||
          q.section === 'BUNPOU' ||
          q.section === 'DOKKAI'
        );
      if (activeModule === 'MODULE_3_LISTENING')
        return q.section === 'MODULE_3_LISTENING' || q.section === 'CHOUKAI';
      return true;
    });
  }, [test?.questions, activeModule]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-xs font-semibold text-muted-foreground">Test maʼlumotlari yuklanmoqda...</p>
      </div>
    );
  }

  if (error || !test) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-3xl border border-destructive/30 bg-destructive/5 text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
        <h2 className="text-base font-bold text-foreground">Xatolik</h2>
        <p className="text-xs text-muted-foreground">{error || 'Test topilmadi'}</p>
        <Link
          href={`/${lang}/admin/tests`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Testlar roʻyxatiga qaytish
        </Link>
      </div>
    );
  }

  const audioPlaybackUrl = test.resolvedAudioUrl || (test.audioUrl ? getMediaUrl(test.audioUrl) : '');

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/50">
        <div className="space-y-1">
          <Link
            href={`/${lang}/admin/tests`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all cursor-pointer mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Testlar roʻyxatiga qaytish</span>
          </Link>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-lg bg-primary/10 text-primary text-xs font-black">
              {test.level}
            </span>
            <span className="px-2 py-0.5 rounded-lg bg-secondary text-muted-foreground text-[11px] font-bold">
              {test.category}
            </span>
            <span
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                test.isPublished
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'bg-amber-500/10 text-amber-500'
              }`}
            >
              {test.isPublished ? 'Faol' : 'Qoralama'}
            </span>
            {test.isPremium && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 text-[11px] font-bold">
                <Crown className="h-3 w-3" /> PRO
              </span>
            )}
            <h1 className="text-lg sm:text-xl font-black text-foreground">{test.title}</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Jami {test.questions.length} ta savol • {test.durationMinutes} daqiqa • Oʻtish:{' '}
            {test.passingScore}/{test.totalScore} ball
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenEditTest}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-border/60 bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-all cursor-pointer shadow-xs"
          >
            <Settings className="h-3.5 w-3.5 text-primary" />
            <span>Test sozlamalari</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setBulkJson('');
              setBulkError(null);
              setBulkPreview(null);
              setBulkModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-border/60 bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-all cursor-pointer shadow-xs"
          >
            <FileJson className="h-3.5 w-3.5 text-emerald-500" />
            <span>Bulk JSON Import</span>
          </button>

          <Link
            href={`/${lang}/dashboard/tests/${test.slug}`}
            target="_blank"
            className="px-3.5 py-2 rounded-2xl border border-border/60 bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-all cursor-pointer shadow-xs"
          >
            Talaba koʻrinishi ↗
          </Link>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 active:scale-95 shadow-md transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Savol qoʻshish</span>
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs font-semibold ${
            bannerMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
              : 'bg-destructive/10 border-destructive/30 text-destructive'
          }`}
        >
          <span>{bannerMsg.text}</span>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="text-muted-foreground hover:text-foreground cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Choukai Audio Player */}
      {audioPlaybackUrl && (
        <div className="p-4 sm:p-5 rounded-2xl border border-blue-500/30 bg-blue-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <audio
            ref={audioRef}
            src={audioPlaybackUrl}
            onTimeUpdate={() =>
              audioRef.current && setAudioCurrentTime(audioRef.current.currentTime)
            }
            onLoadedMetadata={() =>
              audioRef.current && setAudioDuration(audioRef.current.duration || 0)
            }
            onEnded={() => setIsPlayingAudio(false)}
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleAudio}
              className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm hover:bg-blue-500 cursor-pointer"
            >
              {isPlayingAudio ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current ml-0.5" />
              )}
            </button>
            <div>
              <p className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5" />
                <span>Choukai Audio Treki</span>
              </p>
              <p className="text-[11px] text-muted-foreground font-mono truncate max-w-xs">
                {test.audioUrl}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-72">
            <span className="text-[11px] font-mono text-muted-foreground">
              {formatTime(audioCurrentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={audioDuration || 100}
              value={audioCurrentTime}
              onChange={(e) => {
                const t = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = t;
                setAudioCurrentTime(t);
              }}
              className="w-full h-1.5 rounded-lg bg-border accent-blue-600 cursor-pointer"
            />
            <span className="text-[11px] font-mono text-muted-foreground">
              {formatTime(audioDuration)}
            </span>
          </div>
        </div>
      )}

      {/* 3 Module Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveModule('ALL')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 shadow-xs ${
            activeModule === 'ALL'
              ? 'bg-primary text-primary-foreground shadow-md'
              : 'border border-border/60 bg-card hover:bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          Barcha savollar ({test.questions.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('MODULE_1_VOCAB')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 shadow-xs ${
            activeModule === 'MODULE_1_VOCAB'
              ? 'bg-blue-600 text-white shadow-md'
              : 'border border-border/60 bg-card hover:bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>1-Modul: 文字・語彙 ({moduleCounts.m1})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('MODULE_2_GRAMMAR_READING')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 shadow-xs ${
            activeModule === 'MODULE_2_GRAMMAR_READING'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'border border-border/60 bg-card hover:bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          <FileCheck2 className="h-3.5 w-3.5" />
          <span>2-Modul: 文法・読解 ({moduleCounts.m2})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('MODULE_3_LISTENING')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 shadow-xs ${
            activeModule === 'MODULE_3_LISTENING'
              ? 'bg-purple-600 text-white shadow-md'
              : 'border border-border/60 bg-card hover:bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          <Headphones className="h-3.5 w-3.5" />
          <span>3-Modul: 聴解 Audio ({moduleCounts.m3})</span>
        </button>

        {moduleCounts.needsReview > 0 && (
          <button
            type="button"
            onClick={() => setActiveModule('NEEDS_REVIEW')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 shadow-xs ${
              activeModule === 'NEEDS_REVIEW'
                ? 'bg-amber-600 text-white shadow-md'
                : 'border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400'
            }`}
          >
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Tekshirish kerak ({moduleCounts.needsReview})</span>
          </button>
        )}
      </div>

      {/* Questions List */}
      {filteredQuestions.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-border/80 bg-secondary/10 space-y-3">
          <HelpCircle className="h-10 w-10 text-muted-foreground mx-auto" />
          <h3 className="text-base font-bold text-foreground">Bu modulda savol yoʻq</h3>
          <p className="text-xs text-muted-foreground">
            Birinchi savolni qoʻshing yoki Bulk JSON Import dan foydalaning.
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleOpenCreate}
              className="px-4 py-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground cursor-pointer"
            >
              Yangi savol qoʻshish
            </button>
            <button
              type="button"
              onClick={() => setBulkModalOpen(true)}
              className="px-4 py-2 rounded-xl border border-border/60 bg-card text-xs font-bold text-foreground cursor-pointer"
            >
              Bulk JSON Import
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q) => {
            const globalIndex = test.questions.findIndex((item) => item.id === q.id);
            const isFirst = globalIndex <= 0;
            const isLast = globalIndex >= test.questions.length - 1;

            return (
              <div
                key={q.id}
                className="rounded-3xl border border-border/60 bg-card p-5 sm:p-6 shadow-xs space-y-4 hover:border-primary/30 transition-colors"
              >
                {/* Question Top Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-black">
                        № {q.questionNumber}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {q.section === 'MODULE_1_VOCAB' || q.section === 'KOTOBA'
                          ? '1-Modul: 文字・語彙'
                          : q.section === 'MODULE_2_GRAMMAR_READING' ||
                            q.section === 'BUNPOU' ||
                            q.section === 'DOKKAI'
                          ? '2-Modul: 文法・読解'
                          : '3-Modul: 聴解 (Audio)'}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">
                        • {q.points} ball
                      </span>
                    </div>

                    {q.mondaiTitle && (
                      <p className="text-xs font-semibold text-foreground/80 pt-0.5">
                        {q.mondaiTitle}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveQuestion(q.id, 'UP')}
                      disabled={isFirst || reordering}
                      className="h-8 w-8 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary disabled:opacity-30 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                      title="Yuqoriga siljitish"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveQuestion(q.id, 'DOWN')}
                      disabled={isLast || reordering}
                      className="h-8 w-8 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary disabled:opacity-30 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                      title="Pastga siljitish"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateQuestion(q)}
                      className="h-8 w-8 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                      title="Savolni nusxalash"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(q)}
                      className="h-8 px-2.5 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary text-foreground text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5 text-primary" />
                      <span>Tahrirlash</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingQuestionId(q.id)}
                      className="h-8 w-8 rounded-xl border border-destructive/20 bg-destructive/5 hover:bg-destructive/10 text-destructive flex items-center justify-center transition-all cursor-pointer"
                      title="Oʻchirish"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Review / Pending Image Warning */}
                {(q.needsReview || q.needsImageUpload) && (
                  <div className="p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>
                          {q.needsImageUpload
                            ? 'Asl rasm yuklanishi kutilmoqda (AI mijoz fayl baytlarini uzata olmagan)'
                            : 'Admin tekshiruvi talab etiladi (Javob kaliti noaniq)'}
                        </span>
                      </div>
                      {q.reviewNote && (
                        <p className="text-muted-foreground">{q.reviewNote}</p>
                      )}
                      {q.pendingImageAssets && q.pendingImageAssets.length > 0 && (
                        <p className="text-[11px] font-mono text-amber-700 dark:text-amber-300">
                          Kutilayotgan fayl(lar): {q.pendingImageAssets.join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border border-border/60 hover:bg-secondary text-xs font-bold text-foreground cursor-pointer">
                        {inlineUploadingQId === q.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <UploadCloud className="h-3.5 w-3.5 text-primary" />
                        )}
                        <span>Rasm yuklash</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={(e) => handleInlineImageUpload(q, e)}
                          disabled={inlineUploadingQId === q.id}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleVerifyQuestion(q.id)}
                        disabled={verifyingQId === q.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        {verifyingQId === q.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        <span>Tasdiqlash</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Context if available */}
                {q.contextText && (
                  <div className="p-3.5 rounded-2xl bg-secondary/20 border border-border/40 text-xs font-medium text-foreground whitespace-pre-line leading-relaxed">
                    {q.contextText}
                  </div>
                )}

                {/* Question Image(s) if available */}
                {(() => {
                  const imgs =
                    q.imageUrls && q.imageUrls.length > 0
                      ? q.imageUrls
                      : q.imageUrl
                        ? [q.imageUrl]
                        : [];
                  if (imgs.length === 0) return null;
                  return (
                    <div className="flex flex-wrap gap-2.5">
                      {imgs.map((imgSrc, imgIdx) => (
                        <div
                          key={imgIdx}
                          className="rounded-2xl border border-border/60 bg-secondary/10 p-2 inline-block max-w-md"
                        >
                          <img
                            src={getMediaUrl(imgSrc)}
                            alt={`Savol ${q.questionNumber} rasmi ${imgs.length > 1 ? imgIdx + 1 : ''}`}
                            className="max-h-56 rounded-xl object-contain"
                          />
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Question Text */}
                <p className="text-sm sm:text-base font-bold text-foreground leading-relaxed">
                  {q.questionText}
                </p>

                {/* Options Grid */}
                <div className="grid gap-2 sm:grid-cols-2 pt-1">
                  {q.options?.map((opt, optIdx) => {
                    const isCorrect = q.correctAnswer === opt;
                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold ${
                          isCorrect
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 shadow-xs'
                            : 'border-border/60 bg-secondary/10 text-muted-foreground'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="h-6 w-6 rounded-lg bg-card border border-border/60 flex items-center justify-center text-[11px] font-bold shrink-0">
                            {optIdx + 1}
                          </span>
                          <span className="truncate">{opt}</span>
                        </div>
                        {isCorrect && (
                          <span className="text-[11px] font-bold text-emerald-500 shrink-0 ml-2">
                            Toʻgʻri javob ✓
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                {q.explanation && (
                  <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-primary font-bold">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Oʻzbek tilidagi tushuntirish:</span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Question Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-border/70 bg-card p-6 sm:p-7 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <h2 className="text-base sm:text-lg font-bold text-foreground">
                {editingQuestion ? 'Savolni Tahrirlash' : 'Yangi Savol Qoʻshish'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="h-8 w-8 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs font-medium text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 max-h-[74vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-4 gap-3">
                <div className="space-y-1 col-span-2">
                  <label className="text-xs font-semibold text-foreground">Imtihon Moduli *</label>
                  <select
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-card text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    <option value="MODULE_1_VOCAB">1-Modul: 文字・語彙 (Lugʻat & Kanji)</option>
                    <option value="MODULE_2_GRAMMAR_READING">2-Modul: 文法・読解 (Grammatika & Oʻqish)</option>
                    <option value="MODULE_3_LISTENING">3-Modul: 聴解 (Tinglab tushunish Audio)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Savol №</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.questionNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, questionNumber: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Tartib</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.order}
                    onChange={(e) =>
                      setFormData({ ...formData, order: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div className="space-y-1 col-span-3">
                  <label className="text-xs font-semibold text-foreground">Mondai Nomi / Yoʻriqnomasi</label>
                  <input
                    type="text"
                    value={formData.mondaiTitle}
                    onChange={(e) => setFormData({ ...formData, mondaiTitle: e.target.value })}
                    placeholder="Masalan: 問題1: 漢字の 読み方"
                    className="w-full h-10 px-3.5 rounded-xl border border-border/60 bg-secondary/20 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Ball</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Kontekst / Matn / Dialog (ixtiyoriy)
                </label>
                <textarea
                  rows={2}
                  value={formData.contextText}
                  onChange={(e) => setFormData({ ...formData, contextText: e.target.value })}
                  placeholder="Oʻqish matni yoki tinglash dialogi skripti..."
                  className="w-full p-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              {/* Multi-Image Upload / URL for Question */}
              <div className="space-y-2.5 p-3 rounded-2xl border border-border/60 bg-secondary/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-primary" />
                    <span>Savol rasmlari (ixtiyoriy — maksimal 10 ta, PNG/JPG/WebP/GIF)</span>
                  </span>
                  <input
                    ref={imageInputRef}
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={isUploadingImage || formData.imageUrls.length >= 10}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[11px] font-bold hover:bg-primary/20 cursor-pointer disabled:opacity-50"
                  >
                    {isUploadingImage ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <UploadCloud className="h-3 w-3" />
                    )}
                    <span>{isUploadingImage ? 'Yuklanmoqda...' : 'Rasm yuklash'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newImageUrlInput}
                    onChange={(e) => setNewImageUrlInput(e.target.value)}
                    placeholder="https://... (yoki yuqoridan fayl yuklang)"
                    className="flex-1 h-9 px-3 rounded-xl border border-border/60 bg-card text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    disabled={!newImageUrlInput.trim()}
                    className="h-9 px-3 rounded-xl border border-border/60 bg-card hover:bg-secondary text-xs font-bold text-foreground cursor-pointer disabled:opacity-40"
                  >
                    Qoʻshish
                  </button>
                </div>

                {formData.imageUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {formData.imageUrls.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative inline-block rounded-xl overflow-hidden border border-border/60 bg-card p-1.5"
                      >
                        <img
                          src={getMediaUrl(imgUrl)}
                          alt={`Savol rasmi ${idx + 1}`}
                          className="h-24 max-w-[160px] rounded-lg object-contain"
                        />
                        {idx === 0 && (
                          <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">
                            Asosiy
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center text-[10px] shadow cursor-pointer"
                          title="Rasmni olib tashlash"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3 rounded-2xl border border-border/60 bg-secondary/10 space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.needsReview}
                    onChange={(e) =>
                      setFormData({ ...formData, needsReview: e.target.checked })
                    }
                  />
                  <span>Tekshirish kerak (needsReview) sifatida belgilash</span>
                </label>
                {formData.needsReview && (
                  <input
                    type="text"
                    value={formData.reviewNote}
                    onChange={(e) =>
                      setFormData({ ...formData, reviewNote: e.target.value })
                    }
                    placeholder="Tekshirish sababi (masalan: PDF kaliti noaniq)..."
                    className="w-full h-9 px-3 rounded-xl border border-border/60 bg-card text-xs text-foreground"
                  />
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">Savol Matni *</label>
                <input
                  type="text"
                  value={formData.questionText}
                  onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                  placeholder="Masalan: 毎朝、しんぶんを 読みます。"
                  className="w-full h-10 px-3.5 rounded-xl border border-border/60 bg-secondary/20 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              {/* 4 Options & Correct Answer Radio */}
              <div className="space-y-2 pt-1">
                <label className="text-xs font-semibold text-foreground">
                  Variantlar (2–4 ta) va Toʻgʻri Javobni belgilang *
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {formData.options.map((opt, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-2 p-2 rounded-xl border transition-colors ${
                        formData.correctAnswerIndex === idx
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-border/60 bg-secondary/20'
                      }`}
                    >
                      <input
                        type="radio"
                        id={`opt-radio-${idx}`}
                        name="correctAnswerIndex"
                        checked={formData.correctAnswerIndex === idx}
                        onChange={() => setFormData({ ...formData, correctAnswerIndex: idx })}
                        className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`${idx + 1}-variant${idx >= 2 ? ' (ixtiyoriy)' : ' *'}`}
                        className="flex-1 h-8 px-2.5 rounded-lg border border-border/50 bg-card text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        required={idx < 2}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Oʻzbek Tilidagi Tushuntirish (Grammatik qoida)
                </label>
                <textarea
                  rows={2}
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  placeholder="Nima uchun bu javob toʻgʻri ekanligining batafsil izohi..."
                  className="w-full p-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border/50">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={modalLoading}
                  className="px-4 py-2 rounded-xl border border-border/60 bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-all cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 active:scale-95 shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {modalLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  <span>Saqlash</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test Settings Modal */}
      {testModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <Settings className="h-4 w-4 text-primary" />
                <span>Test Sozlamalarini Tahrirlash</span>
              </h2>
              <button
                type="button"
                onClick={() => setTestModalOpen(false)}
                className="h-8 w-8 rounded-xl border border-border/60 bg-secondary/30 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {testModalError && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive font-medium">
                {testModalError}
              </div>
            )}

            <form onSubmit={handleSaveTestSettings} className="space-y-3.5 max-h-[72vh] overflow-y-auto pr-1">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">Test Nomi *</label>
                <input
                  type="text"
                  value={testForm.title}
                  onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Slug *</label>
                  <input
                    type="text"
                    value={testForm.slug}
                    onChange={(e) => setTestForm({ ...testForm, slug: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Kategoriya</label>
                  <select
                    value={testForm.category}
                    onChange={(e) =>
                      setTestForm({ ...testForm, category: e.target.value as JlptCategory })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-card text-xs font-bold cursor-pointer"
                  >
                    <option value="MOCK_EXAM">Mock Imtihon</option>
                    <option value="VOCABULARY_KANJI">Lugʻat & Kanji</option>
                    <option value="GRAMMAR_READING">Grammatika & Oʻqish</option>
                    <option value="LISTENING">Tinglab tushunish</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Daraja</label>
                  <select
                    value={testForm.level}
                    onChange={(e) =>
                      setTestForm({ ...testForm, level: e.target.value as JlptLevel })
                    }
                    className="w-full h-10 px-2.5 rounded-xl border border-border/60 bg-card text-xs font-bold cursor-pointer"
                  >
                    {['N5', 'N4', 'N3', 'N2', 'N1', 'OTHER'].map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Daqiqa</label>
                  <input
                    type="number"
                    min={1}
                    value={testForm.durationMinutes}
                    onChange={(e) =>
                      setTestForm({ ...testForm, durationMinutes: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Jami ball</label>
                  <input
                    type="number"
                    min={1}
                    value={testForm.totalScore}
                    onChange={(e) =>
                      setTestForm({ ...testForm, totalScore: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">Oʻtish</label>
                  <input
                    type="number"
                    min={1}
                    value={testForm.passingScore}
                    onChange={(e) =>
                      setTestForm({ ...testForm, passingScore: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                    <LinkIcon className="h-3 w-3" /> Choukai Audio URL / R2 Key
                  </label>
                  <input
                    ref={testAudioInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleUploadTestAudio}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => testAudioInputRef.current?.click()}
                    disabled={isUploadingTestAudio}
                    className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                  >
                    {isUploadingTestAudio ? 'Yuklanmoqda...' : 'Audio fayl yuklash'}
                  </button>
                </div>
                <input
                  type="text"
                  value={testForm.audioUrl}
                  onChange={(e) => setTestForm({ ...testForm, audioUrl: e.target.value })}
                  placeholder="https://... yoki audio/..."
                  className="w-full h-9 px-3 rounded-xl border border-border/60 bg-secondary/20 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">Tavsif</label>
                <textarea
                  rows={2}
                  value={testForm.description}
                  onChange={(e) => setTestForm({ ...testForm, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border/60 bg-secondary/20 text-xs resize-none"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={testForm.isPublished}
                    onChange={(e) => setTestForm({ ...testForm, isPublished: e.target.checked })}
                  />
                  <span>Faol (Published)</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={testForm.isPremium}
                    onChange={(e) => setTestForm({ ...testForm, isPremium: e.target.checked })}
                  />
                  <span>Faqat Pro obuna</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/50">
                <button
                  type="button"
                  onClick={() => setTestModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border/60 text-xs font-semibold cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={testModalLoading}
                  className="px-5 py-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground cursor-pointer disabled:opacity-50"
                >
                  {testModalLoading ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk JSON Import Modal */}
      {bulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <FileJson className="h-4 w-4 text-emerald-500" />
                <span>Bulk JSON Savollar Importi</span>
              </h2>
              <button
                type="button"
                onClick={() => setBulkModalOpen(false)}
                className="h-8 w-8 rounded-xl border border-border/60 bg-secondary/30 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBulkMode('merge')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    bulkMode === 'merge'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card border-border/60 text-muted-foreground'
                  }`}
                >
                  Merge (Qoʻshish / yangilash)
                </button>
                <button
                  type="button"
                  onClick={() => setBulkMode('replace')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    bulkMode === 'replace'
                      ? 'bg-destructive text-destructive-foreground border-destructive'
                      : 'bg-card border-border/60 text-muted-foreground'
                  }`}
                >
                  Replace (Hammasini almashtirish)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={jsonFileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleJsonFilePick}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => jsonFileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl border border-border/60 bg-secondary/40 text-xs font-semibold hover:bg-secondary cursor-pointer"
                >
                  .json fayl tanlash
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBulkJson(BULK_TEMPLATE);
                    setBulkError(null);
                    setBulkPreview(null);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-border/60 bg-secondary/40 text-xs font-semibold hover:bg-secondary cursor-pointer"
                >
                  Namuna qoʻyish
                </button>
              </div>
            </div>

            {bulkError && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive font-medium">
                {bulkError}
              </div>
            )}

            {bulkPreview && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                Validatsiya muvaffaqiyatli! {bulkPreview.count} ta savol ({bulkPreview.mode} rejimi)
                importga tayyor.
              </div>
            )}

            <textarea
              rows={12}
              value={bulkJson}
              onChange={(e) => {
                setBulkJson(e.target.value);
                setBulkPreview(null);
              }}
              placeholder='{"questions": [ ... ]} yoki [ ... ] koʻrinishida JSON kiriting...'
              className="w-full p-3.5 rounded-2xl border border-border/60 bg-secondary/20 text-xs font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
              <button
                type="button"
                onClick={() => setBulkModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-border/60 text-xs font-semibold cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={handleBulkValidate}
                disabled={bulkLoading || !bulkJson.trim()}
                className="px-4 py-2 rounded-xl border border-primary/40 bg-primary/10 text-primary text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Tekshirish (Dry Run)
              </button>
              <button
                type="button"
                onClick={handleBulkImport}
                disabled={bulkLoading || !bulkJson.trim()}
                className="px-5 py-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground cursor-pointer disabled:opacity-50"
              >
                {bulkLoading ? 'Yuklanmoqda...' : 'Import qilish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Question Modal */}
      {deletingQuestionId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-destructive/30 bg-card p-6 shadow-2xl space-y-4 text-center">
            <Trash2 className="h-10 w-10 text-destructive mx-auto" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-foreground">Savolni oʻchirish</h3>
              <p className="text-xs text-muted-foreground">
                Haqiqatan ham bu savolni oʻchirib tashlamoqchimisiz?
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingQuestionId(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl border border-border/60 bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-all cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-destructive text-xs font-bold text-destructive-foreground hover:opacity-90 active:scale-95 shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? 'Oʻchirilmoqda...' : 'Ha, oʻchirilsin'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
