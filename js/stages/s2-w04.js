// 16회차 (시즌2 '오락실 문' 넷째 회): 점으로 그린 얼굴 (미술 3~4학년군 조형 요소 탐색과 활용 [4미02-03], 관련 [4미02-05])
// 얼굴로 보이는 칸 그림 모두 고르기 → 칸 수로 넓이 견주기 → 본보기 따라 칸 켜기(새 형태 draw) → (숨은 주문) 칸이 많을수록 매끄러운 동그라미
// 진행 캐릭터: 티포 (15~16회차). 무대: 1층 복도, 오락실 문 맞은편 벽 앞의 크림색 오락기(9×9 칸 화면·누름판)
// 칸 좌표는 (행, 열), 1~9, 위→아래·왼→오. 동그란 테두리 24칸·눈·입 자리는 영상(제작 패키지 1장 '화면 그림 설정')과 같음.
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (구성문 금지 표현 네 가지 포함).
// 사실 확인: 점이 이어지면 선, 선이 모이면 면(미술 조형 요소). pixel = pix(그림) + element(요소)
//   (https://www.etymonline.com/index.php?term=pixel). 얼굴이 아닌 것에서 얼굴을 보는 일(파레이돌리아)
//   (https://www.sydney.edu.au/news-opinion/news/2021/07/07/man-in-moon-why-our-brains-see-human-faces-everywhere-face-pareidolia.html).
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';

// 동그란 테두리 24칸: 1행 4~6 / 2행 2·3·7·8 / 3행 2·8 / 4~6행 1·9 / 7행 2·8 / 8행 2·3·7·8 / 9행 4~6
const RING = [
  [1, 4], [1, 5], [1, 6], [2, 2], [2, 3], [2, 7], [2, 8], [3, 2], [3, 8],
  [4, 1], [4, 9], [5, 1], [5, 9], [6, 1], [6, 9],
  [7, 2], [7, 8], [8, 2], [8, 3], [8, 7], [8, 8], [9, 4], [9, 5], [9, 6],
];
const EYES = [[3, 4], [3, 6]];
const MOUTH1 = [[6, 5]];
const FLAT = [[6, 3], [6, 4], [6, 5], [6, 6], [6, 7]];
const SMILE = [[5, 3], [5, 7], [6, 4], [6, 5], [6, 6]];
const FROWN = [[6, 4], [6, 5], [6, 6], [7, 3], [7, 7]];
const HEART = [[4, 3], [4, 4], [4, 6], [4, 7], [5, 3], [5, 4], [5, 5], [5, 6], [5, 7], [6, 4], [6, 5], [6, 6], [7, 5]];

// n×n 칸 화면 그림: 켜진 칸은 주황, 꺼진 칸은 어두운 남색
function gridSvg(lit, { n = 9, label, cls = '' }) {
  const C = 10;
  const on = new Set(lit.map(([r, c]) => `${r},${c}`));
  let cells = '';
  for (let r = 1; r <= n; r += 1) {
    for (let c = 1; c <= n; c += 1) {
      const isOn = on.has(`${r},${c}`);
      cells += `<rect x="${(c - 1) * C + 1}" y="${(r - 1) * C + 1}" width="${C - 2}" height="${C - 2}" rx="1.5" fill="${isOn ? '#F2A93B' : '#2C3A66'}"/>`;
    }
  }
  return `<svg viewBox="0 0 ${n * C} ${n * C}" class="exp-art dot-grid ${cls}" role="img" aria-label="${label}"><rect width="${n * C}" height="${n * C}" fill="#1C2747"/>${cells}</svg>`;
}

// 숨은 주문: 같은 동그라미를 n×n 칸으로 그림 (9칸은 영상의 테두리 24칸, 18·36칸은 원이 지나가는 칸을 켬)
function circleCells(n) {
  if (n === 9) return RING;
  const m = n / 2;
  const R = n * 0.42;
  const out = [];
  for (let r = 1; r <= n; r += 1) {
    for (let c = 1; c <= n; c += 1) {
      const xs = [c - 1, c]; const ys = [r - 1, r];
      const nx = Math.max(xs[0], Math.min(m, xs[1])); const ny = Math.max(ys[0], Math.min(m, ys[1]));
      const near = Math.hypot(nx - m, ny - m);
      const far = Math.max(...xs.flatMap((x) => ys.map((y) => Math.hypot(x - m, y - m))));
      if (near <= R && R <= far) out.push([r, c]);
    }
  }
  return out;
}

