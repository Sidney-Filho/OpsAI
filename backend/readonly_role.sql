-- Read-only role for the OpsAI SQL agent.
-- The agent runs SQL written by an LLM, so it must never be able to write or delete data.
-- Replace the password before running.

create role opsai_readonly with login password 'CHANGE_ME';

grant usage on schema public to opsai_readonly;
grant select on business_units, assets, vendors, processes, operations to opsai_readonly;

-- Supabase: if Row Level Security is enabled on these tables (the default for tables
-- created in the dashboard), this role will see 0 rows. Either disable RLS on these
-- demo tables or add a policy per table, e.g.:
--   create policy "opsai read" on operations for select to opsai_readonly using (true);

-- Stop runaway queries
alter role opsai_readonly set statement_timeout = '10s';
