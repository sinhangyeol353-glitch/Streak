"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Brain, ChevronRight, Flame, BookOpen, Calendar,
  Zap, Moon, AlertTriangle, Clock, Trophy, Check, FileText, Utensils, GraduationCap, University
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import StudyTimer from "@/components/timer/StudyTimer";
import { USER_TYPE_LABELS, type UserType } from "@/lib/constants";

interface Profile {
  user_type: UserType;
  study_mode: "daily" | "exam" | "csat";
  show_review_on_start: boolean;
  daily_goal_minutes: number;
  onboarding_done: boolean;
  school_name?: string | null;
  curriculum_version?: "2022" | "pre_2022" | null;
  grade_level?: number | null;
}

interface Quest {
  target_minutes: number;
  completed_minutes: number;
  quest_done: boolean;
}

interface NextExam {
  name: string;
  exam_date: string;
}

interface SchoolEvent {
  event_date: string;
  event_name: string;
  event_type: string;
}

interface SchoolMeal {
  meal_name: string | null;
  dishes: string | null;
  calories: string | null;
}

interface MockExam {
  id?: string;
  exam_name: string;
  exam_date: string;
  exam_type: string;
  grade?: number | null;
}

interface Props {
  userName: string;
  profile: Profile;
  quest: Quest | null;
  todaySeconds: number;
  streak: number;
  nextExam: NextExam | null;
  daysToExam: number | null;
  autoExamMode: boolean;
  today: string;
  schoolEvents: SchoolEvent[];
  todayMeals: SchoolMeal[];
  mockExams: MockExam[];
  nextSchoolExam: SchoolEvent | null;
  schoolExamDays: number | null;
  nextMockExam: MockExam | null;
  mockExamDays: number | null;
}

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}시간 ${m}분`;
  if (m > 0) return `${m}분`;
  return "0분";
}

export default function HomeClient({
  userName,
  profile,
  quest,
  todaySeconds,
  streak,
  nextExam,
  daysToExam,
  autoExamMode,
  schoolEvents,
  todayMeals,
  mockExams,
  nextSchoolExam,
  schoolExamDays,
  nextMockExam,
  mockExamDays,
}: Props) {
  const router = useRouter();
  const [studyMode, setStudyMode] = useState<"daily" | "exam" | "csat">(profile.study_mode);
  const [isSavingMode, setIsSavingMode] = useState(false);
  const [todaySecondsState, setTodaySecondsState] = useState(todaySeconds);

  const goalMinutes = quest?.target_minutes ?? profile.daily_goal_minutes ?? 60;
  const completedMinutes = Math.floor(todaySecondsState / 60);
  const progressPct = Math.min(100, Math.round((completedMinutes / goalMinutes) * 100));
  const isQuestDone = completedMinutes >= goalMinutes;

  const toggleMode = async () => {
    const next: "daily" | "exam" | "csat" =
      studyMode === "daily" ? "exam" : studyMode === "exam" ? "csat" : "daily";
    setIsSavingMode(true);
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ study_mode: next }),
      });
      setStudyMode(next);
      toast.success(next === "exam" ? "시험 기간 모드" : next === "csat" ? "수능 모드" : "일반 모드");
    } catch {
      toast.error("변경에 실패했습니다.");
    } finally {
      setIsSavingMode(false);
    }
  };

  const handleSessionEnd = (durationSeconds: number) => {
    setTodaySecondsState((prev) => prev + durationSeconds);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 영역 */}
      <div className="bg-gradient-to-b from-violet-600/15 to-transparent">
        <div className="max-w-2xl mx-auto px-5 pt-10 pb-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">{USER_TYPE_LABELS[profile.user_type]}</p>
              <h1 className="text-xl font-bold text-foreground">{userName}</h1>
            </div>

            <button
              onClick={toggleMode}
              disabled={isSavingMode}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                studyMode === "exam"
                  ? "bg-orange-500/15 border-orange-500/40 text-orange-400"
                  : "bg-card border-border text-muted-foreground hover:border-violet-500/40"
              )}
            >
              {studyMode === "exam"
                ? <><Zap className="w-3 h-3" /> 시험 기간</>
                : studyMode === "csat"
                ? <><GraduationCap className="w-3 h-3" /> 수능</>
                : <><Moon className="w-3 h-3" /> 일반</>
              }
            </button>
          </div>

          {/* 시험 임박 배너 */}
          {autoExamMode && studyMode !== "exam" && (
            <div className="mb-4 flex items-center gap-2 bg-orange-500/10 border border-orange-500/25 rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-orange-400 flex-shrink-0" />
              <p className="text-xs text-orange-300">
                {nextExam?.name} 시험까지 {daysToExam}일
              </p>
              <button
                onClick={toggleMode}
                className="ml-auto text-xs text-orange-400 font-medium hover:text-orange-300"
              >
                전환
              </button>
            </div>
          )}

          {nextSchoolExam && schoolExamDays !== null && schoolExamDays <= 14 && (
            <div className="mb-4 flex items-center gap-2 bg-orange-500/10 border border-orange-500/25 rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-orange-400 flex-shrink-0" />
              <p className="text-xs text-orange-300">
                {nextSchoolExam.event_name}까지 {schoolExamDays}일
              </p>
            </div>
          )}

          {nextMockExam && mockExamDays !== null && mockExamDays <= 30 && (
            <div className="mb-4 flex items-center gap-2 bg-blue-500/10 border border-blue-500/25 rounded-xl px-4 py-3">
              <GraduationCap className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <p className="text-xs text-blue-300">
                {nextMockExam.exam_name}까지 {mockExamDays}일
              </p>
            </div>
          )}

          {/* 통계 카드 */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-card border border-white/8 rounded-2xl px-4 py-3 flex items-center gap-3">
              <Flame className={cn("w-4 h-4 flex-shrink-0", streak > 0 ? "text-orange-400" : "text-muted-foreground")} />
              <div>
                <p className="text-[11px] text-muted-foreground">연속 출석</p>
                <p className="text-base font-bold text-foreground leading-tight">{streak}일</p>
              </div>
            </div>
            <div className="bg-card border border-white/8 rounded-2xl px-4 py-3 flex items-center gap-3">
              <Clock className="w-4 h-4 text-violet-400 flex-shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">오늘 공부</p>
                <p className="text-base font-bold text-foreground leading-tight">{formatDuration(todaySecondsState)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-5 space-y-3 pb-8">
        {/* 오늘 목표 */}
        <div className={cn(
          "rounded-2xl border p-4",
          isQuestDone ? "bg-emerald-600/10 border-emerald-500/25" : "bg-card border-white/8"
        )}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Trophy className={cn("w-4 h-4", isQuestDone ? "text-yellow-400" : "text-violet-400")} />
              <span className="font-medium text-foreground text-sm">오늘 목표</span>
            </div>
            {isQuestDone
              ? <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium"><Check className="w-3 h-3" /> 달성</span>
              : <span className="text-xs text-muted-foreground">{completedMinutes} / {goalMinutes}분</span>
            }
          </div>
          <div className="w-full h-2 bg-white/8 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                isQuestDone ? "bg-emerald-500" : "bg-gradient-to-r from-violet-600 to-pink-500"
              )}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 시험 일정 */}
        {nextExam && daysToExam !== null && daysToExam > 0 && (
          <div className="bg-card border border-white/8 rounded-2xl px-4 py-3 flex items-center gap-3">
            <Calendar className={cn(
              "w-4 h-4 flex-shrink-0",
              daysToExam <= 7 ? "text-red-400" : daysToExam <= 14 ? "text-orange-400" : "text-muted-foreground"
            )} />
            <p className="text-sm text-foreground">{nextExam.name}</p>
            <p className={cn(
              "ml-auto font-bold text-sm",
              daysToExam <= 7 ? "text-red-400" : daysToExam <= 14 ? "text-orange-400" : "text-foreground"
            )}>
              D-{daysToExam}
            </p>
          </div>
        )}

        {(todayMeals.length > 0 || profile.school_name) && (
          <div className="bg-card border border-white/8 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Utensils className="w-4 h-4 text-emerald-400" />
              <span className="font-medium text-sm text-foreground">오늘 급식</span>
              {profile.school_name && (
                <span className="ml-auto text-xs text-muted-foreground">{profile.school_name}</span>
              )}
            </div>
            {todayMeals.length > 0 ? (
              <div className="space-y-2">
                {todayMeals.map((meal, index) => (
                  <div key={`${meal.meal_name}-${index}`} className="text-sm">
                    <p className="text-foreground font-medium">{meal.meal_name ?? "급식"}</p>
                    <p className="text-xs text-muted-foreground whitespace-pre-line line-clamp-4">
                      {meal.dishes}
                    </p>
                    {meal.calories && <p className="text-xs text-muted-foreground mt-1">{meal.calories}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">설정에서 학사일정·급식을 동기화하세요.</p>
            )}
          </div>
        )}

        {(schoolEvents.length > 0 || mockExams.length > 0) && (
          <div className="grid sm:grid-cols-2 gap-3">
            {schoolEvents.length > 0 && (
              <div className="bg-card border border-white/8 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-violet-400" />
                  <span className="font-medium text-sm text-foreground">학사 일정</span>
                </div>
                <div className="space-y-2">
                  {schoolEvents.slice(0, 3).map((event) => (
                    <div key={`${event.event_date}-${event.event_name}`} className="flex gap-2 text-xs">
                      <span className="text-muted-foreground">{event.event_date.slice(5)}</span>
                      <span className="text-foreground truncate">{event.event_name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {mockExams.length > 0 && (
              <Link href="/mock-exams" className="bg-card border border-white/8 rounded-2xl p-4 hover:border-blue-500/30 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <GraduationCap className="w-4 h-4 text-blue-400" />
                  <span className="font-medium text-sm text-foreground">모의고사</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
                <div className="space-y-2">
                  {mockExams.slice(0, 3).map((exam) => (
                    <div key={`${exam.exam_date}-${exam.exam_name}`} className="flex gap-2 text-xs">
                      <span className="text-muted-foreground">{exam.exam_date.slice(5)}</span>
                      <span className="text-foreground truncate">{exam.exam_name}</span>
                    </div>
                  ))}
                </div>
              </Link>
            )}
          </div>
        )}

        {/* 메뉴 */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => router.push("/assessment")}
            className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-white/8 hover:border-violet-500/30 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 flex items-center justify-center flex-shrink-0">
              <Brain className="w-4 h-4 text-violet-400" />
            </div>
            <span className="font-medium text-sm text-foreground">진단 평가</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-violet-400 transition-colors" />
          </button>

          <Link
            href="/plan"
            className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-white/8 hover:border-pink-500/30 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-pink-500/20 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-4 h-4 text-pink-400" />
            </div>
            <span className="font-medium text-sm text-foreground">학습 계획</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-pink-400 transition-colors" />
          </Link>

          <Link
            href="/review"
            className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-white/8 hover:border-amber-500/30 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-4 h-4 text-amber-400" />
            </div>
            <span className="font-medium text-sm text-foreground">복습 문제</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-amber-400 transition-colors" />
          </Link>

          <Link
            href="/admissions"
            className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-white/8 hover:border-violet-500/30 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-500/20 flex items-center justify-center flex-shrink-0">
              <University className="w-4 h-4 text-violet-400" />
            </div>
            <span className="font-medium text-sm text-foreground">진학 추천</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-violet-400 transition-colors" />
          </Link>

          <Link
            href="/setup"
            className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-white/8 hover:border-cyan-500/30 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
              <Zap className="w-4 h-4 text-cyan-400" />
            </div>
            <span className="font-medium text-sm text-foreground">과목 설정</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-cyan-400 transition-colors" />
          </Link>

          <Link
            href="/pdf-sync"
            className="col-span-2 flex items-center gap-3 p-4 rounded-2xl bg-card border border-white/8 hover:border-violet-500/30 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-500/20 flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4 text-violet-400" />
            </div>
            <div className="min-w-0">
              <span className="font-medium text-sm text-foreground block">PDF 학습 기록</span>
              <span className="text-xs text-muted-foreground">필기된 PDF로 자동 기록</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-violet-400 transition-colors" />
          </Link>
        </div>
      </div>

      <StudyTimer onSessionEnd={handleSessionEnd} />
    </div>
  );
}