// 들어가기: 크림색 오락기, 9×9 칸 화면에 동그란 테두리만 켜져 있고 아래에 누름판
const INTRO_ART = (() => {
  const on = new Set(RING.map(([r, c]) => `${r},${c}`));
  let screen = '';
  let pad = '';
  for (let r = 1; r <= 9; r += 1) {
    for (let c = 1; c <= 9; c += 1) {
      screen += `<rect x="${112 + (c - 1) * 11}" y="${26 + (r - 1) * 11}" width="9" height="9" rx="1.5" fill="${on.has(`${r},${c}`) ? '#F2A93B' : '#2C3A66'}"/>`;
      pad += `<rect x="${122 + (c - 1) * 9}" y="${140 + (r - 1) * 4.2}" width="7" height="3" rx="1" fill="#E4D6B5" stroke="#8A7650" stroke-width=".6"/>`;
    }
  }
  return `<svg viewBox="0 0 320 200" class="exp-art" role="img" aria-label="어두운 복도 벽 앞의 크림색 오락기. 가로 9칸, 세로 9칸 화면에 동그란 테두리 모양으로만 칸이 켜져 있고, 화면 아래에 칸 누름판이 있음">
  <rect width="320" height="200" fill="#26304F"/>
  <rect y="180" width="320" height="20" fill="#1A2140"/>
  <rect x="96" y="10" width="128" height="172" rx="10" fill="#F3E6C8" stroke="#8A7650" stroke-width="3"/>
  <rect x="106" y="20" width="108" height="108" rx="6" fill="#1C2747" stroke="#5A4A2E" stroke-width="2"/>
  ${screen}
  <rect x="116" y="134" width="88" height="46" rx="4" fill="#D9C79F" stroke="#8A7650" stroke-width="2"/>
  ${pad}
</svg>`;
})();

// 라운드 2: (가)·(나) 두 그림 (칸 크기는 똑같이). 칸은 [행, 열], 한 그림은 가로 5칸·세로 3칸 안
function compareArt(a, b, label) {
  const C = 22;
  const panel = (cells, x0, name) => {
    let faint = '';
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 5; c += 1) faint += `<rect x="${x0 + c * C}" y="${34 + r * C}" width="${C}" height="${C}" fill="none" stroke="#3B4670" stroke-width="1" stroke-dasharray="3 3"/>`;
    const fill = cells.map(([r, c]) => `<rect x="${x0 + (c - 1) * C + 1}" y="${34 + (r - 1) * C + 1}" width="${C - 2}" height="${C - 2}" rx="2" fill="#F2A93B" stroke="#8A5A1A" stroke-width="1.5"/>`).join('');
    return `<text x="${x0 + 55}" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#FBF6EC">${name}</text>${faint}${fill}`;
  };
  return `<svg viewBox="0 0 300 112" class="exp-art compare-art" role="img" aria-label="${label}">
  <rect width="300" height="112" rx="10" fill="#1C2747"/>
  ${panel(a, 22, '(가)')}${panel(b, 168, '(나)')}
  <path d="M150 30v70" stroke="#3B4670" stroke-width="2"/>
</svg>`;
}

const CMP_CHOICES = ['(가)가 더 넓다', '(나)가 더 넓다', '넓이가 같다'];
const COUNT_AGAIN = '두 그림의 칸을 하나씩 세어 보는 거지.';
const ONE_OFF = '한 칸 차이가 있는 거지.';
const CMP_HINTS = ['넓이는 같은 크기 칸이 몇 개인지로 견주는 거지.', '(가)의 칸 수, (나)의 칸 수를 따로 세서 큰 쪽을 고르는 거지.'];
const CMP = (a, b, label, answer, wrongMsgs, explain) => ({
  kind: 'choice', art: compareArt(a, b, label), ask: '어느 쪽이 더 넓을까?', choices: CMP_CHOICES, answer, wrongMsgs, explain, hints: CMP_HINTS,
});

// 라운드 3: 본보기 따라 칸 켜기
const DRAW_MSGS = { empty: '칸을 먼저 눌러 켜 주십시오.', count: '켜진 칸 수가 본보기와 다릅니다만.', place: '칸 수는 맞습니다. 자리가 다릅니다만.' };
const DRAW_HINTS = ['같은 수의 칸이라도 자리가 다르면 다른 그림입니다만.', '본보기를 한 줄씩, 위에서부터 따라 켜 보십시오.'];
const DRAW = (cells, fixed, ask, label) => ({
  kind: 'draw', n: 9, cells, fixed, ask, msgs: DRAW_MSGS, okText: '칸 수와 자리가 모두 맞습니다.', hints: DRAW_HINTS,
  model: gridSvg([...fixed, ...cells], { label, cls: 'model-grid' }),
});

