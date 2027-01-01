// 22회차 (시즌2 '오락실 문' 열째 회): 처음 온 손님과 윷놀이 (국어 쓰기 [4국03-02], 문법 [4국04-02])
// 설명서 종이 여섯 장을 세 칸에 나누기 → 도·개·걸·윷·모 표를 보고 칸 수(숫자 버튼) → 친구가 멈춘 곳 고치기 3지선다
//   → (숨은 주문) 윷판 없는 윷놀이
// 진행 캐릭터: 티포 (21~22회차). 힌트는 티포가 말하므로 자판남이 진행하는 2라운드도 힌트는 티포 말투로 적는다
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (지난 회차 암호도). 영상의 암호 장면 그림도 쓰지 않는다.
//   → 들어가기 그림의 종이 다섯 장은 아무 선도 없는 빈 종이로 둔다
// 영상의 문제(걸 다음에 개)는 본 라운드에 쓰지 않는다. 뒷도와 업기는 문제에 넣지 않는다.
// 윷말은 주황(자판남)과 민트(티포), 한 팀에 네 개씩. 도 1·개 2·걸 3·윷 4·모 5칸, 평평한 쪽은 1·2·3·4·0개
// 상식(안동 하회마을의 건궁윷놀이) 출처: 하회마을 누리집 (제작 패키지 4장 출처 표)
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';
import { charNested } from '../characters.js';

const INK = '#1A1F33';
const PAPER = '#FBF6EC';
const WOOD = '#C9A574';
const BOARD = '#EBCB8B';
const DARK_WOOD = '#7A5A2E';
const MINT = '#8ED8C9';
const AMBER = '#F2A93B';

const svg = (label, body, h) => `<svg viewBox="0 0 320 ${h}" class="exp-art yut-art" role="img" aria-label="${label}">${body}</svg>`;
const txt = (x, y, t, { fill = INK, size = 15 } = {}) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
const bg = (h, fill = '#EADFC3') => `<rect width="320" height="${h}" rx="10" fill="${fill}"/>`;
const before = (x) => `<g class="before">${x}</g>`;
const after = (x) => `<g class="after">${x}</g>`;
const num = (v) => Number(v.toFixed(1));

// 윷판: 바깥쪽 자리 20개 + 안쪽 두 길의 자리 9개 = 29개. (x, y)는 왼쪽 위, w는 한 변
function yutBoard(x, y, w) {
  const m = w * 0.12; const s = w - 2 * m; const r = w * 0.03;
  const at = (i, j) => [num(x + m + s * i), num(y + m + s * j)];
  const spots = [];
  for (let k = 0; k < 5; k += 1) spots.push(at(k / 5, 0), at(1, k / 5), at(1 - k / 5, 1), at(0, 1 - k / 5));
  for (const t of [1 / 6, 2 / 6, 4 / 6, 5 / 6]) spots.push(at(t, t), at(1 - t, t));
  spots.push(at(0.5, 0.5));
  const [x0, y0] = at(0, 0); const [x1, y1] = at(1, 1);
  return `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="6" fill="${BOARD}" stroke="${DARK_WOOD}" stroke-width="3"/>
  <path d="M${x0} ${y0}H${x1}V${y1}H${x0}ZM${x0} ${y0}L${x1} ${y1}M${x1} ${y0}L${x0} ${y1}" fill="none" stroke="${DARK_WOOD}" stroke-width="1.5"/>
  ${spots.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="${num(r)}" fill="${PAPER}" stroke="${DARK_WOOD}" stroke-width="1.5"/>`).join('')}`;
}

// 윷가락 하나. flat: 평평한 쪽이 위로 온 모습
const stick = (x, y, flat, h = 66) => (flat
  ? `<rect x="${x}" y="${y}" width="15" height="${h}" rx="6" fill="#F3DDB0" stroke="${INK}" stroke-width="2.5"/>`
  : `<rect x="${x}" y="${y}" width="15" height="${h}" rx="7.5" fill="#9A6A36" stroke="${INK}" stroke-width="2.5"/><path d="M${x + 5} ${y + 9}v${h - 18}" stroke="#C99A5E" stroke-width="2.5" stroke-linecap="round"/>`);
const piece = (x, y, fill, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`;
const sheet = (x, y, deg) => `<rect x="${x}" y="${y}" width="34" height="42" rx="2" fill="${PAPER}" stroke="${INK}" stroke-width="2" transform="rotate(${deg} ${x + 17} ${y + 21})"/>`;

