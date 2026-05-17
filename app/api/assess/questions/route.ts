import { generateJson } from "@/lib/ai";
import { createMockQuestions, shouldUseMockAI } from "@/lib/mock-ai";
import { NextResponse } from "next/server";
import { USER_TYPE_LABELS, type UserType } from "@/lib/constants";

const USER_TYPE_CONTEXT: Record<UserType, string> = {
  middle_school: "한국 중학생 (중1~중3) 수준에 맞게 출제. 교과서 기본 개념 위주로 쉽고 친근하게",
  high_school:   "한국 고등학생 (수능/내신) 수준에 맞게 출제. 핵심 개념과 응용 문제 포함",
  university:    "대학생/취준생 수준에 맞게 출제. 심화 개념, 실무 응용, 자격증/공무원 시험 유형 포함",
  hobby:         "취미 학습자 수준에 맞게 출제. 실생활 활용 중심, 흥미롭고 접근하기 쉽게",
};

export async function POST(request: Request) {
  let subjectName: string | undefined;

  try {
    const body = await request.json();
    subjectName = body.subjectName;
    const userType: UserType = body.userType ?? "high_school";
    const useMockAI = shouldUseMockAI();

    if (!subjectName) {
      return NextResponse.json({ error: "과목명이 필요합니다." }, { status: 400 });
    }

    if (useMockAI) {
      return NextResponse.json(createMockQuestions(subjectName));
    }

    const levelContext = USER_TYPE_CONTEXT[userType];
    const userTypeLabel = USER_TYPE_LABELS[userType];

    const prompt = `
당신은 한국 학생의 학습 수준을 진단하는 교육 전문가입니다.
대상: ${userTypeLabel}
"${subjectName}" 과목의 학습 수준을 파악하기 위한 진단 문제 8개를 생성해주세요.

출제 기준: ${levelContext}

요구사항:
- 난이도는 초급(beginner) 2문제, 중급(intermediate) 4문제, 상급(advanced) 2문제로 구성
- 객관식(4지선다) 5문제 + 단답형 3문제 혼합
- 핵심 개념과 원리를 테스트하는 문제
- 모든 문제와 해설은 반드시 한국어로 작성

반드시 아래 JSON 형식으로만 응답하세요:
{
  "questions": [
    {
      "id": "q1",
      "type": "multiple_choice",
      "difficulty": "beginner",
      "question": "문제 내용",
      "options": ["선택지1", "선택지2", "선택지3", "선택지4"],
      "correctAnswer": "선택지1",
      "explanation": "해설 내용"
    },
    {
      "id": "q2",
      "type": "short_answer",
      "difficulty": "intermediate",
      "question": "단답형 문제 내용",
      "options": null,
      "correctAnswer": "정답",
      "explanation": "해설 내용"
    }
  ]
}
`;

    const parsed = await generateJson(prompt);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error("질문 생성 오류:", error);
    if (subjectName) {
      return NextResponse.json(createMockQuestions(subjectName));
    }
    return NextResponse.json({ error: "질문 생성에 실패했습니다." }, { status: 500 });
  }
}
