-- ============================================================================
-- DLCF E-Library — Fresh-Start Idempotent Database Schema
-- ============================================================================
-- Run this entire script in the Supabase SQL Editor of the new fellowship
-- Supabase project. It is safe to re-run (idempotent).
--
-- Note: File binaries are stored in Cloudflare R2 (not Supabase Storage),
-- so no Supabase Storage buckets are created or required by this schema.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Users (`public.users`)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password TEXT,
  name TEXT NOT NULL DEFAULT '',
  is_approved BOOLEAN NOT NULL DEFAULT true,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  is_super_admin BOOLEAN NOT NULL DEFAULT false,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'general_admin', 'quiz_admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users (email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users (created_at DESC);

-- Access to public.users is controlled by backend API endpoints using
-- SUPABASE_SERVICE_ROLE_KEY (or ANON_KEY fallback). Disabling RLS avoids
-- empty Member Directory queries when falling back to ANON_KEY.
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1b. Departments (`public.departments`) — Seeded + Dynamic LASU Departments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  faculty_or_school TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS departments_normalized_name_idx
  ON public.departments (lower(regexp_replace(trim(name), '\s+', ' ', 'g')));

CREATE INDEX IF NOT EXISTS departments_faculty_or_school_idx
  ON public.departments (faculty_or_school);

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read departments" ON public.departments;
CREATE POLICY "Public read departments"
  ON public.departments FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Backend manage departments" ON public.departments;
CREATE POLICY "Backend manage departments"
  ON public.departments FOR ALL
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 2. Master Courses Catalog (`public.courses`)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  course_code TEXT,
  title TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  mother_department TEXT,
  level TEXT NOT NULL DEFAULT '100L',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_courses_code ON public.courses (code);
CREATE INDEX IF NOT EXISTS idx_courses_department ON public.courses (department);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read courses" ON public.courses;
CREATE POLICY "Public read courses"
  ON public.courses FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Backend manage courses" ON public.courses;
CREATE POLICY "Backend manage courses"
  ON public.courses FOR ALL
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 3. Course Materials (`public.course_materials`) — Primary Library Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Academic',
  course_code TEXT NOT NULL DEFAULT '',
  course_title TEXT DEFAULT '',
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  department TEXT NOT NULL DEFAULT '',
  level TEXT NOT NULL DEFAULT '',
  material_type TEXT NOT NULL DEFAULT 'Course Material',
  file_url TEXT NOT NULL,
  download_url TEXT NOT NULL,
  cover_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  file_key TEXT DEFAULT '',
  file_name TEXT DEFAULT '',
  file_size BIGINT,
  mime_type TEXT DEFAULT '',
  file_hash TEXT,
  drive_file_id TEXT,
  uploader_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_course_materials_created_at ON public.course_materials (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_course_materials_course_code ON public.course_materials (course_code);
CREATE INDEX IF NOT EXISTS idx_course_materials_department ON public.course_materials (department);
CREATE INDEX IF NOT EXISTS idx_course_materials_level ON public.course_materials (level);
CREATE INDEX IF NOT EXISTS idx_course_materials_category ON public.course_materials (category);
CREATE INDEX IF NOT EXISTS idx_course_materials_file_hash ON public.course_materials (file_hash);
CREATE INDEX IF NOT EXISTS idx_course_materials_drive_file_id ON public.course_materials (drive_file_id);

ALTER TABLE public.course_materials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read course_materials" ON public.course_materials;
CREATE POLICY "Public read course_materials"
  ON public.course_materials FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Backend manage course_materials" ON public.course_materials;
CREATE POLICY "Backend manage course_materials"
  ON public.course_materials FOR ALL
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 4. Books (`public.books`) — Legacy / Dual-Sync Compatibility Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Academic',
  department TEXT DEFAULT '',
  level TEXT DEFAULT '',
  course_code TEXT DEFAULT '',
  course_title TEXT DEFAULT '',
  material_type TEXT DEFAULT 'Course Material',
  download_url TEXT UNIQUE NOT NULL,
  cover_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  file_key TEXT DEFAULT '',
  file_name TEXT DEFAULT '',
  mime_type TEXT DEFAULT '',
  file_size BIGINT,
  uploader_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_books_created_at ON public.books (created_at DESC);

ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read books" ON public.books;
CREATE POLICY "Public read books"
  ON public.books FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Backend manage books" ON public.books;
CREATE POLICY "Backend manage books"
  ON public.books FOR ALL
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 5. Registration Links (`public.registration_links`)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.registration_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registration_links_token ON public.registration_links (token);

ALTER TABLE public.registration_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Backend manage registration_links" ON public.registration_links;
CREATE POLICY "Backend manage registration_links"
  ON public.registration_links FOR ALL
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 6. Quiz & Leaderboard Tables (Ready for Quiz Feature Branch)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer TEXT NOT NULL,
  explanation TEXT DEFAULT '',
  category TEXT DEFAULT 'General',
  difficulty TEXT DEFAULT 'medium',
  course_code TEXT DEFAULT '',
  book_id UUID,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quiz_questions_active ON public.quiz_questions (is_active);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_category ON public.quiz_questions (category);

ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read quiz_questions" ON public.quiz_questions;
CREATE POLICY "Public read quiz_questions"
  ON public.quiz_questions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Backend manage quiz_questions" ON public.quiz_questions;
CREATE POLICY "Backend manage quiz_questions"
  ON public.quiz_questions FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.quiz_questions(id) ON DELETE CASCADE,
  selected_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT false,
  points_earned INTEGER NOT NULL DEFAULT 0,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON public.quiz_attempts (user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_attempted_at ON public.quiz_attempts (attempted_at DESC);

ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Backend manage quiz_attempts" ON public.quiz_attempts;
CREATE POLICY "Backend manage quiz_attempts"
  ON public.quiz_attempts FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.user_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_streaks_total_points ON public.user_streaks (total_points DESC);

ALTER TABLE public.user_streaks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read user_streaks" ON public.user_streaks;
CREATE POLICY "Public read user_streaks"
  ON public.user_streaks FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Backend manage user_streaks" ON public.user_streaks;
CREATE POLICY "Backend manage user_streaks"
  ON public.user_streaks FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE OR REPLACE VIEW public.weekly_leaderboard AS
SELECT
  u.id AS user_id,
  u.name,
  COALESCE(SUM(qa.points_earned), 0)::INTEGER AS weekly_points,
  COUNT(qa.id)::INTEGER AS weekly_attempts,
  COUNT(qa.id) FILTER (WHERE qa.is_correct)::INTEGER AS weekly_correct,
  COALESCE(us.current_streak, 0) AS current_streak,
  COALESCE(us.total_points, 0) AS total_points
FROM public.users u
LEFT JOIN public.quiz_attempts qa
  ON qa.user_id = u.id
  AND qa.attempted_at >= date_trunc('week', now())
LEFT JOIN public.user_streaks us
  ON us.user_id = u.id
GROUP BY u.id, u.name, us.current_streak, us.total_points
ORDER BY weekly_points DESC, total_points DESC;
