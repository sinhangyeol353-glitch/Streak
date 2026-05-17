"use client";

import { useState, useEffect } from "react";
import { BookOpen, RefreshCw, Loader2, ChevronRight, ChevronLeft, CheckCircle2, XCircle, Sparkles, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { type QuestionData } from "@/components/assessment/QuestionCard";
import StudyTimer from "@/components/timer/StudyTimer";

type ReviewMode = "review" | "variant";

interface ReviewQuestion extends QuestionData {
  userAnswer?: string;
  isCorrect?: boolean;
}

export default function ReviewPage() {
  const [subjects, setSubjects] = useState<{ id: string; name: string }[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [mode, setMode] = useState<ReviewMode>("review");
  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .catch(() => null);

    // 과목 목록 가져오기
    fetch("/api/subjects")
      .then((r) => r.json())
      .then((d) => {
        if (d.subjects) setSubjects(d.subjects);
      })
      .catch(() => {
        // 과목 목록 API가 없으면 빈 상태로
      });
  }, []);

  const generateQuestions = async () => {
    if (!selectedSubject) {
      toast.error("과목을 선택해주세요.");
      return;
    }
    setIsLoading(true);
    setIsFinished(false);
    setCurrentIdx(0);
    setShowAnswer(false);
    try {
      const res = await fetch("/api/review/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectName: selectedSubject, mode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setQuestions(data.questions.map((q: QuestionData) => ({ ...q, userAnswer: undefined, isCorrect: undefined })));
    } catch {
      toast.error("문제 생성에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    const q = questions[currentIdx];
    const isCorrect = answer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    setQuestions((prev) => {
      const updated = [...prev];
      updated[currentIdx] = { ...updated[currentIdx], userAnswer: answer, isCorrect };
      return updated;
    });
    setShowAnswer(true);
  };

  const goNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setShowAnswer(false);
    } else {
      setIsFinished(true);
    }
  };

  const restart = () => {
    setQuestions([]);
    setIsFinished(false);
    setCurrentIdx(0);
    setShowAnswer(false);
  };

  const correct = questions.filter((q) => q.isCorrect).length;
  const currentQ = questions[currentIdx];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-foreground text-sm">복습 문제</h1>
            <p className="text-xs text-muted-foreground">
              {questions.length > 0 ? `${currentIdx + 1}/${questions.length}` : "과목을 선택하세요"}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5 pb-24">
        {/* 세팅 패널 (문제 없을 때) */}
        {questions.length === 0 && !isFinished && (
          <div className="space-y-5">
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-3">과목 선택</p>
              <div className="flex flex-wrap gap-2">
                {subjects.length > 0 ? subjects.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSubject(s.name)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium border transition-all",
                      selectedSubject === s.name
                        ? "bg-amber-500 border-amber-500 text-white"
                        : "bg-card border-border text-muted-foreground hover:border-amber-500/50"
                    )}
                  >
                    {s.name}
                  </button>
                )) : (
                  <div className="w-full">
                    <input
                      type="text"
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      placeholder="과목명을 직접 입력하세요 (예: 수학, 영어...)"
                      className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/60 text-sm"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 모드 선택 */}
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-3">문제 유형</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setMode("review")}
                  className={cn(
                    "p-4 rounded-2xl border text-left transition-all",
                    mode === "review"
                      ? "bg-amber-500/20 border-amber-500/50"
                      : "bg-card border-border hover:border-amber-500/30"
                  )}
                >
                  <BookOpen className={cn("w-5 h-5 mb-2", mode === "review" ? "text-amber-400" : "text-muted-foreground")} />
                  <p className={cn("font-semibold text-sm", mode === "review" ? "text-amber-400" : "text-foreground")}>
                    복습 문제
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    개념 확인
                  </p>
                </button>
                <button
                  onClick={() => setMode("variant")}
                  className={cn(
                    "p-4 rounded-2xl border text-left transition-all",
                    mode === "variant"
                      ? "bg-violet-500/20 border-violet-500/50"
                      : "bg-card border-border hover:border-violet-500/30"
                  )}
                >
                  <Sparkles className={cn("w-5 h-5 mb-2", mode === "variant" ? "text-violet-400" : "text-muted-foreground")} />
                  <p className={cn("font-semibold text-sm", mode === "variant" ? "text-violet-400" : "text-foreground")}>
                    변형 문제
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    응용·심화
                  </p>
                </button>
              </div>
            </div>

            <button
              onClick={generateQuestions}
              disabled={isLoading || !selectedSubject}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  문제 생성 중...
                </>
              ) : (
                <>
                  문제 생성하기
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}

        {/* 문제 풀기 */}
        {questions.length > 0 && !isFinished && currentQ && (
          <div className="space-y-5">
            {/* 프로그레스 */}
            <div className="flex gap-1.5">
              {questions.map((q, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex-1 h-1.5 rounded-full transition-all",
                    i < currentIdx
                      ? q.isCorrect ? "bg-green-500" : "bg-red-500"
                      : i === currentIdx
                      ? "bg-amber-500"
                      : "bg-white/10"
                  )}
                />
              ))}
            </div>

            {/* 문제 카드 */}
            <div className="bg-card border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-xs px-2 py-0.5 rounded-full font-medium",
                  mode === "variant"
                    ? "bg-violet-500/20 text-violet-400"
                    : "bg-amber-500/20 text-amber-400"
                )}>
                  {mode === "variant" ? "변형 문제" : "복습 문제"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {currentQ.difficulty === "beginner" ? "초급" : currentQ.difficulty === "intermediate" ? "중급" : "상급"}
                </span>
              </div>

              <p className="text-foreground font-medium leading-relaxed">{currentQ.question}</p>

              {/* 객관식 */}
              {currentQ.type === "multiple_choice" && currentQ.options && (
                <div className="space-y-2">
                  {currentQ.options.map((opt, i) => {
                    const isSelected = currentQ.userAnswer === opt;
                    const isCorrectOpt = opt === currentQ.correctAnswer;
                    return (
                      <button
                        key={i}
                        onClick={() => !showAnswer && handleAnswer(opt)}
                        disabled={showAnswer}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-xl border text-sm transition-all",
                          showAnswer
                            ? isCorrectOpt
                              ? "bg-green-500/20 border-green-500/50 text-green-300"
                              : isSelected
                              ? "bg-red-500/20 border-red-500/50 text-red-300"
                              : "bg-card border-border text-muted-foreground"
                            : "bg-card border-border text-foreground hover:border-amber-500/50 hover:bg-amber-500/5"
                        )}
                      >
                        <span className="font-medium mr-2">{["①","②","③","④"][i]}</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 단답형 */}
              {currentQ.type === "short_answer" && !showAnswer && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const val = (e.currentTarget.elements.namedItem("answer") as HTMLInputElement).value;
                  if (val.trim()) handleAnswer(val.trim());
                }}>
                  <div className="flex gap-2">
                    <input
                      name="answer"
                      type="text"
                      placeholder="답을 입력하세요"
                      className="flex-1 px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/60 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-3 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-400 transition-colors"
                    >
                      확인
                    </button>
                  </div>
                </form>
              )}

              {/* 결과 + 해설 */}
              {showAnswer && (
                <div className={cn(
                  "rounded-xl p-4 space-y-2",
                  currentQ.isCorrect ? "bg-green-500/10 border border-green-500/20" : "bg-red-500/10 border border-red-500/20"
                )}>
                  <div className="flex items-center gap-2">
                    {currentQ.isCorrect
                      ? <CheckCircle2 className="w-5 h-5 text-green-400" />
                      : <XCircle className="w-5 h-5 text-red-400" />
                    }
                    <span className={cn("font-semibold text-sm", currentQ.isCorrect ? "text-green-400" : "text-red-400")}>
                      {currentQ.isCorrect ? "정답!" : `오답 — 정답: ${currentQ.correctAnswer}`}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{currentQ.explanation}</p>
                </div>
              )}
            </div>

            {/* 네비 버튼 */}
            {showAnswer && (
              <div className="flex gap-3">
                {currentIdx > 0 && (
                  <button
                    onClick={() => { setCurrentIdx((i) => i - 1); setShowAnswer(true); }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl border border-border text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={goNext}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium hover:opacity-90 transition-all"
                >
                  {currentIdx < questions.length - 1 ? (
                    <>다음 문제<ChevronRight className="w-4 h-4" /></>
                  ) : (
                    <>결과 보기<ChevronRight className="w-4 h-4" /></>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 결과 화면 */}
        {isFinished && (
          <div className="text-center space-y-6 py-8">
            <div className={cn(
              "inline-flex w-20 h-20 items-center justify-center rounded-full",
              correct === questions.length
                ? "bg-yellow-500/20 border border-yellow-500/30"
                : correct >= questions.length / 2
                ? "bg-green-500/20 border border-green-500/30"
                : "bg-red-500/20 border border-red-500/30"
            )}>
              <span className="text-3xl">
              {correct === questions.length ? "🏆" : correct >= questions.length / 2 ? "👍" : "💪"}
            </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-1">
                {correct} / {questions.length} 정답
              </h2>
              <p className="text-muted-foreground text-sm">
                {correct === questions.length
                  ? "전부 맞혔어요."
                  : correct >= questions.length / 2
                  ? "틀린 문제를 다시 확인해보세요."
                  : "아래 오답을 확인하고 다시 풀어보세요."}
              </p>
            </div>

            {/* 틀린 문제 리뷰 */}
            {questions.filter((q) => !q.isCorrect).length > 0 && (
              <div className="text-left space-y-2">
                <p className="text-sm font-medium text-muted-foreground">틀린 문제</p>
                {questions.filter((q) => !q.isCorrect).map((q, i) => (
                  <div key={i} className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                    <p className="text-sm text-foreground mb-1">{q.question}</p>
                    <p className="text-xs text-green-400">정답: {q.correctAnswer}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={restart}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-border text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                다시 하기
              </button>
              <button
                onClick={() => { restart(); generateQuestions(); }}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium hover:opacity-90 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                새 문제
              </button>
            </div>
          </div>
        )}
      </main>

      <StudyTimer />
    </div>
  );
}
