"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";
import { ArrowLeft, Loader2, Plus, Trash2, University, BookOpen, AlertCircle } from "lucide-react";
import {
  SCHOOL_TYPE_LABELS,
  TARGET_TRACK_LABELS,
  type SchoolType,
  type TargetTrack,
  type SubjectGuide,
} from "@/lib/admission-data";
import type { AdmissionRecommendation } from "@/lib/admissions";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface GradeRow {
  subject_name: string;
  semester: string;
  grade_system: "five" | "nine";
  grade_value: string;
  credit_units: string;
}

interface RecommendationResult {
  convertedGrade: number | null;
  adjustedGrade: number | null;
  schoolTypeLabel: string;
  targetTrackLabel: string;
  schoolTypeExplanation: string;
  results: AdmissionRecommendation[];
  subjectGuides: SubjectGuide[];
  sources: { name: string; url: string }[];
}

const SCHOOL_TYPES = Object.entries(SCHOOL_TYPE_LABELS) as [SchoolType, string][];
const TARGET_TRACKS = Object.entries(TARGET_TRACK_LABELS) as [TargetTrack, string][];

const DEFAULT_GRADES: GradeRow[] = [
  { subject_name: "국어", semester: "전체", grade_system: "five", grade_value: "2", credit_units: "1" },
  { subject_name: "수학", semester: "전체", grade_system: "five", grade_value: "2", credit_units: "1" },
  { subject_name: "영어", semester: "전체", grade_system: "five", grade_value: "2", credit_units: "1" },
];

