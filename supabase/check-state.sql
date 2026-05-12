-- Check existing tables
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Check RLS status on jobs table
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- Check if owner_id column exists in jobs
SELECT column_name FROM information_schema.columns WHERE table_name = 'jobs' AND column_name = 'owner_id';
