-- Run once in the SQL Editor of a new Supabase development project.
begin;

create table public.learning_tracks (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  level text not null
);
insert into public.learning_tracks (code,title,level) values
  ('a1-daily','Giao tiếp hằng ngày','A1-A2'),
  ('toeic-b1','Ôn TOEIC/B1','TOEIC-B1'),
  ('office','Giao tiếp công sở','A1-A2');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  target_track text references public.learning_tracks(code),
  xp_total integer not null default 0 check (xp_total >= 0),
  streak_current integer not null default 0 check (streak_current >= 0),
  hearts_current integer not null default 5 check (hearts_current between 0 and 5),
  is_pro boolean not null default false,
  reminder_time time,
  created_at timestamptz not null default now()
);
create function public.lingocraft_new_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id) values (new.id);
  return new;
end;
$$;
revoke all on function public.lingocraft_new_profile() from public, anon, authenticated;
create trigger lingocraft_new_user after insert on auth.users
for each row execute function public.lingocraft_new_profile();
insert into public.profiles(id) select id from auth.users on conflict do nothing;

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.learning_tracks(id),
  title text not null,
  order_index integer not null,
  estimated_minutes integer not null check (estimated_minutes between 5 and 10),
  unique(track_id, order_index)
);
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id),
  question_type text not null check (question_type in ('mcq','fill_blank','pronunciation')),
  prompt_text text not null,
  correct_answer text not null,
  options_json jsonb
);
create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id),
  score_percent integer not null check (score_percent between 0 and 100),
  xp_earned integer not null check (xp_earned >= 0),
  completed_at timestamptz not null default now()
);
create table public.streak_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  study_date date not null,
  xp_day integer not null default 0 check (xp_day >= 0),
  unique(user_id, study_date)
);
create table public.ai_explanation_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  user_answer text not null,
  ai_vietnamese_explanation text not null,
  created_at timestamptz not null default now()
);
create table public.friend_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'active' check (status in ('active','completed')),
  created_at timestamptz not null default now(),
  check (user_id <> friend_id)
);

-- Mobile reads tracks and manages onboarding. Other tables are served by backend.
alter table public.profiles enable row level security;
alter table public.learning_tracks enable row level security;
alter table public.lessons enable row level security;
alter table public.questions enable row level security;
alter table public.user_progress enable row level security;
alter table public.streak_logs enable row level security;
alter table public.ai_explanation_logs enable row level security;
alter table public.friend_challenges enable row level security;
revoke all on public.learning_tracks, public.profiles, public.lessons, public.questions,
  public.user_progress, public.streak_logs, public.ai_explanation_logs, public.friend_challenges
  from public, anon, authenticated;
grant select on public.profiles, public.learning_tracks to authenticated;
grant update(display_name,target_track,reminder_time) on public.profiles to authenticated;
create policy read_tracks on public.learning_tracks for select to authenticated using (true);
create policy read_own_profile on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy edit_own_profile on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
commit;
