'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  BookOpen,
  FileText,
  PenTool,
  HelpCircle,
  Layers,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
} from 'lucide-react';
import { api, LessonReviewSectionItem } from '@/lib/api';
import { useLang } from '@/lib/i18n';

type AdminTab = 'kotoba' | 'bunpou' | 'kanji' | 'renshuu' | 'reviews';

export default function AdminLessonContentEditor() {
  const { lang } = useLang();
  const params = useParams();
  const courseId = params.courseId as string;
  const lessonId = params.lessonId as string;

  const [lesson, setLesson] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState<AdminTab>('kotoba');

  // Kotoba form
  const [kotobaModal, setKotobaModal] = React.useState(false);
  const [kotobaForm, setKotobaForm] = React.useState<any>({
    word: '',
    furigana: '',
    romaji: '',
    meaningUz: '',
    partOfSpeech: 'Ot',
    sampleSentence: '',
    sampleSentenceUz: '',
  });

  // Bunpou form
  const [bunpouModal, setBunpouModal] = React.useState(false);
  const [bunpouForm, setBunpouForm] = React.useState<any>({
    title: '',
    structure: '',
    explanationUz: '',
    examples: [{ japanese: '', romaji: '', uzbek: '' }],
  });

  // Kanji form
  const [kanjiModal, setKanjiModal] = React.useState(false);
  const [kanjiForm, setKanjiForm] = React.useState<any>({
    character: '',
    onyomi: '',
    kunyomi: '',
    meaningUz: '',
    strokeCount: 4,
    radical: '',
    examples: [{ word: '', reading: '', meaning: '' }],
  });

  // Renshuu form
  const [renshuuModal, setRenshuuModal] = React.useState(false);
  const [renshuuForm, setRenshuuForm] = React.useState<any>({
    type: 'QUIZ',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
  });

  // Review section form
  const [reviewModal, setReviewModal] = React.useState(false);
  const [reviewForm, setReviewForm] = React.useState<Partial<LessonReviewSectionItem>>({
    title: '',
    content: '',
    japaneseNote: '',
    uzbekNote: '',
    afterQuestionOrder: 5,
    order: 0,
    isPublished: true,
  });
  const [savingReview, setSavingReview] = React.useState(false);

  const loadContent = async () => {
    try {
      const data = await api.getAdminLessonContent(courseId, lessonId);
      setLesson(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadContent();
  }, [courseId, lessonId]);

  // Kotoba handlers
  const handleSaveKotoba = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kotobaForm.word || !kotobaForm.meaningUz) return;
    try {
      await api.saveAdminKotoba(courseId, lessonId, kotobaForm);
      setKotobaModal(false);
      setKotobaForm({ word: '', furigana: '', romaji: '', meaningUz: '', partOfSpeech: 'Ot', sampleSentence: '', sampleSentenceUz: '' });
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteKotoba = async (id: string) => {
    try {
      await api.deleteAdminKotoba(courseId, lessonId, id);
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  // Bunpou handlers
  const handleSaveBunpou = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bunpouForm.title || !bunpouForm.explanationUz) return;
    try {
      await api.saveAdminBunpou(courseId, lessonId, bunpouForm);
      setBunpouModal(false);
      setBunpouForm({ title: '', structure: '', explanationUz: '', examples: [{ japanese: '', romaji: '', uzbek: '' }] });
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteBunpou = async (id: string) => {
    try {
      await api.deleteAdminBunpou(courseId, lessonId, id);
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  // Kanji handlers
  const handleSaveKanji = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kanjiForm.character || !kanjiForm.meaningUz) return;
    try {
      await api.saveAdminKanji(courseId, lessonId, kanjiForm);
      setKanjiModal(false);
      setKanjiForm({ character: '', onyomi: '', kunyomi: '', meaningUz: '', strokeCount: 4, radical: '', examples: [{ word: '', reading: '', meaning: '' }] });
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteKanji = async (id: string) => {
    try {
      await api.deleteAdminKanji(courseId, lessonId, id);
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  // Renshuu handlers
  const handleSaveRenshuu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renshuuForm.question || !renshuuForm.correctAnswer) return;
    try {
      await api.saveAdminRenshuu(courseId, lessonId, renshuuForm);
      setRenshuuModal(false);
      setRenshuuForm({ type: 'QUIZ', question: '', options: ['', '', '', ''], correctAnswer: '', explanation: '' });
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteRenshuu = async (id: string) => {
    try {
      await api.deleteAdminRenshuu(courseId, lessonId, id);
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  // Review Section handlers
  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.title?.trim() || !reviewForm.content?.trim() || savingReview) return;
    setSavingReview(true);
    try {
      await api.saveAdminLessonReview(courseId, lessonId, {
        ...(reviewForm.id ? { id: reviewForm.id } : {}),
        title: reviewForm.title.trim(),
        content: reviewForm.content.trim(),
        japaneseNote: reviewForm.japaneseNote?.trim() || undefined,
        uzbekNote: reviewForm.uzbekNote?.trim() || undefined,
        afterQuestionOrder: Number(reviewForm.afterQuestionOrder) || 5,
        order: Number(reviewForm.order) || 0,
        isPublished: reviewForm.isPublished !== false,
      });
      setReviewModal(false);
      setReviewForm({
        title: '',
        content: '',
        japaneseNote: '',
        uzbekNote: '',
        afterQuestionOrder: 5,
        order: 0,
        isPublished: true,
      });
      await loadContent();
    } catch (e) {
      console.error(e);
    } finally {
      setSavingReview(false);
    }
  };

  const handleToggleReviewPublished = async (rev: LessonReviewSectionItem) => {
    try {
      await api.saveAdminLessonReview(courseId, lessonId, {
        id: rev.id,
        title: rev.title,
        content: rev.content,
        japaneseNote: rev.japaneseNote || undefined,
        uzbekNote: rev.uzbekNote || undefined,
        afterQuestionOrder: rev.afterQuestionOrder,
        order: rev.order,
        isPublished: !rev.isPublished,
      });
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMoveReview = async (index: number, direction: -1 | 1) => {
    const list: LessonReviewSectionItem[] = [...(lesson?.reviewSections || [])];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const [moved] = list.splice(index, 1);
    list.splice(targetIdx, 0, moved);
    try {
      await api.reorderAdminLessonReviews(
        courseId,
        lessonId,
        list.map((r) => r.id),
      );
      await loadContent();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await api.deleteAdminLessonReview(courseId, lessonId, id);
      await loadContent();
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
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 max-w-5xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Link
          href={`/${lang}/admin/courses/${courseId}/modules`}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Modullar va darslar roʻyxatiga qaytish</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                {lesson?.japaneseTitle || `${lesson?.order}-dars`}
              </span>
            </div>
            <h1 className="headline text-[22px] font-bold text-foreground mt-1">
              {lesson?.title}
            </h1>
          </div>

          <Link
            href={`/${lang}/dashboard/courses/${courseId}/lessons/${lessonId}`}
            target="_blank"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-secondary text-foreground text-[12px] font-semibold hover:bg-secondary/80 self-start sm:self-auto"
          >
            <span>Oʻquvchi koʻrinishida ochish</span>
          </Link>
        </div>
      </div>

      {/* 5 Tabs Selector */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('kotoba')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'kotoba' ? 'bg-foreground text-background shadow-xs' : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>1. Kotoba ({lesson?.kotobaItems?.length || 0})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bunpou')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'bunpou' ? 'bg-foreground text-background shadow-xs' : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>2. Bunpou ({lesson?.bunpouItems?.length || 0})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('kanji')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'kanji' ? 'bg-foreground text-background shadow-xs' : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          <PenTool className="h-4 w-4" />
          <span>3. Kanji ({lesson?.kanjiItems?.length || 0})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('renshuu')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'renshuu' ? 'bg-foreground text-background shadow-xs' : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>4. Renshuu ({lesson?.renshuuItems?.length || 0})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'reviews' ? 'bg-foreground text-background shadow-xs' : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>5. Takrorlash ({lesson?.reviewSections?.length || 0})</span>
        </button>
      </div>

      {/* TAB 1: KOTOBA */}
      {activeTab === 'kotoba' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-[16px] text-foreground">Lugʻat soʻzlari</h3>
            <button
              type="button"
              onClick={() => {
                setKotobaForm({ word: '', furigana: '', romaji: '', meaningUz: '', partOfSpeech: 'Ot', sampleSentence: '', sampleSentenceUz: '' });
                setKotobaModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0071e3] text-white text-[12px] font-semibold hover:bg-[#0077ed]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Soʻz qoʻshish</span>
            </button>
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-secondary/60 text-muted-foreground uppercase text-[11px] font-bold border-b border-border">
                <tr>
                  <th className="p-3">Soʻz (Kana/Kanji)</th>
                  <th className="p-3">Romaji</th>
                  <th className="p-3">Oʻzbekcha maʼnosi</th>
                  <th className="p-3">Turi</th>
                  <th className="p-3 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {lesson?.kotobaItems?.map((k: any) => (
                  <tr key={k.id} className="hover:bg-secondary/20">
                    <td className="p-3 font-bold font-japanese text-foreground text-[15px]">{k.word}</td>
                    <td className="p-3 font-mono text-muted-foreground">{k.romaji}</td>
                    <td className="p-3 font-semibold text-foreground">{k.meaningUz}</td>
                    <td className="p-3 text-muted-foreground">{k.partOfSpeech}</td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setKotobaForm({
                              id: k.id,
                              word: k.word || '',
                              furigana: k.furigana || '',
                              romaji: k.romaji || '',
                              meaningUz: k.meaningUz || '',
                              partOfSpeech: k.partOfSpeech || 'Ot',
                              sampleSentence: k.sampleSentence || '',
                              sampleSentenceUz: k.sampleSentenceUz || '',
                            });
                            setKotobaModal(true);
                          }}
                          className="p-1 text-muted-foreground hover:text-primary cursor-pointer"
                          title="Tahrirlash"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteKotoba(k.id)}
                          className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                          title="Oʻchirish"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: BUNPOU */}
      {activeTab === 'bunpou' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-[16px] text-foreground">Grammatika qoidalari</h3>
            <button
              type="button"
              onClick={() => {
                setBunpouForm({ title: '', structure: '', explanationUz: '', examples: [{ japanese: '', romaji: '', uzbek: '' }] });
                setBunpouModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0071e3] text-white text-[12px] font-semibold hover:bg-[#0077ed]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Qoida qoʻshish</span>
            </button>
          </div>

          <div className="space-y-3">
            {lesson?.bunpouItems?.map((b: any, idx: number) => (
              <div key={b.id} className="rounded-2xl border border-border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-[15px] text-foreground">{b.title}</h4>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setBunpouForm({
                          id: b.id,
                          title: b.title || '',
                          structure: b.structure || '',
                          explanationUz: b.explanationUz || '',
                          examples:
                            Array.isArray(b.examples) && b.examples.length > 0
                              ? b.examples
                              : [{ japanese: '', romaji: '', uzbek: '' }],
                        });
                        setBunpouModal(true);
                      }}
                      className="p-1 text-muted-foreground hover:text-primary cursor-pointer"
                      title="Tahrirlash"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBunpou(b.id)}
                      className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                      title="Oʻchirish"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {b.structure && (
                  <div className="text-[12px] font-mono text-primary bg-primary/10 px-2 py-1 rounded-md w-fit">
                    {b.structure}
                  </div>
                )}
                <p className="text-[13px] text-muted-foreground">{b.explanationUz}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: KANJI */}
      {activeTab === 'kanji' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-[16px] text-foreground">Kanji Iyerogliflari</h3>
            <button
              type="button"
              onClick={() => {
                setKanjiForm({ character: '', onyomi: '', kunyomi: '', meaningUz: '', strokeCount: 4, radical: '', examples: [{ word: '', reading: '', meaning: '' }] });
                setKanjiModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0071e3] text-white text-[12px] font-semibold hover:bg-[#0077ed]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Kanji qoʻshish</span>
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {lesson?.kanjiItems?.map((k: any) => (
              <div key={k.id} className="rounded-2xl border border-border bg-card p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-[26px] font-bold font-japanese">
                    {k.character}
                  </div>
                  <div>
                    <h4 className="font-bold text-[14px] text-foreground">{k.meaningUz}</h4>
                    <p className="text-[12px] text-muted-foreground">On: {k.onyomi || '—'} | Kun: {k.kunyomi || '—'}</p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setKanjiForm({
                        id: k.id,
                        character: k.character || '',
                        onyomi: k.onyomi || '',
                        kunyomi: k.kunyomi || '',
                        meaningUz: k.meaningUz || '',
                        strokeCount: k.strokeCount || 4,
                        radical: k.radical || '',
                        examples:
                          Array.isArray(k.examples) && k.examples.length > 0
                            ? k.examples
                            : [{ word: '', reading: '', meaning: '' }],
                      });
                      setKanjiModal(true);
                    }}
                    className="p-1 text-muted-foreground hover:text-primary cursor-pointer"
                    title="Tahrirlash"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteKanji(k.id)}
                    className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                    title="Oʻchirish"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: RENSHUU */}
      {activeTab === 'renshuu' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-[16px] text-foreground">Mashq va test savollari</h3>
            <button
              type="button"
              onClick={() => {
                setRenshuuForm({ type: 'QUIZ', question: '', options: ['', '', '', ''], correctAnswer: '', explanation: '' });
                setRenshuuModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0071e3] text-white text-[12px] font-semibold hover:bg-[#0077ed]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Savol qoʻshish</span>
            </button>
          </div>

          <div className="space-y-3">
            {lesson?.renshuuItems?.map((r: any, idx: number) => (
              <div key={r.id} className="rounded-2xl border border-border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-[14px] text-foreground">
                    {idx + 1}. {r.question}
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRenshuuForm({
                          id: r.id,
                          type: r.type || 'QUIZ',
                          question: r.question || '',
                          options:
                            Array.isArray(r.options) && r.options.length > 0
                              ? r.options
                              : ['', '', '', ''],
                          correctAnswer: r.correctAnswer || '',
                          explanation: r.explanation || '',
                        });
                        setRenshuuModal(true);
                      }}
                      className="p-1 text-muted-foreground hover:text-primary cursor-pointer"
                      title="Tahrirlash"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRenshuu(r.id)}
                      className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                      title="Oʻchirish"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="text-[12px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  Toʻgʻri javob: {r.correctAnswer}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: TAKRORLASH (REVIEW SECTIONS) */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-[16px] text-foreground">
                Takrorlash boʻlimlari (Har 5 savoldan keyin)
              </h3>
              <p className="text-[12px] text-muted-foreground">
                Test savollari orasida chiqadigan qisqa qoida va xulosa eslatmalarini boshqaring.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextCheckpoint = Math.max(
                  5,
                  ((lesson?.reviewSections?.length || 0) + 1) * 5,
                );
                setReviewForm({
                  title: '',
                  content: '',
                  japaneseNote: '',
                  uzbekNote: '',
                  afterQuestionOrder: nextCheckpoint,
                  order: (lesson?.reviewSections?.length || 0) + 1,
                  isPublished: true,
                });
                setReviewModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0071e3] text-white text-[12px] font-semibold hover:bg-[#0077ed] self-start sm:self-auto cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Takrorlash boʻlimi qoʻshish</span>
            </button>
          </div>

          {!lesson?.reviewSections || lesson.reviewSections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-2">
              <Layers className="h-8 w-8 text-muted-foreground mx-auto" />
              <p className="text-sm font-semibold text-foreground">
                Hali takrorlash boʻlimlari qoʻshilmagan
              </p>
              <p className="text-xs text-muted-foreground">
                Har 5 ta Renshuu savolidan keyin oʻquvchilarga koʻrinadigan qisqa xulosa qoʻshing.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {lesson.reviewSections.map((rev: LessonReviewSectionItem, idx: number) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-border bg-card p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
                        {rev.afterQuestionOrder}-savoldan keyin
                      </span>
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          rev.isPublished
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-secondary text-muted-foreground'
                        }`}
                      >
                        {rev.isPublished ? 'Nashr qilingan' : 'Qoralama'}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        Tartib: #{idx + 1}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveReview(idx, -1)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                        title="Yuqoriga surish"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === lesson.reviewSections.length - 1}
                        onClick={() => handleMoveReview(idx, 1)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                        title="Pastga surish"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleReviewPublished(rev)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-primary cursor-pointer"
                        title={rev.isPublished ? 'Qoralamaga oʻtkazish' : 'Nashr qilish'}
                      >
                        {rev.isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewForm({ ...rev });
                          setReviewModal(true);
                        }}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-primary cursor-pointer"
                        title="Tahrirlash"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive cursor-pointer"
                        title="Oʻchirish"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h4 className="font-bold text-[15px] text-foreground">{rev.title}</h4>
                  <p className="text-[13px] text-muted-foreground whitespace-pre-line">
                    {rev.content}
                  </p>

                  {(rev.japaneseNote || rev.uzbekNote) && (
                    <div className="grid gap-2 sm:grid-cols-2 pt-1">
                      {rev.japaneseNote && (
                        <div className="rounded-xl bg-secondary/60 px-3 py-2 text-[12px] font-japanese text-foreground">
                          {rev.japaneseNote}
                        </div>
                      )}
                      {rev.uzbekNote && (
                        <div className="uzbek-translation-box px-3 py-2 text-[12px]">
                          {rev.uzbekNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* KOTOBA MODAL */}
      {kotobaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-foreground">Yangi soʻz kiritish</h3>
              <button onClick={() => setKotobaModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveKotoba} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Soʻz (Yaponcha) *</label>
                  <input
                    type="text"
                    required
                    value={kotobaForm.word}
                    onChange={(e) => setKotobaForm({ ...kotobaForm, word: e.target.value })}
                    placeholder="わたし"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-japanese"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Romaji</label>
                  <input
                    type="text"
                    value={kotobaForm.romaji}
                    onChange={(e) => setKotobaForm({ ...kotobaForm, romaji: e.target.value })}
                    placeholder="watashi"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Oʻzbekcha maʼnosi *</label>
                  <input
                    type="text"
                    required
                    value={kotobaForm.meaningUz}
                    onChange={(e) => setKotobaForm({ ...kotobaForm, meaningUz: e.target.value })}
                    placeholder="men"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Soʻz turkumi</label>
                  <input
                    type="text"
                    value={kotobaForm.partOfSpeech}
                    onChange={(e) => setKotobaForm({ ...kotobaForm, partOfSpeech: e.target.value })}
                    placeholder="Olmosh / Ot / Feʼl"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Misol gap (Yaponcha)</label>
                <input
                  type="text"
                  value={kotobaForm.sampleSentence}
                  onChange={(e) => setKotobaForm({ ...kotobaForm, sampleSentence: e.target.value })}
                  placeholder="わたしは がくせいです。"
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-japanese"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Misol gap tarjimasi</label>
                <input
                  type="text"
                  value={kotobaForm.sampleSentenceUz}
                  onChange={(e) => setKotobaForm({ ...kotobaForm, sampleSentenceUz: e.target.value })}
                  placeholder="Men talabaman."
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setKotobaModal(false)}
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

      {/* BUNPOU MODAL */}
      {bunpouModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-foreground">Grammatika qoidasi</h3>
              <button onClick={() => setBunpouModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveBunpou} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Qoida nomi *</label>
                <input
                  type="text"
                  required
                  value={bunpouForm.title}
                  onChange={(e) => setBunpouForm({ ...bunpouForm, title: e.target.value })}
                  placeholder="1. N1 は N2 です"
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-japanese"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Formula / Struktura</label>
                <input
                  type="text"
                  value={bunpouForm.structure}
                  onChange={(e) => setBunpouForm({ ...bunpouForm, structure: e.target.value })}
                  placeholder="N1 [Ot] は N2 [Ot] です"
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-japanese"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Oʻzbekcha tushuntirish *</label>
                <textarea
                  rows={3}
                  required
                  value={bunpouForm.explanationUz}
                  onChange={(e) => setBunpouForm({ ...bunpouForm, explanationUz: e.target.value })}
                  placeholder="は koʻmakchisi gap mavzusini bildiradi..."
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBunpouModal(false)}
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

      {/* KANJI MODAL */}
      {kanjiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-foreground">Kanji Iyeroglifi</h3>
              <button onClick={() => setKanjiModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveKanji} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Belgi (Kanji) *</label>
                  <input
                    type="text"
                    required
                    value={kanjiForm.character}
                    onChange={(e) => setKanjiForm({ ...kanjiForm, character: e.target.value })}
                    placeholder="日"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[16px] text-foreground focus:outline-none focus:border-primary font-japanese font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Oʻzbekcha maʼnosi *</label>
                  <input
                    type="text"
                    required
                    value={kanjiForm.meaningUz}
                    onChange={(e) => setKanjiForm({ ...kanjiForm, meaningUz: e.target.value })}
                    placeholder="Quyosh, kun"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Onʼyomi</label>
                  <input
                    type="text"
                    value={kanjiForm.onyomi}
                    onChange={(e) => setKanjiForm({ ...kanjiForm, onyomi: e.target.value })}
                    placeholder="ニチ, ジツ"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-japanese"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Kunʼyomi</label>
                  <input
                    type="text"
                    value={kanjiForm.kunyomi}
                    onChange={(e) => setKanjiForm({ ...kanjiForm, kunyomi: e.target.value })}
                    placeholder="ひ, -び, -か"
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-japanese"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setKanjiModal(false)}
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

      {/* RENSHUU MODAL */}
      {renshuuModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-foreground">Mashq savoli kiritish</h3>
              <button onClick={() => setRenshuuModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveRenshuu} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Savol matni *</label>
                <textarea
                  rows={2}
                  required
                  value={renshuuForm.question}
                  onChange={(e) => setRenshuuForm({ ...renshuuForm, question: e.target.value })}
                  placeholder="わたし ___ がくせいです。"
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase text-muted-foreground">Javob variantlari (4 ta)</label>
                {renshuuForm.options.map((opt: string, idx: number) => (
                  <input
                    key={idx}
                    type="text"
                    placeholder={`Variant ${idx + 1}`}
                    value={opt}
                    onChange={(e) => {
                      const newOpts = [...renshuuForm.options];
                      newOpts[idx] = e.target.value;
                      setRenshuuForm({ ...renshuuForm, options: newOpts });
                    }}
                    className="w-full px-3.5 py-1.5 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  />
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Toʻgʻri javob *</label>
                <input
                  type="text"
                  required
                  value={renshuuForm.correctAnswer}
                  onChange={(e) => setRenshuuForm({ ...renshuuForm, correctAnswer: e.target.value })}
                  placeholder="Variantlardan birining aniq matni"
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">Tushuntirish</label>
                <input
                  type="text"
                  value={renshuuForm.explanation}
                  onChange={(e) => setRenshuuForm({ ...renshuuForm, explanation: e.target.value })}
                  placeholder="Nima uchun bu javob toʻgʻri..."
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRenshuuModal(false)}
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
      {/* REVIEW SECTION MODAL */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-foreground">
                {reviewForm.id ? 'Takrorlash boʻlimini tahrirlash' : 'Yangi takrorlash boʻlimi'}
              </h3>
              <button
                type="button"
                onClick={() => setReviewModal(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveReview} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                  Sarlavha *
                </label>
                <input
                  type="text"
                  required
                  value={reviewForm.title || ''}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  placeholder="1–5-savollar boʻyicha qisqa takrorlash"
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Qaysi savoldan keyin? *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={reviewForm.afterQuestionOrder ?? 5}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, afterQuestionOrder: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  />
                  <div className="flex gap-1 mt-1.5">
                    {[5, 10, 15, 20].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, afterQuestionOrder: num })}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                          reviewForm.afterQuestionOrder === num
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-muted-foreground'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                    Holati
                  </label>
                  <select
                    value={reviewForm.isPublished === false ? 'draft' : 'published'}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, isPublished: e.target.value === 'published' })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="published">Nashr qilingan</option>
                    <option value="draft">Qoralama</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                  Asosiy mazmuni *
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewForm.content || ''}
                  onChange={(e) => setReviewForm({ ...reviewForm, content: e.target.value })}
                  placeholder="は (wa) koʻmakchisi gap mavzusini koʻrsatadi, です (desu) esa gapni yakunlaydi..."
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                  Yaponcha misol / eslatma
                </label>
                <textarea
                  rows={2}
                  value={reviewForm.japaneseNote || ''}
                  onChange={(e) => setReviewForm({ ...reviewForm, japaneseNote: e.target.value })}
                  placeholder="わたしは がくせいです。"
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary font-japanese resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-muted-foreground mb-1">
                  Oʻzbekcha izoh / tarjima
                </label>
                <textarea
                  rows={2}
                  value={reviewForm.uzbekNote || ''}
                  onChange={(e) => setReviewForm({ ...reviewForm, uzbekNote: e.target.value })}
                  placeholder="Men talabaman."
                  className="w-full px-3.5 py-2 rounded-xl bg-secondary/40 border border-border text-[13px] text-foreground focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-border text-[12px] font-semibold cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={savingReview}
                  className="px-4 py-2 rounded-xl bg-[#0071e3] text-white text-[12px] font-semibold cursor-pointer disabled:opacity-50"
                >
                  {savingReview ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
