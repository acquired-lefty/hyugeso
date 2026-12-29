// 20회차 (시즌2 '오락실 문' 여덟째 회): 노래하는 옛날 게임기 (음악 음색 [4음02-01], 과학 소리의 성질 [4과07-01][4과07-02] 복습)
// 소리는 떨림 3지선다 → 떨림을 그린 선 고르기(그림 보기, 틀리면 고른 선 위로 불빛이 천천히 움직임) → 떨림 세기(숫자 버튼)
//   → (선택) 소리 듣기 문제, 건너뛸 수 있음 → (숨은 주문) 함께 울리는 도미솔
// 진행 캐릭터: 규리사 (19~20회차). 힌트는 규리사가 말하므로 모든 라운드의 힌트를 규리사 말투로 적는다
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (지난 회차 암호도). 영상의 암호 장면 그림도 쓰지 않는다.
// 소리는 누를 때만 난다. 소리가 없어도 끝까지 할 수 있다. 소리 파일: assets/sounds/SOURCES.md
// 단추 색(영상과 같음): 첫째 크림색 = 둥근 물결, 둘째 민트색 = 네모, 셋째 호박색 = 톱날
// 사실 확인: 옛날 게임기는 동시에 낼 수 있는 소리가 적어, 음을 빠르게 번갈아 내어 화음처럼 들려줌
//   https://en.wikipedia.org/wiki/Arpeggio  https://nesdev.org/wiki/Arpeggio
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';
import { charNested } from '../characters.js';

const INK = '#1A1F33';
const SCREEN = '#1C2747';
const PAPER = '#FBF6EC';
const COLORS = { round: '#FFF1C9', square: '#8ED8C9', saw: '#F2A93B' };
const SND = 'assets/sounds/s2-w08/';

const svg = (label, body, h = 170) => `<svg viewBox="0 0 320 ${h}" class="exp-art wave-art" role="img" aria-label="${label}">${body}</svg>`;

