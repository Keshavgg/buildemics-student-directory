import { extractText } from "unpdf";
import { ResearchProject, StudentProfile } from "./types";

export interface GeneratedCardFields {
  name: string;
  school: string;
  grade: string;
  headline: string;
  bio: string;
  subjects: string[];
  skills: string[];
  researchAndProjects: ResearchProject[];
  links: {
    github?: string;
    linkedin?: string;
    website?: string;
    paper?: string;
  };
  aiMode: "llm" | "fallback";
}

export async function extractPdfText(buffer: Uint8Array): Promise<string> {
  try {
    const result = await extractText(buffer, { mergePages: true });
    if (typeof result.text === "string") {
      return result.text;
    }
    if (Array.isArray(result.text)) {
      return (result.text as string[]).join("\n");
    }
    return "";
  } catch {
    return "";
  }
}

function deterministicFallback(
  rawText: string,
  fallbackEmail: string,
  fallbackName: string
): GeneratedCardFields {
  const cleanedText = rawText
    .replace(/^(RESUME PDF:|PROJECTS & RESEARCH NOTES:|LINKS:)\s*/gim, "")
    .trim();

  const lines = cleanedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const githubMatch = cleanedText.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i);
  const linkedinMatch = cleanedText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_.-]+/i);
  const urlMatches = cleanedText.match(/https?:\/\/[^\s),]+/gi) || [];
  const otherSite = urlMatches.find(
    (u) => !u.includes("github.com") && !u.includes("linkedin.com")
  );

  const knownSkills = [
    "Python", "TypeScript", "JavaScript", "React", "Next.js", "FastAPI", "Node.js",
    "PyTorch", "TensorFlow", "LangChain", "RAG", "LLM", "Docker", "PostgreSQL",
    "SQL", "Java", "Spring Boot", "C++", "ROS", "OpenCV", "Qiskit", "Redis", "AWS",
  ];
  const detectedSkills = knownSkills.filter((s) =>
    new RegExp(`\\b${s.replace(/[.+]/g, "\\$&")}\\b`, "i").test(cleanedText)
  );

  const knownSubjects = [
    "Artificial Intelligence", "Machine Learning", "Computer Science", "Climate Science",
    "Biology", "Bioinformatics", "Robotics", "Physics", "Mathematics", "Data Science",
  ];
  const detectedSubjects = knownSubjects.filter((sub) =>
    cleanedText.toLowerCase().includes(sub.toLowerCase().split(" ")[0])
  );

  const firstLineName = lines[0]
    ?.replace(/(\+?\d[\d\s-]{8,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|https?:\/\/\S+|linkedin\.com\/\S+|github\.com\/\S+)/gi, "")
    .replace(/[|•·]+/g, " ")
    .trim();

  const guessedName =
    (firstLineName && firstLineName.length >= 2 && firstLineName.length < 45
      ? firstLineName
      : fallbackName) || fallbackEmail.split("@")[0];

  const schoolLine =
    lines.find((l) =>
      /(school|institute|university|academy|college|public school|high school|iit|mait)/i.test(l)
    ) || "Independent Student Researcher";

  const gradeMatch = cleanedText.match(/\b(Grade\s*\d{1,2}|Class\s*\d{1,2}|Year\s*\d|B\.?Tech|Undergraduate)\b/i);

  const projects: ResearchProject[] = [];
  const projLines = lines.filter(
    (l) => l.length > 30 && !l.startsWith("•") && /(project|built|researched|developed|trained|designed|created|intern|system|engine|app)/i.test(l)
  );
  for (const pl of projLines.slice(0, 3)) {
    const cleanPl = pl.replace(/^[•\-–*]\s*/, "").trim();
    const [titlePart, ...rest] = cleanPl.split(/[:\-–|]/);
    projects.push({
      title: (titlePart || "Research & Engineering Project").slice(0, 80).trim(),
      description: rest.length > 0 ? rest.join(" - ").trim().slice(0, 240) : cleanPl.slice(0, 240),
      tags: detectedSkills.slice(0, 3),
    });
  }
  if (projects.length === 0 && cleanedText.length > 0) {
    projects.push({
      title: "Student Research & Technical Portfolio",
      description: cleanedText.slice(0, 220),
      tags: detectedSkills.slice(0, 3),
    });
  }

  const bioText = detectedSkills.length > 0
    ? `${guessedName} is a student builder and researcher at ${schoolLine} working with ${detectedSkills.slice(0, 5).join(", ")}.`
    : `${guessedName} is a student builder and researcher at ${schoolLine}.`;

  return {
    name: guessedName,
    school: schoolLine.slice(0, 80),
    grade: gradeMatch ? gradeMatch[0] : "Grade 12",
    headline:
      detectedSkills.length > 0
        ? `Student Builder & Researcher in ${detectedSkills.slice(0, 3).join(", ")}`
        : "Student Researcher & Technical Builder",
    bio: bioText,
    subjects: detectedSubjects.length > 0 ? detectedSubjects.slice(0, 3) : ["Computer Science"],
    skills: detectedSkills.length > 0 ? detectedSkills.slice(0, 8) : ["Python", "Research"],
    researchAndProjects: projects,
    links: {
      github: githubMatch?.[0],
      linkedin: linkedinMatch?.[0],
      website: otherSite,
    },
    aiMode: "fallback",
  };
}

