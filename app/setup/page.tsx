"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PdfUploader from "@/components/setup/PdfUploader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, ChevronRight, Loader2, Brain, Home } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

interface SubjectSetup {
  name: string;
  textbookTitle: string;
  pdfText: string;
  pdfFileName: string;
  examDate: string;
}

export default function SetupPage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<SubjectSetup[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [assessmentResults, setAssessmentResults] = useState<Record<string, unknown>>({});

  useEffect(() => {
    const stored = sessionStorage.getItem("assessmentResults");
    if (!stored) {
      router.push("/assessment");
      return;
    }
    const results = JSON.parse(stored);
    setAssessmentResults(results);
    const subjectNames = Object.keys(results);
    setSubjects(
      subjectNames.map((name) => ({
        name,
        textbookTitle: "",
        pdfText: "",
        pdfFileName: "",
        examDate: "",
      }))
    );
  }, [router]);

  const updateSubject = (idx: number, updates: Partial<SubjectSetup>) => {
    setSubjects((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], ...updates };
      return updated;
    });
  };

  const handleGeneratePlan = async () => {
    if (subjects.some((s) => !s.examDate)) {
      toast.warning("모든 과목의 목표 시험일을 입력해주세요.");
      return;
    }

    setIsGenerating(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }

      const subjectsPayload = subjects.map((s) => ({
        name: s.name,
        textbookTitle: s.textbookTitle || null,
        pdfText: s.pdfText || null,
        examDate: s.examDate,
      }));

      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjects: subjectsPayload, assessmentResults }),
      });
      const planData = await res.json();
      if (!res.ok) throw new Error(planData.error);

      // Supabase에 과목 & 계획 저장
      for (const s of subjects) {
        await supabase.from("subjects").upsert({
          user_id: user.id,
          name: s.name,
          textbook_title: s.textbookTitle || null,
          pdf_text: s.pdfText || null,
          exam_date: s.examDate,
        });
      }

      const { error: planError } = await supabase.from("study_plans").insert({
        user_id: user.id,
        weeks: planData.weeks,
      });

      if (planError) throw planError;

      sessionStorage.setItem("studyPlan", JSON.stringify(planData));
      toast.success("학습 계획이 생성됐습니다!");
      router.push("/plan");
    } catch (err) {
      console.error(err);
      toast.error("학습 계획 생성에 실패했습니다.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (subjects.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
      </div>
    );
  }

  const activeSubject = subjects[activeIdx];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Home className="w-4 h-4 text-muted-foreground" />
          </Link>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">교재 설정</p>
            <p className="text-xs text-muted-foreground">학습 계획 생성을 위한 정보를 입력하세요</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* 과목 탭 */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {subjects.map((s, i) => (
            <button
              key={s.name}
              onClick={() => setActiveIdx(i)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeIdx === i
                  ? "bg-violet-600 text-white"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.name}
              {s.examDate && (
                <span className="ml-1.5 text-xs opacity-70">✓</span>
              )}
            </button>
          ))}
        </div>

        {/* 과목 설정 카드 */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <Brain className="w-5 h-5 text-violet-400" />
            <h2 className="font-semibold text-foreground">{activeSubject.name}</h2>
          </div>

          {/* 교재명 */}
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">교재명</Label>
            <Input
              value={activeSubject.textbookTitle}
              onChange={(e) => updateSubject(activeIdx, { textbookTitle: e.target.value })}
              placeholder="예: 수능특강 국어, EBS 수학 etc."
              className="bg-background border-border"
            />
          </div>

          {/* PDF 업로드 */}
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              교재 PDF 업로드 <span className="text-muted-foreground/50">(선택)</span>
            </Label>
            <PdfUploader
              onTextExtracted={(text, fileName) =>
                updateSubject(activeIdx, { pdfText: text, pdfFileName: fileName })
              }
              currentFile={activeSubject.pdfFileName || undefined}
              onRemove={() => updateSubject(activeIdx, { pdfText: "", pdfFileName: "" })}
            />
            {activeSubject.pdfText && (
              <p className="text-xs text-violet-400">
                교재 내용 {activeSubject.pdfText.length}자 분석 완료
              </p>
            )}
          </div>

          {/* 시험일 */}
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              목표 시험일 <span className="text-red-400">*</span>
            </Label>
            <Input
              type="date"
              value={activeSubject.examDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => updateSubject(activeIdx, { examDate: e.target.value })}
              className="bg-background border-border"
            />
          </div>
        </div>

        {/* 설정 완료 현황 */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          {subjects.map((s, i) => (
            <div
              key={s.name}
              className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                s.examDate
                  ? "bg-green-600/10 border-green-600/20 text-green-400"
                  : "bg-card border-border text-muted-foreground"
              }`}
            >
              <span
                className="cursor-pointer hover:text-foreground transition-colors"
                onClick={() => setActiveIdx(i)}
              >
                {s.name}
              </span>
              <span>{s.examDate ? "✓" : "미완료"}</span>
            </div>
          ))}
        </div>

        {/* 계획 생성 버튼 */}
        <button
          onClick={handleGeneratePlan}
          disabled={isGenerating || subjects.some((s) => !s.examDate)}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-violet-600 text-white font-semibold hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              AI가 학습 계획을 생성하고 있어요...
            </>
          ) : (
            <>
              학습 계획 생성하기
              <ChevronRight className="w-5 h-5" />
            </>
          )}
        </button>
      </main>
    </div>
  );
}
