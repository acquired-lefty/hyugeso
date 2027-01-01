// 시즌1 '부엌문 편' 12회차(1~12회) + 시즌2 '오락실 문' 12회차(13~24회).
// open: 스테이지가 완성되고 영상 암호까지 정해졌으면 true (load만 있고 open: false면 만드는 중)
// opensAt: 기본 공개 날짜(한국 시간 0시). 매주 월·목 공개 일정 (3회차 2026-10-12 시작)
//   대표님이 대시보드 "회차 설정"에서 날짜를 바꾸면 그 날짜(stage_settings)가 우선함
// 대표님(관리자) 계정은 공개 날짜 전에도 미리 해 볼 수 있음
// place: 'floor2'면 2층(옛 푸드코트), 'rooftop'이면 2층에서 이어지는 옥상 정원의 방에서 시작 (6회차 클리어로 열림), room: 방 이름
export const TEAM_GOAL_ID = 's1-kitchen';
// 시즌2 회차(area: 'arcade')는 휴게소의 빨간 오락실 문 앞에서 시작 (항상 열려 있음)
export const CLUE_TOTAL = 24;
// 옛 주인 관리실 벽의 '문 지도' 7칸. pieces: 칸을 채우는 단서(회차) ID를 순서대로. 시즌2부터 회차 ID를 뒤에 더한다.
export const DOOR_MAP = { total: 7, pieces: ['s1-w12'] };

export const SEASON1 = [
  { id: 's1-w01', week: 1, title: '휴게소 첫날, 레시피 3배로!', subject: '수학: 곱셈', open: true, load: () => import('./s1-w01.js') },
  { id: 's1-w02', week: 2, title: '냉동고의 빈 병', subject: '과학: 물질의 상태', open: true, load: () => import('./s1-w02.js') },
  { id: 's1-w03', week: 3, title: '쿠키 공평하게 나누기', subject: '수학: 나눗셈', opensAt: '2026-10-12', open: true, load: () => import('./s1-w03.js') },
  { id: 's1-w04', week: 4, title: '유리 창고의 도레미', subject: '과학: 소리', opensAt: '2026-10-15', open: true, load: () => import('./s1-w04.js') },
  { id: 's1-w05', week: 5, title: '둥근 뚜껑의 비밀', subject: '수학: 원', opensAt: '2026-10-19', open: true, load: () => import('./s1-w05.js') },
  { id: 's1-w06', week: 6, title: '중간 미션: 매점 메뉴판', subject: '수학: 돈 계산', opensAt: '2026-10-22', open: true, load: () => import('./s1-w06.js') },
  { id: 's1-w07', week: 7, title: '2층 피자 가게의 분수', subject: '수학: 분수', opensAt: '2026-10-26', open: true, load: () => import('./s1-w07.js'), place: 'floor2', room: '피자 가게' },
  { id: 's1-w08', week: 8, title: '옥상의 작은 손님', subject: '과학: 동물의 생활', opensAt: '2026-10-29', open: true, load: () => import('./s1-w08.js'), place: 'rooftop', room: '사막 화단' },
  { id: 's1-w09', week: 9, title: '2층 식재료 창고의 저울', subject: '수학: 들이와 무게', opensAt: '2026-11-02', open: true, load: () => import('./s1-w09.js'), place: 'floor2', room: '식재료 창고' },
  { id: 's1-w10', week: 10, title: '옥상 화단의 갈라진 바위', subject: '과학: 땅의 변화', opensAt: '2026-11-05', open: true, load: () => import('./s1-w10.js'), place: 'rooftop', room: '흙 화단' },
  { id: 's1-w11', week: 11, title: '옛 푸드코트의 판매 장부', subject: '수학: 자료와 가능성', opensAt: '2026-11-09', open: true, load: () => import('./s1-w11.js'), place: 'floor2', room: '옛 사무실' },
  { id: 's1-w12', week: 12, title: '지하 방의 번호 자물쇠', subject: '통합: 시즌 복습', opensAt: '2026-11-12', open: true, load: () => import('./s1-w12.js') },
];