export async function generateProfileCardWithAI(
  rawText: string,
  fallbackEmail: string,
  fallbackName: string
): Promise<GeneratedCardFields> {
  const openrouterKey = process.env.OPENROUTER_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  const apiKey = openrouterKey || openaiKey;
  if (!apiKey || !rawText.trim()) {
    return deterministicFallback(rawText, fallbackEmail, fallbackName);
  }

  const endpoint = openrouterKey
    ? "https://openrouter.ai/api/v1/chat/completions"
    : "https://api.openai.com/v1/chat/completions";
  const model = openrouterKey ? "google/gemini-2.0-flash-001" : "gpt-4o-mini";

  const prompt = `You are an AI profile-card builder for Buildemics (a student research directory).
Read the messy student resume and/or project notes below and return ONLY valid JSON matching this schema:
{
  "name": "string",
  "school": "string (school or college name)",
  "grade": "string (e.g. Grade 11, Grade 12, Undergraduate Year 3)",
  "headline": "string (concise 1-line research/builder headline, max 95 chars)",
  "bio": "string (2-3 crisp sentences summarizing who they are and what they built)",
  "subjects": ["string", ...],
  "skills": ["string", ...],
  "researchAndProjects": [
    { "title": "string", "description": "string", "tags": ["string"], "link": "optional url" }
  ],
  "links": { "github": "optional", "linkedin": "optional", "website": "optional", "paper": "optional" }
}
Be accurate, never invent fake URLs or awards not in the text. Handle messy formatting sensibly.

INPUT TEXT:
${rawText.slice(0, 12000)}`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      return deterministicFallback(rawText, fallbackEmail, fallbackName);
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content || "";
    const jsonText = content.replace(/^```json\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(jsonText);

    return {
      name: parsed.name || fallbackName || "Student",
      school: parsed.school || "Independent",
      grade: parsed.grade || "Grade 12",
      headline: parsed.headline || "Student Researcher & Builder",
      bio: parsed.bio || "",
      subjects: Array.isArray(parsed.subjects) ? parsed.subjects.slice(0, 5) : ["Computer Science"],
      skills: Array.isArray(parsed.skills) ? parsed.skills.slice(0, 12) : [],
      researchAndProjects: Array.isArray(parsed.researchAndProjects)
        ? parsed.researchAndProjects.slice(0, 6)
        : [],
      links: parsed.links || {},
      aiMode: "llm",
    };
  } catch {
    return deterministicFallback(rawText, fallbackEmail, fallbackName);
  }
}

const SEMANTIC_SYNONYMS: Record<string, string[]> = {
  climate: ["climate", "solar", "microgrid", "carbon", "flood", "monsoon", "sustainability", "agriculture", "crop", "emissions"],
  biology: ["biology", "crispr", "dna", "genomics", "protein", "bioinformatics", "gene", "cell"],
  ai: ["ai", "llm", "agent", "rag", "transformer", "machine learning", "neural", "vision", "voice", "evals", "safety"],
  robotics: ["robotics", "ros", "swarm", "pathfinding", "autonomous", "embedded", "raspberry"],
  quantum: ["quantum", "qiskit", "vqe", "qubit"],
  accessibility: ["accessibility", "sign language", "edtech", "assistive", "isl"],
  web: ["react", "next.js", "typescript", "fastapi", "full-stack", "backend", "postgresql"],
};

export function semanticScoreProfile(profile: StudentProfile, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const haystack = [
    profile.name,
    profile.headline,
    profile.bio,
    profile.school,
    profile.grade,
    ...profile.subjects,
    ...profile.skills,
    ...profile.researchAndProjects.flatMap((p) => [p.title, p.description, ...(p.tags || [])]),
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  if (haystack.includes(q)) score += 10;

  const stop = new Set(["students", "student", "who", "did", "with", "in", "for", "and", "the", "a", "of", "research", "projects"]);
  const tokens = q.split(/\s+/).filter((t) => t.length > 1 && !stop.has(t));

  for (const tok of tokens) {
    if (haystack.includes(tok)) score += 4;
    for (const [concept, syns] of Object.entries(SEMANTIC_SYNONYMS)) {
      if (tok.includes(concept) || syns.some((s) => s.includes(tok))) {
        for (const syn of syns) {
          if (haystack.includes(syn)) score += 2;
        }
      }
    }
  }
  return score;
}
