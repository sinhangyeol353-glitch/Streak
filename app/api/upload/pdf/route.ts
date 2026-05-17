import { NextResponse } from "next/server";
import { parsePdfFile } from "@/lib/pdf";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "파일이 없습니다." }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "PDF 파일만 업로드 가능합니다." }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "파일 크기는 10MB 이하여야 합니다." }, { status: 400 });
    }

    const parsed = await parsePdfFile(file);

    return NextResponse.json({
      text: parsed.truncatedText,
      fullLength: parsed.fullLength,
      pages: parsed.pages,
      fileName: file.name,
      textHash: parsed.textHash,
    });
  } catch (error) {
    console.error("PDF 처리 오류:", error);
    return NextResponse.json({ error: "PDF 파일을 읽을 수 없습니다." }, { status: 500 });
  }
}
