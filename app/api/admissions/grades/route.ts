import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("grade_records")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ grades: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const records = (Array.isArray(body.grades) ? body.grades : []) as Array<Record<string, unknown>>;

  if (records.length === 0) {
    return NextResponse.json({ error: "성적을 1개 이상 입력해주세요." }, { status: 400 });
  }

  await supabase.from("grade_records").delete().eq("user_id", user.id);

  const rows = records.map((record: Record<string, unknown>) => ({
    user_id: user.id,
    subject_name: String(record.subject_name ?? ""),
    semester: String(record.semester ?? "전체"),
    grade_system: record.grade_system === "nine" ? "nine" : "five",
    grade_value: Number(record.grade_value),
    credit_units: Number(record.credit_units ?? 1),
  }));

  const { data, error } = await supabase.from("grade_records").insert(rows).select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ grades: data ?? [] });
}
