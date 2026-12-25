// 18회차 (시즌2 '오락실 문' 여섯째 회, 중간 미션): 점수의 규칙과 경품 교환소 (수학 변화와 관계 [4수02-01])
// 불빛 판의 다음 칸 수(숫자 버튼) → 점수판의 다음 점수·규칙 3지선다 → 점수와 동전 교환표 빈칸 → (숨은 주문) 종이 접기
// 진행 캐릭터: 자판남 (17~18회차). 무대: 오락실 문 왼쪽 벽 높은 곳의 긴 판(8칸, 왼쪽부터 켜짐), 투입구 오른쪽 벽의 크림색 셔터 = 경품 교환소
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (지난 회차 암호도). 영상의 암호 장면 그림도 쓰지 않는다.
// 이 회차에는 발판을 그리지 않는다. 그리게 되면 네 개를 꼭 십자(+) 자리에 둔다.
// 수의 줄은 처음 몇 개만으로는 다음 수가 하나로 정해지지 않으므로, 들어가기와 문제에서 '늘 같은 방법으로 바뀐다'(같은 수 더하기·빼기·곱하기)를 알려 준다.
// 사실 확인: 2002년 1월 미국 고등학생 브리트니 갈리반이 종이를 열두 번 반으로 접음
//   https://www.sciencenews.org/article/folding-paper-half-twelve-times
//   https://guinnessworldrecords.com/world-records/494571-most-times-to-fold-a-piece-of-paper
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';
import { charNested } from '../characters.js';

const ORDER = ['첫째', '둘째', '셋째', '넷째'];
const CELL_OFF = '#2C3A66';
const CELL_ON = '#F2A93B';

// 긴 판 하나: 칸 8개, 왼쪽부터 lit개 켜짐. ans면 정답 뒤에 켜질 칸 (css .panel-art .ans)
const board = (x, y, w, lit, ans = 0) => {
  const step = (w - 10) / 8;
  return `<rect x="${x}" y="${y}" width="${w}" height="30" rx="6" fill="#1C2747" stroke="#8A7650" stroke-width="3"/>${
    Array.from({ length: 8 }, (_, i) => `<rect class="${i < ans ? 'ans' : ''}" x="${(x + 6 + i * step).toFixed(1)}" y="${y + 6}" width="${(step - 3).toFixed(1)}" height="18" rx="3" fill="${i < lit ? CELL_ON : CELL_OFF}"/>`).join('')}`;
};

// 라운드 1: 판이 바뀌는 차례. 마지막 판은 물음표, 맞히면 그 수만큼 켜짐
const panelArt = (seen, answer) => `<svg viewBox="0 0 320 176" class="exp-art panel-art" role="img" aria-label="칸 여덟 개짜리 긴 판이 바뀌는 차례. ${seen.map((n, i) => `${ORDER[i]} 판은 ${n}칸 켜짐`).join(', ')}. 넷째 판은 물음표">
  <rect width="320" height="176" rx="10" fill="#EADFC3"/>
  ${[...seen, 0].map((n, i) => {
    const y = 10 + i * 41;
    return `<text x="14" y="${y + 21}" font-size="16" font-weight="700" fill="#1A1F33">${ORDER[i]}</text>${board(56, y, 252, n, i === 3 ? answer : 0)}`;
  }).join('')}
  <text class="ask-mark" x="182" y="155" text-anchor="middle" font-size="20" font-weight="700" fill="#FBF6EC">?</text>
</svg>`;

// 라운드 2: 점수판의 불빛 숫자 한 줄
const scoreArt = (nums) => `<svg viewBox="0 0 320 64" class="exp-art panel-art" role="img" aria-label="점수판의 불빛 숫자: ${nums.join(', ')}">
  <rect x="3" y="3" width="314" height="58" rx="8" fill="#1C2747" stroke="#8A7650" stroke-width="4"/>
  ${nums.map((n, i) => `<text x="${(12 + (296 / nums.length) * (i + 0.5)).toFixed(1)}" y="41" text-anchor="middle" font-size="27" font-weight="700" fill="${n === '?' ? '#8ED8C9' : CELL_ON}">${n}</text>`).join('')}
</svg>`;

// 라운드 3 마지막: 벽과 같은 크림색 셔터. 맞히면 위로 올라가고 낮은 창구와 빈 선반이 보임 (css .shutter-art .slats)
const SHUTTER = `<svg viewBox="0 0 320 130" class="exp-art panel-art shutter-art" role="img" aria-label="벽과 같은 크림색 셔터. 가느다란 가로줄이 촘촘하고 손잡이와 열쇠 구멍이 없음">
  <defs><clipPath id="s2w06-gate"><rect x="60" y="14" width="200" height="104"/></clipPath></defs>
  <rect width="320" height="130" rx="8" fill="#EADFC3"/>
  <g clip-path="url(#s2w06-gate)">
    <rect x="60" y="14" width="200" height="104" fill="#33427A"/>
    <path d="M76 38h168M76 58h168M76 78h168" stroke="#8A6A33" stroke-width="5"/>
    <rect x="60" y="92" width="200" height="26" fill="#B98A4A" stroke="#1C2747" stroke-width="2"/>
    <g class="slats"><rect x="60" y="14" width="200" height="104" fill="#EADFC3"/>
      <path d="${Array.from({ length: 12 }, (_, i) => `M60 ${22 + i * 8}h200`).join('')}" stroke="#BFAF8A" stroke-width="1.5"/></g>
  </g>
  <rect x="60" y="14" width="200" height="104" fill="none" stroke="#1C2747" stroke-width="3"/>
</svg>`;

