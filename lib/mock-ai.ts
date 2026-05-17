import { addDays, format } from "date-fns";

export function shouldUseMockAI() {
  const provider = process.env.AI_PROVIDER ?? (process.env.GROQ_API_KEY ? "groq" : "gemini");

  return (
    process.env.USE_MOCK_AI === "true" ||
    (provider === "groq" && !process.env.GROQ_API_KEY) ||
    (provider === "gemini" &&
      (!process.env.GEMINI_API_KEY ||
        process.env.GEMINI_API_KEY === "your_gemini_api_key"))
  );
}

export function createMockQuestions(subjectName: string) {
  return {
    questions: [
      {
        id: "q1",
        type: "multiple_choice",
        difficulty: "beginner",
        question: `${subjectName}에서 가장 기초가 되는 개념을 고르세요.`,
        options: ["핵심 개념 이해", "무작정 암기", "문제 번호 외우기", "풀이 과정 생략"],
        correctAnswer: "핵심 개념 이해",
        explanation: "학습의 출발점은 단원별 핵심 개념을 이해하는 것입니다.",
      },
      {
        id: "q2",
        type: "multiple_choice",
        difficulty: "beginner",
        question: `${subjectName} 공부를 시작할 때 가장 먼저 확인해야 할 것은 무엇인가요?`,
        options: ["현재 수준", "친구의 진도", "교재 표지", "문제 수만"],
        correctAnswer: "현재 수준",
        explanation: "자신의 현재 수준을 알아야 적절한 계획을 세울 수 있습니다.",
      },
      {
        id: "q3",
        type: "multiple_choice",
        difficulty: "intermediate",
        question: `틀린 문제를 복습할 때 가장 효과적인 방법은 무엇인가요?`,
        options: ["정답만 확인", "오답 원인 분석", "바로 넘어가기", "해설 전체 암기"],
        correctAnswer: "오답 원인 분석",
        explanation: "왜 틀렸는지 분석해야 같은 실수를 줄일 수 있습니다.",
      },
      {
        id: "q4",
        type: "short_answer",
        difficulty: "intermediate",
        question: `${subjectName} 학습에서 개념 학습 후 반드시 해야 하는 활동을 한 가지 쓰세요.`,
        options: null,
        correctAnswer: "문제풀이",
        explanation: "개념을 문제에 적용하며 이해도를 확인해야 합니다.",
      },
      {
        id: "q5",
        type: "multiple_choice",
        difficulty: "intermediate",
        question: `학습 계획을 조정해야 하는 가장 중요한 기준은 무엇인가요?`,
        options: ["실제 완료율", "기분", "친구 계획", "교재 두께"],
        correctAnswer: "실제 완료율",
        explanation: "완료율을 기준으로 계획을 조정해야 지속 가능한 학습이 됩니다.",
      },
      {
        id: "q6",
        type: "short_answer",
        difficulty: "intermediate",
        question: `복습 주기를 짧게 잡아야 하는 이유를 간단히 쓰세요.`,
        options: null,
        correctAnswer: "망각을 줄이기 위해",
        explanation: "짧은 주기의 반복 복습은 장기 기억에 도움이 됩니다.",
      },
      {
        id: "q7",
        type: "multiple_choice",
        difficulty: "advanced",
        question: `상위권 학습자가 계획을 세울 때 가장 신경 써야 할 것은 무엇인가요?`,
        options: ["취약 단원 집중", "쉬운 문제 반복", "계획 미작성", "시간만 늘리기"],
        correctAnswer: "취약 단원 집중",
        explanation: "상위권은 취약 단원의 미세한 구멍을 줄이는 것이 중요합니다.",
      },
      {
        id: "q8",
        type: "short_answer",
        difficulty: "advanced",
        question: `${subjectName}에서 실전 감각을 높이기 위한 학습 방법을 한 가지 쓰세요.`,
        options: null,
        correctAnswer: "시간 제한 문제풀이",
        explanation: "시간 제한을 두고 풀면 실전 대응 능력을 기를 수 있습니다.",
      },
    ],
  };
}

export function createMockEvaluation(subjectName: string, qa: { userAnswer?: string }[]) {
  const answeredCount = qa.filter((item) => item.userAnswer?.trim()).length;
  const score = Math.max(45, Math.min(85, Math.round((answeredCount / Math.max(qa.length, 1)) * 80)));
  const level = score >= 76 ? "advanced" : score >= 50 ? "intermediate" : "beginner";

  return {
    level,
    score,
    summary: `${subjectName}의 기본 흐름은 이해하고 있지만, 실제 문제 적용과 오답 분석을 더 체계화하면 빠르게 성장할 수 있습니다. 현재 프로토타입은 Mock AI 모드라 실제 정밀 평가는 Gemini API 연결 후 더 정확해집니다.`,
    strengths: ["학습 의지가 분명함", "기초 개념 점검이 가능함"],
    weaknesses: ["심화 문제 적용 연습 필요", "오답 원인 분석 루틴 필요"],
    correctCount: Math.round((score / 100) * qa.length),
    totalCount: qa.length,
  };
}

export function createMockStudyPlan(
  subjects: { name: string; textbookTitle?: string; examDate?: string }[]
) {
  const start = new Date();
  const weeks = Array.from({ length: 4 }, (_, weekIndex) => ({
    weekNumber: weekIndex + 1,
    theme:
      weekIndex === 0
        ? "기초 개념 점검"
        : weekIndex === 1
          ? "핵심 유형 연습"
          : weekIndex === 2
            ? "취약 단원 보완"
            : "실전 문제풀이",
    days: Array.from({ length: 7 }, (_, dayIndex) => {
      const date = addDays(start, weekIndex * 7 + dayIndex);
      const isWeekend = dayIndex >= 5;
      return {
        date: format(date, "yyyy-MM-dd"),
        tasks: subjects.slice(0, isWeekend ? 3 : 2).map((subject, subjectIndex) => ({
          subjectName: subject.name,
          topic:
            weekIndex === 0
              ? `${subject.textbookTitle || subject.name} 기초 개념 정리`
              : weekIndex === 1
                ? `${subject.name} 핵심 유형 ${subjectIndex + 1}`
                : weekIndex === 2
                  ? `${subject.name} 취약 단원 보완`
                  : `${subject.name} 실전 모의 연습`,
          description: isWeekend
            ? "이번 주 학습 내용을 복습하고 대표 문제를 다시 풀어봅니다."
            : "개념을 정리한 뒤 예제와 기본 문제를 풀어 이해도를 확인합니다.",
          estimatedMinutes: isWeekend ? 90 : 60,
        })),
      };
    }),
  }));

  return {
    overview:
      "Mock AI 모드로 생성된 4주 학습 계획입니다. 과목별 기초 개념 점검부터 실전 문제풀이까지 단계적으로 진행하도록 구성했습니다.",
    totalWeeks: 4,
    weeks,
  };
}
