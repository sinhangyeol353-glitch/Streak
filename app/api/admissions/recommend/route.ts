import { NextResponse } from "next/server";
import { recommendAdmissions, type GradeInput } from "@/lib/admissions";
import { createClient } from "@/lib/supabase/server";
import type { SchoolType, TargetTrack } from "@/lib/admission-data";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rawBody = await request.text();
  if (!rawBody.trim()) {
    return NextResponse.json({ error: "요청 본문이 비어 있습니다." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const profile = (body.profile ?? {}) as Record<string, unknown>;
  const grades = (body.grades ?? []) as Array<Record<string, unknown>>;

  const gradeInputs: GradeInput[] = grades
    .filter((grade) => grade.subject_name && grade.grade_value)
    .map((grade) => ({
      subjectName: String(grade.subject_name),
      gradeSystem: (grade.grade_system === "nine" ? "nine" : "five") as "five" | "nine",
      gradeValue: Number(grade.grade_value),
      creditUnits: Number(grade.credit_units ?? 1),
    }));

  const result = recommendAdmissions({
    schoolType: (profile.school_type ?? "general") as SchoolType,
    targetTrack: (profile.target_track ?? "undecided") as TargetTrack,
    targetCareer: (profile.target_career as string | undefined) ?? "",
    grades: gradeInputs,
  });

  await supabase
    .from("admission_profiles")
    .upsert(
      {
        user_id: user.id,
        school_type: profile.school_type ?? "general",
        target_track: profile.target_track ?? "undecided",
        target_career: profile.target_career ?? null,
        preferred_region: profile.preferred_region ?? null,
        converted_grade: result.convertedGrade,
        adjusted_grade: result.adjustedGrade,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

  await supabase.from("admission_recommendations").insert({
    user_id: user.id,
    input_summary: {
      profile,
      grades: gradeInputs,
      convertedGrade: result.convertedGrade,
      adjustedGrade: result.adjustedGrade,
    },
    results: result.results,
    source_summary: result.sources,
  });

  return NextResponse.json(result);
}
