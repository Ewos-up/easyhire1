-- EasyHire Database Schema (Migration-safe)
-- Use CREATE IF NOT EXISTS to avoid errors if tables exist

-- 1. Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  stripe_customer_id text,
  subscription_status text not null default 'free' check (subscription_status in ('free', 'pro', 'enterprise')),
  created_at timestamptz not null default now()
);

drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  -- Check if profile already exists
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = new.id) THEN
    insert into public.profiles (id, email, full_name)
    values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  END IF;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Jobs - Add columns if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'jobs' AND column_name = 'id') THEN
    CREATE TABLE public.jobs (
      id uuid primary key default gen_random_uuid(),
      owner_id uuid references public.profiles(id) on delete cascade,
      title text not null,
      description text not null default '',
      company text,
      questions jsonb not null default '[]'::jsonb,
      max_duration_sec int not null default 120,
      is_active boolean not null default true,
      status text not null default 'open' check (status in ('open', 'closed')),
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  ELSE
    -- Add columns to existing table if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'jobs' AND column_name = 'owner_id') THEN
      ALTER TABLE public.jobs ADD COLUMN owner_id uuid references public.profiles(id) on delete cascade;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'jobs' AND column_name = 'is_active') THEN
      ALTER TABLE public.jobs ADD COLUMN is_active boolean not null default true;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'jobs' AND column_name = 'questions') THEN
      ALTER TABLE public.jobs ADD COLUMN questions jsonb not null default '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'jobs' AND column_name = 'max_duration_sec') THEN
      ALTER TABLE public.jobs ADD COLUMN max_duration_sec int not null default 120;
    END IF;
  END IF;
END $$;

create index if not exists idx_jobs_owner on public.jobs(owner_id);

-- Drop and recreate job policies
drop policy if exists "Employers can view own jobs" on public.jobs;
drop policy if exists "Employers can create jobs" on public.jobs;
drop policy if exists "Employers can update own jobs" on public.jobs;
drop policy if exists "Employers can delete own jobs" on public.jobs;

alter table public.jobs enable row level security;

create policy "Employers can view own jobs"
  on public.jobs for select
  using (auth.uid() = owner_id);

create policy "Employers can create jobs"
  on public.jobs for insert
  with check (auth.uid() = owner_id);

create policy "Employers can update own jobs"
  on public.jobs for update
  using (auth.uid() = owner_id);

create policy "Employers can delete own jobs"
  on public.jobs for delete
  using (auth.uid() = owner_id);

-- 3. Invitations
CREATE TABLE IF NOT EXISTS public.invitations (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  candidate_name text not null,
  candidate_email text not null,
  token text not null unique,
  expires_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'completed', 'expired')),
  created_at timestamptz not null default now()
);

create index if not exists idx_invitations_token on public.invitations(token);
create index if not exists idx_invitations_job on public.invitations(job_id);

drop policy if exists "Employers can view own invitations" on public.invitations;
drop policy if exists "Employers can create invitations" on public.invitations;

alter table public.invitations enable row level security;

create policy "Employers can view own invitations"
  on public.invitations for select
  using (
    exists (
      select 1 from public.jobs
      where jobs.id = invitations.job_id
        and jobs.owner_id = auth.uid()
    )
  );

create policy "Employers can create invitations"
  on public.invitations for insert
  with check (
    exists (
      select 1 from public.jobs
      where jobs.id = invitations.job_id
        and jobs.owner_id = auth.uid()
    )
  );

-- 4. Submissions
CREATE TABLE IF NOT EXISTS public.submissions (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  candidate_name text not null,
  answers jsonb not null default '[]'::jsonb,
  status text not null default 'awaiting_review' check (status in ('awaiting_review', 'reviewed')),
  submitted_at timestamptz not null default now()
);

create index if not exists idx_submissions_job on public.submissions(job_id);
create index if not exists idx_submissions_invitation on public.submissions(invitation_id);

drop policy if exists "Employers can view own submissions" on public.submissions;
drop policy if exists "Employers can update own submissions" on public.submissions;

alter table public.submissions enable row level security;

create policy "Employers can view own submissions"
  on public.submissions for select
  using (
    exists (
      select 1 from public.jobs
      where jobs.id = submissions.job_id
        and jobs.owner_id = auth.uid()
    )
  );

create policy "Employers can update own submissions"
  on public.submissions for update
  using (
    exists (
      select 1 from public.jobs
      where jobs.id = submissions.job_id
        and jobs.owner_id = auth.uid()
    )
  );

-- 5. Pipeline moves (audit log)
CREATE TABLE IF NOT EXISTS public.pipeline_moves (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  employer_id uuid not null references public.profiles(id) on delete cascade,
  from_stage text not null,
  to_stage text not null,
  moved_at timestamptz not null default now()
);

create index if not exists idx_pipeline_moves_submission on public.pipeline_moves(submission_id);

drop policy if exists "Employers can view own pipeline moves" on public.pipeline_moves;
drop policy if exists "Employers can create pipeline moves" on public.pipeline_moves;

alter table public.pipeline_moves enable row level security;

create policy "Employers can view own pipeline moves"
  on public.pipeline_moves for select
  using (auth.uid() = employer_id);

create policy "Employers can create pipeline moves"
  on public.pipeline_moves for insert
  with check (auth.uid() = employer_id);