const INTRO_ART = `<svg viewBox="0 0 320 180" class="exp-art panel-art" role="img" aria-label="벽 높은 곳의 긴 판 여덟 칸 가운데 왼쪽 첫 칸에 불이 켜져 있고, 규리사와 티포가 아래에 서 있음">
  <rect width="320" height="180" rx="10" fill="#EADFC3"/><path d="M0 150h320v20a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10z" fill="#7E9BA0"/>
  ${board(34, 14, 252, 1)}
  ${charNested('kkam', 88, 72, 68)}${charNested('tipo', 168, 72, 68)}
</svg>`;

// ---------- 라운드 1: 불빛 판 ----------
const LIGHTS = (seen, answer, split) => ({
  kind: 'fill',
  art: panelArt(seen, answer),
  artOk: 'is-lit',
  ask: '불빛은 늘 같은 방법으로 바뀌어요. 넷째 판에는 몇 칸이 켜질까요?',
  eq: '넷째 판 □칸',
  eqLabel: '넷째 판에 켜지는 칸 수',
  answer,
  okText: '푸흡. 판이 맞다고 깜빡이는 거지.',
  noLaugh: true,
  msgs: { big: '음… 너무 많은 거지.', small: '음… 조금 모자란 거지.' },
  hints: ['불빛은 늘 같은 방법으로 바뀝니다. 이웃한 두 판에서 몇 칸이 달라졌는지 세어 보십시오.', split],
});

// ---------- 라운드 2: 점수판 ----------
const SCORE = (nums, extra) => ({
  kind: 'choice',
  art: scoreArt(nums),
  ask: '점수는 늘 같은 방법으로 바뀌어요. 다음 점수는 몇 점일까요?',
  explain: '음… not bad. 쉬이익—',
  noLaugh: true,
  ...extra,
});
const SCORE_HINT = '처음 두 수만으로는 규칙을 알 수 없습니다. 셋째 수에서도 맞는지 확인하십시오.';
const BIG = '음… 너무 커.';
const SMALL = '음… 너무 작아.';

// ---------- 라운드 3: 교환표 ----------
const EXCHANGE = (extra) => ({
  kind: 'table',
  okText: '딸깍, 딸깍. 동전이 나왔습니다만.',
  noLaugh: true,
  msgs: { big: '너무 많습니다만.', small: '모자랍니다만.' },
  ...extra,
});

const ROUNDS = [
  {
    who: 'kkam',
    line: '판에 켜진 칸을 차례로 세어 봐. 다음 판에는 몇 칸이 켜지는지 누르면 되는 거지.',
    steps: [
      LIGHTS([1, 3, 5], 7, '첫째에서 둘째로 두 칸, 둘째에서 셋째로도 두 칸 늘었습니다.'),
      LIGHTS([1, 2, 4], 8, '둘째는 첫째의 두 배, 셋째는 둘째의 두 배입니다.'),
      LIGHTS([8, 6, 4], 2, '두 칸씩 꺼지고 있습니다.'),
    ],
  },
  {
    who: 'tipo',
    line: '점수판이야. 더해 가는 줄도 있고 곱해 가는 줄도 있어. Look, 다음 점수를 골라 봐.',
    steps: [
      SCORE([5, 10, 15, 20, '?'], {
        choices: ['25', '30', '40'], answer: 0, wrongMsgs: ['', BIG, BIG],
        hints: [SCORE_HINT, '5에서 10, 10에서 15는 얼마씩 늘었습니까?'],
      }),
      SCORE([3, 6, 12, 24, '?'], {
        choices: ['27', '36', '48'], answer: 2, wrongMsgs: [SMALL, SMALL, ''],
        hints: [SCORE_HINT, '3의 두 배는 6, 6의 두 배는 12입니다.'],
      }),
      SCORE([2, 6, 18, 54], {
        ask: '이 점수는 어떤 규칙으로 바뀔까요?',
        choices: ['네 점씩 더하기', '두 배씩 곱하기', '세 배씩 곱하기'], answer: 2,
        wrongMsg: '음… 둘째에서 셋째로 갈 때도 맞는지 확인해 봐.',
        hints: [SCORE_HINT, '6은 2의 몇 배입니까? 18은 6의 몇 배입니까?'],
      }),
    ],
  },
  {
    who: 'ddal',
    line: '점수를 동전으로 바꿔 주는 교환표입니다. 빈칸을 채워 주십시오.',
    steps: [
      EXCHANGE({
        ask: '표 가. ㉠과 ㉡에 들어갈 수는 얼마일까요?',
        grid: [['점수', '100점', '200점', '300점', '500점', '㉡점'], ['동전', '1개', '2개', '3개', '㉠개', '8개']],
        cols: [{ label: '㉠', unit: '개', answer: 5 }, { label: '㉡', unit: '점', answer: 800 }],
        hints: ['점수가 늘 때 동전이 몇 개 느는지 보면 됩니다만. 이 표는 중간에 건너뛴 점수가 있습니다.', '표 가는 100점마다 한 개씩입니다.'],
      }),
      EXCHANGE({
        art: SHUTTER,
        artOk: 'is-raised',
        ask: '표 나. ㉠에 들어갈 수는 얼마일까요?',
        grid: [['점수', '50점', '100점', '150점', '200점'], ['동전', '2개', '4개', '6개', '㉠개']],
        cols: [{ label: '㉠', unit: '개', answer: 8 }],
        hints: ['점수가 한 번 늘 때 동전이 몇 개 느는지 보면 됩니다만.', '표 나는 50점마다 두 개씩입니다.'],
      }),
    ],
  },
];

