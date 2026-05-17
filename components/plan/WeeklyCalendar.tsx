"use client";

import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";
import { cn } from "@/lib/utils";

export interface StudyTask {
  subjectName: string;
  topic: string;
  description: string;
  estimatedMinutes: number;
}

export interface DayPlan {
  date: string;
  tasks: StudyTask[];
}

export interface WeekPlan {
  weekNumber: number;
  theme: string;
  days: DayPlan[];
}

interface WeeklyCalendarProps {
  week: WeekPlan;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

const SUBJECT_COLORS = [
  "bg-violet-600/20 text-violet-300 border-violet-600/30",
  "bg-blue-600/20 text-blue-300 border-blue-600/30",
  "bg-green-600/20 text-green-300 border-green-600/30",
  "bg-orange-600/20 text-orange-300 border-orange-600/30",
  "bg-pink-600/20 text-pink-300 border-pink-600/30",
];

const subjectColorMap: Record<string, string> = {};
let colorIdx = 0;

function getSubjectColor(name: string) {
  if (!subjectColorMap[name]) {
    subjectColorMap[name] = SUBJECT_COLORS[colorIdx % SUBJECT_COLORS.length];
    colorIdx++;
  }
  return subjectColorMap[name];
}

export default function WeeklyCalendar({ week, selectedDate, onSelectDate }: WeeklyCalendarProps) {
  const totalMinutes = week.days.reduce(
    (acc, day) => acc + day.tasks.reduce((a, t) => a + t.estimatedMinutes, 0),
    0
  );

  return (
    <div className="space-y-3">
      {/* 주간 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-foreground">{week.weekNumber}주차</h3>
          <p className="text-sm text-muted-foreground">{week.theme}</p>
        </div>
        <span className="text-xs text-muted-foreground">
          총 {Math.round(totalMinutes / 60)}시간
        </span>
      </div>

      {/* 일별 카드 */}
      <div className="grid grid-cols-7 gap-1.5">
        {week.days.map((day) => {
          const date = parseISO(day.date);
          const dayOfWeek = format(date, "EEE", { locale: ko });
          const dateNum = format(date, "d");
          const isSelected = selectedDate === day.date;
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
          const totalDayMinutes = day.tasks.reduce((a, t) => a + t.estimatedMinutes, 0);

          return (
            <button
              key={day.date}
              onClick={() => onSelectDate(day.date)}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-xl border transition-all min-h-[80px]",
                isSelected
                  ? "bg-violet-600/20 border-violet-600/50"
                  : "bg-card border-border hover:border-violet-600/30 hover:bg-violet-600/5"
              )}
            >
              <span
                className={cn(
                  "text-xs font-medium",
                  isWeekend ? "text-red-400" : "text-muted-foreground"
                )}
              >
                {dayOfWeek}
              </span>
              <span
                className={cn(
                  "text-sm font-bold",
                  isSelected ? "text-violet-300" : "text-foreground"
                )}
              >
                {dateNum}
              </span>

              {/* 과목 점 표시 */}
              <div className="flex flex-col gap-0.5 w-full">
                {day.tasks.slice(0, 3).map((task, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 rounded-full",
                      getSubjectColor(task.subjectName).split(" ")[0]
                    )}
                  />
                ))}
                {day.tasks.length > 3 && (
                  <span className="text-xs text-muted-foreground/60">+{day.tasks.length - 3}</span>
                )}
              </div>

              {totalDayMinutes > 0 && (
                <span className="text-xs text-muted-foreground/60 mt-auto">
                  {Math.round(totalDayMinutes / 60)}h
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { getSubjectColor };