const FACE_LABEL = (what) => `가로 9칸, 세로 9칸 화면. 동그란 테두리 칸이 켜져 있고, 안쪽에 ${what}`;

const ROUNDS = [
  {
    who: 'tipo',
    line: '칸을 몇 개 켜야 얼굴로 보일까? 얼굴로 보이는 그림을 골라 봐.',
    steps: [{
      kind: 'pick',
      ask: '얼굴로 보이는 그림을 모두 골라요.',
      numbered: '그림',
      items: [
        ['위에 점 두 개, 아래에 점 하나', true, gridSvg([...RING, ...EYES, ...MOUTH1], { label: FACE_LABEL('위쪽에 나란한 칸 두 개, 그 아래 가운데 칸 하나') })],
        ['가운데 점 하나', false, gridSvg([...RING, [5, 5]], { label: FACE_LABEL('한가운데 칸 하나') })],
        ['가운데 가로 세 칸', false, gridSvg([...RING, [5, 4], [5, 5], [5, 6]], { label: FACE_LABEL('가운데 가로로 칸 세 개') })],
        ['점 두 개와 일자 입', true, gridSvg([...RING, ...EYES, ...FLAT], { label: FACE_LABEL('위쪽에 나란한 칸 두 개, 아래에 가로로 칸 다섯 개') })],
        ['가운데 세로 세 칸', false, gridSvg([...RING, [4, 5], [5, 5], [6, 5]], { label: FACE_LABEL('가운데 세로로 칸 세 개') })],
        ['점 두 개와 웃는 입', true, gridSvg([...RING, ...EYES, ...SMILE], { label: FACE_LABEL('위쪽에 나란한 칸 두 개, 아래에 양 끝이 올라간 칸 다섯 개') })],
      ],
      msgs: {
        few: '음… 더 있어. 얼굴로 보이는 그림을 더 골라 봐.',
        many: 'Stop. 얼굴이 아닌 그림이 섞였어.',
        swap: '음… 얼굴이 아닌 그림이 섞였고, 빠진 얼굴도 있어.',
      },
      okText: '음… not bad. 세 칸만 있어도 얼굴이 되지.',
      hints: [
        '위에 눈 둘, 그 아래에 입 하나가 있으면 얼굴로 보여.',
        '그림마다 위쪽에 나란한 점 두 개가 있는지 먼저 봐.',
      ],
    }],
  },
  {
    who: 'kkam',
    line: '모양이 달라도 칸을 세면 어느 쪽이 넓은지 아는 거지.',
    steps: [
      CMP([[1, 1], [1, 2], [1, 3], [1, 4], [1, 5]], [[1, 1], [1, 2], [1, 3], [2, 3]],
        '(가): 가로로 한 줄인 칸 다섯 개. (나): 가로 세 칸 끝 아래에 한 칸이 붙은 ㄱ자 모양 칸 네 개', 0,
        [null, COUNT_AGAIN, ONE_OFF], '(가)는 5칸, (나)는 4칸인 거지.'),
      CMP([[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3]], [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [3, 3]],
        '(가): 가로 세 칸, 세로 두 칸인 직사각형. (나): 한 칸, 두 칸, 세 칸을 계단처럼 쌓은 모양', 2,
        [COUNT_AGAIN, COUNT_AGAIN, null], '둘 다 6칸, 넓이가 같은 거지.'),
      CMP([[1, 1], [1, 2], [1, 3], [2, 1], [2, 3], [3, 1], [3, 2], [3, 3]], [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [3, 3]],
        '(가): 가로 세 칸, 세로 세 칸인데 가운데 한 칸이 빈 테두리. (나): 가로 세 칸, 세로 세 칸이 꽉 찬 모양', 1,
        [COUNT_AGAIN, null, ONE_OFF], '(가)는 8칸, (나)는 9칸인 거지. 모양이 달라도 칸 수는 거짓말을 안 하는 거지.'),
    ],
  },
  {
    who: 'ddal',
    line: '화면 그림을 원래대로 고칩니다. 본보기와 같은 칸만 켜십시오. 원칙입니다만.',
    steps: [
      DRAW([...EYES, ...SMILE], RING, '본보기처럼 웃는 얼굴을 켜요. 동그란 테두리는 이미 켜져 있어요.', '본보기: 동그란 테두리 안에 눈 두 칸과 양 끝이 올라간 웃는 입 다섯 칸'),
      DRAW([...EYES, ...FROWN], RING, '본보기처럼 슬픈 얼굴을 켜요. 동그란 테두리는 이미 켜져 있어요.', '본보기: 동그란 테두리 안에 눈 두 칸과 양 끝이 내려간 입 다섯 칸'),
      DRAW(HEART, [], '본보기처럼 하트를 켜요. 이번에는 테두리가 없어요.', '본보기: 칸 열세 개로 그린 하트 모양'),
    ],
  },
];

