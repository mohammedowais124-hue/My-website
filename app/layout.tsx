import type { Metadata } from "next";
import "./globals.css";
import { getPublicProfile } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicProfile();
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || `${profile.full_name} — Engineering Portfolio`;
  const description = profile.introduction || "An evolving record of engineering work, projects, technical learning and professional growth.";
  return {
    title: {
      default: siteName,
      template: `%s — ${profile.full_name}`,
    },
    description,
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    openGraph: {
      title: siteName,
      description,
      type: "website",
      siteName,
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
