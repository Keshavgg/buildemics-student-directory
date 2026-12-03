import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: {
    default: "Buildemics Student Directory — Research, Projects & Skills",
    template: "%s | Buildemics Student Directory",
  },
  description:
    "Public, LLM-indexable directory of Buildemics student researchers and builders. Discover high school and undergraduate research, projects, and technical skills.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://buildemics-student-directory.vercel.app"
  ),
  openGraph: {
    title: "Buildemics Student Directory",
    description:
      "Discover student researchers, PhD-mentored projects, and builders at Buildemics.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F1F5F6] text-[#252829]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[#E2E4E9] bg-white mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#5A5F66]">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#5C1FD0]" />
              <span className="font-semibold text-[#252829]">Buildemics</span>
              <span>— Student Research &amp; Project Directory</span>
            </div>
            <div className="flex items-center gap-5">
              <a href="/llms.txt" className="hover:text-[#5C1FD0] transition-colors">
                llms.txt
              </a>
              <a href="/sitemap.xml" className="hover:text-[#5C1FD0] transition-colors">
                sitemap.xml
              </a>
              <a href="/robots.txt" className="hover:text-[#5C1FD0] transition-colors">
                robots.txt
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
