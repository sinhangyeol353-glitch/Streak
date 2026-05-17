import { NextResponse } from "next/server";
import { searchSchools } from "@/lib/school";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name")?.trim();

  if (!name) {
    return NextResponse.json({ error: "학교명을 입력해주세요." }, { status: 400 });
  }

  const result = await searchSchools(name);
  if (!result.ok) {
    return NextResponse.json({ error: result.reason, schools: [] }, { status: 200 });
  }

  return NextResponse.json({ schools: result.schools });
}
