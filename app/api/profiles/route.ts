import { NextRequest, NextResponse } from "next/server";
import { getPublicProfiles } from "@/lib/store";
import { semanticScoreProfile } from "@/lib/ai";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const skill = searchParams.get("skill")?.trim().toLowerCase() || "";
  const subject = searchParams.get("subject")?.trim().toLowerCase() || "";
  const grade = searchParams.get("grade")?.trim().toLowerCase() || "";

  let profiles = getPublicProfiles();

  if (skill) {
    profiles = profiles.filter((p) =>
      p.skills.some((s) => s.toLowerCase().includes(skill))
    );
  }
  if (subject) {
    profiles = profiles.filter((p) =>
      p.subjects.some((s) => s.toLowerCase().includes(subject))
    );
  }
  if (grade) {
    profiles = profiles.filter((p) => p.grade.toLowerCase().includes(grade));
  }

  if (q) {
    profiles = profiles
      .map((p) => ({ p, score: semanticScoreProfile(p, q) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.p.isBuildemicsResearcher !== b.p.isBuildemicsResearcher) {
          return a.p.isBuildemicsResearcher ? -1 : 1;
        }
        return 0;
      })
      .map((x) => x.p);
  }

  return NextResponse.json({ profiles, total: profiles.length });
}
