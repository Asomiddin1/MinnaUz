'use client';

import * as React from 'react';
import { BookOpen, PlayCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { api, CourseListItem } from '@/lib/api';
import { useLang } from '@/lib/i18n';

interface LessonsByLevelProps {
  targetLevel: string;
  lang: string;
  api: any;
}

export function LessonsByLevel({ targetLevel, lang, api }: LessonsByLevelProps) {
  const { t } = useLang();
  const clDict = t?.coursesPage;
  const [lessons, setLessons] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadLessons() {
      try {
        // Fetch courses and filter by level
        const data = await api.getCourses();
        const filtered = data.filter((c: any) => c.level === targetLevel);
        
        const lessonsData: any[] = [];
        filtered.forEach((course: any) => {
          // Create lesson items for each module
          const totalModules = course.totalModules || 3;
          for (let i = 1; i <= totalModules; i++) {
            lessonsData.push({
              id: `lesson-${course.id}-${i}`,
              courseId: course.id,
              courseTitle: course.title,
              level: course.level,
              module: i,
              title: `Modul ${i}: Asosiy mavzU`,
              videoUrl: `/${lang}/dashboard/courses/${course.slug || course.id}/modules/${i}/lesson-1`,
              order: i,
              completed: false,
              progress: 0,
            });
          }
        });
        
        setLessons(lessonsData);
      } catch (err) {
        console.error('Darslarni yuklashda xatolik:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLessons();
  }, [targetLevel, lang]);

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-80 rounded-[28px] border border-border bg-card/60 p-6 animate-pulse" />
        ))}
      </div>
    );
  }

  // Group lessons by module
  const groupedLessons = lessons.reduce((acc, lesson) => {
    const key = `module-${lesson.module}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(lesson);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-6">
      {/* Level Header */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[var(--torii)]">
            <BookOpen className="h-3.5 w-3.5" /> {'Daraja'}
          </span>
          <h2 className="headline text-[18px] font-bold text-foreground">
          {t?.dash?.levelTitle ?? 'N5 Darslar'}
        </h2>
        </div>
        <span className="text-[12px] font-medium text-muted-foreground">
          {lessons.length} ta dars
        </span>
      </div>

      {/* Lessons Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson) => {
          const isCompleted = lesson.completed;
          return (
            <div
              key={lesson.id}
              className={`group rounded-[20px] border border-border/80 bg-card p-5 transition-all duration-300 hover:shadow-md hover:border-primary/40 cursor-pointer ${
                isCompleted ? 'bg-emerald-500/10 text-emerald-500' : ''
              }`}
              onClick={() => {
                // Navigate to lesson
                window.location.href = `/${lang}/dashboard/courses/${lesson.courseId}/${lesson.module}`;
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground line-clamp-1">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {lesson.module}-modul, {lesson.level} daraja
                  </p>
                </div>
                <div className="shrink-0">
                  <span className={`rounded-full bg-${isCompleted ? 'emerald-500' : 'secondary'}/20 px-2 py-1 text-[10px] font-bold ${
                    isCompleted ? 'text-emerald-500' : 'text-muted-foreground'
                  } ${isCompleted ? 'border border-emerald-500/30' : ''}`}>
                    {isCompleted ? 'Tamamlandi' : 'Boshlanmagan'}
                  </span>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-border/40">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-muted-foreground">
                    {'Video dars'}
                  </p>
                  <span className="text-[12px] font-bold text-[var(--torii)]">
                    {lesson.progress}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden mt-1">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-primary'}`}
                    style={{ width: `${lesson.progress || 0}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}