"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

export function ShareButton({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${name} — Buildemics Student Directory`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <button
      onClick={handleShare}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D9DCE3] bg-white text-sm font-medium text-[#252829] hover:border-[#5C1FD0] hover:text-[#5C1FD0] transition-colors cursor-pointer"
    >
      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
      <span>{copied ? "Link copied" : "Share profile"}</span>
    </button>
  );
}
