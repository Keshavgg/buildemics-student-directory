import { NextRequest, NextResponse } from "next/server";
import { getPublicProfileBySlug } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const profile = getPublicProfileBySlug(slug);
  if (!profile) {
    return new NextResponse("# 404 Not Found\nProfile is private or does not exist.", {
      status: 404,
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
  }

  const lines = [
    `# ${profile.name}`,
    profile.isBuildemicsResearcher
      ? `> **Buildemics Researcher**${profile.cohort ? ` (${profile.cohort})` : ""}`
      : "",
    "",
    `**Headline:** ${profile.headline}`,
    `**Grade:** ${profile.grade}`,
    `**School:** ${profile.school}`,
    profile.email ? `**Contact:** ${profile.email}` : "",
    "",
    `## About`,
    profile.bio,
    "",
    `## Subjects`,
    profile.subjects.join(", "),
    "",
    `## Skills`,
    profile.skills.join(", "),
    "",
    `## Research & Projects`,
    ...profile.researchAndProjects.flatMap((proj) => [
      `### ${proj.title}`,
      proj.mentor ? `*Mentor: ${proj.mentor}*` : "",
      proj.description,
      proj.tags?.length ? `Tags: ${proj.tags.join(", ")}` : "",
      proj.link ? `Link: ${proj.link}` : "",
      "",
    ]),
    `## Links`,
    ...Object.entries(profile.links || {})
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `- ${k}: ${v}`),
  ].filter((line) => line !== undefined);

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
