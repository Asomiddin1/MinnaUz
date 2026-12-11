'use client';

import * as React from 'react';
import { Check, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { useLang } from '@/lib/i18n';

interface StreakCalendarProps {
  streakDays: number;
  activeDates: number[];
  variant?: 'card' | 'banner';
  dailyLadder?: number[];
  multiplier?: number;
  headerActions?: React.ReactNode;
  className?: string;
}

interface CalendarCell {
  day: number;
  inMonth: boolean;
}

// Resolve "today" on the client only (after hydration) to avoid SSR/CSR timezone mismatches
const subscribeToNothing = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function StreakCalendar({
  streakDays,
  activeDates,
  variant = 'card',
  dailyLadder,
  multiplier = 1,
  headerActions,
  className,
}: StreakCalendarProps) {
  const { t, lang } = useLang();
  const calDict = t?.dash?.calendar;
  const isBanner = variant === 'banner';

  const [currentDate, setCurrentDate] = React.useState(() => new Date());
  const mounted = React.useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot
  );
  const today = mounted ? new Date() : null;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName =
    calDict?.months?.[month] ||
    new Date(year, month).toLocaleString(
      lang === 'uz' ? 'uz-UZ' : lang === 'ru' ? 'ru-RU' : lang === 'ja' ? 'ja-JP' : 'en-US',
      { month: 'long' }
    );

  const todayDay = today?.getDate() ?? 0;
  const isCurrentMonthView =
    today !== null && today.getFullYear() === year && today.getMonth() === month;

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const startDayOffset = (firstDayOfMonth + 6) % 7; // Monday-first grid
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const calendarDays: CalendarCell[] = [];
  const totalCells = Math.ceil((startDayOffset + daysInMonth) / 7) * 7;
  for (let i = 0; i < totalCells; i++) {
    const dayIndex = i - startDayOffset;
    if (dayIndex < 0) {
      calendarDays.push({ day: daysInPrevMonth + dayIndex + 1, inMonth: false });
    } else if (dayIndex >= daysInMonth) {
      calendarDays.push({ day: dayIndex - daysInMonth + 1, inMonth: false });
    } else {
      calendarDays.push({ day: dayIndex + 1, inMonth: true });
    }
  }

  const activeInMonth = isCurrentMonthView
    ? activeDates.filter((d) => d >= 1 && d <= daysInMonth)
    : [];
  const activeCount = activeInMonth.length;
  const todayCheckedIn = isCurrentMonthView && activeInMonth.includes(todayDay);

  const getProjectedReward = (day: number): number | null => {
    if (!dailyLadder || dailyLadder.length === 0) return null;
    if (!isCurrentMonthView || day <= todayDay) return null;
    const baseStreak = streakDays + (todayCheckedIn ? 0 : 1);
    const projectedStreak = baseStreak + (day - todayDay);
    const index = (Math.max(1, projectedStreak) - 1) % dailyLadder.length;
    return dailyLadder[index] ?? null;
  };

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const weekdays = calDict?.weekdays || ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

  const title = calDict?.bannerTitle || calDict?.title || 'Kalendar';
  const todayLabel = calDict?.today || 'Bugun';
  const streakLabel = (calDict?.streakDays || '{streakDays} kunlik streak').replace(
    '{streakDays}',
    String(streakDays)
  );
  const currentStreakLabel = (calDict?.currentStreak || 'Joriy streak: {streakDays} kun').replace(
    '{streakDays}',
    String(streakDays)
  );
  const activeDaysLabel = (calDict?.activeDays || 'Faol kunlar: {active}/{total}')
    .replace('{active}', String(activeCount))
    .replace('{total}', String(daysInMonth));

  return (
    <div
      className={
        isBanner
          ? `w-full text-foreground ${className ?? ''}`
          : `h-full rounded-[28px] border border-border border-b-[4px] bg-card p-6 shadow-xs flex flex-col justify-between space-y-4 ${className ?? ''}`
      }
    >
      {isBanner ? (
        <div className="space-y-2.5">
          {/* Header: title + streak, active days + multiplier */}
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div className="flex items-start gap-2">
              <Flame className="mt-0.5 h-4 w-4 shrink-0 text-[var(--torii)]" />
              <div className="min-w-0">
                <p className="text-[13px] font-extrabold uppercase tracking-wide text-foreground">
                  {title}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                  {currentStreakLabel} 🔥
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isCurrentMonthView && (
                <span className="text-[10px] font-semibold text-muted-foreground">
                  {activeDaysLabel}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--torii)]/35 bg-[var(--torii)]/10 px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--torii)]">
                <Flame className="h-2.5 w-2.5" />
                <span>x{multiplier}</span>
              </span>
              {headerActions}
            </div>
          </div>

          {/* Body: month navigation + calendar grid */}
          <div className="flex flex-col gap-1.5 lg:flex-row lg:items-start lg:gap-8">
            <div className="flex shrink-0 items-center gap-2 lg:w-44 lg:pt-3.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                title={calDict?.prev || 'Oldingi oy'}
                aria-label={calDict?.prev || 'Oldingi oy'}
                className="grid h-6 w-6 place-items-center rounded-full text-foreground hover:bg-secondary transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="whitespace-nowrap text-[13px] font-bold text-foreground">
                {monthName} {year}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                title={calDict?.next || 'Keyingi oy'}
                aria-label={calDict?.next || 'Keyingi oy'}
                className="grid h-6 w-6 place-items-center rounded-full text-foreground hover:bg-secondary transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-[10px]">
                {weekdays.map((day, i) => (
                  <span key={i}>{day}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-x-1 gap-y-0.5">
                {calendarDays.map((cell, idx) => {
                  const { day, inMonth } = cell;
                  const isToday = inMonth && isCurrentMonthView && day === todayDay;
                  const isStreak = inMonth && isCurrentMonthView && activeInMonth.includes(day);
                  const isFuture = inMonth && isCurrentMonthView && day > todayDay;
                  const isPast = inMonth && isCurrentMonthView && day < todayDay && !isStreak;
                  const reward = isFuture && !isToday ? getProjectedReward(day) : null;

                  let cellClass =
                    'flex h-5 min-w-0 items-center gap-1 rounded border px-1 text-[9px] font-semibold leading-none transition-colors sm:h-6 sm:rounded-md sm:px-1.5 sm:text-[10px]';
                  if (!inMonth) {
                    cellClass += ' border-transparent text-muted-foreground/25';
                  } else if (isToday) {
                    cellClass +=
                      ' border-[var(--torii)] bg-[var(--torii)] text-white shadow-[0_2px_0_var(--torii-shadow)]';
                  } else if (isStreak) {
                    cellClass +=
                      ' border-[var(--torii)]/45 bg-gradient-to-b from-[var(--torii)]/35 to-[var(--torii)]/10 text-foreground';
                  } else if (isPast) {
                    cellClass += ' border-border/40 bg-secondary/20 text-muted-foreground/60';
                  } else {
                    cellClass +=
                      ' border-border/50 bg-secondary/40 text-muted-foreground hover:bg-secondary/70';
                  }

                  return (
                    <div
                      key={idx}
                      className={cellClass}
                      title={reward != null ? `+${reward}` : undefined}
                    >
                      {(isToday || isStreak) && (
                        <Flame
                          className={`h-2.5 w-2.5 shrink-0 ${
                            isToday ? 'text-white' : 'text-[var(--torii)]'
                          }`}
                        />
                      )}
                      {isToday ? (
                        <span className="truncate text-[8px] font-extrabold uppercase tracking-wide sm:text-[9px]">
                          {todayLabel}
                        </span>
                      ) : (
                        <>
                          <span>{day}</span>
                          {isStreak && (
                            <Check
                              className="ml-auto hidden h-2.5 w-2.5 shrink-0 text-[var(--torii)] sm:block"
                              strokeWidth={3}
                            />
                          )}
                          {!isStreak && reward != null && (
                            <span className="ml-auto text-[8px] font-bold text-amber-500">
                              +{reward}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h3 className="text-[18px] font-bold text-foreground">{calDict?.title || 'Kalendar'}</h3>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--duo-green)]/30 bg-[#58cc02]/15 px-3 py-1 text-[12px] font-bold text-[#16a34a] dark:text-[#4ade80]">
              <span className="h-2 w-2 rounded-full bg-[var(--duo-green)]" />
              <span>{streakLabel}</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-[14px] font-medium text-foreground">
            <button
              type="button"
              onClick={handlePrevMonth}
              title={calDict?.prev || 'Oldingi oy'}
              aria-label={calDict?.prev || 'Oldingi oy'}
              className="grid h-7 w-7 place-items-center rounded-full hover:bg-secondary cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span>
              {monthName} {year}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              title={calDict?.next || 'Keyingi oy'}
              aria-label={calDict?.next || 'Keyingi oy'}
              className="grid h-7 w-7 place-items-center rounded-full hover:bg-secondary cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div>
            <div className="grid grid-cols-7 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground pb-2">
              {weekdays.map((day, i) => (
                <span key={i}>{day}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center text-[13px]">
              {calendarDays.map((cell, idx) => {
                const { day, inMonth } = cell;
                const isToday = inMonth && isCurrentMonthView && day === todayDay;
                const isStreak = inMonth && isCurrentMonthView && activeInMonth.includes(day);
                return (
                  <div key={idx} className="flex items-center justify-center">
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-full font-medium transition-all ${
                        !inMonth
                          ? 'text-muted-foreground/35'
                          : isStreak
                            ? 'bg-[var(--duo-green)] text-white font-bold shadow-xs'
                            : isToday
                              ? 'border-2 border-[var(--torii)] text-foreground'
                              : 'text-foreground hover:bg-secondary'
                      }`}
                    >
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2 text-[12px] text-muted-foreground border-t border-border">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--duo-green)]" />
              <span>{calDict?.done || 'Bajarilgan'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-muted-foreground/60" />
              <span>{calDict?.missed || 'Oʻtkazib yuborilgan'}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
