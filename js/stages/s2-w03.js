// 15회차 (시즌2 '오락실 문' 셋째 회): 게임기 버튼의 영어 (영어 3~4학년군 쉬운 낱말·행동 지시 [4영01-05] [4영02-06], 관련 [4영01-02])
// 방향 낱말 모두 고르기 → 칭찬 말 고르기(RIGHT의 두 뜻) → 빈칸까지 LEFT·RIGHT 횟수 고르기 → (숨은 주문) 넷째 버튼 DOWN
// 진행 캐릭터: 티포 (15~16회차). 조연 집게는 대사 없이 정답 때 눈 깜빡 + '띠링!' 글자
// 무대: 오락실 문 오른쪽 둥근 창 너머 민트색 블록 게임기(버튼 LEFT·START·RIGHT) — stages/index.js의 area: 'arcade'
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (구성문 금지 표현 네 가지 포함).
// 두 쪽으로 읽힐 수 있는 기준은 그림에 표시: 칸은 왼쪽부터 셈(칸 아래 점 개수), 블록은 넷째 칸,
//   왼쪽·오른쪽은 화면을 보는 사람 기준(그림 양옆 ← LEFT, RIGHT →). 영어 낱말은 영상 그래픽처럼 대문자.
// 사실 확인: right에는 '오른쪽'과 '맞는, 옳은' 두 뜻이 있음 (Merriam-Webster https://www.merriam-webster.com/dictionary/right).
//   반대말 짝 START·STOP, LEFT·RIGHT, UP·DOWN. 게임 화면은 가로 7칸, 한 번 누르면 한 칸 움직임(영상 설정).
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';

const CELL = 24;
const SX = 76; // 화면 왼쪽 끝
const SY = 22; // 화면 위 끝
const ROWS = 5;
const ROW_COLORS = ['#FBF6EC', '#F2A93B', '#8ED8C9', '#FBF6EC', '#F2A93B', '#8ED8C9', '#FBF6EC'];
const cx = (col) => SX + (col - 1) * CELL; // col: 1~7 (왼쪽부터)
const cy = (row) => SY + row * CELL;

// 칸 아래 점: 첫째 칸 1개 … 일곱째 칸 7개 (4개씩 두 줄)
const dots = (col) => Array.from({ length: col }, (_, k) => {
  const x = cx(col) + 5 + (k % 4) * 4.7;
  const y = cy(ROWS) + 10 + Math.floor(k / 4) * 5;
  return `<circle cx="${x.toFixed(1)}" cy="${y}" r="1.7" fill="#1A1F33"/>`;
}).join('');

const block = (col, row, cls, color = '#E5658F') =>
  `<rect class="${cls}" x="${cx(col) + 2}" y="${cy(row) + 2}" width="${CELL - 4}" height="${CELL - 4}" rx="3" fill="${color}" stroke="#7A2440" stroke-width="2"/>`;

// 블록 게임기 그림. hole: 맨 아래 줄 빈칸 자리(1~7, 없으면 빈칸 없음)
// 정답 뒤 class 'is-filled'를 붙이면 블록이 빈칸으로 옮겨 간 모습 (css .screen-art .blk-now / .blk-done)
function screenArt(hole, { label }) {
  const bottom = Array.from({ length: 7 }, (_, i) => i + 1).map((col) => (col === hole
    ? `<rect x="${cx(col) + 2}" y="${cy(ROWS - 1) + 2}" width="${CELL - 4}" height="${CELL - 4}" rx="3" fill="none" stroke="#FBF6EC" stroke-width="2" stroke-dasharray="4 3"/>`
    : `<rect x="${cx(col) + 2}" y="${cy(ROWS - 1) + 2}" width="${CELL - 4}" height="${CELL - 4}" rx="3" fill="${ROW_COLORS[col - 1]}" opacity=".85"/>`)).join('');
  const grid = Array.from({ length: 6 }, (_, i) => `<path d="M${cx(i + 2)} ${SY}V${cy(ROWS)}" stroke="#3B4670" stroke-width="1"/>`).join('');
  return `<svg viewBox="0 0 320 250" class="exp-art screen-art" role="img" aria-label="${label}">
  <rect x="60" y="6" width="200" height="238" rx="16" fill="#8ED8C9" stroke="#3E8F80" stroke-width="3"/>
  <rect x="${SX}" y="${SY}" width="${CELL * 7}" height="${CELL * ROWS}" fill="#1C2747"/>
  ${grid}
  <rect x="${cx(4)}" y="${SY}" width="${CELL}" height="${CELL * ROWS}" fill="none" stroke="#F2A93B" stroke-width="2"/>
  ${bottom}
  ${block(4, 0, 'blk-now')}
  ${hole ? block(hole, ROWS - 1, 'blk-done') : ''}
  <rect x="${SX}" y="${cy(ROWS) + 4}" width="${CELL * 7}" height="16" rx="3" fill="#BFEAE1"/>
  ${Array.from({ length: 7 }, (_, i) => dots(i + 1)).join('')}
  <circle cx="112" cy="196" r="13" fill="#F3E6C8" stroke="#6E5A3A" stroke-width="2"/>
  <circle cx="160" cy="196" r="13" fill="#F3E6C8" stroke="#6E5A3A" stroke-width="2"/>
  <circle cx="208" cy="196" r="13" fill="#F2A93B" stroke="#8A5A1A" stroke-width="2"/>
  <g font-size="11" font-weight="700" fill="#1A1F33" text-anchor="middle"><text x="112" y="228">LEFT</text><text x="160" y="228">START</text><text x="208" y="228">RIGHT</text></g>
  <g font-size="12" font-weight="800" fill="#1A1F33" text-anchor="middle"><text x="30" y="84">←</text><text x="30" y="100">LEFT</text><text x="290" y="84">→</text><text x="290" y="100">RIGHT</text></g>
</svg>`;
}

