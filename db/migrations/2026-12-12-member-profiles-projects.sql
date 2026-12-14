-- Rich member profile details (bio, skills, links, CV) and personal portfolio projects
CREATE TABLE IF NOT EXISTS public.member_profiles (
  member_id text PRIMARY KEY,
  bio text,
  skills text,
  cv_url text,
  cv_filename text,
  linkedin_url text,
  github_url text,
  website_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.member_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id text NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  role_in_project text,
  tech_stack text,
  project_url text,
  images text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_member_projects_member_created
  ON public.member_projects (member_id, created_at DESC);
