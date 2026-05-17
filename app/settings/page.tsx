"use client";

import { useState, useEffect } from "react";
import { Settings, ChevronRight, LogOut, Loader2, Check, Search, School, CalendarDays, Palette } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  USER_TYPE_LABELS, USER_TYPE_ICONS, USER_TYPE_DESCRIPTIONS,
  type UserType
} from "@/lib/constants";
import { applyUiTheme, getStoredUiTheme, UI_THEMES, type UiTheme } from "@/lib/ui-theme";

const USER_TYPES: UserType[] = ["middle_school", "high_school", "university", "hobby"];
const GOAL_OPTIONS = [30, 45, 60, 90, 120, 150, 180];

interface Profile {
  user_type: UserType;
  study_mode: "daily" | "exam" | "csat";
  show_review_on_start: boolean;
  daily_goal_minutes: number;
  birth_date?: string | null;
  school_name?: string | null;
  school_code?: string | null;
  education_office_code?: string | null;
  grade_level?: number | null;
  curriculum_version?: "2022" | "pre_2022" | null;
  study_goal?: "daily" | "exam" | "csat";
}

interface SchoolResult {
  schoolName: string;
  schoolCode: string;
  educationOfficeCode: string;
  educationOfficeName?: string;
  address?: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>({
    user_type: "high_school",
    study_mode: "daily",
    show_review_on_start: false,
    daily_goal_minutes: 60,
    birth_date: null,
    school_name: null,
    school_code: null,
    education_office_code: null,
    grade_level: null,
    curriculum_version: "2022",
    study_goal: "daily",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedField, setSavedField] = useState<string | null>(null);
  const [schoolQuery, setSchoolQuery] = useState("");
  const [schoolResults, setSchoolResults] = useState<SchoolResult[]>([]);
  const [isSearchingSchool, setIsSearchingSchool] = useState(false);
  const [isSyncingSchool, setIsSyncingSchool] = useState(false);
  const [uiTheme, setUiTheme] = useState<UiTheme>("modern");

  useEffect(() => {
    setUiTheme(getStoredUiTheme());
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.profile) setProfile({ ...profile, ...d.profile });
      })
      .finally(() => setIsLoading(false));
  }, []);

  const save = async (patch: Partial<Profile>, fieldName: string) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("저장 실패");
      setProfile((prev) => ({ ...prev, ...patch }));
      setSavedField(fieldName);
      setTimeout(() => setSavedField(null), 2000);
    } catch {
      toast.error("저장에 실패했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const searchSchool = async () => {
    const query = schoolQuery.trim();
    if (!query) {
      toast.error("학교명을 입력해주세요.");
      return;
    }

    setIsSearchingSchool(true);
    try {
      const res = await fetch(`/api/school/search?name=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data.error) toast.info(data.error);
      setSchoolResults(data.schools ?? []);
    } catch {
      toast.error("학교 검색에 실패했습니다.");
    } finally {
      setIsSearchingSchool(false);
    }
  };

  const saveSchoolProfile = async (school?: SchoolResult) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/profile/school", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birth_date: profile.birth_date,
          school_name: school?.schoolName ?? profile.school_name,
          school_code: school?.schoolCode ?? profile.school_code,
          education_office_code: school?.educationOfficeCode ?? profile.education_office_code,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProfile((prev) => ({ ...prev, ...data.profile }));
      setSavedField("school");
      setTimeout(() => setSavedField(null), 2000);
    } catch {
      toast.error("학교 정보 저장에 실패했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const syncSchoolData = async () => {
    setIsSyncingSchool(true);
    try {
      const res = await fetch("/api/school/sync", { method: "POST" });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error);
      toast.success(`학사일정 ${data.events}개, 급식 ${data.meals}개 동기화`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "학교 정보 동기화에 실패했습니다.");
    } finally {
      setIsSyncingSchool(false);
    }
  };

  const saveUiTheme = (theme: UiTheme) => {
    setUiTheme(theme);
    applyUiTheme(theme);
    setSavedField("ui_theme");
    setTimeout(() => setSavedField(null), 2000);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-600 to-slate-500 flex items-center justify-center">
            <Settings className="w-4 h-4 text-white" />
          </div>
          <h1 className="font-bold text-foreground">설정</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-6 pb-28">
        {/* 화면 테마 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-foreground">화면 테마</p>
            {savedField === "ui_theme" && (
              <span className="text-xs text-green-400 flex items-center gap-1"><Check className="w-3 h-3" />저장됨</span>
            )}
          </div>
          <div className="grid gap-2">
            {UI_THEMES.map((theme) => {
              const isSelected = uiTheme === theme.value;
              return (
                <button
                  key={theme.value}
                  onClick={() => saveUiTheme(theme.value)}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-2xl border text-left transition-all",
                    isSelected
                      ? "bg-primary/10 border-primary/50"
                      : "bg-card border-border hover:border-primary/40"
                  )}
                >
                  <span
                    className={cn(
                      "w-10 h-10 rounded-2xl flex items-center justify-center text-white",
                      theme.value === "trendy" && "bg-gradient-to-br from-fuchsia-500 via-pink-500 to-orange-400",
                      theme.value === "modern" && "bg-gradient-to-br from-slate-200 to-blue-400",
                      theme.value === "classic" && "bg-gradient-to-br from-slate-500 to-blue-700"
                    )}
                  >
                    <Palette className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn("font-semibold text-sm", isSelected ? "text-primary" : "text-foreground")}>
                      {theme.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{theme.description}</p>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* 학습자 유형 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-foreground">학습자 유형</p>
            {savedField === "user_type" && (
              <span className="text-xs text-green-400 flex items-center gap-1"><Check className="w-3 h-3" />저장됨</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {USER_TYPES.map((type) => {
              const isSelected = profile.user_type === type;
              return (
                <button
                  key={type}
                  onClick={() => save({ user_type: type }, "user_type")}
                  disabled={isSaving}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-2xl border text-left transition-all",
                    isSelected
                      ? "bg-violet-600/20 border-violet-500/50"
                      : "bg-card border-border hover:border-violet-500/30"
                  )}
                >
                  <span className="text-xl">{USER_TYPE_ICONS[type]}</span>
                  <div className="min-w-0">
                    <p className={cn(
                      "font-semibold text-sm truncate",
                      isSelected ? "text-violet-300" : "text-foreground"
                    )}>
                      {USER_TYPE_LABELS[type]}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {USER_TYPE_DESCRIPTIONS[type]}
                    </p>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-violet-400 ml-auto flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 학습 모드 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-foreground">학습 모드</p>
            {savedField === "study_mode" && (
              <span className="text-xs text-green-400 flex items-center gap-1"><Check className="w-3 h-3" />저장됨</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["daily", "exam", "csat"] as const).map((m) => {
              const isSelected = profile.study_mode === m;
              return (
                <button
                  key={m}
                  onClick={() => save({ study_mode: m }, "study_mode")}
                  disabled={isSaving}
                  className={cn(
                    "p-4 rounded-2xl border text-left transition-all",
                    isSelected
                      ? m === "exam"
                        ? "bg-orange-500/20 border-orange-500/50"
                        : m === "csat"
                        ? "bg-blue-500/20 border-blue-500/50"
                        : "bg-violet-600/20 border-violet-500/50"
                      : "bg-card border-border hover:border-violet-500/30"
                  )}
                >
                  <p className={cn(
                    "font-semibold text-sm mb-1",
                    isSelected
                      ? m === "exam" ? "text-orange-400" : m === "csat" ? "text-blue-400" : "text-violet-400"
                      : "text-foreground"
                  )}>
                    {m === "daily" ? "일반 공부" : m === "exam" ? "시험 기간" : "수능 모드"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {m === "daily" ? "매일 학습" : m === "exam" ? "내신 대비" : "모의고사·수능 대비"}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 학교 / 교육과정 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">학교·교육과정</p>
            {savedField === "school" && (
              <span className="text-xs text-green-400 flex items-center gap-1"><Check className="w-3 h-3" />저장됨</span>
            )}
          </div>

          <div className="bg-card border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">생년월일</label>
              <input
                type="date"
                value={profile.birth_date ?? ""}
                onChange={(e) => setProfile((prev) => ({ ...prev, birth_date: e.target.value }))}
                className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm text-foreground"
              />
              <button
                onClick={() => saveSchoolProfile()}
                disabled={isSaving}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                생년월일 저장
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-background border border-border p-3">
                <p className="text-xs text-muted-foreground">학년</p>
                <p className="text-sm font-semibold text-foreground">
                  {profile.grade_level ? (profile.grade_level >= 4 ? "고3 이상" : `고${profile.grade_level}`) : "미설정"}
                </p>
              </div>
              <div className="rounded-xl bg-background border border-border p-3">
                <p className="text-xs text-muted-foreground">교육과정</p>
                <p className="text-sm font-semibold text-foreground">
                  {profile.curriculum_version === "pre_2022" ? "개정 전" : "2022 개정"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">학교 검색</label>
              <div className="flex gap-2">
                <input
                  value={schoolQuery}
                  onChange={(e) => setSchoolQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && searchSchool()}
                  placeholder={profile.school_name ?? "학교명을 입력하세요"}
                  className="flex-1 rounded-xl bg-background border border-border px-4 py-3 text-sm text-foreground"
                />
                <button
                  onClick={searchSchool}
                  disabled={isSearchingSchool}
                  className="rounded-xl bg-violet-600 px-4 py-3 text-white disabled:opacity-40"
                >
                  {isSearchingSchool ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {profile.school_name && (
              <div className="rounded-xl bg-violet-600/10 border border-violet-500/30 p-3 flex items-center gap-3">
                <School className="w-4 h-4 text-violet-400" />
                <div>
                  <p className="text-sm font-medium text-foreground">{profile.school_name}</p>
                  <p className="text-xs text-muted-foreground">{profile.school_code}</p>
                </div>
              </div>
            )}

            {schoolResults.length > 0 && (
              <div className="space-y-2">
                {schoolResults.slice(0, 5).map((school) => (
                  <button
                    key={`${school.educationOfficeCode}-${school.schoolCode}`}
                    onClick={() => saveSchoolProfile(school)}
                    className="w-full text-left rounded-xl bg-background border border-border p-3 hover:border-violet-500/40 transition-colors"
                  >
                    <p className="text-sm font-medium text-foreground">{school.schoolName}</p>
                    <p className="text-xs text-muted-foreground truncate">{school.address ?? school.educationOfficeName}</p>
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={syncSchoolData}
              disabled={isSyncingSchool || !profile.school_code}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 px-4 py-3 text-sm font-medium text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSyncingSchool ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarDays className="w-4 h-4" />}
              학사일정·급식 동기화
            </button>
          </div>
        </section>

        {/* 일일 목표 시간 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-foreground">일일 목표 공부 시간</p>
            {savedField === "daily_goal" && (
              <span className="text-xs text-green-400 flex items-center gap-1"><Check className="w-3 h-3" />저장됨</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {GOAL_OPTIONS.map((min) => {
              const isSelected = profile.daily_goal_minutes === min;
              return (
                <button
                  key={min}
                  onClick={() => save({ daily_goal_minutes: min }, "daily_goal")}
                  disabled={isSaving}
                  className={cn(
                    "px-4 py-2 rounded-xl border text-sm font-medium transition-all",
                    isSelected
                      ? "bg-pink-500/20 border-pink-500/50 text-pink-300"
                      : "bg-card border-border text-muted-foreground hover:border-pink-500/30"
                  )}
                >
                  {min < 60 ? `${min}분` : min === 60 ? "1시간" : `${min / 60}시간${min % 60 > 0 ? ` ${min % 60}분` : ""}`}
                </button>
              );
            })}
          </div>
        </section>

        {/* 공부 시작 시 복습 문제 */}
        <section className="bg-card border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-foreground text-sm">공부 시작 시 복습 문제</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                홈에서 복습 문제 1개 표시
              </p>
            </div>
            <button
              onClick={() => save({ show_review_on_start: !profile.show_review_on_start }, "review")}
              disabled={isSaving}
              className={cn(
                "w-12 h-6 rounded-full relative transition-all duration-200",
                profile.show_review_on_start ? "bg-violet-600" : "bg-white/20"
              )}
            >
              <div className={cn(
                "absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200 shadow",
                profile.show_review_on_start ? "left-7" : "left-1"
              )} />
            </button>
          </div>
        </section>

        {/* 앱 정보 */}
        <section className="bg-card border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 flex items-center justify-between border-b border-white/5">
            <p className="text-sm text-foreground">앱 버전</p>
            <p className="text-sm text-muted-foreground">2.1.0</p>
          </div>
          <button
            onClick={() => router.push("/assessment")}
            className="w-full px-5 py-3 flex items-center justify-between hover:bg-white/5 transition-colors border-b border-white/5"
          >
            <p className="text-sm text-foreground">진단 다시 받기</p>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => router.push("/onboarding")}
            className="w-full px-5 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
          >
            <p className="text-sm text-foreground">온보딩 다시 보기</p>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </section>

        {/* 로그아웃 */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors text-sm font-medium"
        >
          <LogOut className="w-4 h-4" />
          로그아웃
        </button>
      </main>
    </div>
  );
}
