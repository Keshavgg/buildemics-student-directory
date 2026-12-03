import { NextRequest, NextResponse } from "next/server";
import {
  encodeProfileCookie,
  getCookieProfile,
  getSessionUser,
  PROFILE_COOKIE_NAME,
} from "@/lib/auth";
import { getOrCreateProfileForUser, upsertProfile } from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const cookieProf = await getCookieProfile();
  const profile =
    cookieProf && cookieProf.email.toLowerCase() === user.email.toLowerCase()
      ? cookieProf
      : getOrCreateProfileForUser(user.email, user.name);
  return NextResponse.json({ profile, user });
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const cookieProf = await getCookieProfile();
    const existing =
      cookieProf && cookieProf.email.toLowerCase() === user.email.toLowerCase()
        ? cookieProf
        : getOrCreateProfileForUser(user.email, user.name);

    const updated = upsertProfile({
      ...existing,
      name: String(body.name ?? existing.name).trim() || existing.name,
      slug: body.slug ? String(body.slug) : existing.slug,
      school: String(body.school ?? existing.school).trim(),
      grade: String(body.grade ?? existing.grade).trim() || "Grade 12",
      headline: String(body.headline ?? existing.headline).trim(),
      bio: String(body.bio ?? existing.bio).trim(),
      subjects: Array.isArray(body.subjects) ? body.subjects : existing.subjects,
      skills: Array.isArray(body.skills) ? body.skills : existing.skills,
      researchAndProjects: Array.isArray(body.researchAndProjects)
        ? body.researchAndProjects
        : existing.researchAndProjects,
      links: body.links ?? existing.links,
      consentPublic: Boolean(body.consentPublic ?? existing.consentPublic),
      privacy: {
        hideSchool: Boolean(body.privacy?.hideSchool ?? existing.privacy.hideSchool),
        hideEmail: Boolean(body.privacy?.hideEmail ?? existing.privacy.hideEmail),
      },
      isBuildemicsResearcher:
        typeof body.isBuildemicsResearcher === "boolean"
          ? body.isBuildemicsResearcher
          : existing.isBuildemicsResearcher,
      cohort: body.cohort !== undefined ? String(body.cohort) : existing.cohort,
    });

    const res = NextResponse.json({ ok: true, profile: updated });
    res.cookies.set(PROFILE_COOKIE_NAME, encodeProfileCookie(updated), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Failed to save profile" }, { status: 400 });
  }
}
