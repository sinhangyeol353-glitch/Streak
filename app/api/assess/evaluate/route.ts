import { generateJson } from "@/lib/ai";
import { createMockEvaluation, shouldUseMockAI } from "@/lib/mock-ai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let subjectName: string | undefined;
  let qa:
    | {
        question?: string;
        userAnswer?: string;
        correctAnswer?: string;
        difficulty?: string;
      }[]
    | undefined;

  try {
    ({ subjectName, qa } = await request.json());

    if (!subjectName || !qa) {
      return NextResponse.json({ error: "필수 데이터가 누락됐습니다." }, { status: 400 });
    }

    if (shouldUseMockAI()) {
      return NextResponse.json(createMockEvaluation(subjectName, qa));
    }

    const qaText = qa
      .map(
        (item, idx: number) =>
          `문제${idx + 1} [${item.difficulty ?? "unknown"}]: ${item.question ?? ""}\n사용자 답변: ${item.userAnswer ?? ""}\n정답: ${item.correctAnswer ?? ""}`
      )
      .join("\n\n");

    const prompt = `
당신은 한국 교육 전문가입니다.
"${subjectName}" 과목 진단 평가 결과를 분석해주세요.

학생의 답변 내역:
${qaText}

단답형 문제는 정확한 단어가 아니더라도 의미가 맞으면 정답으로 처리하세요.
학생의 전반적인 수준을 분석하고 아래 JSON 형식으로 응답해주세요:

{
  "level": "beginner | intermediate | advanced",
  "score": 0~100 사이의 점수,
  "summary": "2~3문장으로 학생 수준을 설명하는 종합 평가",
  "strengths": ["잘하는 점1", "잘하는 점2"],
  "weaknesses": ["부족한 점1", "부족한 점2"],
  "correctCount": 맞은 문제 수,
  "totalCount": 전체 문제 수
}

level 기준:
- beginner: 기초 개념 이해 부족 (0~40점)
- intermediate: 핵심 개념 이해, 심화 부족 (41~75점)
- advanced: 심화 개념까지 이해 (76~100점)
`;

    const parsed = await generateJson(prompt);

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("수준 평가 오류:", error);
    if (subjectName && qa) {
      return NextResponse.json(createMockEvaluation(subjectName, qa));
    }
    return NextResponse.json({ error: "수준 평가에 실패했습니다." }, { status: 500 });
  }
}