// ---------- 들어가기: 경품 교환소 바닥의 윷판과 흩어진 빈 종이 다섯 장 ----------
const INTRO_ART = svg('밤의 경품 교환소. 바닥에 윷판이 있고 둘레에 빈 종이 다섯 장이 흩어져 있음. 티포와 자판남이 양쪽에 서 있음',
  `${bg(200, '#26304F')}${[24, 48].map((y) => `<path d="M24 ${y}h272" stroke="${DARK_WOOD}" stroke-width="6" stroke-linecap="round"/>`).join('')}
  <path d="M0 72h320v118a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10z" fill="${WOOD}"/><path d="M0 72h320" stroke="${INK}" stroke-width="3"/>
  ${yutBoard(128, 82, 64)}
  ${sheet(88, 84, 9)}${sheet(88, 142, -14)}${sheet(143, 153, 6)}${sheet(198, 84, -8)}${sheet(198, 142, 15)}
  ${charNested('tipo', 8, 74, 76)}${charNested('ddal', 238, 74, 76)}`, 200);

// ---------- 라운드 2: 표 + 윷말이 가는 길 ----------
const NAMES = [['도', 1], ['개', 2], ['걸', 3], ['윷', 4], ['모', 5]];
// 위: 이름과 칸 수 표(늘 보임). 아래: 출발 자리와 이어진 칸 8개. 맞히면 나온 이름만큼 나누어 옮겨 간 길이 보임
const countArt = (a, b) => {
  const [na, va] = NAMES[a]; const [nb, vb] = NAMES[b];
  const cx = (i) => 26 + i * 33.5;
  const hop = (from, to, t) => `<path d="M${cx(from)} 130Q${(cx(from) + cx(to)) / 2} ${130 - 14 - (to - from) * 5} ${cx(to)} 130" fill="none" stroke="${INK}" stroke-width="2.5"/>${txt((cx(from) + cx(to)) / 2, 176, t, { size: 14 })}`;
  return svg(`표: 도 한 칸, 개 두 칸, 걸 세 칸, 윷 네 칸, 모 다섯 칸. 표 아래에 출발 자리에 놓인 주황색 윷말`,
    `${bg(188)}<rect x="10" y="8" width="300" height="76" rx="6" fill="${PAPER}" stroke="${DARK_WOOD}" stroke-width="2.5"/><path d="M10 46h300${NAMES.slice(1).map((_, i) => `M${70 + i * 60} 8v76`).join('')}" stroke="${DARK_WOOD}" stroke-width="2"/>
  ${NAMES.map(([n, v], i) => txt(40 + i * 60, 34, n, { size: 20 }) + txt(40 + i * 60, 72, `${v}칸`, { size: 18, fill: '#8A4A12' })).join('')}
  <path d="M${cx(0)} 142H${cx(8)}" stroke="${DARK_WOOD}" stroke-width="2.5"/>
  ${Array.from({ length: 9 }, (_, i) => `<circle cx="${cx(i)}" cy="142" r="${i ? 8 : 11}" fill="${PAPER}" stroke="${DARK_WOOD}" stroke-width="2.5"/>`).join('')}
  ${before(piece(cx(0), 142, AMBER) + txt(cx(0), 176, '출발', { size: 14 }))}
  ${after(`${hop(0, va, na)}${hop(va, va + vb, nb)}${piece(cx(va + vb), 142, AMBER)}`)}`, 188);
};
const MOVE = (a, b, extra) => ({
  kind: 'fill',
  art: countArt(a, b), artOk: 'is-lit',
  answer: NAMES[a][1] + NAMES[b][1],
  eq: '모두 □칸', eqLabel: '윷말이 모두 간 칸 수',
  okText: '딸깍. 칸 수가 맞습니다만.',
  noLaugh: true,
  msgs: { big: '너무 많습니다만.', small: '모자랍니다만.' },
  ...extra,
});
const MOVE_HINT = '이름마다 가는 칸 수가 정해져 있어. 표에서 두 이름을 찾아 봐.';

// ---------- 라운드 3: 친구가 멈춘 곳 ----------
const STICKS_ART = svg('바닥에 놓인 윷가락 네 개와 물음표가 든 말풍선', `${bg(130)}${[0, 1, 2, 3].map((i) => stick(44 + i * 30, 36, i < 2)).join('')}
  <path d="M196 26h92a10 10 0 0 1 10 10v44a10 10 0 0 1-10 10h-70l-18 16 2-16h-6a10 10 0 0 1-10-10V36a10 10 0 0 1 10-10z" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>${txt(242, 72, '?', { size: 36 })}`, 130);
