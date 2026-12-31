import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toLocalDateKey } from '../utils/formatters';

export interface CalendarDayBadge {
  count: number;
  gsDone?: boolean;
  variant?: 'default' | 'pending' | 'approved';
  title?: string;
}

interface MonthlyCalendarProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateKey: string) => void;
  dayData: Record<string, CalendarDayBadge>;
  subtitle?: string;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function MonthlyCalendar({
  selectedDate,
  onSelectDate,
  dayData,
  subtitle,
}: MonthlyCalendarProps) {
  const initialDate = useMemo(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    if (y && m) return new Date(y, m - 1, 1);
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }, [selectedDate]);

  const [viewMonth, setViewMonth] = useState<Date>(initialDate);

  const todayKey = toLocalDateKey(new Date());

  const monthLabel = viewMonth.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Monday = 0, Sunday = 6
    const startOffset = (firstDay.getDay() + 6) % 7;
    const totalDays = lastDay.getDate();

    const cells: {
      dateKey: string;
      dayNum: number;
      inMonth: boolean;
    }[] = [];

    // Prev month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLastDay - i);
      cells.push({
        dateKey: toLocalDateKey(d),
        dayNum: d.getDate(),
        inMonth: false,
      });
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(year, month, day);
      cells.push({
        dateKey: toLocalDateKey(d),
        dayNum: day,
        inMonth: true,
      });
    }

    // Next month padding to complete rows of 7
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const fill = 7 - remainder;
      for (let i = 1; i <= fill; i++) {
        const d = new Date(year, month + 1, i);
        cells.push({
          dateKey: toLocalDateKey(d),
          dayNum: i,
          inMonth: false,
        });
      }
    }

    return cells;
  }, [viewMonth]);

  const goPrevMonth = () => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goNextMonth = () => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const goToday = () => {
    const now = new Date();
    setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    onSelectDate(toLocalDateKey(now));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 capitalize">{monthLabel}</h2>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goToday}
            className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Hari Ini
          </button>
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Bulan sebelumnya"
            className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-700 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Bulan berikutnya"
            className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-700 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 mb-1.5">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-[11px] font-semibold text-slate-500 py-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Day Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell) => {
          const info = dayData[cell.dateKey];
          const count = info?.count || 0;
          const isSelected = cell.dateKey === selectedDate;
          const isToday = cell.dateKey === todayKey;

          const isPendingDay = info?.variant === 'pending';
          const isApprovedDay = info?.variant === 'approved';

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => {
                onSelectDate(cell.dateKey);
                if (!cell.inMonth) {
                  const [y, m] = cell.dateKey.split('-').map(Number);
                  if (y && m) setViewMonth(new Date(y, m - 1, 1));
                }
              }}
              className={`min-h-[46px] sm:min-h-[52px] p-1 rounded-xl flex flex-col items-center justify-between transition-colors cursor-pointer border ${
                isSelected
                  ? 'bg-sky-700 text-white border-sky-700'
                  : isPendingDay
                  ? 'bg-rose-50 text-rose-950 border-rose-200 hover:bg-rose-100/70'
                  : isApprovedDay
                  ? 'bg-emerald-50 text-emerald-950 border-emerald-200 hover:bg-emerald-100/70'
                  : isToday
                  ? 'bg-sky-50/70 text-slate-900 border-sky-300 hover:bg-sky-50'
                  : cell.inMonth
                  ? 'bg-white text-slate-900 border-transparent hover:bg-slate-50 hover:border-slate-200'
                  : 'bg-slate-50/40 text-slate-400 border-transparent hover:bg-slate-100'
              }`}
            >
              <span
                className={`text-xs sm:text-sm font-mono tabular-nums ${
                  isSelected
                    ? 'font-bold'
                    : isPendingDay
                    ? 'font-bold text-rose-800'
                    : isApprovedDay
                    ? 'font-bold text-emerald-800'
                    : isToday
                    ? 'font-bold text-sky-800'
                    : 'font-medium'
                }`}
              >
                {cell.dayNum}
              </span>

              <div className="h-4 flex items-center justify-center">
                {count > 0 ? (
                  <span
                    className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded-md leading-none ${
                      isSelected
                        ? isPendingDay
                          ? 'bg-rose-500 text-white'
                          : isApprovedDay
                          ? 'bg-emerald-500 text-white'
                          : info?.gsDone
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-800'
                        : isPendingDay
                        ? 'bg-rose-600 text-white'
                        : isApprovedDay
                        ? 'bg-emerald-600 text-white'
                        : info?.gsDone
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-800'
                    }`}
                    title={
                      info?.title ||
                      (isPendingDay
                        ? `${count} MRO (ada yang belum di-approve)`
                        : isApprovedDay
                        ? `${count} MRO (sudah di-approve)`
                        : `${count} MRO`)
                    }
                  >
                    {count}
                  </span>
                ) : (
                  <span className="text-[10px] opacity-0">0</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
