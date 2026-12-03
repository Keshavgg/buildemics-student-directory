import { NextResponse } from "next/server";
import { getPublicProfiles } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://buildemics-student-directory.vercel.app";
  const profiles = getPublicProfiles();

  const featured = profiles.filter((p) => p.isBuildemicsResearcher);
  const community = profiles.filter((p) => !p.isBuildemicsResearcher);

  const formatEntry = (p: (typeof profiles)[0]) => {
    const skills = p.skills.slice(0, 6).join(", ");
    const proj = p.researchAndProjects[0]?.title ? ` | Project: ${p.researchAndProjects[0].title}` : "";
    return `- [${p.name}](${baseUrl}/students/${p.slug}) ([Markdown](${baseUrl}/api/students/${p.slug})): ${p.headline} (${p.grade}${p.school ? `, ${p.school}` : ""}) | Skills: ${skills}${proj}`;
  };

  const body = [
    `# Buildemics Student Directory`,
    ``,
    `> Public, opt-in directory of Buildemics student researchers and builders. Students who completed a PhD-mentored research programme with Buildemics carry the "Buildemics Researcher" badge and are listed first.`,
    ``,
    `## Directory Endpoints`,
    `- [Public Directory](${baseUrl}/): Searchable & filterable student cards`,
    `- [Sitemap](${baseUrl}/sitemap.xml): XML sitemap of all consented public profiles`,
    `- [Public Profiles API](${baseUrl}/api/profiles): JSON feed supporting ?q=, ?skill=, ?subject=, ?grade=`,
    ``,
    `## Featured Buildemics Researchers (${featured.length})`,
    ...featured.map(formatEntry),
    ``,
    `## Student Builders (${community.length})`,
    ...community.map(formatEntry),
    ``,
  ].join("\n");

  return new NextResponse(body, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
