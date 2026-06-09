"use client";

interface DateNavProps {
  currentDate: string;
  onDateChange: (date: string) => void;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split("T")[0];
}

function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00Z");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getTodayUTC(): string {
  return new Date().toISOString().split("T")[0];
}

export default function DateNav({ currentDate, onDateChange }: DateNavProps) {
  const today = getTodayUTC();
  const isToday = currentDate === today;

  return (
    <div className="flex items-center justify-between gap-2 py-3 px-4 max-w-3xl mx-auto">
      <button
        onClick={() => onDateChange(addDays(currentDate, -1))}
        className="flex items-center gap-1 px-3 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors text-sm font-medium"
        aria-label="Previous day"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Prev
      </button>

      <div className="text-center">
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          {formatDisplayDate(currentDate)}
        </p>
        {isToday && (
          <p className="text-xs text-blue-600 dark:text-blue-400">Today</p>
        )}
      </div>

      <button
        onClick={() => onDateChange(addDays(currentDate, 1))}
        disabled={isToday}
        className="flex items-center gap-1 px-3 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
        aria-label="Next day"
      >
        Next
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>
    </div>
  );
}