// 숨은 주문: 같은 동그라미를 가로·세로 9칸, 18칸, 36칸 화면으로 그린 그림
const BONUS = {
  offer: '화면은 다 고쳤어… 동그라미 하나만 더 볼래?',
  who: 'tipo',
  line: '이 동그라미를 가장 매끄럽게 보여 주는 화면은 어느 걸까?',
  steps: [{
    kind: 'choice',
    ask: '동그라미가 가장 매끄럽게 보이는 화면은?',
    choices: ['가로·세로 9칸 화면', '가로·세로 18칸 화면', '가로·세로 36칸 화면'],
    choiceArt: [9, 18, 36].map((n) => gridSvg(circleCells(n), { n, label: `가로·세로 ${n}칸 화면에 그린 동그라미`, cls: 'circle-grid' })),
    answer: 2,
    wrongMsg: '칸이 클수록 동그라미가 계단처럼 보여.',
    explain: '음… not bad. 우리 영상 화면은 이보다 훨씬 많은 픽셀이야.',
    hints: [
      '칸이 작고 많을수록 그림이 매끄러워.',
      '세 화면 가운데 칸이 가장 많은 것을 찾아 봐.',
    ],
  }],
};

// 2주 후 복습 퀴즈 (미술: 3지선다 4개, 구성문)
const REVIEW = [
  { q: '점이 줄지어 이어지면 무엇이 될까?', choices: ['선', '면', '색'], answer: 0,
    hints: ['점 다음은 선, 선 다음은 면.', '한 줄로 이어진 모양을 떠올려 봐.'] },
  { q: '얼굴로 보이려면 적어도 몇 칸이 필요할까?', choices: ['1칸', '2칸', '3칸'], answer: 2,
    hints: ['눈과 입을 떠올려 봐.', '눈 둘 + 입 하나.'] },
  { q: '화면을 이루는 작은 네모 점을 무엇이라고 할까?', choices: ['픽셀', '블록', '버튼'], answer: 0,
    hints: ['우리말로는 화소.', '그림(pix)과 요소(element)를 합친 말.'] },
  { q: '가로 9칸, 세로 9칸인 화면은 모두 몇 칸일까?', choices: ['18칸', '81칸', '99칸'], answer: 1,
    hints: ['줄 수 × 한 줄의 칸 수.', '9 × 9를 떠올려 봐.'] },
];

export default {
  id: 's2-w04',
  conceptId: 'art-dot-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표
  clue: { id: 's2-w04', hash: '227fc9640220cead55fb351691734ffe71e3ee65f0fb9ab66fe5cc42860a1aca', ask: '영상에서 오락기 화면에 네모 점 글씨로 나타난 암호는?' },
  stage: {
    episode: '16회차 · 시즌2 넷째 회',
    title: '점으로 그린 얼굴',
    host: 'tipo',
    shuffle: true, // 나열형 문제의 보기를 할 때마다 섞음
    intro: {
      line: '음… 복도 오락기 화면이 또 켜졌어. 꺼진 칸을 다시 켜 볼까?',
      start: '화면 켜기',
      art: INTRO_ART,
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '음… not bad. 세 칸 얼굴, 이제 어디서든 보이지?',
      retry: '다시 해 봤네. 경험치는 처음 한 번만. 한 번 더 해도 not bad야.',
      findClue: '영상 끝부분, 오락기 화면에 네모 점 글씨로 나타난 네 글자를 넣어 봐.',
      // 단서를 맞힌 뒤: 문틀 위 네 번째 전구가 켜지는 그림 + '띠링!'
      clueFx: { art: arcadeDoorSvg(4, { blink: true, label: '문틀 위 네 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '…문틀 위 네 번째 전구가 켜졌어. 둥근 창 너머 집게 눈도 깜빡였고.' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
