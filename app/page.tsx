import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Brain, Calendar, BookOpen, ChevronRight, Sparkles, Target } from "lucide-react";
import Link from "next/link";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/assessment");
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-10 bg-background/80">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-foreground">Streak</span>
          </div>
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
          >
            시작하기
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-600/10 border border-violet-600/20 text-violet-400 text-sm mb-6">
          <Sparkles className="w-4 h-4" />
          AI 기반 맞춤 학습 플래너
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
          나만의 학습 계획을
          <br />
          <span className="text-violet-400">AI가 만들어드려요</span>
        </h1>
        <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
          학습 수준 진단부터 과목별 교재 분석까지, AI가 최적의 학습 로드맵을 설계합니다.
          수능부터 내신까지 모든 과목을 체계적으로 준비하세요.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-violet-600 text-white font-semibold hover:bg-violet-500 transition-colors text-lg"
          >
            무료로 시작하기
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center text-foreground mb-12">
          Streak가 특별한 이유
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Brain,
              title: "AI 학습 수준 진단",
              description:
                "과목별 맞춤 질문으로 현재 실력을 정확히 파악합니다. 초급부터 상급까지 세밀하게 분석해요.",
              color: "text-violet-400",
              bg: "bg-violet-600/10",
            },
            {
              icon: Target,
              title: "교재 기반 학습 계획",
              description:
                "교재명 입력 또는 PDF 파일 업로드 후 AI가 목차를 분석해 주·일별 상세 계획을 생성합니다.",
              color: "text-blue-400",
              bg: "bg-blue-600/10",
            },
            {
              icon: Calendar,
              title: "체계적인 일정 관리",
              description:
                "시험일까지의 기간을 자동 계산해 무리 없는 학습 일정을 만들고 캘린더로 한눈에 확인하세요.",
              color: "text-green-400",
              bg: "bg-green-600/10",
            },
          ].map(({ icon: Icon, title, description, color, bg }) => (
            <div
              key={title}
              className="p-6 rounded-2xl bg-card border border-border hover:border-violet-600/40 transition-colors"
            >
              <div className={`inline-flex p-3 rounded-xl ${bg} mb-4`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center text-foreground mb-12">
          이렇게 사용해요
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "학습 수준 진단",
              description: "과목을 선택하면 AI가 수준별 문제를 출제합니다. 답변을 통해 현재 실력을 정확히 파악해요.",
            },
            {
              step: "02",
              title: "교재 & 목표 설정",
              description: "사용할 교재와 시험일을 입력하세요. PDF 파일도 업로드해 목차를 자동으로 분석합니다.",
            },
            {
              step: "03",
              title: "AI 학습 계획 생성",
              description: "수준과 교재를 바탕으로 주간/일별 최적의 학습 계획이 완성됩니다.",
            },
          ].map(({ step, title, description }) => (
            <div key={step} className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-violet-600/20 text-violet-400 font-bold text-lg flex items-center justify-center">
                {step}
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="rounded-2xl bg-gradient-to-br from-violet-600/20 to-blue-600/20 border border-violet-600/30 p-10 text-center">
          <BookOpen className="w-10 h-10 text-violet-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-3">
            지금 바로 시작해보세요
          </h2>
          <p className="text-muted-foreground mb-6">
            Google 계정 하나로 무료로 이용할 수 있습니다
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-violet-600 text-white font-semibold hover:bg-violet-500 transition-colors"
          >
            Google로 시작하기
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 text-center text-muted-foreground text-sm">
        <p>© 2026 Streak. AI 맞춤 학습 플랫폼.</p>
      </footer>
    </div>
  );
}
