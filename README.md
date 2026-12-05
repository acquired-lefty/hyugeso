# 어딘가 수상한 휴게소

초3 교과 연계 웹게임. 1회차 "레시피 3배로!"(곱셈) 포함.

## 1. 먼저 체험해 보기 (설정 없이)
1. 이 폴더 전체를 GitHub 저장소에 올립니다 (`.github` 폴더 포함).
2. 저장소 Settings → Pages → Branch를 `main` / `root`로 저장.
3. 1~2분 뒤 표시되는 주소로 접속 → 아무 영어 아이디로 입장.
   체험 모드라 기록은 그 기기에만 저장됩니다.

## 2. 실제 저장 켜기 (Supabase)
1. supabase.com → New project (Region: Seoul).
2. SQL Editor에서 `supabase/01_schema.sql` 실행 → 이어서 `supabase/02_setup.sql` → `supabase/03_protect_summary.sql` → `supabase/04_admin_notes.sql` → `supabase/05_server_xp.sql` → `supabase/06_signup_profile.sql` → `supabase/07_server_checks.sql` 순서로 실행.
3. Authentication → Sign In / Providers → Email → **Confirm email 끄기**.
4. Project Settings → API에서 Project URL과 anon public key 복사.
5. `js/config.js`의 `SUPABASE_URL`, `SUPABASE_ANON_KEY`에 붙여넣고 저장소에 반영.

## 3. 가입 신청과 승인
1. Supabase **Authentication → Sign In / Providers**에서 **Allow new users to sign up** 켜기 (**Confirm email**은 끈 채로).
2. 아이(또는 어른)는 로그인 화면의 **가입 신청하기**에서 아이디·비밀번호만으로 신청합니다.
3. 대표님은 대시보드 **가입 신청** 칸에서 승인·거절합니다. 어린이(만 14세 미만)는 보호자께 직접 동의를 확인한 뒤 **보호자 동의 확인함**에 체크해야 승인됩니다.
4. 닉네임을 바꾸면 대시보드 **닉네임 승인** 칸에 올라옵니다.
5. 비밀번호를 잊은 아이는 대시보드 **비밀번호를 잊은 아이가 있나요?**에서 새 비밀번호를 정해 줍니다.

## 3-1. 아이디 직접 발급 (예전 방식, 필요할 때만)
1. Authentication → Users → Add user → Create new user.
2. Email: `영어아이디@hyugeso.local` (예: `hajoon@hyugeso.local`), 비밀번호 입력, **Auto Confirm User** 체크.
3. 이렇게 만든 계정도 '승인 대기'로 시작하므로, 대시보드 **가입 신청** 칸에서 승인합니다.
   아이에게는 `영어아이디`와 비밀번호만 알려 줍니다.
4. 대표님 계정도 같은 방식으로 만든 뒤, SQL Editor에서
   `update profiles set is_admin = true, status = 'approved' where nickname = '대표님아이디';`

## 4. 자동 정지 방지
1. SQL Editor에서 `supabase/08_keepalive.sql` 실행 (게임과 분리된 `keepalive` 표, 공개 키로는 읽기·쓰기 불가).
2. 저장소 Settings → Secrets and variables → Actions → New repository secret.
3. `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` 두 개 등록. 키는 Supabase Project Settings → API Keys의 secret 키(`sb_secret_…`) 또는 Legacy 탭의 service_role 키 (코드·커밋에 절대 넣지 않음).
4. Actions 탭 → Supabase Keepalive → Run workflow로 한 번 실행해 성공 확인. 이후 3일마다 자동 실행.

## 5. 영상 암호 맞추기
회차별 암호 (띄어쓰기 무시): 1회차 `빠른덧셈`, 2회차 `자리차지`, 3회차 `남은하루`, 4회차 `프랭클린`, 5회차 `보름달문`, 6회차 `이층열쇠`, 7회차 `달빛화덕`, 8회차 `모래여우`, 9회차 `물의무게`, 10회차 `빗물의힘`, 11회차 `한눈에쏙`, 12회차 `지도조각`. 영상 대본에 이 암호가 나오도록 맞춥니다.
게임 코드에는 암호의 지문(`clue.hash`)만 들어가고, 서버는 대시보드 **회차 설정**의 암호 칸 값으로 다시 확인합니다. 새 회차는 암호 칸에 넣고 "✓ 게임과 같음"을 확인해 주세요.

## 6. 학습 대시보드
사이트 주소 뒤에 `admin.html`을 붙여 접속합니다 (예: `https://acquired-lefty.github.io/hyugeso/admin.html`).
관리자(`is_admin`) 계정만 들어갈 수 있고, 게임 화면 상단의 "대시보드" 링크도 관리자에게만 보입니다.

대시보드 아래 **기록 내보내기** 버튼으로 모든 기록을 파일(JSON)로 저장할 수 있습니다. 무료 플랜은 자동 백업이 없으니 한 달에 한 번쯤 저장해 두세요.

## 7. 회차 공개 날짜와 영상
기본 일정은 매주 월·목(3회차 10월 12일부터) 0시(한국 시간)에 자동 공개입니다.
대시보드 **회차 설정**에서 회차마다 날짜를 바꾸거나, 연계 유튜브 영상 주소를 넣을 수 있습니다.
영상은 부엌의 **영상 보기**, 암호 입력 화면의 **영상 다시 보기**에서 볼 수 있습니다.
대표님 계정은 날짜 전에도 "미리보기"로 해 볼 수 있습니다.

## 8. 회차 구성 주고받기
claude.ai 채팅에서 대본을 쓸 때 `docs/episode-template.md` 양식을 함께 채워, Claude Code 창에 붙여 넣습니다.
양식의 **A. 게임 규칙** 부분은 claude.ai 프로젝트의 지식 파일로 올려 두면 채팅이 규칙에 맞게 구성문을 씁니다.

## 9. Claude Code로 이어서 작업
저장소를 Claude Code에서 열면 `CLAUDE.md`를 읽고 맥락을 이어받습니다.
첫 요청 예시: "3회차 암호는 ○○야. 3회차 스테이지를 만들어 줘."