// 시즌2 '오락실 문': 회차 ID는 s2-wNN, week는 13부터 이어서 셈 (진행 캐릭터 hostFor·화면의 'n회'가 시즌1에 이어짐)
// 14회차부터는 제목이 정해지면 바꾸고, 만들 때 open·load·opensAt을 넣는다 (내부 일정 2026-12-10 ~ 2027-01-18, 월·목)
const s2 = (n, title, subject, extra = {}) => ({ id: `s2-w${String(n).padStart(2, '0')}`, week: 12 + n, title, subject, area: 'arcade', open: false, ...extra });
export const SEASON2 = [
  s2(1, '오락실 투입구의 비밀', '과학: 자석의 성질', { opensAt: '2026-12-10', open: true, load: () => import('./s2-w01.js') }),
  s2(2, '핀볼 판의 기울기', '수학: 각도', { opensAt: '2026-12-14', open: true, load: () => import('./s2-w02.js') }),
  s2(3, '게임기 버튼의 영어', '영어: 쉬운 낱말', { opensAt: '2026-12-17', open: true, load: () => import('./s2-w03.js') }),
  s2(4, '점으로 그린 얼굴', '미술: 점과 칸', { opensAt: '2026-12-21', open: true, load: () => import('./s2-w04.js') }),
  s2(5, '발판 게임과 박자', '체육: 리듬 표현', { opensAt: '2026-12-24', open: true, load: () => import('./s2-w05.js') }),
  s2(6, '점수의 규칙과 경품 교환소', '수학: 규칙 찾기', { opensAt: '2026-12-28', open: true, load: () => import('./s2-w06.js') }),
  s2(7, '레이저 미로', '과학: 빛의 직진·반사', { opensAt: '2026-12-31', open: true, load: () => import('./s2-w07.js') }),
  s2(8, '노래하는 옛날 게임기', '음악: 음색', { opensAt: '2027-01-04', open: true, load: () => import('./s2-w08.js') }),
  s2(9, '모래시계와 마지막 판', '도덕: 성실·시간 관리', { opensAt: '2027-01-07', open: true, load: () => import('./s2-w09.js') }),
  s2(10, '처음 온 손님과 윷놀이', '국어: 순서에 맞게 설명하기', { opensAt: '2027-01-11', open: true, load: () => import('./s2-w10.js') }),
  s2(11, '동전 1개의 선택', '사회: 경제'),
  s2(12, '피날레: 최고 점수판', '통합: 시즌 복습'),
];

// 모든 회차 (단서 도감·전시실·복습실·복습 퀴즈·대시보드)
export const ALL_STAGES = [...SEASON1, ...SEASON2];

// 진행 캐릭터: 2회마다 교대 (1~2회 규리사 → 3~4회 티포 → 5~6회 자판남 → 반복). 영상 내레이터와 같음
export const hostFor = (week) => ['kkam', 'tipo', 'ddal'][Math.floor((week - 1) / 2) % 3];

// 실제 공개 날짜: 대시보드 설정이 있으면 그것, 없으면 기본 일정
export const opensDate = (s, settings = {}) => settings[s.id]?.opens_at || s.opensAt || '';

// 공개 날짜를 한국 시간 0시 기준으로 비교
const opensTime = (date) => (date ? new Date(`${date}T00:00:00+09:00`).getTime() : 0);

// 'open'(아이들도 가능) / 'preview'(날짜 전, 관리자만) / 'soon'(날짜 전) / 'locked'(아직 안 만듦)
export function stageStatus(s, { isAdmin = false, now = Date.now(), settings = {} } = {}) {
  if (!s.open || !s.load) return 'locked';
  if (now >= opensTime(opensDate(s, settings))) return 'open';
  return isAdmin ? 'preview' : 'soon';
}

// 예: '10월 19일 공개'
export const opensLabel = (s, settings = {}) => {
  const date = opensDate(s, settings);
  if (!date) return '';
  const [, m, d] = date.split('-').map(Number);
  return `${m}월 ${d}일 공개`;
};
