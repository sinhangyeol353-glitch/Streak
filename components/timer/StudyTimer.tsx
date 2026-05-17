"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, Square, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

interface StudyTimerProps {
  onSessionEnd?: (durationSeconds: number) => void;
}

export default function StudyTimer({ onSessionEnd }: StudyTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const tick = useCallback(() => {
    setElapsed((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(tick, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, tick]);

  const start = async () => {
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSessionId(data.session.id);
      setIsRunning(true);
      setElapsed(0);
      toast.success("타이머 시작");
    } catch {
      toast.error("세션 시작에 실패했습니다.");
    }
  };

  const pause = () => setIsRunning(false);
  const resume = () => setIsRunning(true);

  const stop = async () => {
    if (!sessionId) return;
    setIsRunning(false);
    try {
      const res = await fetch("/api/session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: sessionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const minutes = Math.floor(elapsed / 60);
      toast.success(`${minutes}분 기록 완료`);
      onSessionEnd?.(elapsed);
      setSessionId(null);
      setElapsed(0);
      setIsExpanded(false);
    } catch {
      toast.error("세션 저장에 실패했습니다.");
    }
  };

  return (
    <div className="fixed bottom-24 right-4 z-40">
      {isExpanded ? (
        <div className="bg-card border border-white/10 rounded-2xl shadow-2xl p-4 w-52 animate-in slide-in-from-bottom-2">
          {/* 타이머 표시 */}
          <div className="text-center mb-3">
            <div className="text-3xl font-mono font-bold bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
              {formatTime(elapsed)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {isRunning ? "진행 중" : sessionId ? "일시정지" : "대기"}
            </p>
          </div>

          {/* 컨트롤 버튼 */}
          <div className="flex gap-2 justify-center">
            {!sessionId ? (
              <button
                onClick={start}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <Play className="w-4 h-4" />
                시작
              </button>
            ) : (
              <>
                <button
                  onClick={isRunning ? pause : resume}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 text-foreground text-sm hover:bg-white/20 transition-colors"
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  onClick={stop}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-red-500/20 text-red-400 text-sm hover:bg-red-500/30 transition-colors"
                >
                  <Square className="w-4 h-4" />
                  종료
                </button>
              </>
            )}
          </div>

          <button
            onClick={() => setIsExpanded(false)}
            className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground text-xs"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsExpanded(true)}
          className={cn(
            "w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110",
            isRunning
              ? "bg-gradient-to-br from-violet-600 to-pink-500 animate-pulse"
              : "bg-card border border-white/10"
          )}
        >
          <Timer className={cn("w-6 h-6", isRunning ? "text-white" : "text-muted-foreground")} />
          {isRunning && elapsed > 0 && (
            <div className="absolute -top-1 -right-1 bg-pink-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-5 text-center">
              {Math.floor(elapsed / 60)}m
            </div>
          )}
        </button>
      )}
    </div>
  );
}
