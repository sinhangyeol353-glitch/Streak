import { NextResponse } from "next/server";
import { getSubjectGuides } from "@/lib/admissions";
import type { TargetTrack } from "@/lib/admission-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetTrack = (searchParams.get("track") ?? "undecided") as TargetTrack;
  const career = searchParams.get("career") ?? "";

  return NextResponse.json({
    guides: getSubjectGuides(targetTrack, career),
  });
}
