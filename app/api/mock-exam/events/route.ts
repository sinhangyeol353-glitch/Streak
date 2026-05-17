import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { defaultMockExamEvents } from "@/lib/school";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("mock_exam_events")
    .select("*")
    .eq("user_id", user.id)
    .order("exam_date", { ascending: true });

  return NextResponse.json({
    events:
      data && data.length > 0
        ? data
        : defaultMockExamEvents().map((exam) => ({
            exam_name: exam.examName,
            exam_date: exam.examDate,
            exam_type: exam.examType,
            grade: exam.grade,
          })),
  });
}
