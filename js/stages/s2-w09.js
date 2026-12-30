// 21회차 (시즌2 '오락실 문' 아홉째 회): 모래시계와 마지막 판 (도덕 성실·시간 관리 [4도01-03], 수학 몫과 나머지 [4수01-06] 복습)
// 멈추기 어려운 까닭 3지선다 → 모래시계 안에 몇 판(시간 띠에 한 판씩 놓아 보고 숫자 버튼) → 나무 받침의 두 홈 채우기 3지선다
//   → (숨은 주문) 노래를 들은 선장
// 진행 캐릭터: 티포 (21~22회차). 힌트는 티포가 말하므로 모든 라운드의 힌트를 티포 말투로 적는다
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (지난 회차 암호도). 영상의 암호 장면 그림도 쓰지 않는다.
// 시간 제한 없음: 모래시계는 장식 그림. 아이의 실제 게임 시간을 묻거나 저장하지 않고, 게임을 나무라는 말도 쓰지 않는다.
// 영상의 숫자(15분·4분·세 판·3분)는 본 라운드에 쓰지 않는다 (복습에만)
// 사실 확인
//   모래는 남은 높이와 관계없이 거의 같은 빠르기로 떨어짐: https://people.math.harvard.edu/~knill/pedagogy/hourglass/paper.pdf
//   아깝게 진 판 뒤에 더 하고 싶어짐: https://pmc.ncbi.nlm.nih.gov/articles/PMC5445157/
//   오디세우스와 돛대: https://www.thecollector.com/odysseus-tied-himself-sirens/  https://en.wikipedia.org/wiki/Ulysses_pact
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';
import { charNested } from '../characters.js';

const INK = '#1A1F33';
const PAPER = '#FBF6EC';
const WOOD = '#C9A574';
const DARK_WOOD = '#7A5A2E';
const SAND = '#EBCB8B';
const MINT = '#8ED8C9';
const AMBER = '#F2A93B';

