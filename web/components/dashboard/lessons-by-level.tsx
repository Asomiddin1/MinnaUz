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
          // Create lesson items for each module - 25 lessons per level
          const totalModules = course.totalModules || 5;
          for (let i = 1; i <= totalModules; i++) {
            // Generate a unique image placeholder for each lesson
            const lessonImages = [
              '/lesson-bg-1.jpg',
              '/lesson-bg-2.jpg', 
              '/lesson-bg-3.jpg',
              '/lesson-bg-4.jpg',
              '/lesson-bg-5.jpg'
            ];
            const randomImg = lessonImages[i % lessonImages.length];
            
            lessonsData.push({
              id: `lesson-${course.id}-${i}`,
              courseId: course.id,
              courseTitle: course.title,
              level: course.level,
              module: i,
              title: `Modul ${i}: Asosiy mavzu`,
              videoUrl: `/${lang}/dashboard/courses/${course.slug || course.id}/modules/${i}/lesson-1`,
              order: i,
              completed: false,
              progress: 0,
              image: randomImg,
              description: `Modul ${i} darsi va mavzusi`,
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
            <BookOpen className="h-3.5 w-3.5" /> {clDict?.level || 'Daraja'}
          </span>
          <h2 className="headline text-[18px] font-bold text-foreground">
            {t?.dash?.levelTitle || 'N{targetLevel} Darslar'}
          </h2>
        </div>
        <span className="text-[12px] font-medium text-muted-foreground">
          {lessons.length} ta dars
        </span>
      </div>

      {/* Lessons Grid with Unfold Animation */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson) => {
          const isCompleted = lesson.completed;
          const module = lesson.module;
          
          return (
            <div
              key={lesson.id}
              className={`group rounded-[20px] border border-border/80 bg-card p-4 flex flex-col h-full transition-all duration-500 hover:shadow-md hover:border-primary/40 cursor-pointer ${
                isCompleted ? 'bg-emerald-500/10 text-emerald-500' : ''
              }`}
              onClick={() => {
                // Navigate to lesson
                window.location.href = `/${lang}/dashboard/courses/${lesson.courseId}/${lesson.module}`;
              }}
            >
              {/* Unfold Animation Area */}
              <div className="group-hover:translate-y-0 group-hover:scale-105 transition-transform duration-300 rounded-[16px] overflow-hidden h-64 bg-gradient-to-b from-secondary to-card shadow-lg">
                {/* Lesson Image with Ken Burns effect */}
                <div className="relative h-full w-full">
                  <img
                    src={lesson.image}
                    alt={lesson.title}
                    className="object-cover w-full h-full duration-700 ease-out transform group-hover:scale-105"
                    style={{ transition: 'transform 0.5s ease-out' }}
                  />
                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <PlayCircle className="h-12 w-12 text-white text-2xl" />
                  </div>
                </div>
              </div>

              {/* Lesson Content */}
              <div className="flex flex-col flex-1 p-4">
                <h3 className="font-semibold text-foreground line-clamp-2">
                  {lesson.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-2 line-clamp-1">
                  {lesson.description}
                </p>
              </div>

              {/* Progress and Status */}
              <div className="mt-3 pt-3 border-t border-border/40 flex items-between justify-between">
                <span className="text-[11px] text-muted-foreground">
                  {clDict?.module || 'Modul'} {lesson.module}
                </span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${isCompleted ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                    {isCompleted ? 'Tamamlandi' : 'Boshlanmagan'}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {lesson.progress}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}