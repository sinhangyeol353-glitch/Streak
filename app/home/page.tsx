import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HomeClient from "./HomeClient";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 프로필 확인 — 온보딩 미완료 시 리다이렉트
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!profile || !profile.onboarding_done) {
    redirect("/onboarding");
  }

  // 오늘 날짜
  const today = new Date().toISOString().slice(0, 10);

  // 오늘 퀘스트
  const { data: quest } = await supabase
    .from("daily_quests")
    .select("*")
    .eq("user_id", user.id)
    .eq("date", today)
    .single();

  // 오늘 공부 시간 (초)
  const { data: todaySessions } = await supabase
    .from("study_sessions")
    .select("duration_seconds")
    .eq("user_id", user.id)
    .eq("date", today);

  const todaySeconds = (todaySessions ?? []).reduce(
    (sum, s) => sum + (s.duration_seconds ?? 0),
    0
  );

  // 출석 스트릭 계산: DB 세션 날짜 기준으로 재계산
  const { data: recentSessions } = await supabase
    .from("study_sessions")
    .select("date")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .limit(200);

  const uniqueDates = new Set((recentSessions ?? []).map((s) => s.date));

  let streak = 0;
  const now = new Date();
  for (let i = 0; i < 365; i++) {
    const expected = new Date(now);
    expected.setDate(expected.getDate() - i);
    const expectedStr = expected.toISOString().slice(0, 10);
    if (uniqueDates.has(expectedStr)) {
      streak++;
    } else {
      break;
    }
  }

  // 다음 시험일 확인
  const { data: subjects } = await supabase
    .from("subjects")
    .select("name, exam_date")
    .eq("user_id", user.id)
    .not("exam_date", "is", null)
    .order("exam_date", { ascending: true })
    .limit(1);

  const nextExam = subjects?.[0] ?? null;
  const daysToExam = nextExam
    ? Math.ceil(
        (new Date(nextExam.exam_date).getTime() - Date.now()) / 86400000
      )
    : null;

  // 시험 2주 이내면 자동 시험 모드 제안
  const autoExamMode = daysToExam !== null && daysToExam <= 14 && daysToExam > 0;

  const next60Days = new Date();
  next60Days.setDate(next60Days.getDate() + 60);

  const { data: schoolEvents } = await supabase
    .from("school_events")
    .select("event_date, event_name, event_type")
    .eq("user_id", user.id)
    .gte("event_date", today)
    .lte("event_date", next60Days.toISOString().slice(0, 10))
    .order("event_date", { ascending: true })
    .limit(5);

  const { data: todayMeals } = await supabase
    .from("school_meals")
    .select("meal_date, meal_name, dishes, calories")
    .eq("user_id", user.id)
    .eq("meal_date", today)
    .order("meal_name", { ascending: true });

  const { data: mockExams } = await supabase
    .from("mock_exam_events")
    .select("id, exam_name, exam_date, exam_type, grade")
    .eq("user_id", user.id)
    .gte("exam_date", today)
    .order("exam_date", { ascending: true })
    .limit(5);

  const nextSchoolExam = (schoolEvents ?? []).find((event) => event.event_type === "exam");
  const schoolExamDays = nextSchoolExam
    ? Math.ceil((new Date(nextSchoolExam.event_date).getTime() - Date.now()) / 86400000)
    : null;

  const nextMockExam = mockExams?.[0] ?? null;
  const mockExamDays = nextMockExam
    ? Math.ceil((new Date(nextMockExam.exam_date).getTime() - Date.now()) / 86400000)
    : null;

  const shouldUseExamMode =
    profile.study_mode === "daily" &&
    schoolExamDays !== null &&
    schoolExamDays <= 14 &&
    schoolExamDays >= 0;

  const shouldUseCsatMode =
    profile.user_type === "high_school" &&
    profile.study_mode !== "csat" &&
    mockExamDays !== null &&
    mockExamDays <= 30 &&
    mockExamDays >= 0;

  if (shouldUseCsatMode) {
    await supabase
      .from("user_profiles")
      .update({ study_mode: "csat", study_goal: "csat", updated_at: new Date().toISOString() })
      .eq("user_id", user.id);
    profile.study_mode = "csat";
  } else if (shouldUseExamMode) {
    await supabase
      .from("user_profiles")
      .update({ study_mode: "exam", study_goal: "exam", updated_at: new Date().toISOString() })
      .eq("user_id", user.id);
    profile.study_mode = "exam";
  }

  return (
    <HomeClient
      userName={user.user_metadata?.name ?? user.email?.split("@")[0] ?? "학습자"}
      profile={profile}
      quest={quest ?? null}
      todaySeconds={todaySeconds}
      streak={streak}
      nextExam={nextExam}
      daysToExam={daysToExam}
      autoExamMode={autoExamMode}
      today={today}
      schoolEvents={schoolEvents ?? []}
      todayMeals={todayMeals ?? []}
      mockExams={mockExams ?? []}
      nextSchoolExam={nextSchoolExam ?? null}
      schoolExamDays={schoolExamDays}
      nextMockExam={nextMockExam}
      mockExamDays={mockExamDays}
    />
  );
}
