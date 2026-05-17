"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Cloud,
  FileText,
  FolderOpen,
  Home,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Subject {
  id: string;
  name: string;
  textbook_title?: string | null;
}

interface SyncResult {
  subjectName: string;
  fileName: string;
  pages: number;
  changedPages: number[];
  addedTextLength: number;
  estimatedMinutes: number;
  summaryText: string;
}

function formatChangedPages(pages: number[]) {
  if (pages.length === 0) return "변경 없음";
  if (pages.length > 12) return `${pages.slice(0, 12).join(", ")} 외 ${pages.length - 12}쪽`;
  return pages.join(", ");
}

export default function PdfSyncPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<SyncResult | null>(null);

  useEffect(() => {
    fetch("/api/subjects")
      .then((res) => res.json())
      .then((data) => {
        const list = data.subjects ?? [];
        setSubjects(list);
        if (list[0]?.id) setSubjectId(list[0].id);
      })
      .catch(() => toast.error("과목을 불러오지 못했습니다."))
      .finally(() => setIsLoadingSubjects(false));
  }, []);

  const analyzeFile = async (file: File) => {
    if (!subjectId) {
      toast.error("과목을 선택해주세요.");
      return;
    }

    if (file.type !== "application/pdf") {
      toast.error("PDF 파일만 업로드 가능합니다.");
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("subjectId", subjectId);
      formData.append("file", file);

      const res = await fetch("/api/pdf-sync/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setResult(data);
      toast.success("학습 기록이 저장됐습니다.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "PDF 분석에 실패했습니다.");
    } finally {
      setIsAnalyzing(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const openPdfPicker = () => {
    inputRef.current?.click();
  };

  const showCloudComingSoon = (name: string) => {
    toast.info(`${name} 연동은 다음 단계에서 추가할 예정입니다.`);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Home className="w-4 h-4 text-muted-foreground" />
          </Link>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center">
            <RefreshCw className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">PDF 학습 기록</p>
            <p className="text-xs text-muted-foreground">필기된 PDF를 다시 업로드하세요</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5 pb-24">
        <section className="bg-card border border-white/10 rounded-2xl p-5 space-y-4">
          <div>
            <p className="text-sm font-medium text-foreground mb-1">과목</p>
            <p className="text-xs text-muted-foreground">
              원본 교재 PDF를 등록했던 과목을 선택하세요.
            </p>
          </div>

          {isLoadingSubjects ? (
            <div className="h-12 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
            </div>
          ) : subjects.length === 0 ? (
            <div className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
              등록된 과목이 없습니다. 먼저 진단과 교재 설정을 완료해주세요.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {subjects.map((subject) => (
                <button
                  key={subject.id}
                  onClick={() => setSubjectId(subject.id)}
                  className={cn(
                    "text-left rounded-xl border px-4 py-3 transition-colors",
                    subjectId === subject.id
                      ? "border-violet-500 bg-violet-600/15"
                      : "border-border bg-background hover:border-violet-500/40"
                  )}
                >
                  <p className="text-sm font-medium text-foreground">{subject.name}</p>
                  {subject.textbook_title && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {subject.textbook_title}
                    </p>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="bg-card border border-white/10 rounded-2xl p-5 space-y-4">
          <div>
            <p className="text-sm font-medium text-foreground mb-1">연동 방식</p>
            <p className="text-xs text-muted-foreground">
              노트+에서 PDF로 내보낸 파일을 선택하세요.
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) analyzeFile(file);
            }}
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={openPdfPicker}
              disabled={!subjectId || isAnalyzing}
              className="flex items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-600/10 px-4 py-3 text-left hover:bg-violet-600/15 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <FileText className="w-5 h-5 text-violet-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">노트+ PDF</p>
                <p className="text-xs text-muted-foreground">내보낸 파일 선택</p>
              </div>
            </button>

            <button
              onClick={openPdfPicker}
              disabled={!subjectId || isAnalyzing}
              className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left hover:border-cyan-500/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <FolderOpen className="w-5 h-5 text-cyan-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">파일 앱</p>
                <p className="text-xs text-muted-foreground">PDF 선택</p>
              </div>
            </button>

            <button
              onClick={() => showCloudComingSoon("Google Drive")}
              className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left hover:border-muted-foreground/40 transition-colors"
            >
              <Cloud className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Google Drive</p>
                <p className="text-xs text-muted-foreground">준비 중</p>
              </div>
            </button>

            <button
              onClick={() => showCloudComingSoon("Dropbox")}
              className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left hover:border-muted-foreground/40 transition-colors"
            >
              <Cloud className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Dropbox</p>
                <p className="text-xs text-muted-foreground">준비 중</p>
              </div>
            </button>
          </div>

          <button
            onClick={openPdfPicker}
            disabled={!subjectId || isAnalyzing}
            className="w-full flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border px-4 py-8 text-center hover:border-violet-500/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-7 h-7 animate-spin text-violet-400" />
                <span className="text-sm text-muted-foreground">분석 중</span>
              </>
            ) : (
              <>
                <Upload className="w-7 h-7 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">PDF 선택</span>
                <span className="text-xs text-muted-foreground">최대 20MB</span>
              </>
            )}
          </button>
        </section>

        {result && (
          <section className="bg-card border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-violet-400" />
              <p className="text-sm font-medium text-foreground">분석 결과</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-background border border-border p-3">
                <p className="text-xs text-muted-foreground">변경 추정</p>
                <p className="text-lg font-bold text-foreground">{result.changedPages.length}쪽</p>
              </div>
              <div className="rounded-xl bg-background border border-border p-3">
                <p className="text-xs text-muted-foreground">자동 기록</p>
                <p className="text-lg font-bold text-foreground">{result.estimatedMinutes}분</p>
              </div>
              <div className="rounded-xl bg-background border border-border p-3">
                <p className="text-xs text-muted-foreground">전체</p>
                <p className="text-lg font-bold text-foreground">{result.pages}쪽</p>
              </div>
            </div>

            <div className="rounded-xl bg-background border border-border p-4 space-y-2">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm text-foreground">변경 추정 페이지</p>
              </div>
              <p className="text-sm text-muted-foreground">{formatChangedPages(result.changedPages)}</p>
            </div>

            {result.summaryText && (
              <div className="rounded-xl bg-background border border-border p-4">
                <p className="text-sm font-medium text-foreground mb-2">추출 텍스트 일부</p>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-6">
                  {result.summaryText}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/review"
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white hover:bg-violet-500 transition-colors"
              >
                복습 문제
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/records"
                className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                기록 보기
                <BookOpen className="w-4 h-4" />
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
