"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Award, ArrowUpRight, Filter, X } from "lucide-react";
import { StudentProfile } from "@/lib/types";

const SEMANTIC_MAP: Record<string, string[]> = {
  climate: ["climate", "solar", "microgrid", "carbon", "flood", "monsoon", "sustainability", "agriculture", "crop"],
  biology: ["biology", "crispr", "dna", "genomics", "protein", "bioinformatics"],
  ai: ["ai", "llm", "agent", "rag", "transformer", "machine learning", "neural", "vision", "voice", "evals", "safety"],
  robotics: ["robotics", "ros", "swarm", "pathfinding", "autonomous", "embedded"],
};

function matchesQuery(p: StudentProfile, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const hay = [
    p.name,
    p.headline,
    p.bio,
    p.school,
    p.grade,
    ...p.subjects,
    ...p.skills,
    ...p.researchAndProjects.flatMap((pr) => [pr.title, pr.description, ...(pr.tags || [])]),
  ]
    .join(" ")
    .toLowerCase();

  let score = hay.includes(q) ? 10 : 0;
  const stop = new Set(["students", "student", "who", "did", "with", "in", "for", "and", "the", "a", "of", "research"]);
  const tokens = q.split(/\s+/).filter((t) => t.length > 1 && !stop.has(t));
  for (const tok of tokens) {
    if (hay.includes(tok)) score += 4;
    for (const [k, syns] of Object.entries(SEMANTIC_MAP)) {
      if (tok.includes(k) || syns.some((s) => s.includes(tok))) {
        for (const syn of syns) {
          if (hay.includes(syn)) score += 2;
        }
      }
    }
  }
  return score;
}

export function DirectoryClient({ initialProfiles }: { initialProfiles: StudentProfile[] }) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const [skill, setSkill] = useState("");
  const [grade, setGrade] = useState("");

  const allSubjects = useMemo(
    () => Array.from(new Set(initialProfiles.flatMap((p) => p.subjects))).sort(),
    [initialProfiles]
  );
  const allSkills = useMemo(
    () => Array.from(new Set(initialProfiles.flatMap((p) => p.skills))).sort(),
    [initialProfiles]
  );
  const allGrades = useMemo(
    () => Array.from(new Set(initialProfiles.map((p) => p.grade))).sort(),
    [initialProfiles]
  );

  const filtered = useMemo(() => {
    return initialProfiles
      .filter((p) => (!subject || p.subjects.includes(subject)))
      .filter((p) => (!skill || p.skills.includes(skill)))
      .filter((p) => (!grade || p.grade === grade))
      .map((p) => ({ p, score: matchesQuery(p, query) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => {
        if (query.trim() && b.score !== a.score) return b.score - a.score;
        if (a.p.isBuildemicsResearcher !== b.p.isBuildemicsResearcher) {
          return a.p.isBuildemicsResearcher ? -1 : 1;
        }
        return 0;
      })
      .map((x) => x.p);
  }, [initialProfiles, query, subject, skill, grade]);

  const hasFilters = Boolean(query || subject || skill || grade);

  return (
    <div className="space-y-6">
      {/* Search & Filters Card */}
      <div className="bg-white rounded-2xl border border-[#E2E4E9] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search by skill, project, or ask naturally (e.g. "students who did climate research")...'
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D9DCE3] bg-[#F1F5F6]/50 text-sm text-[#252829] placeholder:text-[#6B7280] focus:outline-none focus:border-[#5C1FD0] focus:bg-white transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#6B7280] font-medium">Try:</span>
          {[
            "students who did climate research",
            "CRISPR",
            "LLM safety",
            "robotics",
          ].map((chip) => (
            <button
              key={chip}
              onClick={() => setQuery(chip)}
              className="px-2.5 py-1 rounded-full bg-[#F4F2FF] text-[#5C1FD0] hover:bg-[#5C1FD0] hover:text-white transition-colors font-medium cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D9DCE3] bg-white text-sm text-[#252829] focus:outline-none focus:border-[#5C1FD0]"
            >
              <option value="">All subjects</option>
              {allSubjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#D9DCE3] bg-white text-sm text-[#252829] focus:outline-none focus:border-[#5C1FD0]"
          >
            <option value="">All skills</option>
            {allSkills.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#D9DCE3] bg-white text-sm text-[#252829] focus:outline-none focus:border-[#5C1FD0]"
          >
            <option value="">All grades</option>
            {allGrades.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between text-xs text-[#5A5F66] pt-1">
            <span>
              Showing <strong className="text-[#252829]">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "student" : "students"}
            </span>
            <button
              onClick={() => {
                setQuery("");
                setSubject("");
                setSkill("");
                setGrade("");
              }}
              className="inline-flex items-center gap-1 text-[#5C1FD0] font-medium hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E4E9] p-12 text-center space-y-2">
          <p className="font-semibold text-[#252829]">No matching student profiles found</p>
          <p className="text-sm text-[#6B7280]">
            Try clearing your filters or searching for another topic like Python, Climate, or AI.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((student) => (
            <Link
              key={student.id}
              href={`/students/${student.slug}`}
              className={`group rounded-2xl border p-5 flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:shadow-md ${
                student.isBuildemicsResearcher
                  ? "bg-[#F4F2FF] border-[#BA8CEE]/60 hover:border-[#5C1FD0]"
                  : "bg-white border-[#E2E4E9] hover:border-[#5C1FD0]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                        student.isBuildemicsResearcher
                          ? "bg-gradient-to-br from-[#5C1FD0] to-[#2F1AA3] text-white"
                          : "bg-[#F1F5F6] text-[#252829]"
                      }`}
                    >
                      {student.name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div>
                      <h2 className="font-bold text-[16px] text-[#252829] group-hover:text-[#5C1FD0] transition-colors">
                        {student.name}
                      </h2>
                      <p className="text-xs text-[#5A5F66]">
                        {student.grade}
                        {student.school && student.school !== "School hidden by student"
                          ? ` · ${student.school}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#5C1FD0] transition-colors shrink-0" />
                </div>

                {student.isBuildemicsResearcher && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#5C1FD0] text-white text-[11px] font-semibold">
                    <Award className="w-3.5 h-3.5" />
                    <span>Buildemics Researcher</span>
                  </div>
                )}

                <p className="text-sm font-medium text-[#252829] line-clamp-2 leading-snug">
                  {student.headline || student.bio}
                </p>

                {student.researchAndProjects[0] && (
                  <div className="rounded-xl bg-white/80 border border-[#E2E4E9]/80 px-3 py-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C1FD0]">
                      Featured Work
                    </p>
                    <p className="text-xs font-medium text-[#252829] line-clamp-1 mt-0.5">
                      {student.researchAndProjects[0].title}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-4 mt-4 border-t border-[#E2E4E9]/70">
                {student.skills.slice(0, 4).map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-md bg-white border border-[#E2E4E9] text-[11px] font-medium text-[#4B5563]"
                  >
                    {s}
                  </span>
                ))}
                {student.skills.length > 4 && (
                  <span className="px-2 py-0.5 text-[11px] font-medium text-[#6B7280]">
                    +{student.skills.length - 4}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