// 라운드 2: 둥근 창 밖 티포가 말을 거는 그림 (말풍선은 창 밖 티포 쪽에서 나옴, 글자 없음)
const TALK_ART = `<svg viewBox="0 0 320 190" class="exp-art" role="img" aria-label="빨간 오락실 문의 둥근 창 너머에 민트색 게임기와 집게. 창 밖 왼쪽 아래 민트색 주전자 티포에게서 물음표 말풍선이 나옴">
  <rect width="320" height="190" fill="#26304F"/>
  <rect x="120" y="0" width="200" height="190" fill="#B8323F" stroke="#5A1520" stroke-width="4"/>
  <circle cx="220" cy="86" r="62" fill="#0F1630" stroke="#C9A24A" stroke-width="6"/>
  <path d="M190 40h60" stroke="#6E7685" stroke-width="4"/><path d="M220 40v16m-8 0l-6 12m22-12l6 12" stroke="#C9CFD8" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="214" cy="60" r="2.5" fill="#F2E27A"/><circle cx="226" cy="60" r="2.5" fill="#F2E27A"/>
  <rect x="192" y="80" width="56" height="58" rx="6" fill="#8ED8C9" stroke="#3E8F80" stroke-width="2"/>
  <rect x="200" y="86" width="40" height="28" fill="#1C2747"/>
  <circle cx="206" cy="126" r="4" fill="#F3E6C8"/><circle cx="220" cy="126" r="4" fill="#F3E6C8"/><circle cx="234" cy="126" r="4" fill="#F2A93B"/>
  <g transform="translate(36 112)">
    <ellipse cx="34" cy="44" rx="32" ry="30" fill="#8ED8C9" stroke="#3E8F80" stroke-width="3"/>
    <path d="M64 38l20-10v8l-16 12z" fill="#8ED8C9" stroke="#3E8F80" stroke-width="3" stroke-linejoin="round"/>
    <rect x="18" y="8" width="32" height="12" rx="4" fill="#1A1F33"/><rect x="28" y="0" width="12" height="10" rx="3" fill="#1A1F33"/>
    <circle cx="26" cy="42" r="3" fill="#1A1F33"/><circle cx="42" cy="42" r="3" fill="#1A1F33"/>
  </g>
  <path d="M92 104c-6-30 16-50 46-50h12c26 0 40 16 40 34s-14 34-40 34h-30l-22 12 6-14c-6-4-10-10-12-16z" fill="#FBF6EC" stroke="#1A1F33" stroke-width="2"/>
  <text x="140" y="100" text-anchor="middle" font-size="30" font-weight="800" fill="#1A1F33">?</text>
</svg>`;

