import { generateJson } from "@/lib/ai";
import { createMockStudyPlan, shouldUseMockAI } from "@/lib/mock-ai";
import { NextResponse } from "next/server";
import { differenceInWeeks, format, addDays, parseISO } from "date-fns";

type SubjectInput = {
  name: string;
  textbookTitle?: string;
  pdfText?: string;
  examDate?: string;
};

export async function POST(request: Request) {
  let subjects: SubjectInput[] | undefined;
  let assessmentResults: Record<string, { level?: string; score?: number; strengths?: string[]; weaknesses?: string[] }> | undefined;

  try {
    ({ subjects, assessmentResults } = await request.json());
    const useMockAI = shouldUseMockAI();

    if (!subjects || !assessmentResults) {
      return NextResponse.json({ error: "필수 데이터가 누락됐습니다." }, { status: 400 });
    }

    const results = assessmentResults;

    if (useMockAI) {
      return NextResponse.json(createMockStudyPlan(subjects));
    }

    // 과목별 정보 정리
    const subjectInfo = subjects
      .map((s: SubjectInput) => {
        const result = results[s.name];
        const weeksLeft = s.examDate
          ? Math.max(1, differenceInWeeks(parseISO(s.examDate), new Date()))
          : 8;

        return `
과목: ${s.name}
수준: ${result?.level ?? "intermediate"} (점수: ${result?.score ?? 50}/100)
교재: ${s.textbookTitle ?? "미입력"}
${s.pdfText ? `교재 내용 요약:\n${s.pdfText.slice(0, 3000)}` : ""}
목표 시험일: ${s.examDate ?? "미설정"} (남은 기간: ${weeksLeft}주)
강점: ${result?.strengths?.join(", ") ?? "분석 없음"}
약점: ${result?.weaknesses?.join(", ") ?? "분석 없음"}
`;
      })
      .join("\n---\n");

    // 전체 기간 계산 (가장 빠른 시험일 기준, 최소 4주)
    const examDates = subjects
      .filter((s): s is SubjectInput & { examDate: string } => Boolean(s.examDate))
      .map((s) => parseISO(s.examDate));

    const nearestExam = examDates.length > 0 ? new Date(Math.min(...examDates.map((d: Date) => d.getTime()))) : addDays(new Date(), 56);
    const totalWeeks = Math.max(4, differenceInWeeks(nearestExam, new Date()));
    const startDate = format(new Date(), "yyyy-MM-dd");

    const prompt = `
당신은 전문 학습 계획 수립 전문가입니다.
아래 학생 정보를 바탕으로 ${totalWeeks}주 학습 계획을 수립해주세요.

[학생 정보]
${subjectInfo}

[계획 수립 원칙]
1. 학습 수준이 낮은 과목에 더 많은 시간 배분
2. 약점 영역을 초반에 집중적으로 다루기
3. 주말은 복습 및 문제풀이로 활용
4. 하루 최대 학습 시간: 4-6시간
5. 하루 3개 이내 과목 배치
6. 각 과목의 교재 내용이 있으면 구체적인 단원/챕터를 명시

반드시 아래 JSON 형식으로만 응답하세요 (설명 없이 JSON만):
{
  "overview": "전체 학습 계획 개요 (2-3문장)",
  "totalWeeks": ${totalWeeks},
  "weeks": [
    {
      "weekNumber": 1,
      "theme": "이번 주 학습 주제",
      "days": [
        {
          "date": "${startDate}",
          "tasks": [
            {
              "subjectName": "과목명",
              "topic": "학습할 단원/주제",
              "description": "구체적인 학습 내용 (1-2문장)",
              "estimatedMinutes": 60
            }
          ]
        }
      ]
    }
  ]
}

날짜는 ${startDate}부터 시작해서 실제 날짜를 yyyy-MM-dd 형식으로 기입하세요.
주간 학습 계획만 생성하면 됩니다 (${Math.min(totalWeeks, 4)}주까지).
`;

    const parsed = await generateJson(prompt);

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("학습 계획 생성 오류:", error);
    if (subjects) {
      return NextResponse.json(createMockStudyPlan(subjects));
    }
    return NextResponse.json({ error: "학습 계획 생성에 실패했습니다." }, { status: 500 });
  }
}
