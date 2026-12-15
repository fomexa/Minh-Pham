-- THE ART OF LIVING — private, per-user data model
-- Apply with Supabase CLI: supabase db push
create extension if not exists pgcrypto;

create table if not exists public.life_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferred_language text not null default 'vi' check (preferred_language in ('vi','en')),
  display_name text,
  life_intention text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.beliefs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  domain text not null, statement text not null, rationale text, confidence smallint check (confidence between 1 and 5),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.principles (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, description text, domain text, sort_order integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text, body text not null, mood text, entry_language text not null default 'vi' check (entry_language in ('vi','en')),
  entry_date date not null default current_date, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  topic_slug text not null, status text not null default 'in_progress' check (status in ('not_started','in_progress','completed')),
  progress_percent smallint not null default 0 check (progress_percent between 0 and 100), notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id, topic_slug)
);
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, description text, life_area text, status text not null default 'active' check (status in ('active','paused','completed','archived')),
  target_date date, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, cadence text not null default 'daily', life_area text, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade, completed_on date not null default current_date,
  note text, created_at timestamptz not null default now(), unique(user_id, habit_id, completed_on)
);
create table if not exists public.coach_sessions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('teacher','socratic','strategist','companion')),
  language text not null check (language in ('vi','en')), title text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.coach_messages (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null references public.coach_sessions(id) on delete cascade,
  role text not null check (role in ('user','assistant')), content text not null,
  created_at timestamptz not null default now()
);

-- Enable row-level security on every personal-data table.
do $$ declare t text; begin
  foreach t in array array['life_profiles','beliefs','principles','journal_entries','learning_progress','goals','habits','habit_logs','coach_sessions','coach_messages'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)', t || '_owner_only', t);
  end loop;
end $$;

create index if not exists journal_entries_user_date_idx on public.journal_entries(user_id, entry_date desc);
create index if not exists coach_messages_session_idx on public.coach_messages(user_id, session_id, created_at);
create index if not exists goals_user_status_idx on public.goals(user_id, status);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
do $$ declare t text; begin
  foreach t in array array['life_profiles','beliefs','principles','journal_entries','learning_progress','goals','habits','coach_sessions'] loop
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_set_updated_at', t);
  end loop;
end $$;