// 숨은 주문: 버튼 네 개 (넷째 버튼 이름은 '?', 정답 뒤 class 'is-labeled'로 DOWN이 보임)
const FOUR_BUTTONS = `<svg viewBox="0 0 320 120" class="exp-art four-buttons" role="img" aria-label="민트색 게임기 버튼 판: LEFT, START, RIGHT 버튼 옆에 이름이 비어 있는 넷째 버튼">
  <rect x="10" y="10" width="300" height="100" rx="16" fill="#8ED8C9" stroke="#3E8F80" stroke-width="3"/>
  <circle cx="64" cy="50" r="16" fill="#F3E6C8" stroke="#6E5A3A" stroke-width="2"/>
  <circle cx="128" cy="50" r="16" fill="#F3E6C8" stroke="#6E5A3A" stroke-width="2"/>
  <circle cx="192" cy="50" r="16" fill="#F2A93B" stroke="#8A5A1A" stroke-width="2"/>
  <circle cx="256" cy="50" r="16" fill="#FBF6EC" stroke="#6E5A3A" stroke-width="2" stroke-dasharray="4 3"/>
  <g font-size="13" font-weight="700" fill="#1A1F33" text-anchor="middle"><text x="64" y="92">LEFT</text><text x="128" y="92">START</text><text x="192" y="92">RIGHT</text>
  <text class="btn-q" x="256" y="92">?</text><text class="btn-new" x="256" y="92">DOWN</text></g>
</svg>`;

// 라운드 3 한 문제: 블록은 넷째 칸, 빈칸 자리마다 LEFT·RIGHT와 횟수 고르기
const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째'];
const R3_STEP = (hole, choices, answer, wrongMsgs, explain) => ({
  kind: 'choice',
  art: screenArt(hole, { label: `블록 게임기 화면: 가로 7칸, 블록은 넷째 칸 위, 맨 아래 줄 ${ORD[hole]} 칸이 빔. 칸 아래에 왼쪽부터 점 1~7개. 왼쪽에 ← LEFT, 오른쪽에 RIGHT →` }),
  artOk: 'is-filled',
  ask: `빈칸이 ${ORD[hole]} 칸이야. 집게에게 뭐라고 할까?`,
  choices,
  answer,
  wrongMsgs,
  explain,
  hints: [
    '빈칸이 블록보다 왼쪽이면 LEFT, 오른쪽이면 RIGHT입니다만.',
    '넷째 칸에서 빈칸까지 한 칸씩 세어 보십시오. 센 수만큼 부르면 됩니다만.',
  ],
});
const OPP = '방향이 반대입니다만. 빈칸이 블록의 어느 쪽에 있는지 보십시오.';
const FAR = '너무 많이 갔습니다만. 넷째 칸에서 한 칸씩 다시 세어 보십시오.';
const SHORT = '덜 갔습니다만. 넷째 칸에서 한 칸씩 다시 세어 보십시오.';

const ROUNDS = [
  {
    who: 'tipo',
    line: '블록을 움직이는 낱말을 찾아야 해. 방향을 알려 주는 낱말은?',
    steps: [{
      kind: 'pick',
      art: screenArt(1, { label: '블록 게임기 화면: 가로 7칸, 블록은 넷째 칸 위, 맨 아래 줄 첫째 칸이 빔. 버튼 LEFT, START, RIGHT. 왼쪽에 ← LEFT, 오른쪽에 RIGHT →' }),
      ask: '방향을 알려 주는 낱말을 모두 골라요.',
      items: [
        ['LEFT', true], ['START', false], ['UP', true], ['STOP', false],
        ['RIGHT', true], ['DOWN', true], ['GOOD', false],
      ],
      msgs: {
        few: '음… 더 있어. 방향 낱말을 다 골라 봐.',
        many: 'Stop. 방향이 아닌 낱말이 섞였어.',
        swap: '음… 방향이 아닌 낱말이 섞였고, 빠진 방향 낱말도 있어.',
      },
      okText: '음… not bad. LEFT·RIGHT는 옆으로, UP·DOWN은 위아래로.',
      hints: [
        '화살표(← → ↑ ↓)로 그릴 수 있는 낱말만 방향이야.',
        'START와 STOP은 시작과 멈춤, GOOD은 칭찬이야. 나머지 넷을 봐.',
      ],
    }],
  },
  {
    who: 'kkam',
    line: '블록이 제자리로 잘 가고 있어. 칭찬하고 싶은데, 집게가 아무 버튼도 누르지 않게 하려면 뭐라고 해야 하는 거지?',
    steps: [{
      kind: 'choice',
      art: TALK_ART,
      ask: '집게가 버튼을 누르지 않을 칭찬 말은?',
      choices: ['RIGHT!', 'GOOD!', 'LEFT!'],
      answer: 1,
      wrongMsg: '그 낱말은 버튼 이름이기도 한 거지. 버튼에 없는 낱말을 찾아 보는 거지.',
      explain: '칭찬은 버튼 이름이 아닌 말로. 푸흡.',
      hints: [
        'RIGHT는 오른쪽이라는 뜻도 있고, 맞아라는 뜻도 있는 거지.',
        '게임기 버튼은 LEFT, START, RIGHT 세 개뿐인 거지.',
      ],
    }],
  },
  {
    who: 'ddal',
    line: '빈칸의 자리가 바뀝니다. 차례대로 알맞은 지시를 고르십시오. 원칙입니다만.',
    steps: [
      R3_STEP(1, ['LEFT 세 번', 'RIGHT 세 번', 'LEFT 두 번'], 0, [null, OPP, SHORT], '넷째 칸에서 왼쪽으로 세 칸, LEFT 세 번입니다만.'),
      R3_STEP(6, ['RIGHT 두 번', 'LEFT 두 번', 'RIGHT 세 번'], 0, [null, OPP, FAR], '넷째 칸에서 오른쪽으로 두 칸, RIGHT 두 번입니다만.'),
      R3_STEP(7, ['RIGHT 세 번', 'RIGHT 네 번', 'LEFT 세 번'], 0, [null, FAR, OPP], '방향과 횟수가 모두 맞습니다. 딸깍, 딸깍. 둥근 창 너머 집게 눈이 깜빡였습니다만. 띠링!'),
    ],
  },
];

