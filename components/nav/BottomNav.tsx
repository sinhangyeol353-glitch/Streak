"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, BookOpen, BarChart2, Settings, University } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/home",    label: "홈",    icon: Home },
  { href: "/plan",    label: "계획",  icon: Calendar },
  { href: "/review",  label: "복습",  icon: BookOpen },
  { href: "/admissions", label: "진학", icon: University },
  { href: "/records", label: "기록",  icon: BarChart2 },
  { href: "/settings",label: "설정",  icon: Settings },
];

const SHOW_NAV_PREFIXES = ["/home", "/plan", "/review", "/admissions", "/records", "/settings"];

export default function BottomNav() {
  const pathname = usePathname();

  const shouldShow = SHOW_NAV_PREFIXES.some((prefix) =>
    pathname === prefix || pathname.startsWith(prefix + "/")
  );
  if (!shouldShow) return null;

  return (
    <>
      {/* Spacer so content isn't hidden behind nav */}
      <div className="h-20" />

      <nav className="fixed bottom-0 left-0 right-0 z-50">
        {/* Frosted glass background */}
        <div className="bg-background/90 backdrop-blur-xl border-t border-white/10 shadow-2xl">
          <div className="max-w-xl mx-auto px-1 flex items-center justify-around h-16">
            {TABS.map(({ href, label, icon: Icon }) => {
              const isActive =
                pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  className="flex flex-col items-center gap-1 px-2 py-2 rounded-2xl transition-all duration-200 group"
                >
                  <span
                    className={cn(
                      "flex items-center justify-center w-10 h-7 rounded-xl transition-all duration-200",
                      isActive
                        ? "theme-gradient-bg"
                        : "group-hover:bg-white/10"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-5 h-5 transition-colors",
                        isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground"
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-medium transition-colors",
                      isActive
                        ? "theme-gradient-text"
                        : "text-muted-foreground"
                    )}
                  >
                    {label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
