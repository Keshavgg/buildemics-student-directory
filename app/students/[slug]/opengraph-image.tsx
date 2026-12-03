import { ImageResponse } from "next/og";
import { getPublicProfileBySlug } from "@/lib/store";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = getPublicProfileBySlug(slug);

  if (!profile) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#F1F5F6",
            color: "#252829",
            fontSize: 42,
            fontWeight: 700,
          }}
        >
          Buildemics Student Directory
        </div>
      ),
      size
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #2F1AA3 0%, #5C1FD0 65%, #BA8CEE 100%)",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>
            Buildemics Student Directory
          </div>
          {profile.isBuildemicsResearcher ? (
            <div
              style={{
                background: "#F4F2FF",
                color: "#5C1FD0",
                padding: "10px 22px",
                borderRadius: 999,
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              Buildemics Researcher
            </div>
          ) : (
            <div
              style={{
                background: "rgba(255,255,255,0.16)",
                color: "#FFFFFF",
                padding: "10px 22px",
                borderRadius: 999,
                fontSize: 22,
                fontWeight: 600,
              }}
            >
              {profile.grade}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08 }}>
            {profile.name}
          </div>
          <div style={{ fontSize: 30, color: "#F4F2FF", lineHeight: 1.3, maxWidth: "95%" }}>
            {profile.headline}
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {profile.skills.slice(0, 5).map((s) => (
            <div
              key={s}
              style={{
                background: "rgba(255,255,255,0.18)",
                padding: "10px 18px",
                borderRadius: 12,
                fontSize: 22,
                fontWeight: 600,
              }}
            >
              {s}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
