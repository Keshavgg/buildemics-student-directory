"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Upload,
  CheckCircle2,
  Eye,
  EyeOff,
  Award,
  Plus,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { ResearchProject, StudentProfile } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [projectsText, setProjectsText] = useState("");
  const [linksText, setLinksText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => {
        if (r.status === 401) {
          router.push("/login");
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.profile) setProfile(d.profile);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  async function handleGenerateAI(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setGenerating(true);
    setErrorMsg("");
    setStatusMsg("");

    try {
      const fd = new FormData();
      if (resumeFile) fd.append("resume", resumeFile);
      fd.append("projectsText", projectsText);
      fd.append("linksText", linksText);

      const res = await fetch("/api/generate-card", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not generate card.");
        setGenerating(false);
        return;
      }

      const g = data.generated;
      setProfile({
        ...profile,
        name: g.name || profile.name,
        school: g.school || profile.school,
        grade: g.grade || profile.grade,
        headline: g.headline || profile.headline,
        bio: g.bio || profile.bio,
        subjects: g.subjects || [],
        skills: g.skills || [],
        researchAndProjects: g.researchAndProjects || [],
        links: { ...profile.links, ...(g.links || {}) },
      });
      setStatusMsg(
        `AI generated your structured profile card (${
          g.aiMode === "llm" ? "LLM extraction" : "smart parser"
        }). Review & edit below before publishing!`
      );
    } catch {
      setErrorMsg("Error generating AI card.");
    } finally {
      setGenerating(false);
    }
  }

  async function saveProfile(override?: Partial<StudentProfile>) {
    if (!profile) return;
    setSaving(true);
    setErrorMsg("");
    setStatusMsg("");
    const payload = { ...profile, ...(override || {}) };
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save.");
      } else {
        setProfile(data.profile);
        setStatusMsg(
          data.profile.consentPublic
            ? "Saved & published to the public directory!"
            : "Saved privately (not shown in public directory)."
        );
      }
    } catch {
      setErrorMsg("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#5A5F66]">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252829] tracking-tight">
            My Student Profile &amp; AI Card
          </h1>
          <p className="text-sm text-[#5A5F66]">
            Signed in as <span className="font-medium text-[#252829]">{profile.email}</span>
          </p>
        </div>

        {profile.consentPublic && (
          <Link
            href={`/students/${profile.slug}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F4F2FF] text-[#5C1FD0] text-sm font-semibold hover:bg-[#5C1FD0] hover:text-white transition-colors"
          >
            <span>View Public Card</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Consent & Privacy Banner */}
      <section
        className={`rounded-2xl border p-5 space-y-4 ${
          profile.consentPublic
            ? "bg-[#F4F2FF] border-[#5C1FD0]/40"
            : "bg-white border-[#E2E4E9]"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {profile.consentPublic ? (
                <Eye className="w-4 h-4 text-[#5C1FD0]" />
              ) : (
                <EyeOff className="w-4 h-4 text-[#6B7280]" />
              )}
              <span className="font-bold text-sm text-[#252829]">
                Show my profile in the Buildemics public directory
              </span>
            </div>
            <p className="text-xs text-[#5A5F66]">
              Nothing is public without your explicit opt-in. You can turn this off at any time.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !profile.consentPublic;
              setProfile({ ...profile, consentPublic: next });
              saveProfile({ consentPublic: next });
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 cursor-pointer ${
              profile.consentPublic
                ? "bg-[#5C1FD0] text-white hover:bg-[#2F1AA3]"
                : "bg-[#252829] text-white hover:bg-[#5C1FD0]"
            }`}
          >
            {profile.consentPublic ? "Public: ON (Click to hide)" : "Private: OFF (Click to publish)"}
          </button>
        </div>

        {/* Per-field Privacy + Researcher Badge */}
        <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-[#E2E4E9] text-xs text-[#374151]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.privacy.hideSchool}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  privacy: { ...profile.privacy, hideSchool: e.target.checked },
                })
              }
              className="accent-[#5C1FD0]"
            />
            <span>Hide school name publicly</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.privacy.hideEmail}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  privacy: { ...profile.privacy, hideEmail: e.target.checked },
                })
              }
              className="accent-[#5C1FD0]"
            />
            <span>Hide email publicly</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer ml-auto">
            <input
              type="checkbox"
              checked={profile.isBuildemicsResearcher}
              onChange={(e) =>
                setProfile({ ...profile, isBuildemicsResearcher: e.target.checked })
              }
              className="accent-[#5C1FD0]"
            />
            <span className="inline-flex items-center gap-1 font-semibold text-[#5C1FD0]">
              <Award className="w-3.5 h-3.5" />
              Buildemics Researcher (Admin/Alumni Flag)
            </span>
          </label>
        </div>
      </section>

      {/* Step 1: Upload Resume & Projects for AI Card Generation */}
      <form
        onSubmit={handleGenerateAI}
        className="rounded-2xl bg-white border border-[#E2E4E9] p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#5C1FD0]" />
          <h2 className="text-lg font-bold text-[#252829]">
            1. Upload Resume / Projects → AI Builds Your Card
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="rounded-xl border-2 border-dashed border-[#D9DCE3] hover:border-[#5C1FD0] bg-[#F1F5F6]/50 p-4 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors">
            <Upload className="w-5 h-5 text-[#5C1FD0]" />
            <span className="text-xs font-semibold text-[#252829]">
              {resumeFile ? resumeFile.name : "Upload Resume (PDF)"}
            </span>
            <span className="text-[11px] text-[#6B7280]">
              AI extracts skills, projects &amp; education
            </span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />
          </label>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#252829]">
              Project Links (GitHub, Paper, Portfolio)
            </label>
            <textarea
              rows={3}
              value={linksText}
              onChange={(e) => setLinksText(e.target.value)}
              placeholder="https://github.com/username/climate-model&#10;https://linkedin.com/in/username"
              className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-xs focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#252829]">
            Or Paste Project / Research Descriptions
          </label>
          <textarea
            rows={3}
            value={projectsText}
            onChange={(e) => setProjectsText(e.target.value)}
            placeholder="e.g. Built a Python + PyTorch solar forecasting model with Dr. Meier; also created an open-source React climate dashboard..."
            className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
          />
        </div>

        <button
          type="submit"
          disabled={generating}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5C1FD0] text-white text-sm font-semibold hover:bg-[#2F1AA3] transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>{generating ? "AI is structuring your card..." : "Generate AI Profile Card"}</span>
        </button>
      </form>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Step 2: Review & Edit Before Publishing */}
      <section className="rounded-2xl bg-white border border-[#E2E4E9] p-6 space-y-5 shadow-xs">
        <h2 className="text-lg font-bold text-[#252829]">
          2. Review &amp; Edit Your Card Before Publishing
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#252829]">Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#252829]">Grade / Year</label>
            <input
              type="text"
              value={profile.grade}
              onChange={(e) => setProfile({ ...profile, grade: e.target.value })}
              placeholder="Grade 12"
              className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#252829]">School / Institution</label>
            <input
              type="text"
              value={profile.school}
              onChange={(e) => setProfile({ ...profile, school: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#252829]">Headline</label>
            <input
              type="text"
              value={profile.headline}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#252829]">Bio</label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#252829]">
              Subjects (comma-separated)
            </label>
            <input
              type="text"
              value={profile.subjects.join(", ")}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  subjects: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#252829]">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={profile.skills.join(", ")}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  skills: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#D9DCE3] text-sm focus:outline-none focus:border-[#5C1FD0]"
            />
          </div>
        </div>

        {/* Editable Projects */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-[#5C1FD0]">
              Research &amp; Projects
            </label>
            <button
              type="button"
              onClick={() =>
                setProfile({
                  ...profile,
                  researchAndProjects: [
                    ...profile.researchAndProjects,
                    { title: "", description: "", tags: [] },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C1FD0] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Project</span>
            </button>
          </div>

          {profile.researchAndProjects.map((proj: ResearchProject, idx: number) => (
            <div
              key={idx}
              className="rounded-xl border border-[#E2E4E9] bg-[#F1F5F6]/50 p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={proj.title}
                  placeholder="Project title"
                  onChange={(e) => {
                    const next = [...profile.researchAndProjects];
                    next[idx] = { ...proj, title: e.target.value };
                    setProfile({ ...profile, researchAndProjects: next });
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#D9DCE3] bg-white text-sm font-semibold"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = profile.researchAndProjects.filter((_, i) => i !== idx);
                    setProfile({ ...profile, researchAndProjects: next });
                  }}
                  className="p-1.5 text-[#6B7280] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={proj.description}
                placeholder="What did you research or build?"
                onChange={(e) => {
                  const next = [...profile.researchAndProjects];
                  next[idx] = { ...proj, description: e.target.value };
                  setProfile({ ...profile, researchAndProjects: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-[#D9DCE3] bg-white text-xs"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => saveProfile({ consentPublic: true })}
            className="px-5 py-2.5 rounded-xl bg-[#5C1FD0] text-white text-sm font-semibold hover:bg-[#2F1AA3] transition-colors cursor-pointer"
          >
            {saving ? "Saving..." : "Save & Publish to Directory"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveProfile()}
            className="px-4 py-2.5 rounded-xl border border-[#D9DCE3] bg-white text-sm font-semibold text-[#252829] hover:border-[#5C1FD0] transition-colors cursor-pointer"
          >
            Save Draft
          </button>
        </div>
      </section>
    </div>
  );
}
