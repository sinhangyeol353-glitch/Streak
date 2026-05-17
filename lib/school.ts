export interface SchoolSearchResult {
  schoolName: string;
  schoolCode: string;
  educationOfficeCode: string;
  educationOfficeName?: string;
  address?: string;
}

export interface SchoolEvent {
  date: string;
  name: string;
  type: "exam" | "vacation" | "event";
  raw?: unknown;
}

export interface SchoolMeal {
  date: string;
  mealName: string;
  dishes: string;
  calories?: string;
  nutrients?: string;
  raw?: unknown;
}

export function getNeisApiKey() {
  return process.env.NEIS_API_KEY ?? process.env.NEXT_PUBLIC_NEIS_API_KEY ?? "";
}

export function calculateStudentGrade(birthDate?: string | null) {
  if (!birthDate) return { gradeLevel: null, curriculumVersion: "2022" as const };

  const birthYear = new Date(birthDate).getFullYear();
  const now = new Date();
  const schoolYear = now.getMonth() + 1 >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const koreanAgeAtSchoolYear = schoolYear - birthYear + 1;
  const gradeLevel = koreanAgeAtSchoolYear - 13;

  if (gradeLevel >= 1 && gradeLevel <= 3) {
    return {
      gradeLevel,
      curriculumVersion: gradeLevel <= 2 ? ("2022" as const) : ("pre_2022" as const),
    };
  }

  if (gradeLevel > 3) {
    return { gradeLevel: 4, curriculumVersion: "pre_2022" as const };
  }

  return { gradeLevel: null, curriculumVersion: "2022" as const };
}

function classifyEvent(name: string): SchoolEvent["type"] {
  if (/중간|기말|고사|평가|시험/.test(name)) return "exam";
  if (/방학|개학|휴업/.test(name)) return "vacation";
  return "event";
}

async function fetchNeis(path: string, params: Record<string, string | number | undefined>) {
  const key = getNeisApiKey();
  if (!key) {
    return { ok: false as const, reason: "NEIS_API_KEY가 설정되지 않았습니다." };
  }

  const url = new URL(`https://open.neis.go.kr/hub/${path}`);
  url.searchParams.set("KEY", key);
  url.searchParams.set("Type", "json");
  url.searchParams.set("pIndex", "1");
  url.searchParams.set("pSize", "100");

  Object.entries(params).forEach(([name, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(name, String(value));
  });

  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    return { ok: false as const, reason: `NEIS API 오류 (${response.status})` };
  }

  return { ok: true as const, data: await response.json() };
}

export async function searchSchools(name: string) {
  const result = await fetchNeis("schoolInfo", { SCHUL_NM: name });
  if (!result.ok) return result;

  const rows = result.data?.schoolInfo?.[1]?.row ?? [];
  return {
    ok: true as const,
    schools: rows.map((row: Record<string, string>) => ({
      schoolName: row.SCHUL_NM,
      schoolCode: row.SD_SCHUL_CODE,
      educationOfficeCode: row.ATPT_OFCDC_SC_CODE,
      educationOfficeName: row.ATPT_OFCDC_SC_NM,
      address: row.ORG_RDNMA,
    })) as SchoolSearchResult[],
  };
}

export async function fetchSchoolEvents(params: {
  officeCode: string;
  schoolCode: string;
  year: string;
  from?: string;
  to?: string;
}) {
  const result = await fetchNeis("SchoolSchedule", {
    ATPT_OFCDC_SC_CODE: params.officeCode,
    SD_SCHUL_CODE: params.schoolCode,
    AA: params.year,
    FROM_YMD: params.from,
    TO_YMD: params.to,
  });
  if (!result.ok) return result;

  const rows = result.data?.SchoolSchedule?.[1]?.row ?? [];
  return {
    ok: true as const,
    events: rows.map((row: Record<string, string>) => ({
      date: row.AA_YMD,
      name: row.EVENT_NM,
      type: classifyEvent(row.EVENT_NM ?? ""),
      raw: row,
    })) as SchoolEvent[],
  };
}

export async function fetchSchoolMeals(params: {
  officeCode: string;
  schoolCode: string;
  from: string;
  to: string;
}) {
  const result = await fetchNeis("mealServiceDietInfo", {
    ATPT_OFCDC_SC_CODE: params.officeCode,
    SD_SCHUL_CODE: params.schoolCode,
    MLSV_FROM_YMD: params.from,
    MLSV_TO_YMD: params.to,
  });
  if (!result.ok) return result;

  const rows = result.data?.mealServiceDietInfo?.[1]?.row ?? [];
  return {
    ok: true as const,
    meals: rows.map((row: Record<string, string>) => ({
      date: row.MLSV_YMD,
      mealName: row.MMEAL_SC_NM,
      dishes: (row.DDISH_NM ?? "").replace(/<br\/>/g, "\n").replace(/\([^)]*\)/g, ""),
      calories: row.CAL_INFO,
      nutrients: row.NTR_INFO,
      raw: row,
    })) as SchoolMeal[],
  };
}

export function defaultMockExamEvents(year = new Date().getFullYear()) {
  return [
    { examName: "3월 전국연합학력평가", examDate: `${year}-03-26`, examType: "school_mock", grade: 3 },
    { examName: "5월 전국연합학력평가", examDate: `${year}-05-08`, examType: "school_mock", grade: 3 },
    { examName: "6월 모의평가", examDate: `${year}-06-03`, examType: "kice_mock", grade: 3 },
    { examName: "7월 전국연합학력평가", examDate: `${year}-07-10`, examType: "school_mock", grade: 3 },
    { examName: "9월 모의평가", examDate: `${year}-09-03`, examType: "kice_mock", grade: 3 },
    { examName: "10월 전국연합학력평가", examDate: `${year}-10-14`, examType: "school_mock", grade: 3 },
    { examName: "대학수학능력시험", examDate: `${year}-11-13`, examType: "csat", grade: 3 },
  ] as const;
}
