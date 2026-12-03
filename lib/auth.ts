import crypto from "crypto";
import { cookies } from "next/headers";
import { SessionUser, StudentProfile } from "./types";

const COOKIE_NAME = "buildemics_session";
const PROFILE_COOKIE_NAME = "buildemics_user_profile";
const SECRET = process.env.SESSION_SECRET || "buildemics-dev-secret-2026-key";

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export function encodeSession(user: SessionUser): string {
  const b64 = Buffer.from(JSON.stringify(user), "utf-8").toString("base64url");
  return `${b64}.${sign(b64)}`;
}

export function decodeSession(token: string | undefined): SessionUser | null {
  if (!token || !token.includes(".")) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig || sign(b64) !== sig) return null;
  try {
    return JSON.parse(Buffer.from(b64, "base64url").toString("utf-8")) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return decodeSession(store.get(COOKIE_NAME)?.value);
}

export function encodeProfileCookie(profile: StudentProfile): string {
  return Buffer.from(JSON.stringify(profile), "utf-8").toString("base64url");
}

export async function getCookieProfile(): Promise<StudentProfile | null> {
  const store = await cookies();
  const raw = store.get(PROFILE_COOKIE_NAME)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64url").toString("utf-8")) as StudentProfile;
  } catch {
    return null;
  }
}

export { COOKIE_NAME, PROFILE_COOKIE_NAME };
