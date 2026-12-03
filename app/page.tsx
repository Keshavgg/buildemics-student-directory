import Link from "next/link";
import { getPublicProfiles } from "@/lib/store";
import { getCookieProfile } from "@/lib/auth";
import { DirectoryClient } from "@/components/DirectoryClient";
import { Sparkles, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieProfile = await getCookieProfile();
  const profiles = getPublicProfiles(cookieProfile);
  const researcherCount = profiles.filter((p) => p.isBuildemicsResearcher).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-white border border-[#E2E4E9] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F2FF] text-[#5C1FD0] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{researcherCount} Featured Buildemics Researchers · {profiles.length} Public Profiles</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#252829]">
            Buildemics Student Research &amp; Project Directory
          </h1>
          <p className="text-sm sm:text-base text-[#5A5F66] leading-relaxed">
            Explore real research, engineering builds, and technical skills from Buildemics students paired with PhD mentors. Open, searchable, and structured for both humans and AI assistants.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
          <Link
            href="/profile"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#5C1FD0] text-white text-sm font-semibold hover:bg-[#2F1AA3] transition-colors shadow-sm"
          >
            <span>Create Your AI Card</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="/llms.txt"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-[#D9DCE3] bg-[#F1F5F6] text-xs font-semibold text-[#252829] hover:border-[#5C1FD0] hover:text-[#5C1FD0] transition-colors"
          >
            LLM Index (/llms.txt)
          </a>
        </div>
      </section>

      {/* Searchable Public Directory */}
      <DirectoryClient initialProfiles={profiles} />
    </div>
  );
}
