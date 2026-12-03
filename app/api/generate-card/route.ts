import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { extractPdfText, generateProfileCardWithAI } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const resumeFile = formData.get("resume");
    const projectsText = String(formData.get("projectsText") || "");
    const linksText = String(formData.get("linksText") || "");

    let pdfText = "";
    if (resumeFile && resumeFile instanceof File && resumeFile.size > 0) {
      const arrayBuf = await resumeFile.arrayBuffer();
      pdfText = await extractPdfText(new Uint8Array(arrayBuf));
    }

    const combined = [
      pdfText ? `RESUME PDF:\n${pdfText}` : "",
      projectsText ? `PROJECTS & RESEARCH NOTES:\n${projectsText}` : "",
      linksText ? `LINKS:\n${linksText}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    if (!combined.trim()) {
      return NextResponse.json(
        { error: "Please upload a PDF resume or enter project details first." },
        { status: 400 }
      );
    }

    const generated = await generateProfileCardWithAI(combined, user.email, user.name);
    return NextResponse.json({ ok: true, generated, extractedLength: combined.length });
  } catch (err) {
    console.error("generate-card error:", err);
    return NextResponse.json({ error: "Failed to generate profile card." }, { status: 500 });
  }
}