const BOARD_ART = svg('윷판 하나', `${bg(150)}${yutBoard(92, 7, 136)}${after([[211.6, 23.3], [211.6, 64.5]].map(([x, y], i) => piece(x, y, i ? MINT : AMBER, 10)).join(''))}`, 150);
const strip = (y, t, fill = PAPER) => `<rect x="40" y="${y}" width="240" height="44" rx="5" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>${txt(160, y + 28, t, { size: 16 })}`;
const ORDER_ART = svg('종이 두 장. 위쪽 종이는 물음표이고, 아래쪽 종이에는 그러고 나서 윷말을 옮긴다고 적혀 있음',
  `${bg(130)}${before(strip(14, '?', '#D8CDB4'))}${after(strip(14, '이제 윷가락을 던진다', '#F6DDA6'))}${strip(72, '그러고 나서 윷말을 옮긴다')}`, 130);
const FIX = (extra) => ({
  kind: 'choice',
  explain: 'Nice. 이제 손님도 알아듣겠어. 쉬이익—',
  noLaugh: true,
  wrongMsg: '친구가 무엇을 몰라서 멈췄는지 다시 들어 봐.',
  ...extra,
});
const FIX_HINT = '친구가 멈춘 곳이 설명에서 고칠 곳이야.';

const ROUNDS = [
  {
    who: 'tipo',
    line: '종이 여섯 장을 알맞은 칸에 넣어 줘. Ready?',
    steps: [{
      kind: 'sort',
      ask: '어느 종이가 어느 칸에 들어갈까?',
      bins: [
        { key: 'goal', name: '놀이 소개(이기는 방법)' },
        { key: 'ready', name: '준비할 것' },
        { key: 'play', name: '놀이하는 방법' },
      ],
      items: [
        ['윷말 네 개가 상대편보다 빨리 모두 나오면 이긴다', 'goal'],
        ['윷가락 네 개를 꺼낸다', 'ready'],
        ['두 팀으로 나누고 윷말을 네 개씩 갖는다', 'ready'],
        ['윷가락 네 개를 한꺼번에 던진다', 'play'],
        ['나온 이름을 보고 윷말을 옮긴다', 'play'],
        ['윷이나 모가 나오면 한 번 더 던진다', 'play'],
      ],
      emptyMsg: '아직 칸을 안 고른 종이가 있어.',
      okText: 'Not bad. 쉬이익—',
      noLaugh: true,
      wrongMsg: '놀이를 시작하기 전에 하는 일인지, 놀이하는 동안 하는 일인지 생각해 봐.',
      hints: ['요리도 재료를 꺼내는 일과 볶는 일이 따로 있어.', "'꺼낸다', '갖는다'는 시작하기 전이야. '던진다', '옮긴다'는 놀이하는 동안이고."],
    }],
  },
  {
    who: 'ddal',
    line: '표를 보고 칸 수를 세어 주십시오. 저는 오늘 처음 배웠습니다만.',
    steps: [
      MOVE(0, 2, { ask: '도가 나오고, 다음에 걸이 나왔습니다. 모두 몇 칸을 갔을까요?', hints: [MOVE_HINT, '도는 한 칸, 걸은 세 칸이야.'] }),
      MOVE(3, 1, { ask: '윷이 나와서 한 번 더 던졌더니 개가 나왔습니다. 모두 몇 칸을 갔을까요?', hints: [MOVE_HINT, '윷은 네 칸이야. 거기에 개를 더해 봐.'] }),
      MOVE(4, 2, { ask: '모가 나와서 한 번 더 던졌더니 걸이 나왔습니다. 모두 몇 칸을 갔을까요?', hints: [MOVE_HINT, '모는 다섯 칸이야. 거기에 걸을 더해 봐.'] }),
    ],
  },
  {
    who: 'tipo',
    line: '친구가 듣다가 멈췄어. 설명에서 어디를 고치면 될까?',
    steps: [
      FIX({
        art: STICKS_ART,
        ask: '친구가 "왜 던지는 거야?" 하고 물었어. 무엇이 빠졌을까?',
        choices: ['어떻게 하면 이기는지', '윷가락의 색', '놀이를 만든 사람'], answer: 0,
        hints: [FIX_HINT, '놀이가 언제 끝나는지 알려 줬는지 봐.'],
      }),
      FIX({
        art: BOARD_ART, artOk: 'is-lit',
        ask: '친구가 "말이 어디 있어? 동물은 안 보여." 하고 물었어. 어떻게 고칠까?',
        choices: ['같은 말을 더 크게 한다', '윷판 위에서 옮기는 조각이라고 풀어 준다', '다른 놀이를 한다'], answer: 1,
        hints: [FIX_HINT, '글자는 똑같은데 뜻이 다른 낱말이 있어.'],
      }),
      FIX({
        art: ORDER_ART, artOk: 'is-lit',
        ask: "'그러고 나서 윷말을 옮긴다' 바로 앞에 올 문장은?",
        choices: ['이제 윷가락을 던진다', '마지막으로 한 번 더 던지는 때를 알려 준다', '윷판을 접어서 넣는다'], answer: 0,
        hints: [FIX_HINT, '무엇을 보고 윷말을 옮기는지 생각해 봐.'],
      }),
    ],
  },
];