const svg = (label, body, h = 150) => `<svg viewBox="0 0 320 ${h}" class="exp-art promise-art" role="img" aria-label="${label}">${body}</svg>`;
const txt = (x, y, t, { fill = INK, size = 15, cls = '' } = {}) => `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;

// 모래시계 (가운데 x, 위 y, 높이 h). top·bottom: 위아래 유리에 남은 모래의 양 0~1, flow: 모래 줄기
function hourglass(x, y, h, { top = 0, bottom = 1, flow = false } = {}) {
  const w = h * 0.3; const g = h * 0.08; const mid = y + h / 2; const half = h / 2 - g;
  const f = (v) => Number(v.toFixed(1));
  const tw = w * top; const bh = half * 0.62 * bottom;
  return `<path d="M${f(x - w)} ${f(y + g)}L${f(x - 3)} ${f(mid)}L${f(x - w)} ${f(y + h - g)}H${f(x + w)}L${f(x + 3)} ${f(mid)}L${f(x + w)} ${f(y + g)}Z" fill="#E4EEF2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  ${top ? `<path d="M${f(x - tw + 3)} ${f(mid - half * top)}H${f(x + tw - 3)}L${f(x + 1)} ${f(mid - 1)}H${f(x - 1)}Z" fill="${SAND}"/>` : ''}
  ${bottom ? `<path d="M${f(x - w + 5)} ${f(y + h - g - 1)}L${f(x)} ${f(y + h - g - bh)}L${f(x + w - 5)} ${f(y + h - g - 1)}Z" fill="${SAND}"/>` : ''}
  ${flow ? `<path d="M${f(x)} ${f(mid - 2)}V${f(y + h - g - bh)}" stroke="${SAND}" stroke-width="3"/>` : ''}
  ${[y, y + h - g].map((v) => `<rect x="${f(x - w - 6)}" y="${f(v)}" width="${f(2 * w + 12)}" height="${f(g)}" rx="3" fill="${WOOD}" stroke="${INK}" stroke-width="2.5"/>`).join('')}`;
}

// ---------- 들어가기: 경품 교환소 창구 위 모래시계와 메모 (글자 없음) ----------
const INTRO_ART = svg('밤의 경품 교환소 창구. 모래가 다 떨어진 모래시계와 메모 한 장이 놓여 있고, 옆에 티포가 서 있음',
  `<rect width="320" height="200" rx="10" fill="#26304F"/>
  ${[34, 62].map((y) => `<path d="M20 ${y}h196" stroke="${DARK_WOOD}" stroke-width="6" stroke-linecap="round"/>`).join('')}
  <rect y="150" width="320" height="50" fill="${WOOD}"/><path d="M0 150h320" stroke="${INK}" stroke-width="3"/>
  ${hourglass(66, 76, 78)}
  <path d="M112 146l12-34h64l12 34z" fill="${PAPER}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M130 120h48M127 128h56M124 136h42" stroke="#8A93B5" stroke-width="2.5" stroke-linecap="round"/>
  ${charNested('tipo', 224, 66, 88)}`, 200);

// ---------- 라운드 1: 멈추기 어려운 까닭 ----------
const bg = (h, fill = '#EADFC3') => `<rect width="320" height="${h}" rx="10" fill="${fill}"/>`;
const SAND_ART = svg('위쪽 유리에 모래가 조금 남은 모래시계', `${bg(150)}${hourglass(160, 12, 126, { top: 0.28, bottom: 0.9, flow: true })}`);
// 칸 8개를 다 채우면 이기는 판. on: 채운 칸 수
const lane = (x, on, label) => `<rect x="${x}" y="24" width="136" height="72" rx="8" fill="#1C2747"/>${Array.from({ length: 8 }, (_, i) =>
  `<rect x="${x + 10 + (i % 4) * 30}" y="${34 + Math.floor(i / 4) * 28}" width="26" height="22" rx="4" fill="${i < on ? MINT : 'none'}" stroke="${i < on ? MINT : '#8A93B5'}" stroke-width="2" ${i < on ? '' : 'stroke-dasharray="4 3"'}/>`).join('')}${txt(x + 68, 118, label, { size: 14 })}`;
const LOSS_ART = svg('칸 여덟 개를 채우는 판 두 개. 하나는 한 칸만 채웠고, 하나는 일곱 칸을 채움', `${bg(130)}${lane(16, 1, '크게 진 판')}${lane(168, 7, '한 칸 모자란 판')}`, 130);
const page = (x) => `<rect x="${x}" y="36" width="62" height="58" rx="8" fill="#1C2747" stroke="${INK}" stroke-width="2.5"/><circle cx="${x + 31}" cy="65" r="13" fill="${MINT}"/>`;
const BOOK_ART = svg('펼친 그림책 한 권',
  `${bg(130)}<g class="before"><path d="M160 38q-34-16-74-6v66q40-10 74 6q34-16 74-6V32q-40-10-74 6z" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M160 38v66" stroke="${INK}" stroke-width="3"/>
  <circle cx="122" cy="62" r="13" fill="${AMBER}"/><path d="M182 58h34M182 70h34M182 82h22" stroke="#8A93B5" stroke-width="3" stroke-linecap="round"/></g>
  <g class="after">${[18, 112, 206].map(page).join('')}<path d="M84 65h22M178 65h22M272 65h26" stroke="${INK}" stroke-width="4"/><path d="M100 58l8 7-8 7M194 58l8 7-8 7M292 58l8 7-8 7" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${txt(160, 116, '한 판 → 다음 판 → 다음 판', { size: 14 })}</g>`, 130);
const WHY = (extra) => ({
  kind: 'choice', explain: 'Not bad. 쉬이익—', noLaugh: true,
  wrongMsg: '메모를 쓴 날, 옛 주인에게 무슨 일이 있었는지 떠올려 봐.',
  ...extra,
});
const WHY_HINT = '시간을 재는 물건은 똑같은데, 마음이 느끼는 시간이 달라져.';

// ---------- 라운드 2: 모래시계 안에 몇 판 (engine의 시간 띠 strip) ----------
const FIT = (extra) => ({
  kind: 'fill',
  okText: '딸깍. 넘치지 않았습니다만.',
  noLaugh: true,
  msgs: { big: '너무 많습니다만.', small: '모자랍니다만.' },
  ...extra,
});
const FIT_HINT = '한 판씩 더하다가, 모래시계 시간을 넘기 바로 앞에서 멈춰.';

// ---------- 라운드 3: 나무 받침의 두 홈 ----------
const WHEN = ['그만하고|싶어지면', '이길 때까지|하고 나면', '두 판이|끝나면'];
const WHAT = ['꾹 참는다', '게임기를 끄고|책상을 정리한다', '조금 더|고민한다'];
const flat = (t) => t.replace('|', ' ');
const SLOT = { when: 26, what: 166 };
const piece = (side, t, { out = false } = {}) => {
  const lines = t.split('|'); const x = SLOT[side]; const y = out ? 8 : 74;
  return `<g ${out ? `transform="rotate(${side === 'when' ? -5 : 5} ${x + 64} ${y + 28})"` : ''}><rect x="${x}" y="${y}" width="128" height="56" rx="5" fill="${out ? '#D8CDB4' : '#F6DDA6'}" stroke="${INK}" stroke-width="2.5"/>${lines.map((l, i) => txt(x + 64, y + (lines.length > 1 ? 24 : 34) + i * 20, l, { size: 15 })).join('')}</g>`;
};
// 받침: 왼쪽 '언제', 오른쪽 '무엇을' 홈
const board = (label, inner) => svg(label, `${bg(178, '#26304F')}<rect x="10" y="66" width="300" height="100" rx="10" fill="${WOOD}" stroke="${INK}" stroke-width="3"/>
  ${[['when', '언제'], ['what', '무엇을']].map(([k, t]) => `<rect x="${SLOT[k] - 3}" y="71" width="134" height="62" rx="6" fill="#5C421F" stroke="${INK}" stroke-width="2.5"/>${txt(SLOT[k] + 64, 155, t, { size: 16 })}`).join('')}${inner}`, 178);
const after = (x) => `<g class="after">${x}</g>`;
const RIGHT = { when: piece('when', WHEN[2]), what: piece('what', WHAT[1]) };
const SLOTS = (side, list, answer, base, extra) => ({
  kind: 'choice',
  art: board(`나무 받침. ${side === 'when' ? '두 홈이 모두 비어 있음' : "왼쪽 '언제' 홈은 찼고 오른쪽 '무엇을' 홈은 비어 있음"}`, base + after(RIGHT[side])),
  artOk: 'is-lit',
  // 틀린 조각은 홈에 들어가지 않고 위로 밀려 나온 모습
  wrongArts: list.map((t, i) => (i === answer ? '' : board(`'${flat(t)}' 조각이 홈에서 밀려 나옴`, base + piece(side, t, { out: true }) + after(RIGHT[side])))),
  choices: list.map(flat),
  answer,
  ...extra,
});
const PROMISE = (extra) => ({
  explain: 'Nice plan. 쉬이익—', noLaugh: true,
  wrongMsg: '그때가 언제인지 눈으로 알 수 있는지, 바로 몸을 움직일 수 있는 일인지 봐.',
  ...extra,
});
const PROMISE_HINT = '좋은 약속에는 멈출 때와 그다음 할 일이 둘 다 있어.';

const ROUNDS = [
  {
    who: 'tipo',
    line: "이유를 알아야 방법도 찾지. Let's see.",
    steps: [
      WHY({
        art: SAND_ART,
        ask: '모래시계의 모래는 위에 조금 남았을 때 어떻게 떨어질까?',
        choices: ['훨씬 느리게', '거의 같은 빠르기로', '훨씬 빠르게'], answer: 1,
        wrongMsg: '모래 줄기가 굵어지거나 가늘어지는지 떠올려 봐.',
        hints: [WHY_HINT, '물이 아니라 모래야.'],
      }),
      WHY({
        art: LOSS_ART,
        ask: '어느 쪽이 한 판 더 하고 싶은 마음이 클까?',
        choices: ['시작하자마자 크게 진 판', '한 칸이 모자라서 진 판', '두 판이 똑같다'], answer: 1,
        hints: [WHY_HINT, '거의 다 된 것 같은 쪽을 골라 봐.'],
      }),
      WHY({
        art: BOOK_ART, artOk: 'is-lit',
        ask: "게임이 '마지막 쪽이 없는 그림책' 같은 이유는?",
        choices: ['그림이 많아서', '한 판이 끝나도 바로 다음 판이 있어서', '화면이 밝아서'], answer: 1,
        hints: [WHY_HINT, '책을 덮는 때와 게임을 끄는 때를 떠올려 봐.'],
      }),
    ],
  },
  {
    who: 'ddal',
    line: '끝까지 할 수 있는 판만 세어 주십시오. 넘치면 안 됩니다만.',
    steps: [
      FIT({
        strip: { total: 10, per: 3 },
        ask: '모래시계 10분, 한 판 3분입니다. 끝까지 할 수 있는 판은 몇 판?', answer: 3,
        eq: '□판', eqLabel: '끝까지 할 수 있는 판 수',
        hints: [FIT_HINT, '3, 6, 9, 12야.'],
      }),
      FIT({
        strip: { total: 20, per: 6 },
        ask: '모래시계 20분, 한 판 6분입니다. 끝까지 할 수 있는 판을 모두 하면 몇 분이 남을까요?', answer: 2,
        eq: '남는 시간 □분', eqLabel: '남는 시간',
        hints: [FIT_HINT, '6, 12, 18까지 놓아 봐.'],
      }),
      FIT({
        strip: { total: 14, per: 5, placed: 2 },
        ask: '모래시계 14분, 한 판 5분입니다. 지금 두 판을 끝냈습니다. 한 판을 더 하면 모래시계보다 몇 분을 넘길까요?', answer: 1,
        okText: '딸깍. 정확합니다만.', // 시간을 넘긴 문제라 '넘치지 않았다'고 말하지 않음
        eq: '넘긴 시간 □분', eqLabel: '넘긴 시간',
        hints: [FIT_HINT, '세 판이면 몇 분인지 구한 뒤, 14를 빼 봐.'],
      }),
    ],
  },
  {
    who: 'tipo',
    line: '언제와 무엇을, 두 홈이 다 차야 해. Ready?',
    steps: [
      PROMISE(SLOTS('when', WHEN, 2, '', {
        ask: "왼쪽 '언제' 홈에 넣을 조각은?",
        hints: [PROMISE_HINT, '기분이 바뀌어도 달라지지 않는 때를 골라.'],
      })),
      PROMISE(SLOTS('what', WHAT, 1, RIGHT.when, {
        ask: "오른쪽 '무엇을' 홈에 넣을 조각은?",
        hints: [PROMISE_HINT, '손과 발이 움직이는 일을 찾아.'],
      })),
      PROMISE({
        kind: 'choice',
        art: board("두 홈이 다 찬 나무 받침: '두 판이 끝나면', '게임기를 끄고 책상을 정리한다'", RIGHT.when + RIGHT.what),
        ask: '어제는 약속을 못 지켰어. 오늘 할 일로 알맞은 것은?',
        choices: ['약속을 버린다', '까닭을 찾아 방법을 바꾼다', '아무에게도 말하지 않고 잊는다'], answer: 1,
        hints: [PROMISE_HINT, '음식이 짤 때 요리사가 어떻게 하는지 떠올려 봐.'],
      }),
    ],
  },
];

// ---------- 숨은 주문: 노래를 들은 선장 (사람은 그리지 않고 배와 돛대만) ----------
const SHIP_ART = svg('잔잔한 바다 위의 옛날 배. 돛대가 높이 서 있음',
  `${bg(160, '#26304F')}<path d="M0 124q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0V150q0 10-10 10H10q-10 0-10-10z" fill="#3B57A6"/>
  <path d="M82 104h150q-8 32-34 32H116q-26 0-34-32z" fill="${DARK_WOOD}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M156 104V18" stroke="${WOOD}" stroke-width="8" stroke-linecap="round"/><path d="M104 32h104q-10 26 0 48H104q10-22 0-48z" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <g class="after"><path d="M150 86l13 4M150 92l13 4M150 98l13 4" stroke="${SAND}" stroke-width="3.5" stroke-linecap="round"/>
  <g fill="none" stroke="#E5658F" stroke-width="3" stroke-linecap="round"><path d="M250 58q8-8 16 0t16 0 16 0M250 74q8-8 16 0t16 0 16 0"/></g></g>`, 160);
const BONUS = {
  offer: '노래를 들은 선장 이야기가 하나 있어. 여기서 멈춰도 not bad.',
  who: 'tipo',
  line: '노래를 들으면 마음이 흔들릴 걸 아는 선장이 있어. 할 일을 언제 골라 둬야 할까?',
  steps: [{
    kind: 'choice',
    art: SHIP_ART, artOk: 'is-lit',
    ask: '선장은 할 일을 언제 골라 둬야 할까?',
    choices: ['노래가 들리기 전에', '노래가 들리는 동안', '노래가 끝난 뒤에'], answer: 0,
    wrongMsg: '마음이 잔잔한 때가 언제인지 생각해 봐.',
    explain: 'Wow. 좋은 선장이 되겠는데. 쉬이익—',
    noLaugh: true,
    hints: ['흔들리는 동안에는 좋은 방법을 고르기 어려워.', '선장은 바다에 들어서면서 벌써 돛대에 묶여 있었어.'],
    after: { text: '오디세우스는 풀어 달라고 하면 더 단단히 묶으라는 말까지 해 두었다.' },
  }],
};

// 2주 후 복습 퀴즈 (도덕: 3지선다 4개, 구성문)
const REVIEW = [
  { q: '재미있는 게임을 하면 시간이 어떻게 느껴질까?', choices: ['금방 지나간다', '아주 천천히 간다', '멈춘다'], answer: 0,
    hints: ['게임에 푹 빠졌던 때를 떠올려 봐.', '창밖이 벌써 어두워진 적이 있지?'] },
  { q: '게임을 멈추기 좋은 때는?', choices: ['판 도중', '하던 판이 끝났을 때', '이길 때까지 계속'], answer: 1,
    hints: ['그림책은 마지막 쪽에서 덮어.', '하던 판이 끊기면 더 하고 싶어져.'] },
  { q: '모래시계 15분, 한 판 4분일 때 끝까지 할 수 있는 판은?', choices: ['2판', '3판', '4판'], answer: 1,
    hints: ['4분씩 더해 봐.', '16분이면 넘쳐.'] },
  { q: "'세 판이 끝나면' 뒤에 붙일 말로 가장 알맞은 것은?", choices: ['꾹 참는다', '게임기를 끄고 물을 마신다', '다시 생각한다'], answer: 1,
    hints: ['바로 할 수 있는 일을 찾아.', '몸을 움직이는 일이야.'] },
];

export default {
  id: 's2-w09',
  conceptId: 'eth-selfrule-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표
  clue: { id: 's2-w09', hash: 'cfc02787116c3f0b6f0c6448ac484a38b2998f4e1e9aaf9aad7af5951f4c9ae4', ask: '창구 서랍 바닥에 적힌 네 글자는?' },
  stage: {
    episode: '21회차 · 시즌2 아홉째 회',
    title: '모래시계와 마지막 판',
    host: 'tipo',
    shuffle: true, // 3지선다 보기를 할 때마다 섞음
    intro: {
      line: '옛 주인이 게임을 못 멈춘 날의 메모를 찾았어. 이번에는 끝까지 지켜 보자.',
      start: '서랍 열어 보기',
      art: INTRO_ART,
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '두 홈이 다 찼어. 이제 게임 화면을 닫고, 물 한 잔 어때?',
      findClue: '영상 속 서랍 바닥에 적힌 네 글자를 적어 봐.',
      bye: '오늘은 여기까지', // 가장 큰 단추 (휴게소로 돌아감)
      // 단서를 맞힌 뒤: 문틀 위 아홉 번째 전구가 켜지는 그림 + '띠링!'(집게)
      clueFx: { art: arcadeDoorSvg(9, { blink: true, label: '문틀 위 아홉 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '문틀 위 아홉 번째 전구가 켜졌어. 이제 세 개 남았네.' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