// 숨은 주문: 넷째 버튼에 적을 낱말
const BONUS = {
  offer: '블록은 다 넣었어… 게임기에 버튼을 하나 더 달아 볼래?',
  who: 'tipo',
  line: '게임기에 버튼을 하나 더 단다면 어떻게 할까?',
  steps: [{
    kind: 'choice',
    art: FOUR_BUTTONS,
    artOk: 'is-labeled',
    ask: '블록을 아래로 빨리 내리는 버튼에 적을 낱말은?',
    choices: ['UP', 'DOWN', 'STOP'],
    answer: 1,
    wrongMsgs: ['반대 방향이야.', null, '그건 멈추는 낱말이야.'],
    explain: '음… not bad. 이제 버튼이 네 개가 됐네.',
    hints: [
      'UP과 DOWN은 반대말 짝이야.',
      '위는 UP, 아래는…?',
    ],
  }],
};

// 2주 후 복습 퀴즈 (영어: 과학처럼 3지선다, 구성문)
const REVIEW = [
  { q: 'LEFT의 뜻은?', choices: ['왼쪽', '오른쪽', '위'], answer: 0,
    hints: ['화살표 ←를 떠올려 봐.', 'RIGHT의 반대말이야.'] },
  { q: 'START의 반대말은?', choices: ['STOP', 'DOWN', 'GOOD'], answer: 0,
    hints: ['시작의 반대는 멈춤.', 'S로 시작하는 낱말.'] },
  { q: '소문자 right를 대문자로 쓰면?', choices: ['RIGHT', 'LEFT', 'Right'], answer: 0,
    hints: ['대문자는 모든 글자를 크게.', '글자 다섯 개가 모두 큰 글자인 것.'] },
  { q: "'왼쪽으로 가세요'라는 말을 영어로?", choices: ['GO LEFT.', 'GO UP.', 'STOP.'], answer: 0,
    hints: ['GO 뒤에 방향 낱말을 붙여.', '왼쪽은 LEFT.'] },
];

export default {
  id: 's2-w03',
  conceptId: 'eng-word-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표(대표님이 대시보드에서 넣음)
  clue: { id: 's2-w03', hash: 'ac95e3df850d468b0e12315eea1da681ee3a2050db9f07550d4bb45803db71f1', ask: '영상 끝부분, 게임기 화면에 블록으로 쌓인 네 글자는?' },
  stage: {
    episode: '15회차 · 시즌2 셋째 회',
    title: '게임기 버튼의 영어',
    host: 'tipo',
    shuffle: true, // 나열형 문제의 보기를 할 때마다 섞음
    intro: {
      line: '음… 오른쪽 둥근 창 너머 게임기야. 버튼 글자를 읽어야 집게가 움직여.',
      start: '게임기 켜기',
      art: arcadeDoorSvg(2, { label: '빨간 오락실 문과 둥근 창, 문 옆 놋쇠 투입구. 문틀 위 작은 전구 12개 중 두 개가 켜져 있음' }),
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '음… not bad. 버튼 위 영어, 이제 읽을 수 있지?',
      retry: '다시 해 봤네. 경험치는 처음 한 번만. 한 번 더 해도 not bad야.',
      findClue: '영상 끝부분, 게임기 화면에 블록으로 쌓인 네 글자를 넣어 봐.',
      // 단서를 맞힌 뒤: 문틀 위 세 번째 전구가 켜지는 그림 + '띠링!'
      clueFx: { art: arcadeDoorSvg(3, { blink: true, label: '문틀 위 세 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '…문틀 위 세 번째 전구가 켜졌어. 둥근 창 너머 집게 눈도 깜빡였고.' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
