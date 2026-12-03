import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://buildemics-student-directory.vercel.app";

  return {
    rules: [
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Google-Extended",
          "ClaudeBot",
          "anthropic-ai",
          "*",
        ],
        allow: ["/", "/students/", "/llms.txt", "/api/students/"],
        disallow: ["/profile", "/login", "/api/auth", "/api/profile", "/api/generate-card"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
