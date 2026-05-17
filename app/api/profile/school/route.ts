import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateStudentGrade } from "@/lib/school";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const birthDate = body.birth_date ?? null;
  const gradeInfo = calculateStudentGrade(birthDate);

  const { data, error } = await supabase
    .from("user_profiles")
    .upsert(
      {
        user_id: user.id,
        birth_date: birthDate,
        school_name: body.school_name ?? null,
        school_code: body.school_code ?? null,
        education_office_code: body.education_office_code ?? null,
        grade_level: body.grade_level ?? gradeInfo.gradeLevel,
        curriculum_version: body.curriculum_version ?? gradeInfo.curriculumVersion,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    )
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ profile: data });
}
