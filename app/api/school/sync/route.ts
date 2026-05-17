import { addDays, format } from "date-fns";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { defaultMockExamEvents, fetchSchoolEvents, fetchSchoolMeals } from "@/lib/school";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (profileError || !profile?.school_code || !profile?.education_office_code) {
    return NextResponse.json({ error: "학교 정보가 필요합니다." }, { status: 400 });
  }

  const from = format(new Date(), "yyyyMMdd");
  const to = format(addDays(new Date(), 60), "yyyyMMdd");
  const year = format(new Date(), "yyyy");

  const eventsResult = await fetchSchoolEvents({
    officeCode: profile.education_office_code,
    schoolCode: profile.school_code,
    year,
    from,
    to,
  });

  const mealsResult = await fetchSchoolMeals({
    officeCode: profile.education_office_code,
    schoolCode: profile.school_code,
    from,
    to,
  });

  if (!eventsResult.ok) {
    return NextResponse.json({
      error: eventsResult.reason,
      synced: false,
    });
  }

  if (!mealsResult.ok) {
    return NextResponse.json({
      error: mealsResult.reason,
      synced: false,
    });
  }

  const eventRows = eventsResult.events.map((event) => ({
    user_id: user.id,
    school_code: profile.school_code,
    education_office_code: profile.education_office_code,
    event_date: `${event.date.slice(0, 4)}-${event.date.slice(4, 6)}-${event.date.slice(6, 8)}`,
    event_name: event.name,
    event_type: event.type,
    raw: event.raw,
  }));

  const mealRows = mealsResult.meals.map((meal) => ({
    user_id: user.id,
    school_code: profile.school_code,
    education_office_code: profile.education_office_code,
    meal_date: `${meal.date.slice(0, 4)}-${meal.date.slice(4, 6)}-${meal.date.slice(6, 8)}`,
    meal_name: meal.mealName,
    dishes: meal.dishes,
    calories: meal.calories,
    nutrients: meal.nutrients,
    raw: meal.raw,
  }));

  if (eventRows.length > 0) {
    await supabase.from("school_events").upsert(eventRows, {
      onConflict: "user_id,school_code,event_date,event_name",
    });
  }

  if (mealRows.length > 0) {
    await supabase.from("school_meals").upsert(mealRows, {
      onConflict: "user_id,school_code,meal_date,meal_name",
    });
  }

  const mockRows = defaultMockExamEvents(new Date().getFullYear()).map((exam) => ({
    user_id: user.id,
    exam_name: exam.examName,
    exam_date: exam.examDate,
    exam_type: exam.examType,
    grade: exam.grade,
  }));

  await supabase.from("mock_exam_events").upsert(mockRows, {
    onConflict: "user_id,exam_name,exam_date",
  });

  return NextResponse.json({
    synced: true,
    events: eventRows.length,
    meals: mealRows.length,
    mockExams: mockRows.length,
  });
}
