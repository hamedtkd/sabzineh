-- Run in Supabase SQL Editor. Public visitors may insert only; only explicitly
-- authorized users can read. Never enable public signup for this project.
create table public.survey_admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.responses (
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 answers jsonb not null,
 constraint answers_object check (jsonb_typeof(answers) = 'object'),
 constraint answers_size check (octet_length(answers::text) <= 10000),
 constraint required_answers check (answers ?& array['1','2','3','4','5','6','7','8','9','10','11','12','13'])
);
alter table public.survey_admins enable row level security;
alter table public.responses enable row level security;
create policy "admins see own authorization" on public.survey_admins for select to authenticated using (user_id = auth.uid());
create policy "anyone can submit" on public.responses for insert to anon, authenticated with check (true);
create policy "admins can read responses" on public.responses for select to authenticated using (exists (select 1 from public.survey_admins where user_id = auth.uid()));
grant insert on public.responses to anon, authenticated;
grant usage, select on sequence public.responses_id_seq to anon, authenticated;
grant select on public.responses, public.survey_admins to authenticated;
-- After creating a user in Authentication > Users, replace the email below and run:
-- insert into public.survey_admins(user_id) select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
