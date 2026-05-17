import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { diffPdfTexts, parsePdfFile } from "@/lib/pdf";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const subjectId = formData.get("subjectId") as string | null;
    const file = formData.get("file") as File | null;

    if (!subjectId) {
      return NextResponse.json({ error: "과목을 선택해주세요." }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ error: "PDF 파일이 필요합니다." }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "PDF 파일만 업로드 가능합니다." }, { status: 400 });
    }

    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: "파일 크기는 20MB 이하여야 합니다." }, { status: 400 });
    }

    const { data: subject, error: subjectError } = await supabase
      .from("subjects")
      .select("id, name, pdf_text")
      .eq("id", subjectId)
      .eq("user_id", user.id)
      .single();

    if (subjectError || !subject) {
      return NextResponse.json({ error: "과목을 찾을 수 없습니다." }, { status: 404 });
    }

    const { data: previousVersion } = await supabase
      .from("pdf_versions")
      .select("text_content, page_count")
      .eq("user_id", user.id)
      .eq("subject_id", subjectId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const parsed = await parsePdfFile(file);
    const previousText = previousVersion?.text_content ?? subject.pdf_text ?? "";
    const previousPages = previousVersion?.page_count ?? parsed.pages;
    const diff = diffPdfTexts(previousText, parsed.text, previousPages, parsed.pages);
    const today = new Date().toISOString().slice(0, 10);

    const { data: version, error: versionError } = await supabase
      .from("pdf_versions")
      .insert({
        user_id: user.id,
        subject_id: subjectId,
        file_name: file.name,
        version_label: "notes_plus_upload",
        page_count: parsed.pages,
        text_content: parsed.text,
        text_hash: parsed.textHash,
        changed_pages: diff.changedPages,
        added_text_length: diff.addedTextLength,
      })
      .select()
      .single();

    if (versionError) {
      return NextResponse.json({ error: versionError.message }, { status: 500 });
    }

    const startedAt = new Date();
    const endedAt = new Date(startedAt.getTime() + diff.estimatedMinutes * 60 * 1000);

    const { error: sessionError } = await supabase.from("study_sessions").insert({
      user_id: user.id,
      subject_id: subjectId,
      started_at: startedAt.toISOString(),
      ended_at: endedAt.toISOString(),
      duration_seconds: diff.estimatedMinutes * 60,
      date: today,
      source: "pdf_sync",
      notes: "PDF 변경 감지로 자동 기록",
      metadata: {
        pdf_version_id: version.id,
        file_name: file.name,
        subject_name: subject.name,
        changed_pages: diff.changedPages,
        added_text_length: diff.addedTextLength,
      },
    });

    if (sessionError) {
      return NextResponse.json({ error: sessionError.message }, { status: 500 });
    }

    return NextResponse.json({
      subjectName: subject.name,
      fileName: file.name,
      pages: parsed.pages,
      changedPages: diff.changedPages,
      addedTextLength: diff.addedTextLength,
      estimatedMinutes: diff.estimatedMinutes,
      summaryText: diff.summaryText,
    });
  } catch (error) {
    console.error("PDF 동기화 오류:", error);
    return NextResponse.json({ error: "PDF 분석에 실패했습니다." }, { status: 500 });
  }
}
