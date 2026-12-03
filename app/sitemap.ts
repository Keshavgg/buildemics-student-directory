import type { MetadataRoute } from "next";
import { getPublicProfiles } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://buildemics-student-directory.vercel.app";
  const profiles = getPublicProfiles();

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    ...profiles.map((p) => ({
      url: `${baseUrl}/students/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "weekly" as const,
      priority: p.isBuildemicsResearcher ? 0.9 : 0.8,
    })),
  ];
}
