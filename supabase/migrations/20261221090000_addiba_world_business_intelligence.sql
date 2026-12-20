-- Pilotage mondial ADDIBA : ONECASE, veille, preuves, solutions et partenaires.
create table if not exists public.addiba_world_cases (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(btrim(title)) between 3 and 220),
 description text not null default '', domain text not null default 'general', country text not null default '',
 priority text not null default 'normale' check (priority in ('basse','normale','haute','critique')),
 status text not null default 'nouveau' check (status in ('nouveau','analyse','planifie','en_cours','bloque','resolu','cloture')),
 responsible text not null default '', due_date date, expected_result text not null default '', actual_result text not null default '',
 created_by uuid not null default auth.uid() references auth.users(id), created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(), resolved_at timestamptz
);
create table if not exists public.addiba_world_case_events (
 id uuid primary key default gen_random_uuid(), case_id uuid not null references public.addiba_world_cases(id) on delete cascade,
 event_type text not null, details text not null default '', created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now()
);
create table if not exists public.addiba_world_sources (
 id uuid primary key default gen_random_uuid(), title text not null check (char_length(btrim(title)) between 3 and 240),
 url text not null check (url ~ '^https?://'), source_type text not null default 'site_public', country text not null default '',
 domain text not null default 'general', published_at timestamptz, observed_at timestamptz not null default now(),
 summary text not null default '', reliability text not null default 'a_verifier' check (reliability in ('faible','moyenne','elevee','a_verifier')),
 limitations text not null default '', created_by uuid not null default auth.uid() references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.addiba_world_evidence (
 id uuid primary key default gen_random_uuid(), case_id uuid references public.addiba_world_cases(id) on delete set null,
 source_id uuid references public.addiba_world_sources(id) on delete set null,
 title text not null check (char_length(btrim(title)) between 3 and 240), url text check (url is null or url ~ '^https?://'),
 evidence_date date not null default current_date, notes text not null default '', indicator_name text not null default '',
 indicator_value numeric, indicator_unit text not null default '',
 verification_status text not null default 'a_verifier' check (verification_status in ('a_verifier','verifie','rejete')),
 created_by uuid not null default auth.uid() references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.addiba_world_solutions (
 id uuid primary key default gen_random_uuid(), case_id uuid references public.addiba_world_cases(id) on delete set null,
 title text not null check (char_length(btrim(title)) between 3 and 240), problem text not null default '',
 solution text not null, outcome text not null default '',
 status text not null default 'proposee' check (status in ('proposee','en_test','validee','rejetee')),
 anonymized boolean not null default true, validated_by uuid references auth.users(id), validated_at timestamptz,
 created_by uuid not null default auth.uid() references auth.users(id), created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.addiba_world_partners (
 id uuid primary key default gen_random_uuid(), name text not null check (char_length(btrim(name)) between 2 and 220),
 partner_type text not null default 'organisation', country text not null default '', website text check (website is null or website ~ '^https?://'),
 contact text not null default '', consent_status text not null default 'a_demander' check (consent_status in ('a_demander','demande','accorde','refuse')),
 verification_status text not null default 'non_verifie' check (verification_status in ('non_verifie','verifie','a_controler')),
 notes text not null default '', created_by uuid not null default auth.uid() references auth.users(id), created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists addiba_world_cases_status_idx on public.addiba_world_cases(status, priority);
create index if not exists addiba_world_cases_country_domain_idx on public.addiba_world_cases(country, domain);
create index if not exists addiba_world_case_events_case_idx on public.addiba_world_case_events(case_id, created_at desc);
create index if not exists addiba_world_sources_observed_idx on public.addiba_world_sources(observed_at desc);
create index if not exists addiba_world_evidence_case_idx on public.addiba_world_evidence(case_id, evidence_date desc);
create index if not exists addiba_world_solutions_status_idx on public.addiba_world_solutions(status, created_at desc);
create index if not exists addiba_world_partners_consent_idx on public.addiba_world_partners(consent_status, verification_status);
do $$
declare t text;
begin
 foreach t in array array['addiba_world_cases','addiba_world_case_events','addiba_world_sources','addiba_world_evidence','addiba_world_solutions','addiba_world_partners'] loop
  execute format('alter table public.%I enable row level security', t);
  execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  execute format('drop policy if exists founder_full_access on public.%I', t);
  execute format('create policy founder_full_access on public.%I for all to authenticated using ((select private.est_fondateur())) with check ((select private.est_fondateur()))', t);
 end loop;
end $$;
