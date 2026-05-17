import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// GET /api/session?date=YYYY-MM-DD — 단일 날짜
// GET /api/session?startDate=...&endDate=... — 날짜 범위 (기록 페이지용)
export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate   = searchParams.get("endDate");
  const date      = searchParams.get("date") ?? new Date().toISOString().slice(0, 10);

  let query = supabase
    .from("study_sessions")
    .select("id, duration_seconds, started_at, ended_at, date, subject_id")
    .eq("user_id", user.id);

  if (startDate && endDate) {
    query = query.gte("date", startDate).lte("date", endDate);
  } else {
    query = query.eq("date", date);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const totalSeconds = (data ?? []).reduce((sum, s) => sum + (s.duration_seconds ?? 0), 0);
  const hasActive    = (data ?? []).some((s) => s.started_at && !s.ended_at);

  return NextResponse.json({ totalSeconds, hasActive, sessions: data ?? [] });
}

// POST /api/session — 세션 시작
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("study_sessions")
    .insert({
      user_id: user.id,
      subject_id: body.subject_id ?? null,
      started_at: new Date().toISOString(),
      date: today,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 일일 퀘스트 생성 (없으면)
  await supabase
    .from("daily_quests")
    .upsert(
      { user_id: user.id, date: today },
      { onConflict: "user_id,date", ignoreDuplicates: true }
    );

  return NextResponse.json({ session: data });
}

// PATCH /api/session — 세션 종료 (id 필요)
export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: "session id required" }, { status: 400 });

  const endedAt = new Date();

  // started_at 조회해서 duration 계산
  const { data: session } = await supabase
    .from("study_sessions")
    .select("started_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  const durationSeconds = session
    ? Math.round((endedAt.getTime() - new Date(session.started_at).getTime()) / 1000)
    : 0;

  const { data, error } = await supabase
    .from("study_sessions")
    .update({ ended_at: endedAt.toISOString(), duration_seconds: durationSeconds })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 일일 퀘스트 completed_minutes 업데이트
  const today = endedAt.toISOString().slice(0, 10);
  const { data: todaySessions } = await supabase
    .from("study_sessions")
    .select("duration_seconds")
    .eq("user_id", user.id)
    .eq("date", today);

  const totalMinutes = Math.floor(
    (todaySessions ?? []).reduce((s, r) => s + (r.duration_seconds ?? 0), 0) / 60
  );

  await supabase
    .from("daily_quests")
    .update({ completed_minutes: totalMinutes })
    .eq("user_id", user.id)
    .eq("date", today);

  return NextResponse.json({ session: data, durationSeconds });
}
