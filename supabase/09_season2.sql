-- =========================================================
-- 09_season2.sql — 08_keepalive.sql 실행 후 한 번 실행 (Supabase → SQL Editor → 붙여 넣고 Run)
-- 목적: 시즌2 '오락실 문'(13~24회차, 회차 ID s2-w01 ~ s2-w12)을 서버가 받도록 함
--   1) 회차 ID 확인을 한곳(stage_id_ok)으로 모으고 s2-w01 ~ s2-w12를 더함
--   2) 회차 설정·암호 표의 회차 ID 제한을 넓힘
--   3) 기본 공개 일정에 13회차(s2-w01) 2026-12-10을 더함 (js/stages/index.js의 opensAt과 같게)
--   4) complete_stage · collect_clue · answer_review를 새 ID 확인으로 다시 만듦 (내용은 07·06과 같음)
-- 암호는 이 파일에 적지 않음(저장소가 공개). 대표님이 대시보드 "회차 설정"의 13회 암호 칸에 넣고 "암호 ✓ 게임과 같음"을 확인.
-- =========================================================

-- 1) 회차 ID: 시즌1 s1-w01~12, 시즌2 s2-w01~12
create or replace function public.stage_id_ok(p text) returns boolean
language sql immutable as $$ select coalesce(p ~ '^s[12]-w(0[1-9]|1[0-2])$', false); $$;

-- 2) 표의 회차 ID 제한 (처음 만들 때 이름 없이 만든 제한은 '표이름_stage_id_check'라는 이름이 붙어 있음)
alter table public.stage_settings drop constraint if exists stage_settings_stage_id_check;
alter table public.stage_settings add constraint stage_settings_stage_id_check check (stage_id_ok(stage_id));
alter table public.clue_keys drop constraint if exists clue_keys_stage_id_check;
alter table public.clue_keys add constraint clue_keys_stage_id_check check (stage_id_ok(stage_id));

-- 3) 기본 공개 일정 (한국 시간 0시)
create or replace function public.stage_default_open(p_stage text) returns date
language sql immutable as $$
  select case p_stage
    when 's1-w03' then date '2026-10-12' when 's1-w04' then date '2026-10-15'
    when 's1-w05' then date '2026-10-19' when 's1-w06' then date '2026-10-22'
    when 's1-w07' then date '2026-10-26' when 's1-w08' then date '2026-10-29'
    when 's1-w09' then date '2026-11-02' when 's1-w10' then date '2026-11-05'
    when 's1-w11' then date '2026-11-09' when 's1-w12' then date '2026-11-12'
    when 's2-w01' then date '2026-12-10'
  end;
$$;

