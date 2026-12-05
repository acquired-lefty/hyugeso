-- =========================================================
-- 08_keepalive.sql — Supabase 무료 플랜 자동 정지 방지용 (언제 실행해도 됨, 여러 번 실행해도 안전)
-- GitHub Actions(.github/workflows/keepalive.yml)가 3일마다 이 표의 pinged_at을 지금 시각으로 고쳐 씀
-- 게임·아이들 데이터와 완전히 분리: 다른 표와 연결 없음, 게임 화면 코드는 이 표를 쓰지 않음
-- 공개 키(anon)와 로그인한 사용자(authenticated)는 읽기·쓰기 모두 불가 (RLS 켜고 정책 없음 + 권한 회수)
-- 쓰기는 GitHub Secrets에 넣은 service_role 키로만 가능 (service_role은 RLS를 건너뜀)
-- =========================================================

create table if not exists public.keepalive (
  id smallint primary key default 1 check (id = 1),   -- 1행 고정
  pinged_at timestamptz not null default now()
);

alter table public.keepalive enable row level security;
-- 정책을 하나도 만들지 않음 → anon·authenticated는 RLS에 막힘. 표 권한도 회수해 이중으로 막음
revoke all on public.keepalive from anon, authenticated, public;
grant select, insert, update on public.keepalive to service_role;

insert into public.keepalive (id) values (1) on conflict (id) do nothing;
