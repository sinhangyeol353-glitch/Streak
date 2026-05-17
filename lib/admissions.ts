import {
  SCHOOL_TYPE_LABELS,
  SUBJECT_GUIDES,
  TARGET_TRACK_LABELS,
  UNIVERSITY_CUTOFFS,
  type SchoolType,
  type TargetTrack,
  type UniversityCutoff,
} from "@/lib/admission-data";

export interface GradeInput {
  subjectName: string;
  gradeSystem: "five" | "nine";
  gradeValue: number;
  creditUnits?: number;
}

export interface AdmissionInput {
  schoolType: SchoolType;
  targetTrack: TargetTrack;
  targetCareer?: string;
  grades: GradeInput[];
}

export interface AdmissionRecommendation {
  university: string;
  department: string;
  admissionType: string;
  year: number;
  cutoffGrade: number;
  adjustedGrade: number;
  category: "가능권" | "적정권" | "도전권";
  gap: number;
  explanation: string;
  sourceName: string;
  sourceUrl: string;
  note?: string;
}

const SCHOOL_TYPE_ADJUSTMENTS: Record<SchoolType, number> = {
  general: 0,
  autonomous_private: -0.15,
  autonomous_public: -0.1,
  science: -0.35,
  science_focus: -0.2,
};

export function convertFiveToNineGrade(grade: number) {
  if (grade <= 1) return 1.5;
  if (grade <= 2) return 3.0;
  if (grade <= 3) return 5.0;
  if (grade <= 4) return 7.0;
  return 8.5;
}

export function normalizeGrade(grade: GradeInput) {
  return grade.gradeSystem === "five" ? convertFiveToNineGrade(grade.gradeValue) : grade.gradeValue;
}

export function calculateWeightedGrade(grades: GradeInput[]) {
  if (grades.length === 0) return null;

  const totalUnits = grades.reduce((sum, grade) => sum + (grade.creditUnits ?? 1), 0);
  if (totalUnits <= 0) return null;

  const weighted = grades.reduce(
    (sum, grade) => sum + normalizeGrade(grade) * (grade.creditUnits ?? 1),
    0
  );

  return Number((weighted / totalUnits).toFixed(2));
}

export function adjustGradeBySchoolType(grade: number, schoolType: SchoolType) {
  const adjusted = grade + SCHOOL_TYPE_ADJUSTMENTS[schoolType];
  return Number(Math.min(9, Math.max(1, adjusted)).toFixed(2));
}

function classifyRecommendation(gap: number): AdmissionRecommendation["category"] {
  if (gap <= 0.2) return "가능권";
  if (gap <= 0.7) return "적정권";
  return "도전권";
}

function matchesTrack(cutoff: UniversityCutoff, targetTrack: TargetTrack) {
  if (targetTrack === "undecided") return true;
  if (targetTrack === "medical") return cutoff.track === "medical" || cutoff.track === "natural";
  return cutoff.track === targetTrack;
}

export function getSchoolTypeExplanation(schoolType: SchoolType) {
  if (schoolType === "science") {
    return "과학고는 과목 난도와 교육과정이 달라 일반 내신 등급컷과 단순 비교가 어렵습니다.";
  }

  if (schoolType === "science_focus") {
    return "과학중점반은 자연·공학계열 선택과목 연결성을 추천 설명에 반영합니다.";
  }

  if (schoolType === "autonomous_private" || schoolType === "autonomous_public") {
    return "자율고 특성을 참고 보정값으로 반영했습니다.";
  }

  return "일반고 기준으로 계산했습니다.";
}

export function recommendAdmissions(input: AdmissionInput) {
  const convertedGrade = calculateWeightedGrade(input.grades);
  if (convertedGrade === null) {
    return {
      convertedGrade: null,
      adjustedGrade: null,
      schoolTypeLabel: SCHOOL_TYPE_LABELS[input.schoolType],
      targetTrackLabel: TARGET_TRACK_LABELS[input.targetTrack],
      schoolTypeExplanation: getSchoolTypeExplanation(input.schoolType),
      results: [] as AdmissionRecommendation[],
      subjectGuides: getSubjectGuides(input.targetTrack, input.targetCareer),
      sources: [],
    };
  }

  const adjustedGrade = adjustGradeBySchoolType(convertedGrade, input.schoolType);
  const results = UNIVERSITY_CUTOFFS.filter((cutoff) => matchesTrack(cutoff, input.targetTrack))
    .map((cutoff) => {
      const gap = Number((adjustedGrade - cutoff.cutoffGrade).toFixed(2));
      const category = classifyRecommendation(gap);

      return {
        university: cutoff.university,
        department: cutoff.department,
        admissionType: cutoff.admissionType,
        year: cutoff.year,
        cutoffGrade: cutoff.cutoffGrade,
        adjustedGrade,
        category,
        gap,
        explanation:
          `${SCHOOL_TYPE_LABELS[input.schoolType]} 보정 기준 ${adjustedGrade}등급을 ` +
          `${cutoff.university} ${cutoff.department} 참고 등급 ${cutoff.cutoffGrade}와 비교했습니다.`,
        sourceName: cutoff.sourceName,
        sourceUrl: cutoff.sourceUrl,
        note: cutoff.note,
      } satisfies AdmissionRecommendation;
    })
    .sort((a, b) => {
      const order = { 가능권: 0, 적정권: 1, 도전권: 2 };
      return order[a.category] - order[b.category] || Math.abs(a.gap) - Math.abs(b.gap);
    });

  const sources = Array.from(
    new Map(results.map((result) => [result.sourceUrl, {
      name: result.sourceName,
      url: result.sourceUrl,
    }])).values()
  );

  return {
    convertedGrade,
    adjustedGrade,
    schoolTypeLabel: SCHOOL_TYPE_LABELS[input.schoolType],
    targetTrackLabel: TARGET_TRACK_LABELS[input.targetTrack],
    schoolTypeExplanation: getSchoolTypeExplanation(input.schoolType),
    results,
    subjectGuides: getSubjectGuides(input.targetTrack, input.targetCareer),
    sources,
  };
}

export function getSubjectGuides(targetTrack: TargetTrack, targetCareer?: string) {
  const career = targetCareer?.trim() ?? "";

  return SUBJECT_GUIDES.filter((guide) => {
    if (targetTrack !== "undecided" && guide.track !== targetTrack) return false;
    if (!career) return true;
    return guide.departmentKeywords.some((keyword) => career.includes(keyword));
  }).slice(0, 4);
}
