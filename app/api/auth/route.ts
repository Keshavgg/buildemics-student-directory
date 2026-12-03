import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  PROFILE_COOKIE_NAME,
  encodeSession,
  getSessionUser,
} from "@/lib/auth";
import { getOrCreateProfileForUser } from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();
    const mode = String(body.mode || "login");

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    const displayName =
      name ||
      (email === "arjun.mehta@buildemics.edu"
        ? "Arjun Mehta"
        : email.split("@")[0].replace(/[._]/g, " "));

    const isAdmin = email === "admin@buildemics.com" || email === "siddhant@buildemics.com";
    const user = { email, name: displayName, isAdmin };

    getOrCreateProfileForUser(email, displayName);

    const res = NextResponse.json({ ok: true, user, mode });
    res.cookies.set(COOKIE_NAME, encodeSession(user), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE_NAME);
  res.cookies.delete(PROFILE_COOKIE_NAME);
  return res;
}
