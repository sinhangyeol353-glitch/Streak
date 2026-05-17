"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Clock, LogOut } from "lucide-react";

const PRIVATE_ROUTE_PREFIXES = [
  "/home",
  "/assessment",
  "/setup",
  "/plan",
  "/review",
  "/records",
  "/settings",
  "/pdf-sync",
];

const IDLE_LIMIT_MS = 30 * 60 * 1000;
const AUTO_EXIT_MS = 60 * 1000;
const KEEP_ALIVE_INTERVAL_MS = 25 * 60 * 1000;

function isPrivateRoute(pathname: string) {
  return PRIVATE_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );
}

export default function IdleSessionManager() {
  const pathname = usePathname();
  const router = useRouter();
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(AUTO_EXIT_MS / 1000);
  const lastActivityRef = useRef(Date.now());
  const promptOpenedAtRef = useRef<number | null>(null);
  const isActiveRoute = isPrivateRoute(pathname);

  useEffect(() => {
    if (!isActiveRoute) return;

    const markActivity = () => {
      lastActivityRef.current = Date.now();
      promptOpenedAtRef.current = null;
      setIsPromptOpen(false);
      setRemainingSeconds(AUTO_EXIT_MS / 1000);
    };

    const events: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    events.forEach((event) =>
      window.addEventListener(event, markActivity, { passive: true })
    );

    return () => {
      events.forEach((event) => window.removeEventListener(event, markActivity));
    };
  }, [isActiveRoute]);

  useEffect(() => {
    if (!isActiveRoute) return;

    const ping = () => {
      if (document.visibilityState !== "visible") return;
      fetch("/api/health", { cache: "no-store" }).catch(() => {});
    };

    ping();
    const intervalId = window.setInterval(ping, KEEP_ALIVE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [isActiveRoute]);

  useEffect(() => {
    if (!isActiveRoute) return;

    const intervalId = window.setInterval(async () => {
      const now = Date.now();
      const idleFor = now - lastActivityRef.current;

      if (!promptOpenedAtRef.current && idleFor >= IDLE_LIMIT_MS) {
        promptOpenedAtRef.current = now;
        setIsPromptOpen(true);
      }

      if (promptOpenedAtRef.current) {
        const elapsed = now - promptOpenedAtRef.current;
        const nextRemaining = Math.max(
          0,
          Math.ceil((AUTO_EXIT_MS - elapsed) / 1000)
        );
        setRemainingSeconds(nextRemaining);

        if (elapsed >= AUTO_EXIT_MS) {
          window.clearInterval(intervalId);
          const supabase = createClient();
          await supabase.auth.signOut();
          router.push("/login");
          window.close();
        }
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isActiveRoute, router]);

  if (!isActiveRoute || !isPromptOpen) return null;

  const stay = () => {
    lastActivityRef.current = Date.now();
    promptOpenedAtRef.current = null;
    setIsPromptOpen(false);
    setRemainingSeconds(AUTO_EXIT_MS / 1000);
  };

  const exitNow = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    window.close();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-card p-5 shadow-2xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/20">
            <Clock className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">앱을 종료할까요?</p>
            <p className="text-xs text-muted-foreground">
              {remainingSeconds}초 후 자동으로 정리됩니다.
            </p>
          </div>
        </div>

        <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
          30분 동안 입력이 없었습니다. 계속 사용하지 않으면 로그아웃하고 대기 상태로 이동합니다.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={exitNow}
            className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            종료
          </button>
          <button
            onClick={stay}
            className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-violet-500"
          >
            계속 사용
          </button>
        </div>
      </div>
    </div>
  );
}
