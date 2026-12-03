"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, User, LogOut, LogIn } from "lucide-react";

export function Navbar() {
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => setUser(null));
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E4E9] bg-white/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#BA8CEE] via-[#5C1FD0] to-[#2F1AA3] flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-[15px] tracking-tight text-[#252829] group-hover:text-[#5C1FD0] transition-colors">
              Buildemics
            </span>
            <span className="text-[11px] font-medium text-[#6B7280]">
              Student Directory
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-[#F4F2FF] text-[#5C1FD0]"
                : "text-[#4B5563] hover:text-[#252829] hover:bg-[#F1F5F6]"
            }`}
          >
            Directory
          </Link>

          <Link
            href="/profile"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              pathname === "/profile"
                ? "bg-[#F4F2FF] text-[#5C1FD0]"
                : "text-[#4B5563] hover:text-[#252829] hover:bg-[#F1F5F6]"
            }`}
          >
            <User className="w-4 h-4" />
            <span>My Profile</span>
          </Link>

          {user ? (
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-[#4B5563] hover:text-[#252829] hover:bg-[#F1F5F6] flex items-center gap-1.5 cursor-pointer"
              title={`Signed in as ${user.email}`}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-[#5C1FD0] text-white hover:bg-[#2F1AA3] transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
