import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, ChevronLeft, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function MockExamsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const today = new Date().toISOString().slice(0, 10);
  const { data: exams } = await supabase
    .from("mock_exam_events")
    .select("*")
    .eq("user_id", user.id)
    .gte("exam_date", today)
    .order("exam_date", { ascending: true });

  const { data: gradeCuts } = await supabase
    .from("mock_exam_grade_cuts")
    .select("*")
    .eq("user_id", user.id)
    .order("subject", { ascending: true })
    .order("grade", { ascending: true })
    .limit(20);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-5 py-4 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </Link>
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h1 className="font-bold text-foreground">수능 모드</h1>
            <p className="text-xs text-muted-foreground">모의고사 일정과 등급컷</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-6 pb-28 space-y-5">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">예정된 모의고사</h2>
          {exams && exams.length > 0 ? (
            <div className="space-y-2">
              {exams.map((exam) => (
                <div key={exam.id} className="bg-card border border-white/8 rounded-2xl p-4 flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{exam.exam_name}</p>
                    <p className="text-xs text-muted-foreground">{exam.exam_date}</p>
                  </div>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {exam.exam_type === "csat" ? "수능" : "모의고사"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card border border-white/8 rounded-2xl p-5 text-sm text-muted-foreground">
              설정에서 학사일정·급식을 동기화하면 모의고사 일정이 추가됩니다.
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">등급컷</h2>
          {gradeCuts && gradeCuts.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {gradeCuts.map((cut) => (
                <div key={cut.id} className="bg-card border border-white/8 rounded-xl p-3">
                  <p className="text-sm font-medium text-foreground">{cut.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {cut.grade}등급 · {cut.cut_score ?? "-"}점
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card border border-white/8 rounded-2xl p-5 text-sm text-muted-foreground">
              자동 등급컷 API는 키 연결 후 활성화됩니다. 지금은 일정 확인을 먼저 사용할 수 있습니다.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
