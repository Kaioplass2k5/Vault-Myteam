create table public.speech_grader(digest_hex text primary key);
create table public.speaking_rewards(user_id uuid references public.profiles on delete cascade,day_vn date,phrase text,primary key(user_id,day_vn,phrase));
alter table public.speech_grader enable row level security;
alter table public.speaking_rewards enable row level security;
revoke all on public.speech_grader,public.speaking_rewards from public,anon,authenticated;
create function public.reward_verified_speech(grader_token text, phrase_code text, score integer) returns integer
language plpgsql security definer set search_path='' as $$
declare d date:=(now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
 if auth.uid() is null or not exists(select from public.speech_grader where digest_hex=encode(extensions.digest(grader_token,'sha256'),'hex')) then raise insufficient_privilege; end if;
 if score is null or score not between 70 and 100 or phrase_code not in ('daily','office','exam') then return 0; end if;
 insert into public.speaking_rewards values(auth.uid(),d,phrase_code) on conflict do nothing;
 if not found then return 0; end if;
 update public.profiles set xp_total=xp_total+10 where id=auth.uid();
 return 10;
end $$;
revoke all on function public.reward_verified_speech(text,text,integer) from public,anon;
grant execute on function public.reward_verified_speech(text,text,integer) to authenticated;