-- 4) 기록 함수 (회차 ID 확인만 바뀜)
create or replace function public.complete_stage(
  p_stage text, p_concept text, p_attempts int, p_hints int, p_bonus boolean
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  rows jsonb := '[]'::jsonb;
  pr profiles%rowtype;
begin
  if uid is null or not is_approved() then raise exception 'not approved'; end if;
  if not stage_id_ok(p_stage) then raise exception 'unknown stage'; end if;
  if p_concept !~ '^[a-z]+-[a-z]+-[0-9]{2}$' then raise exception 'unknown concept'; end if;
  if not stage_is_open(p_stage) then raise exception 'not open yet'; end if;

  select * into pr from profiles where id = uid for update;

  if exists (select 1 from progress where user_id = uid and stage_id = p_stage and cleared) then
    return jsonb_build_object('first', false, 'rows', rows,
      'xp', pr.xp, 'level', pr.level, 'title', pr.title);
  end if;

  insert into progress (user_id, stage_id, cleared, attempts, hints_used, cleared_at)
  values (uid, p_stage, true, greatest(coalesce(p_attempts, 0), 0), greatest(coalesce(p_hints, 0), 0), now())
  on conflict (user_id, stage_id) do update
    set cleared = true, attempts = excluded.attempts, hints_used = excluded.hints_used, cleared_at = excluded.cleared_at;

  insert into review_quiz (user_id, concept_id, due_at) values (uid, p_concept, now() + interval '14 days');
  update team_goals set current = least(current + 1, target) where id = 's1-kitchen';

  perform grant_xp(uid, 'clear', 100, p_stage);
  rows := rows || jsonb_build_object('source', 'clear', 'amount', 100);
  if coalesce(p_hints, 0) = 0 then
    perform grant_xp(uid, 'no_hint', 50, p_stage);
    rows := rows || jsonb_build_object('source', 'no_hint', 'amount', 50);
  end if;
  if coalesce(p_bonus, false) then
    perform grant_xp(uid, 'bonus', 30, p_stage);
    rows := rows || jsonb_build_object('source', 'bonus', 'amount', 30);
  end if;
  perform grant_xp(uid, 'team', 10, p_stage);
  rows := rows || jsonb_build_object('source', 'team', 'amount', 10);

  select * into pr from profiles where id = uid;
  return jsonb_build_object('first', true, 'rows', rows, 'xp', pr.xp, 'level', pr.level, 'title', pr.title);
end; $$;

create or replace function public.collect_clue(p_clue text, p_answer text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  key text;
  w text;
  added int := 0;
  pr profiles%rowtype;
begin
  if uid is null or not is_approved() then raise exception 'not approved'; end if;
  if not stage_id_ok(p_clue) then raise exception 'unknown clue'; end if;
  if not stage_is_open(p_clue) then raise exception 'not open yet'; end if;
  select * into pr from profiles where id = uid for update;

  select answer into key from clue_keys where stage_id = p_clue;
  w := nullif(clue_norm(coalesce(key, p_answer)), '');
  if w is null or char_length(w) > 30 or (key is not null and clue_norm(p_answer) <> clue_norm(key)) then
    return jsonb_build_object('ok', false, 'new', false, 'gained', 0, 'xp', pr.xp, 'level', pr.level, 'title', pr.title);
  end if;

  insert into clues (user_id, clue_id, word) values (uid, p_clue, w) on conflict do nothing;
  get diagnostics added = row_count;
  if added > 0 then perform grant_xp(uid, 'clue', 20, p_clue); end if;

  select * into pr from profiles where id = uid;
  return jsonb_build_object('ok', true, 'new', added > 0, 'gained', case when added > 0 then 20 else 0 end,
    'xp', pr.xp, 'level', pr.level, 'title', pr.title);
end; $$;

create or replace function public.answer_review(p_id bigint, p_correct boolean, p_stage text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  done int;
  pr profiles%rowtype;
begin
  if uid is null or not is_approved() then raise exception 'not approved'; end if;
  if p_stage is not null and not stage_id_ok(p_stage) then raise exception 'unknown stage'; end if;
  select * into pr from profiles where id = uid for update;

  update review_quiz set correct = coalesce(p_correct, false), answered_at = now()
   where id = p_id and user_id = uid and answered_at is null and due_at <= now();
  get diagnostics done = row_count;
  if done > 0 and p_correct then perform grant_xp(uid, 'review', 40, p_stage); end if;

  select * into pr from profiles where id = uid;
  return jsonb_build_object('gained', case when done > 0 and p_correct then 40 else 0 end,
    'xp', pr.xp, 'level', pr.level, 'title', pr.title);
end; $$;

revoke execute on function public.collect_clue(text, text) from public, anon;
grant execute on function public.collect_clue(text, text) to authenticated;
revoke execute on function public.complete_stage(text, text, int, int, boolean) from public, anon;
revoke execute on function public.answer_review(bigint, boolean, text) from public, anon;
grant execute on function public.complete_stage(text, text, int, int, boolean) to authenticated;
grant execute on function public.answer_review(bigint, boolean, text) to authenticated;