export default function AdmissionsPage() {
  const [schoolType, setSchoolType] = useState<SchoolType>("general");
  const [targetTrack, setTargetTrack] = useState<TargetTrack>("undecided");
  const [targetCareer, setTargetCareer] = useState("");
  const [grades, setGrades] = useState<GradeRow[]>(DEFAULT_GRADES);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const resultSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!result) return;
    resultSectionRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
    toast.success("추천 결과를 아래에 표시했습니다.");
  }, [result]);

  const updateGrade = (index: number, patch: Partial<GradeRow>) => {
    setGrades((prev) => prev.map((grade, i) => (i === index ? { ...grade, ...patch } : grade)));
  };

  const addGrade = () => {
    setGrades((prev) => [
      ...prev,
      { subject_name: "", semester: "전체", grade_system: "five", grade_value: "", credit_units: "1" },
    ]);
  };

  const removeGrade = (index: number) => {
    setGrades((prev) => prev.filter((_, i) => i !== index));
  };

  const runRecommendation = async () => {
    const validGrades = grades.filter((grade) => grade.subject_name.trim() && grade.grade_value);

    if (validGrades.length === 0) {
      toast.error("성적을 1개 이상 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const profile = {
        school_type: schoolType,
        target_track: targetTrack,
        target_career: targetCareer,
      };

      await fetch("/api/admissions/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });

      await fetch("/api/admissions/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grades: validGrades }),
      });

      const res = await fetch("/api/admissions/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, grades: validGrades }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch {
      toast.error("추천 계산에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-5 py-4 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-4 h-4 text-muted-foreground" />
          </Link>
          <div className="w-8 h-8 rounded-lg bg-violet-600/20 flex items-center justify-center">
            <University className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <h1 className="font-bold text-foreground">진학 추천</h1>
            <p className="text-xs text-muted-foreground">내신 환산과 선택과목 가이드</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-6 pb-28 space-y-5">
        <section className="grid md:grid-cols-2 gap-4">
          <div className="bg-card border border-white/8 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-foreground">기본 정보</h2>

            <div>
              <label className="text-xs text-muted-foreground">학교 유형</label>
              <select
                value={schoolType}
                onChange={(e) => setSchoolType(e.target.value as SchoolType)}
                className="mt-2 w-full rounded-xl bg-background border border-border px-4 py-3 text-sm"
              >
                {SCHOOL_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground">희망 계열</label>
              <select
                value={targetTrack}
                onChange={(e) => setTargetTrack(e.target.value as TargetTrack)}
                className="mt-2 w-full rounded-xl bg-background border border-border px-4 py-3 text-sm"
              >
                {TARGET_TRACKS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground">희망 진로/학과</label>
              <input
                value={targetCareer}
                onChange={(e) => setTargetCareer(e.target.value)}
                placeholder="예: 컴퓨터공학, 의예, 경영"
                className="mt-2 w-full rounded-xl bg-background border border-border px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div className="bg-card border border-white/8 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-foreground">계산 기준</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              5등급제 성적은 9등급제 참고값으로 환산합니다. 학교 유형 보정은 추천 정렬과 설명에만
              사용하며, 실제 합격 가능성을 단정하지 않습니다.
            </p>
          </div>
        </section>

        <section className="bg-card border border-white/8 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">내신 입력</h2>
            <button
              onClick={addGrade}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <Plus className="w-3.5 h-3.5" />
              추가
            </button>
          </div>

          <div className="space-y-2">
            {grades.map((grade, index) => (
              <div key={index} className="grid grid-cols-12 gap-2">
                <input
                  value={grade.subject_name}
                  onChange={(e) => updateGrade(index, { subject_name: e.target.value })}
                  placeholder="과목"
                  className="col-span-4 rounded-xl bg-background border border-border px-3 py-2 text-sm"
                />
                <select
                  value={grade.grade_system}
                  onChange={(e) => updateGrade(index, { grade_system: e.target.value as "five" | "nine" })}
                  className="col-span-3 rounded-xl bg-background border border-border px-3 py-2 text-sm"
                >
                  <option value="five">5등급제</option>
                  <option value="nine">9등급제</option>
                </select>
                <input
                  value={grade.grade_value}
                  onChange={(e) => updateGrade(index, { grade_value: e.target.value })}
                  placeholder="등급"
                  type="number"
                  min="1"
                  max="9"
                  step="0.1"
                  className="col-span-2 rounded-xl bg-background border border-border px-3 py-2 text-sm"
                />
                <input
                  value={grade.credit_units}
                  onChange={(e) => updateGrade(index, { credit_units: e.target.value })}
                  placeholder="단위"
                  type="number"
                  min="0.5"
                  step="0.5"
                  className="col-span-2 rounded-xl bg-background border border-border px-3 py-2 text-sm"
                />
                <button
                  onClick={() => removeGrade(index)}
                  className="col-span-1 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={runRecommendation}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            추천 계산
          </button>
        </section>

        {result && (
          <section ref={resultSectionRef} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              <Metric label="환산 내신" value={result.convertedGrade ? `${result.convertedGrade}` : "-"} />
              <Metric label="보정 내신" value={result.adjustedGrade ? `${result.adjustedGrade}` : "-"} />
              <Metric label="기준" value={result.schoolTypeLabel} />
            </div>

            <div className="bg-card border border-white/8 rounded-2xl p-5">
              <p className="text-sm text-muted-foreground">{result.schoolTypeExplanation}</p>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-foreground">추천 대학</h2>
              {result.results.length > 0 ? (
                result.results.slice(0, 6).map((item) => (
                  <div key={`${item.university}-${item.department}`} className="bg-card border border-white/8 rounded-2xl p-5">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "rounded-xl px-2.5 py-1 text-xs font-semibold",
                        item.category === "가능권" && "bg-emerald-500/15 text-emerald-400",
                        item.category === "적정권" && "bg-blue-500/15 text-blue-400",
                        item.category === "도전권" && "bg-amber-500/15 text-amber-400"
                      )}>
                        {item.category}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-foreground">{item.university} {item.department}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.admissionType} · 참고 {item.cutoffGrade}등급
                        </p>
                        <p className="text-sm text-muted-foreground mt-3">{item.explanation}</p>
                        {item.note && <p className="text-xs text-muted-foreground mt-2">{item.note}</p>}
                        <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-violet-400 mt-3 inline-block">
                          출처: {item.sourceName}
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-card border border-white/8 rounded-2xl p-5 text-sm text-muted-foreground">
                  입력한 계열에 맞는 추천 데이터가 아직 부족합니다.
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-foreground">선택과목 가이드</h2>
              {result.subjectGuides.map((guide) => (
                <div key={`${guide.university}-${guide.track}-${guide.note}`} className="bg-card border border-white/8 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-4 h-4 text-violet-400" />
                    <p className="text-sm font-semibold text-foreground">{guide.university}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{guide.note}</p>
                  <div className="flex flex-wrap gap-2">
                    {[...guide.requiredSubjects, ...guide.recommendedSubjects].map((subject) => (
                      <span key={subject} className="rounded-lg bg-violet-600/15 px-2.5 py-1 text-xs text-violet-300">
                        {subject}
                      </span>
                    ))}
                  </div>
                  <a href={guide.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-violet-400 mt-3 inline-block">
                    출처: {guide.sourceName}
                  </a>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
              본 결과는 공개 입시자료와 입력 정보를 바탕으로 한 참고용 분석입니다. 실제 지원 가능성은
              전형별 반영 방식, 모집 인원, 수능 최저, 비교과, 면접, 연도별 변동에 따라 달라질 수 있습니다.
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card border border-white/8 rounded-2xl p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-bold text-foreground mt-1">{value}</p>
    </div>
  );
}
