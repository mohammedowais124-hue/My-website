export type ProjectStatus = "planned" | "in_progress" | "completed" | "paused";

export type Project = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  overview: string | null;
  category: string;
  status: ProjectStatus;
  technologies: string[];
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  github_url: string | null;
  github_repo_id: string | null;
  problem_statement: string | null;
  objectives: string[];
  hardware: string[];
  architecture: string | null;
  development_process: string | null;
  challenges: string[];
  future_improvements: string[];
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  thumbnail_url?: string | null;
  github_repositories?: { readme: string | null; full_name: string } | null;
};

export type Profile = {
  full_name: string;
  headline: string;
  introduction: string;
  biography: string;
  location: string | null;
  email: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  website_url: string | null;
  avatar_path: string | null;
  avatar_url?: string | null;
};

export type JourneyEntry = {
  id: string;
  title: string;
  description: string;
  entry_type: string;
  occurred_on: string;
  related_project_id: string | null;
  is_published: boolean;
};

export type SectionCounts = {
  projects: number;
  experience: number;
  certifications: number;
  publications: number;
  skills: number;
  journey: number;
  events: number;
  education: number;
};
