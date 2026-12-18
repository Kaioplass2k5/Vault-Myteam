create table public.tutor_editor_exercises (
  id uuid primary key default gen_random_uuid(), chapter integer not null check (chapter between 1 and 25),
  focus text not null, level text not null, question jsonb not null, fingerprint text not null,
  state text not null default 'draft' check (state in ('draft','approved','rejected')),
  revision integer not null default 1, created_by uuid not null, reviewed_by uuid,
  created_at timestamptz not null default now()
);
create unique index tutor_active_prompt on public.tutor_editor_exercises(fingerprint) where state <> 'rejected';
create table public.tutor_api_usage (learner uuid primary key references auth.users on delete cascade, minute timestamptz not null, calls integer not null);
alter table public.tutor_editor_exercises enable row level security;
alter table public.tutor_api_usage enable row level security;
revoke all on public.tutor_editor_exercises, public.tutor_api_usage from public, anon, authenticated;
grant select, insert, update on public.tutor_editor_exercises, public.tutor_api_usage to service_role;

create function public.reserve_tutor_call(learner_id uuid) returns boolean
language sql set search_path='' as $$
  with reserve as (
    insert into public.tutor_api_usage as u (learner,minute,calls)
    values (learner_id,date_trunc('minute',now()),1)
    on conflict(learner) do update set minute=excluded.minute,
      calls=case when u.minute=excluded.minute then u.calls+1 else 1 end
      where u.minute < excluded.minute or u.calls < 12 returning 1
  ) select exists(select from reserve)
$$;
create function public.credit_gemini_speech(learner_id uuid, phrase_code text, verified_score integer) returns integer
language plpgsql set search_path='' as $$
begin
  if verified_score is null or verified_score not between 70 and 100 or phrase_code not in ('daily','office','exam') then return 0; end if;
  insert into public.speaking_rewards(user_id,day_vn,phrase)
    values(learner_id,(now() at time zone 'Asia/Ho_Chi_Minh')::date,phrase_code) on conflict do nothing;
  if not found then return 0; end if;
  update public.profiles set xp_total=xp_total+10 where id=learner_id;
  return 10;
end $$;
revoke all on function public.reserve_tutor_call(uuid), public.credit_gemini_speech(uuid,text,integer) from public, anon, authenticated;
grant execute on function public.reserve_tutor_call(uuid), public.credit_gemini_speech(uuid,text,integer) to service_role;
