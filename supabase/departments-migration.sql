-- ============================================================================
-- LASU Departments Migration & Idempotent Seed (`public.departments`)
-- ============================================================================
-- Safe to re-run in Supabase SQL Editor. Preserves existing/legacy department
-- strings on already-ingested `course_materials` and `books` rows.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  faculty_or_school TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Prevent duplicate names differing only by case or extra whitespace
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

INSERT INTO public.departments (name, slug, faculty_or_school)
VALUES
  -- Faculty of Computing and Information Technology
  ('Computer Science', 'computer-science', 'Faculty of Computing and Information Technology'),

  -- Faculty of Science
  ('Biochemistry', 'biochemistry', 'Faculty of Science'),
  ('Botany', 'botany', 'Faculty of Science'),
  ('Chemistry', 'chemistry', 'Faculty of Science'),
  ('Fisheries', 'fisheries', 'Faculty of Science'),
  ('Mathematics', 'mathematics', 'Faculty of Science'),
  ('Microbiology', 'microbiology', 'Faculty of Science'),
  ('Physics', 'physics', 'Faculty of Science'),
  ('Zoology and Environmental Biology', 'zoology-and-environmental-biology', 'Faculty of Science'),

  -- Faculty of Engineering
  ('Aeronautical and Astronautical Engineering', 'aeronautical-and-astronautical-engineering', 'Faculty of Engineering'),
  ('Chemical and Polymer Engineering', 'chemical-and-polymer-engineering', 'Faculty of Engineering'),
  ('Civil Engineering', 'civil-engineering', 'Faculty of Engineering'),
  ('Electronics and Computer Engineering', 'electronics-and-computer-engineering', 'Faculty of Engineering'),
  ('Industrial and Systems Engineering', 'industrial-and-systems-engineering', 'Faculty of Engineering'),
  ('Mechanical Engineering', 'mechanical-engineering', 'Faculty of Engineering'),

  -- Faculty of Management Sciences
  ('Accounting', 'accounting', 'Faculty of Management Sciences'),
  ('Banking and Finance', 'banking-and-finance', 'Faculty of Management Sciences'),
  ('Business Administration', 'business-administration', 'Faculty of Management Sciences'),
  ('Industrial Relations and Personnel Management', 'industrial-relations-and-personnel-management', 'Faculty of Management Sciences'),
  ('Insurance', 'insurance', 'Faculty of Management Sciences'),
  ('Local Government Administration and Development Studies', 'local-government-administration-and-development-studies', 'Faculty of Management Sciences'),
  ('Marketing', 'marketing', 'Faculty of Management Sciences'),
  ('Project Management Technology', 'project-management-technology', 'Faculty of Management Sciences'),
  ('Public Administration', 'public-administration', 'Faculty of Management Sciences'),

  -- Faculty of Social Sciences
  ('Criminology and Security Studies', 'criminology-and-security-studies', 'Faculty of Social Sciences'),
  ('Economics', 'economics', 'Faculty of Social Sciences'),
  ('Geography and Planning', 'geography-and-planning', 'Faculty of Social Sciences'),
  ('Political Science', 'political-science', 'Faculty of Social Sciences'),
  ('Psychology', 'psychology', 'Faculty of Social Sciences'),
  ('Social Work', 'social-work', 'Faculty of Social Sciences'),
  ('Sociology', 'sociology', 'Faculty of Social Sciences'),

  -- Faculty of Arts
  ('English Language', 'english-language', 'Faculty of Arts'),
  ('English Literature', 'english-literature', 'Faculty of Arts'),
  ('Foreign Languages (French, Russian, Arabic, Portuguese)', 'foreign-languages-french-russian-arabic-portuguese', 'Faculty of Arts'),
  ('History and International Studies', 'history-and-international-studies', 'Faculty of Arts'),
  ('Linguistics, African Languages and Communication Arts', 'linguistics-african-languages-and-communication-arts', 'Faculty of Arts'),
  ('Music', 'music', 'Faculty of Arts'),
  ('Philosophy', 'philosophy', 'Faculty of Arts'),
  ('Religions / Religious Studies', 'religions-religious-studies', 'Faculty of Arts'),
  ('Theatre Arts', 'theatre-arts', 'Faculty of Arts'),

  -- Faculty of Education
  ('Adult Education', 'adult-education', 'Faculty of Education'),
  ('Educational Foundations and Counselling Psychology', 'educational-foundations-and-counselling-psychology', 'Faculty of Education'),
  ('Educational Management', 'educational-management', 'Faculty of Education'),
  ('Human Kinetics and Health Education', 'human-kinetics-and-health-education', 'Faculty of Education'),
  ('Language, Arts and Social Science Education', 'language-arts-and-social-science-education', 'Faculty of Education'),
  ('Science and Technology Education', 'science-and-technology-education', 'Faculty of Education'),

  -- Faculty of Law
  ('Business Law', 'business-law', 'Faculty of Law'),
  ('Commercial and Industrial Law', 'commercial-and-industrial-law', 'Faculty of Law'),
  ('Jurisprudence and International Law', 'jurisprudence-and-international-law', 'Faculty of Law'),
  ('Private and Property Law', 'private-and-property-law', 'Faculty of Law'),
  ('Public Law', 'public-law', 'Faculty of Law'),

  -- Faculty of Basic Medical Sciences
  ('Anatomy', 'anatomy', 'Faculty of Basic Medical Sciences'),
  ('Biochemistry (Basic Medical Sciences)', 'biochemistry-basic-medical-sciences', 'Faculty of Basic Medical Sciences'),
  ('Chemical Pathology', 'chemical-pathology', 'Faculty of Basic Medical Sciences'),
  ('Haematology and Blood Transfusion', 'haematology-and-blood-transfusion', 'Faculty of Basic Medical Sciences'),
  ('Medical Microbiology and Parasitology', 'medical-microbiology-and-parasitology', 'Faculty of Basic Medical Sciences'),
  ('Pathology and Forensic Medicine', 'pathology-and-forensic-medicine', 'Faculty of Basic Medical Sciences'),
  ('Pharmacology', 'pharmacology', 'Faculty of Basic Medical Sciences'),
  ('Physiology', 'physiology', 'Faculty of Basic Medical Sciences'),

  -- Faculty of Clinical Sciences
  ('Anaesthesia', 'anaesthesia', 'Faculty of Clinical Sciences'),
  ('Behavioural Medicine', 'behavioural-medicine', 'Faculty of Clinical Sciences'),
  ('Community Health and Primary Care', 'community-health-and-primary-care', 'Faculty of Clinical Sciences'),
  ('Medicine and Surgery (MBBS)', 'medicine-and-surgery-mbbs', 'Faculty of Clinical Sciences'),
  ('Nursing Science', 'nursing-science', 'Faculty of Clinical Sciences'),
  ('Obstetrics and Gynaecology', 'obstetrics-and-gynaecology', 'Faculty of Clinical Sciences'),
  ('Paediatrics and Child Health', 'paediatrics-and-child-health', 'Faculty of Clinical Sciences'),

  -- Faculty of Dentistry
  ('Child Dental Health', 'child-dental-health', 'Faculty of Dentistry'),
  ('Oral and Maxillofacial Surgery', 'oral-and-maxillofacial-surgery', 'Faculty of Dentistry'),
  ('Oral Pathology and Oral Medicine', 'oral-pathology-and-oral-medicine', 'Faculty of Dentistry'),
  ('Preventive Dentistry', 'preventive-dentistry', 'Faculty of Dentistry'),
  ('Restorative Dentistry', 'restorative-dentistry', 'Faculty of Dentistry'),

  -- Faculty of Allied Health Sciences
  ('Medical Laboratory Science', 'medical-laboratory-science', 'Faculty of Allied Health Sciences'),
  ('Physiotherapy', 'physiotherapy', 'Faculty of Allied Health Sciences'),
  ('Radiography', 'radiography', 'Faculty of Allied Health Sciences'),

  -- School of Agriculture
  ('Agricultural Economics', 'agricultural-economics', 'School of Agriculture'),
  ('Agriculture', 'agriculture', 'School of Agriculture'),

  -- School of Communications
  ('Broadcasting', 'broadcasting', 'School of Communications'),
  ('Journalism', 'journalism', 'School of Communications'),
  ('Public Relations and Advertising', 'public-relations-and-advertising', 'School of Communications'),

  -- School of Transport
  ('Transport Management and Operations', 'transport-management-and-operations', 'School of Transport'),
  ('Transport Planning and Policy', 'transport-planning-and-policy', 'School of Transport'),
  ('Transport Technology and Infrastructure', 'transport-technology-and-infrastructure', 'School of Transport'),

  -- School of Library, Archival and Information Science
  ('Library and Information Science', 'library-and-information-science', 'School of Library, Archival and Information Science'),

  -- School of Postgraduate Studies
  ('Postgraduate Studies', 'postgraduate-studies', 'School of Postgraduate Studies')
ON CONFLICT DO NOTHING;
