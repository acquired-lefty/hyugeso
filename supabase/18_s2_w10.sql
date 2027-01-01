-- =========================================================
-- 18_s2_w10.sql — 09_season2.sql 실행 후 한 번 실행 (Supabase → SQL Editor → 붙여 넣고 Run)
-- 목적: 22회차(s2-w10 '처음 온 손님과 윷놀이') 기본 공개일 2027-01-11(한국 시간 0시)를 서버 일정에 더함
--   js/stages/index.js의 opensAt과 같게 유지. 회차 ID 확인(stage_id_ok)은 09에서 이미 s2-w01~12를 받음.
-- 암호는 이 파일에 적지 않음(저장소가 공개). Claude Code가 Supabase 연결 도구로 clue_keys에 넣고 게임 지문과 같은지 확인(12/16 대표님 지시).
-- =========================================================

create or replace function public.stage_default_open(p_stage text) returns date
language sql immutable as $$
  select case p_stage
    when 's1-w03' then date '2026-10-12' when 's1-w04' then date '2026-10-15'
    when 's1-w05' then date '2026-10-19' when 's1-w06' then date '2026-10-22'
    when 's1-w07' then date '2026-10-26' when 's1-w08' then date '2026-10-29'
    when 's1-w09' then date '2026-11-02' when 's1-w10' then date '2026-11-05'
    when 's1-w11' then date '2026-11-09' when 's1-w12' then date '2026-11-12'
    when 's2-w01' then date '2026-12-10' when 's2-w02' then date '2026-12-14'
    when 's2-w03' then date '2026-12-17' when 's2-w04' then date '2026-12-21'
    when 's2-w05' then date '2026-12-24' when 's2-w06' then date '2026-12-28'
    when 's2-w07' then date '2026-12-31' when 's2-w08' then date '2027-01-04'
    when 's2-w09' then date '2027-01-07' when 's2-w10' then date '2027-01-11'
  end;
$$;

-- 확인: 2027-01-11이 나와야 함
select public.stage_default_open('s2-w10') as s2_w10_opens;
