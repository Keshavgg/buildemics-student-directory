import fs from "fs";
import path from "path";
import { SEED_PROFILES } from "./seed";
import { StudentProfile } from "./types";

const DATA_FILE = path.join("/tmp", "buildemics_profiles.json");

function loadAll(): StudentProfile[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed on parse error
  }
  const initial = [...SEED_PROFILES];
  saveAll(initial);
  return initial;
}

function saveAll(profiles: StudentProfile[]): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(profiles, null, 2), "utf-8");
  } catch {
    // Ignore read-only fs errors in edge environments
  }
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "student";
}

export function sanitizeForPublic(profile: StudentProfile): StudentProfile {
  return {
    ...profile,
    school: profile.privacy?.hideSchool ? "School hidden by student" : profile.school,
    email: profile.privacy?.hideEmail ? "" : profile.email,
  };
}

export function getPublicProfiles(cookieProfile?: StudentProfile | null): StudentProfile[] {
  const all = loadAll();
  if (cookieProfile) {
    const idx = all.findIndex(
      (p) =>
        p.email.toLowerCase() === cookieProfile.email.toLowerCase() ||
        p.slug === cookieProfile.slug
    );
    if (idx >= 0) {
      all[idx] = cookieProfile;
    } else {
      all.unshift(cookieProfile);
    }
  }
  return all
    .filter((p) => p.consentPublic === true)
    .sort((a, b) => {
      if (a.isBuildemicsResearcher !== b.isBuildemicsResearcher) {
        return a.isBuildemicsResearcher ? -1 : 1;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    })
    .map(sanitizeForPublic);
}

export function getPublicProfileBySlug(
  slug: string,
  cookieProfile?: StudentProfile | null
): StudentProfile | null {
  if (cookieProfile && cookieProfile.slug === slug) {
    return cookieProfile.consentPublic === true
      ? sanitizeForPublic(cookieProfile)
      : null;
  }
  const all = loadAll();
  const found = all.find((p) => p.slug === slug && p.consentPublic === true);
  return found ? sanitizeForPublic(found) : null;
}

export function getProfileByEmail(email: string): StudentProfile | null {
  const all = loadAll();
  return all.find((p) => p.email.toLowerCase() === email.toLowerCase()) || null;
}

export function upsertProfile(profile: StudentProfile): StudentProfile {
  const all = loadAll();
  const emailLower = profile.email.toLowerCase();
  const idx = all.findIndex((p) => p.email.toLowerCase() === emailLower);

  let finalSlug = slugify(profile.slug || profile.name);
  const slugConflict = all.find(
    (p, i) => p.slug === finalSlug && i !== idx
  );
  if (slugConflict) {
    finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
  }

  const updated: StudentProfile = {
    ...profile,
    slug: finalSlug,
    updatedAt: new Date().toISOString(),
  };

  if (idx >= 0) {
    all[idx] = updated;
  } else {
    all.unshift(updated);
  }
  saveAll(all);
  return updated;
}

export function getOrCreateProfileForUser(email: string, name: string): StudentProfile {
  const existing = getProfileByEmail(email);
  if (existing) return existing;

  const fresh: StudentProfile = {
    id: `stu-${Date.now()}`,
    slug: slugify(name || email.split("@")[0]),
    email,
    name: name || email.split("@")[0],
    school: "",
    grade: "Grade 12",
    headline: "",
    bio: "",
    subjects: [],
    skills: [],
    researchAndProjects: [],
    links: {},
    isBuildemicsResearcher: false,
    consentPublic: false,
    privacy: { hideSchool: false, hideEmail: true },
    updatedAt: new Date().toISOString(),
  };
  return upsertProfile(fresh);
}
