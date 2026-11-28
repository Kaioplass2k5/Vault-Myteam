alter table public.lesson_answers add column reviewed boolean not null default false;
create function public.heart_review(candidate uuid default null, reply text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles; q public.questions;
begin
 select * into strict p from public.profiles where id=auth.uid() for update;
 if p.hearts_current>0 then return jsonb_build_object('hearts',p.hearts_current); end if;
 select questions.* into q from public.questions questions join public.lesson_answers a on a.question_id=questions.id
 where a.user_id=p.id and not a.is_correct and not a.reviewed order by questions.id limit 1;
 if not found then raise exception 'NO_REVIEW'; end if;
 if candidate=q.id and reply=q.correct_answer then
   update public.lesson_answers set reviewed=true where user_id=p.id and question_id=q.id;
   update public.profiles set hearts_current=1 where id=p.id;
   return jsonb_build_object('hearts',1);
 end if;
 return jsonb_build_object('id',q.id,'prompt',q.prompt_text,'options',q.options_json,'retry',candidate=q.id);
end $$;

alter table public.friend_challenges drop constraint friend_challenges_status_check;
alter table public.friend_challenges add check (status in ('pending','active','completed'));
create unique index one_friend_pair on public.friend_challenges(least(user_id,friend_id), greatest(user_id,friend_id));
create function public.invite_friend(friend uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or auth.uid()=friend then raise exception 'INVALID_FRIEND'; end if;
 insert into public.friend_challenges(user_id,friend_id,status) values(auth.uid(),friend,'pending') on conflict do nothing;
end $$;
create function public.answer_invite(invite uuid, accept boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if accept then update public.friend_challenges set status='active' where id=invite and friend_id=auth.uid() and status='pending';
 else delete from public.friend_challenges where id=invite and friend_id=auth.uid() and status='pending'; end if;
end $$;
create function public.friend_board() returns table(member uuid,label text,state text,invite uuid,weekly_xp bigint)
language sql stable security definer set search_path='' as $$
 with peers as (
 select auth.uid() member,'self' state,null::uuid invite
 union all
 select case when user_id=auth.uid() then friend_id else user_id end,
 case when status='active' then 'active' when friend_id=auth.uid() then 'incoming' else 'sent' end,id
 from public.friend_challenges where auth.uid() in (user_id,friend_id) and status in ('pending','active'))
 select p.id,coalesce(nullif(trim(p.display_name),''),'Học viên '||left(p.id::text,5)),peers.state,peers.invite,
 case when peers.state in ('self','active') then coalesce((select sum(s.xp_day) from public.streak_logs s where s.user_id=p.id and
 s.study_date>=date_trunc('week',now() at time zone 'Asia/Ho_Chi_Minh')::date),0) else null end as weekly_xp
 from peers join public.profiles p on p.id=peers.member order by weekly_xp desc nulls last,p.id
$$;
revoke all on function public.heart_review(uuid,text),public.invite_friend(uuid),public.answer_invite(uuid,boolean),public.friend_board() from public,anon;
grant execute on function public.heart_review(uuid,text),public.invite_friend(uuid),public.answer_invite(uuid,boolean),public.friend_board() to authenticated;
