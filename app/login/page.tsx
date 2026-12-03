"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function submitAuth(targetEmail: string, targetName: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, name: targetName, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      router.push("/profile");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }
    submitAuth(email.trim(), name.trim());
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white rounded-2xl border border-[#E2E4E9] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#BA8CEE] via-[#5C1FD0] to-[#2F1AA3] flex items-center justify-center text-white mx-auto">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-[#252829]">
            {mode === "login" ? "Sign in to Buildemics" : "Create Student Account"}
          </h1>
          <p className="text-sm text-[#5A5F66]">
            Build your AI-structured student profile card and manage your directory consent.
          </p>
        </div>

        {/* 1-click Demo Login */}
        <div className="rounded-xl bg-[#F4F2FF] border border-[#BA8CEE]/60 p-4 space-y-2.5">
          <p className="text-xs font-semibold text-[#2F1AA3]">
            Quick Test Account (Evaluators)
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={() => submitAuth("arjun.mehta@buildemics.edu", "Arjun Mehta")}
            className="w-full py-2 px-4 rounded-lg bg-[#5C1FD0] text-white text-sm font-semibold hover:bg-[#2F1AA3] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>1-Click Demo Student Login</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-[#E2E4E9]" />
          <span className="px-3 text-xs text-[#6B7280]">or continue with email</span>
          <div className="flex-grow border-t border-[#E2E4E9]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#252829]">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Verma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#252829]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@school.edu"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#252829]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#252829] text-white text-sm font-semibold hover:bg-[#5C1FD0] transition-colors cursor-pointer"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign in"
              : "Create account"}
          </button>
        </form>

        <p className="text-center text-xs text-[#5A5F66]">
          {mode === "login" ? (
            <>
              New student?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="text-[#5C1FD0] font-semibold hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-[#5C1FD0] font-semibold hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