// ---------- 떨림을 그린 선 ----------
// 한 번 떨리는 동안의 [시각 0~1, 높이 -1~1(위가 1)]. 세 선 모두 같은 너비 안에 같은 횟수로 떨림
const CYCLE = {
  round: Array.from({ length: 17 }, (_, i) => [i / 16, Math.sin((i / 16) * 2 * Math.PI)]),
  square: [[0, 1], [0.5, 1], [0.5, -1], [1, -1]],
  saw: [[0, -1], [1, 1]],
};
const trace = (kind, n) => Array.from({ length: n }, (_, k) => CYCLE[kind].map(([t, y]) => [(k + t) / n, y])).flat();
const f1 = (v) => Number(v.toFixed(1));
// box: { x, y(가운데), w, a(위아래 폭) }
const wave = (kind, n, { x, y, w, a }, color = COLORS[kind], width = 4) =>
  `<polyline points="${trace(kind, n).map(([t, v]) => `${f1(x + t * w)},${f1(y - v * a)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
// 선 위를 천천히 움직이는 불빛. '움직임 줄이기' 기기에서는 멈춘 불빛 여러 개로 보여 줌 (css .glow-move / .glow-still)
function glow(kind, n, { x, y, w, a }) {
  const pts = trace(kind, n);
  const times = pts.map(([t]) => t.toFixed(4)).join(';');
  const ys = pts.map(([, v]) => f1(y - v * a)).join(';');
  const still = Array.from({ length: n * 6 }, (_, i) => {
    const u = ((i + 0.5) / 6) % 1;
    const c = CYCLE[kind];
    const j = c.findIndex(([t], k) => k > 0 && t > u);
    const [t0, v0] = c[j - 1]; const [t1, v1] = c[j];
    return `<circle cx="${f1(x + ((i + 0.5) / (n * 6)) * w)}" cy="${f1(y - (v0 + ((u - t0) / (t1 - t0)) * (v1 - v0)) * a)}" r="4"/>`;
  }).join('');
  return `<circle class="glow-move" cx="${x}" cy="${f1(y - pts[0][1] * a)}" r="7" fill="#E5658F" stroke="${PAPER}" stroke-width="2">
    <animate attributeName="cx" from="${x}" to="${x + w}" dur="6s" fill="freeze"/>
    <animate attributeName="cy" values="${ys}" keyTimes="${times}" dur="6s" fill="freeze"/></circle><g class="glow-still" fill="#E5658F">${still}</g>`;
}

const KIND_ORDER = ['round', 'square', 'saw'];
const LINE_NAME = { round: '둥근 물결 선', square: '네모난 선', saw: '톱날 같은 선' };
const LINE_ART = KIND_ORDER.map((k) => `<svg viewBox="0 0 200 64" class="wave-line" role="img" aria-label="${LINE_NAME[k]}"><rect width="200" height="64" rx="8" fill="${SCREEN}"/>${wave(k, 3, { x: 14, y: 32, w: 172, a: 20 })}</svg>`);

// ---------- 들어가기: 노래를 멈춘 옛날 게임기 (상표·글자 없음) ----------
const NOTES = [[0, 3], [1, 2], [2, 1], [3, 2], [4, 1]];
const INTRO_ART = svg('어두운 방의 옛날 게임기. 화면에는 음을 나타내는 네모 칸이 이어지다가 마지막 한 칸이 비어 있음. 아래에 크림색, 민트색, 호박색 단추. 옆에 규리사가 서 있음',
  `<rect width="320" height="200" rx="10" fill="#26304F"/><rect y="176" width="320" height="24" fill="#1A2140"/>
  <path d="M34 60q0-18 18-18h136q18 0 18 18v116H34z" fill="#C9A574" stroke="${INK}" stroke-width="3"/>
  <rect x="50" y="56" width="140" height="68" rx="8" fill="${SCREEN}" stroke="${INK}" stroke-width="3"/>
  ${NOTES.map(([i, r]) => `<rect x="${60 + i * 20}" y="${68 + r * 11}" width="16" height="9" rx="2" fill="#8ED8C9"/>`).join('')}
  <rect x="160" y="68" width="18" height="42" rx="3" fill="none" stroke="#F2A93B" stroke-width="2" stroke-dasharray="4 3"/>
  ${KIND_ORDER.map((k, i) => `<circle cx="${84 + i * 36}" cy="148" r="12" fill="${COLORS[k]}" stroke="${INK}" stroke-width="3"/>`).join('')}
  ${charNested('kkam', 232, 92, 78)}`, 200);

// ---------- 라운드 1 ----------
const SPEAKER = (x, y, r) => `<rect x="${x - r - 12}" y="${y - r - 12}" width="${2 * r + 24}" height="${2 * r + 24}" rx="8" fill="#C9A574" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r}" fill="#5A6590" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="${INK}"/>`;
const SPEAKER_ART = svg('게임기에서 떼어 낸 동그란 스피커',
  `<rect width="320" height="130" rx="10" fill="#EADFC3"/>${SPEAKER(160, 65, 36)}
  <g class="after" fill="none" stroke="#A33A62" stroke-width="4" stroke-linecap="round"><path d="M98 45q-10 20 0 40M84 38q-14 27 0 54M222 45q10 20 0 40M236 38q14 27 0 54"/></g>`, 130);
const SOUND = (extra) => ({ kind: 'choice', explain: '푸흡. 귀가 밝은 거지.', noLaugh: true, ...extra });
const SOUND_HINT = '소리는 무언가가 떨릴 때 나.';

// ---------- 라운드 2 ----------
const BOX = { x: 118, y: 85, w: 176, a: 38 };
const SCENE = {
  round: '<path d="M22 140L42 30L62 140M42 30h30M72 30l20 110" stroke="#7A5A2E" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 32L46 104M66 32L56 104" stroke="#1A1F33" stroke-width="2.5"/><path d="M40 103l22 4" stroke="#B8323F" stroke-width="7" stroke-linecap="round"/>',
  square: `<rect x="26" y="46" width="60" height="80" rx="8" fill="#FFF" stroke="${INK}" stroke-width="3"/><rect x="44" y="62" width="24" height="48" rx="5" fill="#E6DCC6" stroke="${INK}" stroke-width="2.5"/><path d="M46 86h20v18q0 4-4 4H50q-4 0-4-4z" fill="#8A93B5"/>`,
  saw: SPEAKER(56, 85, 26),
};
const SCENE_NAME = { round: '그네', square: '전등 스위치', saw: '스피커' };
const lineScene = (key, label, screen) => svg(label, `<rect width="320" height="170" rx="10" fill="#EADFC3"/>${SCENE[key]}<rect x="106" y="24" width="200" height="122" rx="10" fill="${SCREEN}" stroke="${INK}" stroke-width="3"/>${screen}`);
const LINE = (answerKey, extra) => ({
  kind: 'choice',
  art: lineScene(answerKey, `${SCENE_NAME[answerKey]} 그림과, 물음표가 있는 화면`,
    `<text class="before" x="206" y="100" text-anchor="middle" font-size="44" font-weight="700" fill="${PAPER}">?</text><g class="after">${wave(answerKey, 3, BOX)}</g>`),
  artOk: 'is-lit',
  // 틀리면 고른 선 위로 불빛이 천천히 움직이는 모습을 보여 줌
  wrongArts: KIND_ORDER.map((k) => (k === answerKey ? '' : lineScene(answerKey, '고른 선 위로 불빛이 천천히 움직임', wave(k, 3, BOX) + glow(k, 3, BOX)))),
  choices: ['', '', ''], // 보기는 그림만
  choiceArt: LINE_ART,
  answer: KIND_ORDER.indexOf(answerKey),
  explain: 'Nice line. 쉬이익—',
  noLaugh: true,
  ...extra,
});
const LINE_HINT = '선이 위로 가면 스피커 판이 앞으로 나온 거고, 아래로 가면 뒤로 들어간 거야.';

// ---------- 라운드 3 ----------
const txt = (x, y, t, fill = INK, size = 16) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
const TWO_SEC_ART = svg('1초짜리 칸 두 개. 첫 칸에는 떨림 4번이 그려져 있고 둘째 칸은 물음표',
  `<rect width="320" height="120" rx="10" fill="#EADFC3"/>${[14, 164].map((x) => `<rect x="${x}" y="12" width="142" height="76" rx="8" fill="${SCREEN}"/>${txt(x + 71, 108, '1초')}`).join('')}
  ${wave('round', 4, { x: 22, y: 50, w: 126, a: 24 })}<g class="before">${txt(235, 62, '?', PAPER, 34)}</g><g class="after">${wave('round', 4, { x: 172, y: 50, w: 126, a: 24 })}</g>`, 120);
const TIMES_ART = svg('같은 너비의 화면 두 개. 위 선은 3번, 아래 선은 6번 떨림',
  `<rect width="320" height="150" rx="10" fill="#EADFC3"/>${[12, 80].map((y, i) => `<rect x="58" y="${y}" width="250" height="58" rx="8" fill="${SCREEN}"/>${txt(32, y + 35, ['위', '아래'][i])}`).join('')}
  ${wave('round', 3, { x: 68, y: 41, w: 230, a: 18 })}${wave('round', 6, { x: 68, y: 109, w: 230, a: 18 })}`, 150);
const FIVE_ART = svg('한꺼번에 낼 수 있는 소리 자리 다섯 개',
  `<rect width="320" height="100" rx="10" fill="#EADFC3"/>
  <g class="before">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${48 + i * 56}" cy="42" r="20" fill="#FFF" stroke="${INK}" stroke-width="3"/>`).join('')}</g>
  <g class="after">${['가락', '가락', '북소리', '남음', '남음'].map((t, i) => `<circle cx="${48 + i * 56}" cy="42" r="20" fill="${['#8ED8C9', '#8ED8C9', '#C9A574', '#F2A93B', '#F2A93B'][i]}" stroke="${INK}" stroke-width="3"/>${txt(48 + i * 56, 86, t, INK, 15)}`).join('')}</g>`, 100);
const COUNT = (extra) => ({
  kind: 'fill',
  artOk: 'is-lit',
  okText: '딸깍. 수가 맞습니다만.',
  noLaugh: true,
  msgs: { big: '너무 많습니다만.', small: '모자랍니다만.' },
  ...extra,
});
const COUNT_HINT = '한 번 갔다가 돌아오면 떨림 1번인 거지.';

const ROUNDS = [
  {
    who: 'kkam',
    line: '단추를 누르기 전에, 소리가 무엇인지부터 보는 거지.',
    steps: [
      SOUND({
        art: SPEAKER_ART, artOk: 'is-lit',
        ask: '스피커에서 소리가 날 때, 안에 있는 얇은 판은 어떻게 될까?',
        choices: ['떨린다', '가만히 있다', '사라진다'], answer: 0,
        wrongMsg: '말하면서 목에 손을 대 봐. 손끝에 무엇이 느껴지는지 떠올려 봐.',
        hints: ['북을 치면 북 가죽이 어떻게 되는지 떠올려 봐.', '목에 손을 대고 말하면 손끝에 느낌이 와.'],
      }),
      SOUND({
        ask: '더 높은 소리를 내려면 어떻게 떨려야 할까?',
        choices: ['더 느리게', '더 빠르게', '똑같이'], answer: 1,
        wrongMsg: '떨리는 빠르기가 바뀌면 소리의 높이도 바뀌는 거지. 어느 쪽이 높아질까?',
        hints: [SOUND_HINT, '천천히 떨리면 낮은 소리야.'],
      }),
      SOUND({
        ask: '같은 노래를 같은 높이로 불러도 누구 목소리인지 알 수 있는 까닭은?',
        choices: ['음색이 달라서', '노래가 달라서', '높이가 달라서'], answer: 0,
        wrongMsg: '두 사람이 똑같이 한 것이 무엇인지, 문제를 다시 읽어 봐.',
        hints: [SOUND_HINT, '노래와 높이는 두 사람이 똑같아. 남은 하나를 골라 봐.'],
      }),
    ],
  },
  {
    who: 'tipo',
    line: '스피커 판이 움직이는 길을 선으로 그렸어. Look, 선을 처음부터 끝까지 천천히 봐.',
    steps: [
      LINE('round', {
        ask: '그네가 부드럽게 오가는 모습과 닮은 선은?',
        wrongMsg: '불빛이 부드럽게 오가는지, 한 번에 확 바뀌는지 봐.',
        hints: [LINE_HINT, '그네는 갑자기 멈추지 않아.'],
      }),
      LINE('square', {
        ask: '전등 스위치처럼 켜짐과 꺼짐만 있는 선은?',
        wrongMsg: '불빛이 위와 아래에만 머무는지, 중간도 지나가는지 봐.',
        hints: [LINE_HINT, '스위치에는 반쯤 켜지는 일이 없어.'],
      }),
      LINE('saw', {
        ask: '비스듬히 올라갔다가 한 번에 내려오는 선은?',
        wrongMsg: '불빛이 올라갈 때와 내려올 때가 똑같은지 봐.',
        hints: [LINE_HINT, '올라갈 때와 내려올 때가 서로 다른 선이야.'],
      }),
    ],
  },
  {
    who: 'ddal',
    line: '떨림과 소리의 수를 세어 숫자를 눌러 주십시오. 천천히 세셔도 됩니다만.',
    steps: [
      COUNT({
        art: TWO_SEC_ART,
        ask: '스피커 판이 1초에 4번 떨립니다. 2초 동안에는 모두 몇 번 떨릴까요?', answer: 8,
        eq: '모두 □번', eqLabel: '2초 동안 떨린 수',
        hints: [COUNT_HINT, '1초에 4번이 두 번 있는 거지.'],
      }),
      COUNT({
        art: TIMES_ART,
        ask: '같은 시간 동안 위 선은 3번, 아래 선은 6번 떨렸습니다. 아래 선은 위 선보다 몇 배 빠르게 떨렸을까요?', answer: 2,
        eq: '□배', eqLabel: '몇 배',
        msgs: { big: '너무 큽니다만.', small: '너무 작습니다만.' },
        hints: [COUNT_HINT, '3에 몇을 곱하면 6이 되는지 보는 거지.'],
      }),
      COUNT({
        art: FIVE_ART,
        ask: '한꺼번에 소리를 5개 낼 수 있는 게임기가 있습니다. 가락에 2개, 북소리에 1개를 썼습니다. 남은 소리는 몇 개일까요?', answer: 2,
        eq: '남은 소리 □개', eqLabel: '남은 소리 수',
        hints: ['소리 5개를 가락과 북소리가 나누어 쓰는 거지.', '이미 쓴 소리를 먼저 더해 보는 거지.'],
      }),
    ],
  },
];

// ---------- 소리 듣기 문제 (선택): 소리 이름·설명글에 답을 적지 않음 ----------
const EXTRA = {
  label: '소리 듣기',
  skip: '소리 없이 넘어가기',
  who: 'tipo',
  line: '이번에는 귀로 찾아볼까? Listen, 단추를 눌러서 소리를 들어 봐.',
  steps: [{
    kind: 'listen',
    sounds: [{ label: '문제 소리', src: `${SND}do-1.mp3` }, { label: '다른 소리', src: `${SND}do-2.mp3` }],
    ask: "'문제 소리'를 그린 선은 어느 것일까?",
    choices: ['', '', ''],
    choiceArt: LINE_ART,
    answer: 0,
    wrongMsg: "'다른 소리'도 눌러 봐. 어느 쪽이 더 부드럽게 들려?",
    explain: 'Good ear. 쉬이익—',
    noLaugh: true,
    hints: ['부드럽게 오가는 떨림은 소리도 부드러워.', '네모와 톱날은 한 번에 확 바뀌는 곳이 있어서 뾰족하게 들려. 그런 곳이 없는 선을 찾아봐.'],
    // 맞힌 뒤: 높이가 같은 '도' 세 개를 단추 색대로 들어 봄
    after: {
      text: '셋 다 높이가 같은 도예요. 음색이 어떻게 다른지 들어 봐요.',
      sounds: [
        { label: '둥근 물결', src: `${SND}do-1.mp3`, tone: 'cream' },
        { label: '네모', src: `${SND}do-2.mp3`, tone: 'mint' },
        { label: '톱날', src: `${SND}do-3.mp3`, tone: 'amber' },
      ],
    },
  }],
};

// ---------- 숨은 주문: 함께 울리는 도미솔 ----------
const BONUS = {
  offer: '게임기가 소리 하나로 도·미·솔을 들려준 이야기도 하나 있는 거지.',
  who: 'tipo',
  line: '소리를 하나밖에 쓸 수 없는데, 도·미·솔이 함께 울리는 것처럼 들려주고 싶어. 어떻게 할까?',
  steps: [{
    kind: 'choice',
    ask: '도·미·솔이 함께 울리는 것처럼 들려주려면?',
    choices: ['도만 크게 낸다', '도·미·솔을 아주 빠르게 번갈아 낸다', '도·미·솔을 하루에 하나씩 낸다'],
    answer: 1,
    wrongMsg: '공책 귀퉁이 그림을 빠르게 넘기던 걸 떠올려 봐.',
    explain: 'Wow. 하나로 셋을 해냈네. 쉬이익—',
    noLaugh: true,
    hints: ['아주 빠르게 바뀌면 이어진 것처럼 느껴져.', '세 음이 모두 들려야 하고, 한 번에 하나만 낼 수 있어.'],
    after: {
      text: '옛날 게임기는 소리가 모자라서 이런 방법을 썼어요.',
      sounds: [{ label: '천천히 번갈아', src: `${SND}arp-slow.mp3` }, { label: '아주 빠르게', src: `${SND}arp-fast.mp3` }],
    },
  }],
};

// 2주 후 복습 퀴즈 (음악: 3지선다 4개, 구성문)
const REVIEW = [
  { q: '소리마다 다르게 가지고 있는 느낌을 무엇이라고 할까?', choices: ['음색', '박자', '빠르기'], answer: 0,
    hints: ["'소리의 색깔'이라는 뜻이야.", "'색'이라는 글자가 들어가."] },
  { q: '떨리는 빠르기가 느려지면 소리는?', choices: ['높아진다', '낮아진다', '그대로다'], answer: 1,
    hints: ['빠르게 떨리면 높은 소리야.', '그 반대를 생각해 봐.'] },
  { q: "피아노와 기타로 같은 '도'를 냈어. 서로 같은 것은?", choices: ['소리의 높이', '음색', '악기 이름'], answer: 0,
    hints: ["둘 다 '도'야.", '들리는 느낌은 서로 달라.'] },
  { q: '옛날 게임기는 전기를 어떻게 해서 소리를 만들었을까?', choices: ['켰다가 껐다가 해서', '계속 켜 두어서', '계속 꺼 두어서'], answer: 0,
    hints: ['전등 스위치를 떠올려 봐.', '스피커 판이 떨려야 소리가 나.'] },
];

export default {
  id: 's2-w08',
  conceptId: 'mus-timbre-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표
  clue: { id: 's2-w08', hash: 'e2f3d68ba33d9195f2d4460f331a193fcf388acbbbbb2d46fd5955edfa31d6d5', ask: '오래된 게임기 화면에 불빛으로 나타난 네 글자는?' },
  stage: {
    episode: '20회차 · 시즌2 여덟째 회',
    title: '노래하는 옛날 게임기',
    host: 'kkam',
    shuffle: true, // 3지선다 보기를 할 때마다 섞음
    intro: {
      line: '게임기가 노래를 끝내지 못하고 있어. 빠진 마지막 음을 찾아 주면 되는 거지.',
      start: '노래 들으러 가기',
      art: INTRO_ART,
    },
    rounds: ROUNDS,
    extra: EXTRA,
    bonus: BONUS,
    result: {
      clear: '노래가 끝까지 이어졌어. 게임기도 이제 쉴 수 있는 거지.',
      findClue: '영상 속 게임기 화면에 불빛으로 나타난 네 글자를 적어 봐.',
      sound: { label: '완성된 노래 듣기', src: `${SND}tune-full.mp3` },
      // 단서를 맞힌 뒤: 문틀 위 여덟 번째 전구가 켜지는 그림 + '띠링!'(집게)
      clueFx: { art: arcadeDoorSvg(8, { blink: true, label: '문틀 위 여덟 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '문틀 위 여덟 번째 전구가 켜진 거지. 이제 네 개 남았어.' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