const BONUS = {
  offer: '셔터는 올라갔습니다만..... 종이로 하나만 더 보시겠습니까?',
  who: 'tipo',
  line: '종이를 반으로 접을 때마다 겹이 두 배가 돼. 한 번 접으면 두 겹, 두 번 접으면 네 겹.',
  steps: [{
    kind: 'choice',
    ask: '종이의 겹처럼 커지는 줄은 어느 것일까요?',
    choices: ['2, 4, 6, 8', '2, 4, 7, 11', '2, 4, 8, 16'],
    answer: 2,
    wrongMsg: '처음 두 수는 모두 같아. 셋째 수부터 살펴봐.',
    explain: 'Wow. 그래서 종이는 금세 두꺼워져. 쉬이익— 2002년 미국 고등학생 브리트니 갈리반은 아주 긴 종이를 열두 번이나 반으로 접었어.',
    noLaugh: true,
    hints: ['두 배는 같은 수를 두 번 더한 것입니다.', '네 겹을 반으로 접으면 네 겹이 두 번 겹칩니다.'],
  }],
};

// 2주 후 복습 퀴즈 (수학: 숫자 답 4개, 구성문)
const REVIEW = [
  { q: '같은 방법으로 바뀌는 수예요. 2, 4, 8, 16 다음 수는?', answer: 32, unit: '',
    hints: ['늘 같은 수를 곱합니다.', '16의 두 배입니다.'] },
  { q: '같은 방법으로 바뀌는 수예요. 4, 8, 12, 16 다음 수는?', answer: 20, unit: '',
    hints: ['늘 같은 수를 더합니다.', '4씩 늘어납니다.'] },
  { q: '100점마다 동전 한 개로 바꿔 줘요. 700점이면 동전 몇 개?', answer: 7, unit: '개',
    hints: ['100점마다 한 개입니다.', '700에는 100이 몇 번 들어갑니까?'] },
  { q: '종이를 반으로 네 번 접으면 몇 겹?', answer: 16, unit: '겹',
    hints: ['접을 때마다 두 배입니다.', '세 번 접으면 여덟 겹입니다.'] },
];

export default {
  id: 's2-w06',
  conceptId: 'math-pattern-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표
  clue: { id: 's2-w06', hash: '668ef466676f41ffcfa9db8c32bb78c137b0f844efa64b41e03e0eea89ac30a0', ask: '경품 교환소 창구 위에 불빛으로 나타난 네 글자는?' },
  stage: {
    episode: '18회차 · 시즌2 여섯째 회 · 중간 미션',
    title: '점수의 규칙과 경품 교환소',
    host: 'ddal',
    shuffle: true, // 3지선다 보기를 할 때마다 섞음 (판과 표의 차례는 그대로)
    intro: {
      line: '높은 판에 불빛이 켜졌습니다. 불빛은 늘 같은 방법으로 바뀝니다. 같은 수를 더하거나, 빼거나, 곱합니다. 방법을 찾으면 셔터가 열립니다만.',
      start: '불빛 세러 가기',
      art: INTRO_ART,
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '셔터가 끝까지 올라갔습니다. 규칙을 찾은 덕분입니다만. 딸깍, 딸깍.',
      findClue: '영상 속 경품 교환소에서 불빛으로 나타난 네 글자를 적어 주십시오.',
      // 단서를 맞힌 뒤: 문틀 위 여섯 번째 전구가 켜지는 그림 + '띠링!'(집게)
      clueFx: { art: arcadeDoorSvg(6, { blink: true, label: '문틀 위 여섯 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '문틀 위 여섯 번째 전구가 켜졌습니다. 열두 개 가운데 절반입니다. 둥근 창 너머 집게 눈도 깜빡였습니다만.....' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
