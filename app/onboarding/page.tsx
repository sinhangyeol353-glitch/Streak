"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Brain, Loader2, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { USER_TYPE_LABELS, USER_TYPE_ICONS, type UserType } from "@/lib/constants";
import { cn } from "@/lib/utils";

const USER_TYPES: UserType[] = ["middle_school", "high_school", "university", "hobby"];

export default function OnboardingPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleStart = async () => {
    if (!selected) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_type: selected,
          onboarding_done: true,
        }),
      });
      if (!res.ok) throw new Error("저장 실패");
      router.push("/home");
    } catch {
      toast.error("저장에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="h-0.5 bg-gradient-to-r from-violet-600 via-pink-500 to-orange-400" />

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 max-w-sm mx-auto w-full">
        <div className="mb-8 text-center">
          <div className="inline-flex w-12 h-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 mb-5">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-foreground">어떤 학습자인가요?</h1>
        </div>

        <div className="grid grid-cols-2 gap-2.5 w-full mb-6">
          {USER_TYPES.map((type) => {
            const isSelected = selected === type;
            return (
              <button
                key={type}
                onClick={() => setSelected(type)}
                className={cn(
                  "relative flex flex-col items-center gap-2 py-5 px-4 rounded-2xl border-2 transition-all duration-150",
                  isSelected
                    ? "border-violet-500 bg-violet-600/15"
                    : "border-border bg-card hover:border-border/80"
                )}
              >
                <span className="text-2xl">{USER_TYPE_ICONS[type]}</span>
                <span className={cn(
                  "font-medium text-sm",
                  isSelected ? "text-violet-300" : "text-foreground"
                )}>
                  {USER_TYPE_LABELS[type]}
                </span>
                {isSelected && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-violet-500 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleStart}
          disabled={!selected || isLoading}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {isLoading
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <><span>시작하기</span><ChevronRight className="w-4 h-4" /></>
          }
        </button>

        <p className="text-xs text-muted-foreground mt-3 text-center">설정에서 언제든 바꿀 수 있어요</p>
      </div>
    </div>
  );
}
