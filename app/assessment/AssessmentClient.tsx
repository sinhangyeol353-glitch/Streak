"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SubjectSelector from "@/components/assessment/SubjectSelector";
import QuestionCard, { type QuestionData } from "@/components/assessment/QuestionCard";
import LevelResult, { type EvaluationResult } from "@/components/assessment/LevelResult";
import { Progress } from "@/components/ui/progress";
import { Brain, ChevronRight, ChevronLeft, Loader2, CheckCircle2, Home } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { type UserType, USER_TYPE_LABELS } from "@/lib/constants";
import Link from "next/link";

type Step = "select" | "quiz" | "result" | "done";

interface SubjectQuizState {
  subjectName: string;
  questions: QuestionData[];
  answers: Record<string, string>;
  result?: EvaluationResult;
}

interface Props {
  userType: UserType;
  curriculumVersion?: "2022" | "pre_2022" | null;
}

export default function AssessmentClient({ userType, curriculumVersion = "2022" }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("select");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [currentSubjectIdx, setCurrentSubjectIdx] = useState(0);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [quizStates, setQuizStates] = useState<SubjectQuizState[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const currentQuizState = quizStates[currentSubjectIdx];
  const allResults = quizStates.filter((s) => s.result);
  const progressPercent =
    step === "select"
      ? 0
      : step === "quiz"
      ? ((currentSubjectIdx * 100 + (currentQuestionIdx / (currentQuizState?.questions.length || 8)) * 100) /
          selectedSubjects.length)
      : step === "result"
      ? ((currentSubjectIdx + 1) / selectedSubjects.length) * 100
      : 100;

  const startAssessment = async () => {
    if (selectedSubjects.length === 0) {
      toast.error("과목을 1개 이상 선택해주세요.");
      return;
    }
    setIsLoading(true);
    try {
      const states: SubjectQuizState[] = [];
      for (const subject of selectedSubjects) {
        const res = await fetch("/api/assess/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subjectName: subject, userType }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        states.push({ subjectName: subject, questions: data.questions, answers: {} });
      }
      setQuizStates(states);
      setStep("quiz");
    } catch {
      toast.error("질문 생성에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    setQuizStates((prev) => {
      const updated = [...prev];
      const questionId = updated[currentSubjectIdx].questions[currentQuestionIdx].id;
      updated[currentSubjectIdx] = {
        ...updated[currentSubjectIdx],
        answers: { ...updated[currentSubjectIdx].answers, [questionId]: answer },
      };
      return updated;
    });
  };

  const goNextQuestion = () => {
    const questions = currentQuizState.questions;
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx((i) => i + 1);
      setShowResult(false);
    } else {
      evaluateSubject();
    }
  };

  const evaluateSubject = async () => {
    setIsLoading(true);
    try {
      const state = quizStates[currentSubjectIdx];
      const qa = state.questions.map((q) => ({
        question: q.question,
        userAnswer: state.answers[q.id] ?? "",
        correctAnswer: q.correctAnswer,
        difficulty: q.difficulty,
      }));

      const res = await fetch("/api/assess/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectName: state.subjectName, qa }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setQuizStates((prev) => {
        const updated = [...prev];
        updated[currentSubjectIdx] = { ...updated[currentSubjectIdx], result: data };
        return updated;
      });
      setStep("result");
    } catch {
      toast.error("평가에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const goNextSubject = () => {
    if (currentSubjectIdx < selectedSubjects.length - 1) {
      setCurrentSubjectIdx((i) => i + 1);
      setCurrentQuestionIdx(0);
      setShowResult(false);
      setStep("quiz");
    } else {
      saveAndContinue();
    }
  };

  const saveAndContinue = async () => {
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const assessmentData: Record<string, EvaluationResult> = {};
      quizStates.forEach((s) => {
        if (s.result) assessmentData[s.subjectName] = s.result;
      });

      sessionStorage.setItem("assessmentResults", JSON.stringify(assessmentData));
      setStep("done");
    } catch {
      toast.error("저장에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const currentAnswer =
    currentQuizState?.answers[currentQuizState?.questions[currentQuestionIdx]?.id] ?? "";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Home className="w-4 h-4 text-muted-foreground" />
          </Link>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center flex-shrink-0">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground">
              {step === "select"
                ? `과목 선택 · ${USER_TYPE_LABELS[userType]}`
                : step === "quiz"
                ? `${currentQuizState?.subjectName} 진단 (${currentSubjectIdx + 1}/${selectedSubjects.length})`
                : step === "result"
                ? "평가 결과"
                : "완료"}
            </p>
            {(step === "quiz" || step === "result") && (
              <Progress value={progressPercent} className="h-1 mt-1" />
            )}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Step 1: 과목 선택 */}
        {step === "select" && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground mb-2">어떤 과목을 공부할까요?</h1>
              <p className="text-muted-foreground text-sm">
                최대 5개 선택 · 과목별 8문제
              </p>
            </div>
            <SubjectSelector
              selected={selectedSubjects}
              onChange={setSelectedSubjects}
              userType={userType}
              curriculumVersion={curriculumVersion}
            />
            <button
              onClick={startAssessment}
              disabled={selectedSubjects.length === 0 || isLoading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  문제 생성 중...
                </>
              ) : (
                <>
                  진단 시작하기
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}

        {/* Step 2: 퀴즈 */}
        {step === "quiz" && currentQuizState && (
          <div className="space-y-6">
            <QuestionCard
              question={currentQuizState.questions[currentQuestionIdx]}
              index={currentQuestionIdx}
              total={currentQuizState.questions.length}
              userAnswer={currentAnswer}
              onAnswer={handleAnswer}
              showResult={showResult}
            />

            <div className="flex gap-3">
              {currentQuestionIdx > 0 && !showResult && (
                <button
                  onClick={() => setCurrentQuestionIdx((i) => i - 1)}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:border-violet-600/40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  이전
                </button>
              )}

              {!showResult ? (
                <button
                  onClick={() => {
                    if (!currentAnswer) {
                      toast.warning("답을 선택하거나 입력해주세요.");
                      return;
                    }
                    setShowResult(true);
                  }}
                  disabled={!currentAnswer}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  확인
                </button>
              ) : (
                <button
                  onClick={goNextQuestion}
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-medium hover:opacity-90 disabled:opacity-40 transition-all"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      평가 중...
                    </>
                  ) : currentQuestionIdx < currentQuizState.questions.length - 1 ? (
                    <>
                      다음 문제
                      <ChevronRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      결과 확인
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Step 3: 결과 */}
        {step === "result" && currentQuizState?.result && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-1">진단 결과</h2>
              <p className="text-muted-foreground text-sm">
                {currentSubjectIdx + 1}/{selectedSubjects.length} 과목 완료
              </p>
            </div>
            <LevelResult
              subjectName={currentQuizState.subjectName}
              result={currentQuizState.result}
            />
            <button
              onClick={goNextSubject}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold hover:opacity-90 disabled:opacity-40 transition-all shadow-lg"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : currentSubjectIdx < selectedSubjects.length - 1 ? (
                <>
                  다음 과목 진단
                  <ChevronRight className="w-5 h-5" />
                </>
              ) : (
                <>
                  학습 계획 설정하기
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}

        {/* Step 4: 완료 */}
        {step === "done" && (
          <div className="text-center space-y-6 py-8">
            <div className="inline-flex w-20 h-20 items-center justify-center rounded-full bg-green-600/20 border border-green-600/30">
              <CheckCircle2 className="w-10 h-10 text-green-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">진단 완료!</h2>
              <p className="text-muted-foreground">
                {allResults.length}개 과목 진단 완료
              </p>
            </div>
            <div className="space-y-2 text-left">
              {allResults.map((s) => (
                <div
                  key={s.subjectName}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-card border border-border"
                >
                  <span className="text-foreground font-medium">{s.subjectName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm">{s.result?.score}점</span>
                    <span
                      className={
                        s.result?.level === "advanced"
                          ? "text-green-400 text-sm"
                          : s.result?.level === "intermediate"
                          ? "text-yellow-400 text-sm"
                          : "text-blue-400 text-sm"
                      }
                    >
                      {s.result?.level === "advanced" ? "상급" : s.result?.level === "intermediate" ? "중급" : "초급"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => router.push("/setup")}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold hover:opacity-90 transition-all shadow-lg"
            >
              교재 설정으로 이동
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
