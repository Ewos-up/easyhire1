CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  subscription_status TEXT NOT NULL DEFAULT 'free',
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  prep_time_seconds INT DEFAULT 30,
  max_do_overs INT DEFAULT 1,
  max_answer_seconds INT DEFAULT 60,
  is_active BOOL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE job_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  order_index INT NOT NULL CHECK (order_index BETWEEN 1 AND 5),
  prompt_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(job_id, order_index)
);

CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  invite_token TEXT UNIQUE DEFAULT gen_random_uuid()::text,
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Shortlisted', 'Approved', 'Rejected')),
  notes TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE candidate_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  job_question_id UUID NOT NULL REFERENCES job_questions(id) ON DELETE CASCADE,
  video_path TEXT NOT NULL,
  video_url TEXT NOT NULL,
  duration_seconds INT NOT NULL,
  do_overs_used INT DEFAULT 0,
  submitted_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(candidate_id, job_question_id)
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidate_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can do all on own jobs"
  ON jobs FOR ALL
  USING (auth.uid() = owner_id);

CREATE POLICY "Admins can manage if they own the job"
  ON job_questions FOR ALL
  USING (EXISTS (
    SELECT 1 FROM jobs WHERE jobs.id = job_questions.job_id AND jobs.owner_id = auth.uid()
  ));

CREATE POLICY "Admins can manage if they own the job"
  ON candidates FOR ALL
  USING (EXISTS (
    SELECT 1 FROM jobs WHERE jobs.id = candidates.job_id AND jobs.owner_id = auth.uid()
  ));

CREATE POLICY "Admins can read if they own the job"
  ON candidate_answers FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM candidates
    JOIN jobs ON jobs.id = candidates.job_id
    WHERE candidates.id = candidate_answers.candidate_id
    AND jobs.owner_id = auth.uid()
  ));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
