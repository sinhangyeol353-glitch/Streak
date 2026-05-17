"use client";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EvaluationResult {
  level: "beginner" | "intermediate" | "advanced";
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  correctCount: number;
  totalCount: number;
}

interface LevelResultProps {
  subjectName: string;
  result: EvaluationResult;
}

const LEVEL_CONFIG = {
  beginner: {
    label: "초급",
    color: "text-blue-400",
    bg: "bg-blue-400/10 border-blue-400/20",
    barColor: "bg-blue-400",
    icon: TrendingDown,
  },
  intermediate: {
    label: "중급",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10 border-yellow-400/20",
    barColor: "bg-yellow-400",
    icon: Minus,
  },
  advanced: {
    label: "상급",
    color: "text-green-400",
    bg: "bg-green-400/10 border-green-400/20",
    barColor: "bg-green-400",
    icon: TrendingUp,
  },
};

export default function LevelResult({ subjectName, result }: LevelResultProps) {
  const config = LEVEL_CONFIG[result.level];
  const Icon = config.icon;

  return (
    <div className="space-y-4">
      {/* 점수 카드 */}
      <div className={cn("p-5 rounded-xl border", config.bg)}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-muted-foreground">{subjectName}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={cn("text-2xl font-bold", config.color)}>
                {result.score}점
              </span>
              <Badge
                variant="outline"
                className={cn("border font-medium", config.bg, config.color)}
              >
                <Icon className="w-3 h-3 mr-1" />
                {config.label}
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">정답률</p>
            <p className="text-lg font-semibold text-foreground">
              {result.correctCount}/{result.totalCount}
            </p>
          </div>
        </div>
        <Progress value={result.score} className="h-2" />
      </div>

      {/* 종합 평가 */}
      <p className="text-sm text-muted-foreground leading-relaxed">{result.summary}</p>

      {/* 강점 / 약점 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-card border border-border">
          <p className="text-xs font-medium text-green-400 mb-2">강점</p>
          <ul className="space-y-1">
            {result.strengths.map((s, i) => (
              <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                <span className="text-green-400 mt-0.5">•</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 rounded-xl bg-card border border-border">
          <p className="text-xs font-medium text-red-400 mb-2">보완 필요</p>
          <ul className="space-y-1">
            {result.weaknesses.map((w, i) => (
              <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                <span className="text-red-400 mt-0.5">•</span>
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
