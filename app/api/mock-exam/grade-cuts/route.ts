import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SAMPLE_GRADE_CUTS = [
  { subject: "국어", grade: 1, cut_score: 132, score_type: "standard", source: "sample" },
  { subject: "국어", grade: 2, cut_score: 125, score_type: "standard", source: "sample" },
  { subject: "수학", grade: 1, cut_score: 128, score_type: "standard", source: "sample" },
  { subject: "수학", grade: 2, cut_score: 122, score_type: "standard", source: "sample" },
  { subject: "영어", grade: 1, cut_score: 90, score_type: "raw", source: "sample" },
  { subject: "영어", grade: 2, cut_score: 80, score_type: "raw", source: "sample" },
];

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const examId = searchParams.get("examId");

  if (!examId) {
    return NextResponse.json({ gradeCuts: SAMPLE_GRADE_CUTS, status: "sample" });
  }

  const { data } = await supabase
    .from("mock_exam_grade_cuts")
    .select("*")
    .eq("user_id", user.id)
    .eq("exam_id", examId)
    .order("subject", { ascending: true })
    .order("grade", { ascending: true });

  return NextResponse.json({
    gradeCuts: data && data.length > 0 ? data : SAMPLE_GRADE_CUTS,
    status: data && data.length > 0 ? "synced" : "sample",
  });
}

export async function POST() {
  return NextResponse.json({
    synced: false,
    message: "공공데이터포털 등급컷 API 키 연결 후 자동 동기화를 활성화할 수 있습니다.",
  });
}
