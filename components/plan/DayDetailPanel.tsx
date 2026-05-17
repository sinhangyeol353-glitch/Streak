"use client";

import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";
import { Clock, BookOpen } from "lucide-react";
import { type DayPlan, getSubjectColor } from "./WeeklyCalendar";
import { cn } from "@/lib/utils";

interface DayDetailPanelProps {
  dayPlan: DayPlan;
}

export default function DayDetailPanel({ dayPlan }: DayDetailPanelProps) {
  const date = parseISO(dayPlan.date);
  const totalMinutes = dayPlan.tasks.reduce((acc, t) => acc + t.estimatedMinutes, 0);

  return (
    <div className="space-y-4">
      {/* 날짜 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-bold text-foreground">
            {format(date, "M월 d일 EEEE", { locale: ko })}
          </p>
          <p className="text-sm text-muted-foreground">
            {dayPlan.tasks.length}개 학습 항목 · 총 {Math.round(totalMinutes / 60)}시간 {totalMinutes % 60}분
          </p>
        </div>
      </div>

      {/* 학습 항목들 */}
      {dayPlan.tasks.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">오늘은 휴식일입니다</p>
        </div>
      ) : (
        <div className="space-y-3">
          {dayPlan.tasks.map((task, i) => {
            const colorClass = getSubjectColor(task.subjectName);
            return (
              <div
                key={i}
                className="p-4 rounded-xl bg-card border border-border hover:border-violet-600/30 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex-shrink-0 px-2 py-1 rounded-md border text-xs font-medium",
                      colorClass
                    )}
                  >
                    {task.subjectName}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm">{task.topic}</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {task.description}
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {task.estimatedMinutes}분
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
