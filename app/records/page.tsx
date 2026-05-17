"use client";

import { useState, useEffect } from "react";
import { BarChart2, Flame, Calendar, Clock, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface DayData {
  date: string;
  totalMinutes: number;
  sessionCount: number;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function formatMinutes(mins: number) {
  if (mins < 60) return `${mins}분`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}시간 ${m}분` : `${h}시간`;
}

export default function RecordsPage() {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [dayData, setDayData] = useState<Record<string, DayData>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [weeklyData, setWeeklyData] = useState<{ label: string; minutes: number }[]>([]);

  useEffect(() => {
    loadData();
  }, [viewYear, viewMonth]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // 해당 월의 세션 데이터 가져오기
      const startDate = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-01`;
      const endDate = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${getDaysInMonth(viewYear, viewMonth)}`;

      const res = await fetch(`/api/session?startDate=${startDate}&endDate=${endDate}`);
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();

      // date별 집계
      const map: Record<string, DayData> = {};
      for (const session of data.sessions ?? []) {
        const d = session.date;
        if (!map[d]) map[d] = { date: d, totalMinutes: 0, sessionCount: 0 };
        map[d].totalMinutes += Math.floor((session.duration_seconds ?? 0) / 60);
        map[d].sessionCount += 1;
      }
      setDayData(map);

      // 최근 7일 주간 데이터
      const weekly: { label: string; minutes: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        const dayName = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
        weekly.push({ label: i === 0 ? "오늘" : dayName, minutes: map[key]?.totalMinutes ?? 0 });
      }
      setWeeklyData(weekly);
    } catch {
      // 빈 데이터로 처리
    } finally {
      setIsLoading(false);
    }
  };

  const days = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const today = now.toISOString().slice(0, 10);

  const totalMinutesThisMonth = Object.values(dayData).reduce((s, d) => s + d.totalMinutes, 0);
  const studyDaysThisMonth = Object.keys(dayData).length;
  const maxWeeklyMinutes = Math.max(...weeklyData.map((d) => d.minutes), 1);

  // 스트릭 계산
  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (dayData[key] && dayData[key].totalMinutes > 0) streak++;
    else if (i > 0) break;
  }

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); }
    else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); }
    else setViewMonth((m) => m + 1);
  };

  const monthLabel = `${viewYear}년 ${viewMonth + 1}월`;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center">
            <BarChart2 className="w-4 h-4 text-white" />
          </div>
          <h1 className="font-bold text-foreground">학습 기록</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-5 pb-24">
        {/* 요약 카드 */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card border border-white/10 rounded-2xl p-4 text-center">
            <Flame className="w-5 h-5 text-orange-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-foreground">{streak}</p>
            <p className="text-xs text-muted-foreground">연속 출석</p>
          </div>
          <div className="bg-card border border-white/10 rounded-2xl p-4 text-center">
            <Calendar className="w-5 h-5 text-violet-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-foreground">{studyDaysThisMonth}</p>
            <p className="text-xs text-muted-foreground">이달 출석일</p>
          </div>
          <div className="bg-card border border-white/10 rounded-2xl p-4 text-center">
            <Clock className="w-5 h-5 text-pink-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-foreground">{formatMinutes(totalMinutesThisMonth)}</p>
            <p className="text-xs text-muted-foreground">이달 공부</p>
          </div>
        </div>

        {/* 주간 그래프 */}
        <div className="bg-card border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-violet-400" />
            <p className="text-sm font-semibold text-foreground">최근 7일 공부 시간</p>
          </div>
          <div className="flex items-end gap-2 h-24">
            {weeklyData.map((d, i) => {
              const pct = (d.minutes / maxWeeklyMinutes) * 100;
              const isToday = i === weeklyData.length - 1;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex items-end justify-center" style={{ height: "72px" }}>
                    <div
                      className={cn(
                        "w-full rounded-t-lg transition-all duration-500",
                        isToday
                          ? "bg-gradient-to-t from-violet-600 to-pink-500"
                          : d.minutes > 0
                          ? "bg-violet-600/40"
                          : "bg-white/5"
                      )}
                      style={{ height: `${Math.max(pct, d.minutes > 0 ? 8 : 4)}%` }}
                    />
                  </div>
                  <span className={cn(
                    "text-[10px]",
                    isToday ? "text-violet-400 font-semibold" : "text-muted-foreground"
                  )}>
                    {d.label}
                  </span>
                  {d.minutes > 0 && (
                    <span className="text-[9px] text-muted-foreground">{d.minutes}분</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 출석 달력 */}
        <div className="bg-card border border-white/10 rounded-2xl p-5">
          {/* 달력 헤더 */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground transition-colors"
            >
              ‹
            </button>
            <p className="font-semibold text-foreground text-sm">{monthLabel}</p>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground transition-colors"
              disabled={viewYear === now.getFullYear() && viewMonth === now.getMonth()}
            >
              ›
            </button>
          </div>

          {/* 요일 헤더 */}
          <div className="grid grid-cols-7 mb-2">
            {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
              <div key={d} className="text-center text-xs text-muted-foreground py-1">
                {d}
              </div>
            ))}
          </div>

          {/* 날짜 그리드 */}
          {isLoading ? (
            <div className="h-40 flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-violet-600 border-t-transparent animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {/* 빈 칸 */}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {/* 날짜 */}
              {Array.from({ length: days }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const data = dayData[dateStr];
                const isToday2 = dateStr === today;
                const hasStudy = data && data.totalMinutes > 0;
                const intensity = hasStudy
                  ? data.totalMinutes >= 120
                    ? "high"
                    : data.totalMinutes >= 60
                    ? "med"
                    : "low"
                  : "none";
                return (
                  <div
                    key={day}
                    className={cn(
                      "aspect-square flex flex-col items-center justify-center rounded-xl text-xs relative transition-all",
                      isToday2 && "ring-2 ring-violet-500",
                      intensity === "high" && "bg-violet-600 text-white",
                      intensity === "med"  && "bg-violet-600/60 text-white",
                      intensity === "low"  && "bg-violet-600/25 text-violet-300",
                      intensity === "none" && "text-muted-foreground"
                    )}
                    title={hasStudy ? `${data.totalMinutes}분 공부` : undefined}
                  >
                    <span className="font-medium">{day}</span>
                    {hasStudy && (
                      <div className="w-1 h-1 rounded-full bg-current opacity-70 mt-0.5" />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 범례 */}
          <div className="flex items-center gap-4 mt-4 justify-center">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-violet-600/25" />
              <span className="text-xs text-muted-foreground">~60분</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-violet-600/60" />
              <span className="text-xs text-muted-foreground">60~120분</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-violet-600" />
              <span className="text-xs text-muted-foreground">120분+</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
