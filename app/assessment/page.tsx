import { createClient } from "@/lib/supabase/server";
import AssessmentClient from "./AssessmentClient";
import { type UserType } from "@/lib/constants";

export default async function AssessmentPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let userType: UserType = "high_school";
  let curriculumVersion: "2022" | "pre_2022" | null = "2022";
  if (user) {
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("user_type, curriculum_version")
      .eq("user_id", user.id)
      .single();
    if (profile?.user_type) userType = profile.user_type as UserType;
    if (profile?.curriculum_version) {
      curriculumVersion = profile.curriculum_version as "2022" | "pre_2022";
    }
  }

  return <AssessmentClient userType={userType} curriculumVersion={curriculumVersion} />;
}
