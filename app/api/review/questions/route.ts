import { generateJson } from "@/lib/ai";
import { createMockQuestions, shouldUseMockAI } from "@/lib/mock-ai";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let subjectName: string | undefined;

  try {
    const body = await request.json();
    subjectName = body.subjectName;
    const mode: "review" | "variant" = body.mode ?? "review";

    if (!subjectName) {
      return NextResponse.json({ error: "과목명이 필요합니다." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // 이전 평가 결과 조회 (컨텍스트용)
    let contextText = "";
    let recentPdfText = "";
    let csatContext = "";
    if (user) {
      const { data: subject } = await supabase
        .from("subjects")
        .select("id, name")
        .eq("user_id", user.id)
        .eq("name", subjectName)
        .single();

      if (subject) {
        const { data: assessment } = await supabase
          .from("assessment_results")
          .select("level, summary")
          .eq("user_id", user.id)
          .eq("subject_id", subject.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        if (assessment) {
          contextText = `학습자 수준: ${assessment.level}, 요약: ${assessment.summary}`;
        }
      }

      const { data: pdfVersion } = await supabase
        .from("pdf_versions")
        .select("text_content, changed_pages, added_text_length, file_name")
        .eq("user_id", user.id)
        .eq("subject_id", subject?.id ?? "")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (pdfVersion?.text_content) {
        const changedPages = Array.isArray(pdfVersion.changed_pages)
          ? pdfVersion.changed_pages.join(", ")
          : "";
        recentPdfText = [
          `최근 필기 PDF: ${pdfVersion.file_name}`,
          changedPages ? `변경 추정 페이지: ${changedPages}` : "",
          `추가 텍스트 길이: ${pdfVersion.added_text_length ?? 0}`,
          `PDF 텍스트 일부: ${pdfVersion.text_content.slice(0, 1800)}`,
        ]
          .filter(Boolean)
          .join("\n");
      }

      const { data: upcomingMock } = await supabase
        .from("mock_exam_events")
        .select("id, exam_name, exam_date, exam_type")
        .eq("user_id", user.id)
        .gte("exam_date", new Date().toISOString().slice(0, 10))
        .order("exam_date", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (upcomingMock) {
        const { data: cuts } = await supabase
          .from("mock_exam_grade_cuts")
          .select("subject, grade, cut_score")
          .eq("user_id", user.id)
          .eq("exam_id", upcomingMock.id)
          .ilike("subject", `%${subjectName}%`)
          .order("grade", { ascending: true })
          .limit(3);

        csatContext = [
          `다가오는 시험: ${upcomingMock.exam_name} (${upcomingMock.exam_date})`,
          cuts && cuts.length > 0
            ? `관련 등급컷: ${cuts.map((cut) => `${cut.subject} ${cut.grade}등급 ${cut.cut_score}점`).join(", ")}`
            : "",
        ]
          .filter(Boolean)
          .join("\n");
      }
    }

    if (shouldUseMockAI()) {
      return NextResponse.json(createMockQuestions(subjectName));
    }

    const modeDescription =
      mode === "review"
        ? "이전에 학습한 내용을 정확히 기억하는지 확인하는 복습 문제 (동일한 개념, 같은 유형)"
        : "이전에 학습한 개념을 응용한 변형 문제 (다른 상황, 심화 적용, 응용력 테스트)";

    const prompt = `
당신은 한국 학생의 복습을 돕는 교육 전문가입니다.
과목: "${subjectName}"
${contextText ? `학습자 정보: ${contextText}` : ""}
${recentPdfText ? `최근 PDF 학습 기록:\n${recentPdfText}` : ""}
${csatContext ? `수능/모의고사 정보:\n${csatContext}` : ""}
모드: ${modeDescription}

위 정보를 바탕으로 복습 문제 5개를 생성해주세요.

요구사항:
- 객관식(4지선다) 3문제 + 단답형 2문제
- 각 문제에 상세한 해설 포함
- 모든 문제와 해설은 반드시 한국어로 작성
- 핵심 개념을 다양한 각도에서 확인
- 최근 PDF 학습 기록이 있으면 그 내용을 우선 반영

반드시 아래 JSON 형식으로만 응답하세요:
{
  "questions": [
    {
      "id": "q1",
      "type": "multiple_choice",
      "difficulty": "intermediate",
      "question": "문제 내용",
      "options": ["선택지1", "선택지2", "선택지3", "선택지4"],
      "correctAnswer": "선택지1",
      "explanation": "해설 내용"
    }
  ]
}
`;

    const parsed = await generateJson(prompt);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error("복습 문제 생성 오류:", error);
    if (subjectName) {
      return NextResponse.json(createMockQuestions(subjectName));
    }
    return NextResponse.json({ error: "문제 생성에 실패했습니다." }, { status: 500 });
  }
}