// ---------- 숨은 주문: 윷판 없는 윷놀이 ----------
const BONUS = {
  offer: '윷판이 없어도 되는 윷놀이 이야기가 하나 있어. 여기서 멈춰도 not bad.',
  who: 'tipo',
  line: '윷판을 펴지 않고 말로만 노는 윷놀이가 있어.',
  steps: [{
    kind: 'choice',
    ask: '노는 사람 모두가 무엇을 외워야 할까?',
    choices: ['윷판 자리의 이름', '윷가락의 길이', '이긴 횟수'], answer: 0,
    wrongMsg: '윷말이 어디에 있는지 말로 알려 주려면 무엇이 필요할까?',
    explain: 'Wow. 하회마을에서도 통하겠는데. 쉬이익—',
    noLaugh: true,
    hints: ['모두가 같은 이름을 알고 있어야 말로 자리를 알려 줄 수 있어.', "한가운데 자리는 '방', 맨 끝 자리는 '참먹이'라고 불러."],
    after: { text: '안동 하회마을에서는 윷판을 펴지 않고 자리 이름을 말로 주고받으며 놀았다. 이 놀이를 건궁윷놀이라고 한다.' },
  }],
};

// 2주 후 복습 퀴즈 (국어: 3지선다 4개, 구성문)
const REVIEW = [
  { q: '처음 해 보는 놀이를 설명할 때 가장 앞에 알려 줄 것은?', choices: ['어떻게 하면 이기는지', '가끔 생기는 규칙', '지난번에 이긴 사람'], answer: 0,
    hints: ['자판남은 왜 던지는지 몰라서 멈췄어.', '도서관에 간다고 알려 주면 길이 이해됐지?'] },
  { q: '듣는 친구가 처음 듣는 낱말이 나오면?', choices: ['그냥 넘어간다', '쉬운 말로 풀어 준다', '더 빨리 읽는다'], answer: 1,
    hints: ["'윷말'이 무엇인지 어떻게 알려 줬지?", '그 자리에서 뜻을 알려 줘.'] },
  { q: '윷가락의 평평한 쪽 세 개가 위로 오면?', choices: ['도', '개', '걸'], answer: 2,
    hints: ['하나면 도야.', '둘이면 개야.'] },
  { q: '이름과 숫자가 짝을 이룰 때 알아보기 쉬운 것은?', choices: ['표', '긴 문장', '빈 종이'], answer: 0,
    hints: ['도, 개, 걸, 윷, 모의 칸 수를 어떻게 적었지?', '이름 옆에 숫자를 나란히 적었어.'] },
];

export default {
  id: 's2-w10',
  conceptId: 'kor-explain-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표
  clue: { id: 's2-w10', hash: '65a219afcbebde75db82e4da958408bb7884f7f2561e31f677cb08a0bd4cbeda', ask: '종이 다섯 장의 짧은 선이 이어져 나온 네 글자는?' },
  stage: {
    episode: '22회차 · 시즌2 열째 회',
    title: '처음 온 손님과 윷놀이',
    host: 'tipo',
    shuffle: true, // 종이 여섯 장과 3지선다 보기를 할 때마다 섞음
    intro: {
      line: '옛 주인의 설명서가 또 흩어졌어. 오늘 처음 온 손님도 알아듣게 고쳐 보자.',
      start: '설명서 펴 보기',
      art: INTRO_ART,
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '손님이 한 번도 안 멈췄어. 이제 게임 화면을 닫고, 가족에게 윷놀이를 설명해 볼래?',
      findClue: '영상에서 종이 다섯 장이 이어져 나온 네 글자를 적어 봐.',
      // 단서를 맞힌 뒤: 문틀 위 열 번째 전구가 켜지는 그림 + '띠링!'(집게)
      clueFx: { art: arcadeDoorSvg(10, { blink: true, label: '문틀 위 열 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '문틀 위 열 번째 전구가 켜졌어. 이제 두 개 남았네.' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
