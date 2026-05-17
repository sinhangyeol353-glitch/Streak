"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import WeeklyCalendar, { type WeekPlan, type DayPlan } from "@/components/plan/WeeklyCalendar";
import DayDetailPanel from "@/components/plan/DayDetailPanel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, ChevronLeft, ChevronRight, Loader2, RefreshCw, Brain, Home } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface StudyPlan {
  overview: string;
  totalWeeks: number;
  weeks: WeekPlan[];
}

interface MockExam {
  exam_name: string;
  exam_date: string;
  exam_type: string;
}

export default function PlanPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [selectedWeekIdx, setSelectedWeekIdx] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mockExams, setMockExams] = useState<MockExam[]>([]);

  useEffect(() => {
    const stored = sessionStorage.getItem("studyPlan");
    if (!stored) {
      router.push("/setup");
      return;
    }
    const planData = JSON.parse(stored);
    setPlan(planData);

    // 오늘 날짜 기본 선택
    const today = format(new Date(), "yyyy-MM-dd");
    const todayPlan = planData.weeks
      .flatMap((w: WeekPlan) => w.days)
      .find((d: DayPlan) => d.date === today);
    if (todayPlan) setSelectedDate(today);
    else if (planData.weeks[0]?.days[0]) setSelectedDate(planData.weeks[0].days[0].date);

    fetch("/api/mock-exam/events")
      .then((res) => res.json())
      .then((data) => setMockExams(data.events ?? []))
      .catch(() => setMockExams([]));

    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
      </div>
    );
  }

  if (!plan) return null;

  const currentWeek = plan.weeks[selectedWeekIdx];
  const selectedDayPlan = currentWeek?.days.find((d) => d.date === selectedDate);
  const allDays = plan.weeks.flatMap((w) => w.days);
  const totalTasks = allDays.reduce((acc, d) => acc + d.tasks.length, 0);
  const totalHours = Math.round(
    allDays.reduce((acc, d) => acc + d.tasks.reduce((a, t) => a + t.estimatedMinutes, 0), 0) / 60
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/home" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
              <Home className="w-4 h-4 text-muted-foreground" />
            </Link>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">학습 계획</p>
              <p className="text-xs text-muted-foreground">
                총 {plan.totalWeeks}주 · {totalTasks}개 항목 · {totalHours}시간
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push("/assessment")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-muted-foreground text-xs hover:text-foreground hover:border-violet-600/40 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            재진단
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* 개요 */}
        <div className="mb-6 p-5 rounded-2xl bg-gradient-to-br from-violet-600/10 to-blue-600/10 border border-violet-600/20">
          <div className="flex items-start gap-3">
            <Brain className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-foreground/90 leading-relaxed">{plan.overview}</p>
          </div>
        </div>

        {mockExams.length > 0 && (
          <div className="mb-6 p-5 rounded-2xl bg-card border border-white/8">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-blue-400" />
              <p className="text-sm font-semibold text-foreground">모의고사 일정</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {mockExams.slice(0, 4).map((exam) => (
                <div key={`${exam.exam_date}-${exam.exam_name}`} className="rounded-xl bg-background border border-border px-3 py-2">
                  <p className="text-sm text-foreground truncate">{exam.exam_name}</p>
                  <p className="text-xs text-muted-foreground">{exam.exam_date}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-6">
          {/* 캘린더 영역 */}
          <div className="lg:col-span-3 space-y-4">
            {/* 주차 이동 */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedWeekIdx((i) => Math.max(0, i - 1))}
                disabled={selectedWeekIdx === 0}
                className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-center">
                <p className="font-semibold text-foreground">{currentWeek.weekNumber}주차</p>
                <p className="text-xs text-muted-foreground">{currentWeek.theme}</p>
              </div>
              <button
                onClick={() => setSelectedWeekIdx((i) => Math.min(plan.weeks.length - 1, i + 1))}
                disabled={selectedWeekIdx === plan.weeks.length - 1}
                className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* 주간 캘린더 */}
            <div className="bg-card border border-border rounded-2xl p-4">
              <WeeklyCalendar
                week={currentWeek}
                selectedDate={selectedDate}
                onSelectDate={(date) => {
                  setSelectedDate(date);
                }}
              />
            </div>

            {/* 주차 탭 (전체 보기) */}
            {plan.weeks.length > 1 && (
              <div className="flex gap-1.5 flex-wrap">
                {plan.weeks.map((w, i) => (
                  <button
                    key={w.weekNumber}
                    onClick={() => {
                      setSelectedWeekIdx(i);
                      setSelectedDate(w.days[0]?.date ?? null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedWeekIdx === i
                        ? "bg-violet-600 text-white"
                        : "bg-card border border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {w.weekNumber}주
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 일별 상세 */}
          <div className="lg:col-span-2">
            <div className="bg-card border border-border rounded-2xl p-5 sticky top-24">
              {selectedDayPlan ? (
                <DayDetailPanel dayPlan={selectedDayPlan} />
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">날짜를 선택하세요</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
