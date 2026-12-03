import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicProfileBySlug } from "@/lib/store";
import { getCookieProfile } from "@/lib/auth";
import { ShareButton } from "@/components/ShareButton";
import {
  ArrowLeft,
  Award,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cookieProfile = await getCookieProfile();
  const profile = getPublicProfileBySlug(slug, cookieProfile);
  if (!profile) {
    return { title: "Profile Not Found" };
  }
  return {
    title: `${profile.name} — ${profile.headline}`,
    description: profile.bio || profile.headline,
    openGraph: {
      title: `${profile.name} | Buildemics Student Directory`,
      description: profile.headline,
      type: "profile",
    },
  };
}

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieProfile = await getCookieProfile();
  const profile = getPublicProfileBySlug(slug, cookieProfile);
  if (!profile) {
    notFound();
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://buildemics-student-directory.vercel.app";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: `${baseUrl}/students/${profile.slug}`,
    description: profile.bio || profile.headline,
    jobTitle: profile.isBuildemicsResearcher ? "Buildemics Researcher" : "Student Researcher",
    ...(profile.school && profile.school !== "School hidden by student"
      ? {
          affiliation: {
            "@type": "EducationalOrganization",
            name: profile.school,
          },
        }
      : {}),
    ...(profile.email ? { email: profile.email } : {}),
    knowsAbout: [...profile.subjects, ...profile.skills],
    sameAs: Object.values(profile.links || {}).filter(Boolean),
    hasPart: profile.researchAndProjects.map((proj) => ({
      "@type": "CreativeWork",
      name: proj.title,
      description: proj.description,
      keywords: proj.tags?.join(", "),
      ...(proj.link ? { url: proj.link } : {}),
    })),
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A5F66] hover:text-[#5C1FD0] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <a
            href={`/api/students/${profile.slug}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D9DCE3] bg-white text-xs font-medium text-[#4B5563] hover:border-[#5C1FD0] hover:text-[#5C1FD0] transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Markdown (LLM)</span>
          </a>
          <ShareButton name={profile.name} />
        </div>
      </div>

      {/* Header Card */}
      <section
        className={`rounded-2xl border p-6 sm:p-8 space-y-5 shadow-xs ${
          profile.isBuildemicsResearcher
            ? "bg-[#F4F2FF] border-[#BA8CEE]/70"
            : "bg-white border-[#E2E4E9]"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-extrabold shrink-0 ${
                profile.isBuildemicsResearcher
                  ? "bg-gradient-to-br from-[#5C1FD0] to-[#2F1AA3] text-white"
                  : "bg-[#252829] text-white"
              }`}
            >
              {profile.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252829] tracking-tight">
                  {profile.name}
                </h1>
                {profile.isBuildemicsResearcher && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5C1FD0] text-white text-xs font-semibold">
                    <Award className="w-3.5 h-3.5" />
                    <span>Buildemics Researcher</span>
                  </span>
                )}
              </div>
              <p className="text-base font-medium text-[#252829]">{profile.headline}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#5A5F66] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-[#5C1FD0]" />
                  {profile.grade}
                  {profile.school ? ` · ${profile.school}` : ""}
                </span>
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#5C1FD0]"
                  >
                    <Mail className="w-4 h-4 text-[#5C1FD0]" />
                    <span>{profile.email}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {profile.bio && (
          <p className="text-sm sm:text-[15px] text-[#374151] leading-relaxed">
            {profile.bio}
          </p>
        )}

        {/* Links */}
        {Object.values(profile.links || {}).some(Boolean) && (
          <div className="flex flex-wrap gap-2.5 pt-1">
            {Object.entries(profile.links).map(([label, url]) =>
              url ? (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D9DCE3] text-xs font-semibold text-[#252829] hover:border-[#5C1FD0] hover:text-[#5C1FD0] capitalize transition-colors"
                >
                  <span>{label}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : null
            )}
          </div>
        )}
      </section>

      {/* Subjects & Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-2xl bg-white border border-[#E2E4E9] p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#5C1FD0]">
            Research Subjects
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.subjects.map((sub) => (
              <span
                key={sub}
                className="px-3 py-1 rounded-full bg-[#F4F2FF] text-[#2F1AA3] text-xs font-semibold"
              >
                {sub}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-[#E2E4E9] p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#5C1FD0]">
            Technical Skills
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 rounded-lg bg-[#F1F5F6] border border-[#E2E4E9] text-xs font-medium text-[#252829]"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Research & Projects */}
      <section className="rounded-2xl bg-white border border-[#E2E4E9] p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#252829]">Research &amp; Projects</h2>
        {profile.researchAndProjects.length === 0 ? (
          <p className="text-sm text-[#6B7280]">No projects added yet.</p>
        ) : (
          <div className="space-y-4">
            {profile.researchAndProjects.map((proj, idx) => (
              <article
                key={idx}
                className="rounded-xl border border-[#E2E4E9] bg-[#F1F5F6]/40 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold text-[15px] text-[#252829]">{proj.title}</h3>
                  {proj.link && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C1FD0] hover:underline shrink-0"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                {proj.mentor && (
                  <p className="text-xs font-medium text-[#5C1FD0]">
                    PhD Mentor: {proj.mentor}
                  </p>
                )}
                <p className="text-sm text-[#374151] leading-relaxed">{proj.description}</p>
                {proj.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {proj.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded bg-white border border-[#E2E4E9] text-[11px] font-medium text-[#5A5F66]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
