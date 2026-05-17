"use client";

import { cn } from "@/lib/utils";
import { CheckCircle2, Circle } from "lucide-react";

export interface QuestionData {
  id: string;
  type: "multiple_choice" | "short_answer";
  difficulty: "beginner" | "intermediate" | "advanced";
  question: string;
  options?: string[] | null;
  correctAnswer: string;
  explanation: string;
}

interface QuestionCardProps {
  question: QuestionData;
  index: number;
  total: number;
  userAnswer: string;
  onAnswer: (answer: string) => void;
  showResult?: boolean;
}

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: "초급",
  intermediate: "중급",
  advanced: "상급",
};

const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  intermediate: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  advanced: "text-red-400 bg-red-400/10 border-red-400/20",
};

export default function QuestionCard({
  question,
  index,
  total,
  userAnswer,
  onAnswer,
  showResult = false,
}: QuestionCardProps) {
  return (
    <div className="space-y-5">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          문제 {index + 1} / {total}
        </span>
        <span
          className={cn(
            "text-xs px-2 py-1 rounded-full border font-medium",
            DIFFICULTY_COLOR[question.difficulty]
          )}
        >
          {DIFFICULTY_LABEL[question.difficulty]}
        </span>
      </div>

      {/* 질문 */}
      <p className="text-lg font-medium text-foreground leading-relaxed">
        {question.question}
      </p>

      {/* 답변 */}
      {question.type === "multiple_choice" && question.options ? (
        <div className="space-y-2.5">
          {question.options.map((option, i) => {
            const isSelected = userAnswer === option;
            const isCorrect = showResult && option === question.correctAnswer;
            const isWrong = showResult && isSelected && option !== question.correctAnswer;

            return (
              <button
                key={i}
                onClick={() => !showResult && onAnswer(option)}
                disabled={showResult}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all",
                  isCorrect
                    ? "bg-green-600/10 border-green-600/40 text-green-300"
                    : isWrong
                    ? "bg-red-600/10 border-red-600/40 text-red-300"
                    : isSelected
                    ? "bg-violet-600/20 border-violet-600/50 text-violet-200"
                    : "bg-card border-border text-foreground hover:border-violet-600/40 hover:bg-violet-600/5"
                )}
              >
                <span className="flex-shrink-0">
                  {showResult ? (
                    isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    ) : isWrong ? (
                      <Circle className="w-5 h-5 text-red-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground/40" />
                    )
                  ) : isSelected ? (
                    <div className="w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground/40" />
                  )}
                </span>
                <span className="text-sm">{option}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div>
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => !showResult && onAnswer(e.target.value)}
            disabled={showResult}
            placeholder="답을 입력하세요..."
            className={cn(
              "w-full px-4 py-3 rounded-xl border bg-card text-foreground placeholder:text-muted-foreground outline-none transition-all",
              showResult
                ? "border-border opacity-60"
                : "border-border focus:border-violet-600/60 focus:ring-1 focus:ring-violet-600/30"
            )}
          />
        </div>
      )}

      {/* 해설 (결과 표시 시) */}
      {showResult && (
        <div className="p-4 rounded-xl bg-card border border-border">
          <p className="text-sm font-medium text-foreground mb-1">정답: {question.correctAnswer}</p>
          <p className="text-sm text-muted-foreground">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
