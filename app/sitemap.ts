import type { MetadataRoute } from "next";
import { getPublishedComponentStudies, getPublishedJourney, getPublishedProjects, getPublishedSectionLinks } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [projects, journey, sections, componentStudies] = await Promise.all([
    getPublishedProjects(),
    getPublishedJourney(),
    getPublishedSectionLinks(),
    getPublishedComponentStudies(),
  ]);
  const routes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    ...(projects.length ? [{ url: `${baseUrl}/projects`, changeFrequency: "weekly" as const, priority: 0.9 }] : []),
    ...(journey.length ? [{ url: `${baseUrl}/journey`, changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    ...sections.map((section) => ({ url: `${baseUrl}${section.href}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...componentStudies.map((study) => ({
      url: `${baseUrl}/component-studies/${study.slug}`,
      lastModified: new Date(study.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...projects.map((project) => ({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: new Date(project.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
  return routes;
}
