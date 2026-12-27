// 19회차 (시즌2 '오락실 문' 일곱째 회): 레이저 미로 (과학 빛의 성질 [6과02-02], 직진과 반사만)
// 빛은 곧게 3지선다 → 거울 기울이기(기호 보기 ╱ ╲, 틀리면 고른 대로 빛이 가는 길을 보여 줌) → 필요한 거울 수(숫자 버튼) → (숨은 주문) 달의 반사경
// 진행 캐릭터: 규리사 (19~20회차). 길 그림은 모두 위에서 내려다본 모습
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (지난 회차 암호도). 영상의 암호 장면 그림도 쓰지 않는다.
// 레이저 빛은 붉은색, 손전등 빛은 호박색. 레이저가 사람이나 눈 쪽으로 가는 그림은 그리지 않는다.
// 각은 거울과 빛 사이의 각으로 말하고 부채꼴로 표시한다 (거울을 45도로 세우면 빛은 직각으로 방향을 바꿈)
// 사실 확인: 1969년 아폴로 11호가 달에 반사경을 두고 옴, 빛이 달까지 다녀오는 데 약 2.5초
//   https://www.jpl.nasa.gov/news/apollo-11-experiment-still-going-strong-after-35-years/
//   https://spectrum.ieee.org/amp/one-apollo-11-experiment-is-still-going-50-years-later-2650278911
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';
import { charNested } from '../characters.js';

const WALL = '#33427A';
const FLOOR = '#FBF6EC';
const LASER = '#D9252B';
const TORCH = '#F2A93B';
const INK = '#1A1F33';

const pts = (path) => path.map((p) => p.join(',')).join(' ');
const beam = (path, color = LASER) => `<polyline points="${pts(path)}" fill="none" stroke="${color}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
// 빛이 벽에 닿은 자리
const splash = ([x, y], color = LASER) => `<circle cx="${x}" cy="${y}" r="7" fill="${color}"/><path d="M${x - 13} ${y}h26M${x} ${y - 13}v26M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>`;
// 나아가는 쪽을 알려 주는 화살촉 (dx, dy는 -1·0·1)
const arrow = ([x, y], [dx, dy], color = LASER) => `<path d="M${x + dx * 11} ${y + dy * 11}L${x - dx * 6 - dy * 9} ${y - dy * 6 - dx * 9}L${x - dx * 6 + dy * 9} ${y - dy * 6 + dx * 9}z" fill="${color}"/>`;
// 45도로 세운 거울: '/' = ╱, '\\' = ╲
const mirror = ([x, y], tilt, r = 17) => {
  const d = tilt === '/' ? `M${x - r} ${y + r}L${x + r} ${y - r}` : `M${x - r} ${y - r}L${x + r} ${y + r}`;
  return `<path d="${d}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${d}" stroke="#A9D6E5" stroke-width="5" stroke-linecap="round"/>`;
};
const lamp = ([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${LASER}" stroke="${INK}" stroke-width="3"/>`;
const button = ([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#8ED8C9" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="4" fill="#FBF6EC"/>`;
const svg = (label, body, hgt = 200) => `<svg viewBox="0 0 320 ${hgt}" class="exp-art panel-art laser-art" role="img" aria-label="${label}">${body}</svg>`;
// 위에서 본 길: path = 길 가운데 선, w = 길 너비
const maze = (path, w) => `<rect width="320" height="200" rx="10" fill="${WALL}"/><polyline points="${pts(path)}" fill="none" stroke="${FLOOR}" stroke-width="${w}" stroke-linecap="square" stroke-linejoin="miter"/>`;
const mark = ([x, y]) => `<g class="before"><circle cx="${x}" cy="${y}" r="17" fill="#FFF" stroke="${INK}" stroke-width="2.5" stroke-dasharray="5 4"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="${INK}">?</text></g>`;

// ---------- 들어가기: 모퉁이 네 곳, 곧은 길 다섯 군데 (영상과 같은 수) ----------
const INTRO_PATH = [[26, 40], [100, 40], [100, 160], [170, 160], [170, 90], [212, 90]];
const INTRO_ART = svg('위에서 내려다본 구불구불한 길. 들머리에 붉은 램프, 길 끝에 유리 단추. 오른쪽에 규리사가 서 있음',
  `<rect width="320" height="200" rx="10" fill="#EADFC3"/><rect x="6" y="6" width="230" height="188" rx="8" fill="${WALL}"/>
  <polyline points="${pts(INTRO_PATH)}" fill="none" stroke="${FLOOR}" stroke-width="30" stroke-linecap="square"/>
  ${lamp(INTRO_PATH[0])}${button(INTRO_PATH[5])}${charNested('kkam', 240, 100, 74)}`);

// ---------- 라운드 1: 빛은 곧게 ----------
// 구멍 뚫린 종이 (비스듬히 본 모습), (x, y) = 구멍 자리
const sheet = (x, y) => `<path d="M${x - 24} ${y - 35}L${x + 24} ${y - 65}V${y + 35}L${x - 24} ${y + 65}z" fill="#FFF" stroke="${INK}" stroke-width="2.5"/><ellipse cx="${x}" cy="${y}" rx="5" ry="8" fill="#5A6590"/>`;
const PAPER_ART = svg('손전등 앞에 구멍 뚫린 종이 세 장. 가운데 종이만 옆으로 밀려 있고, 오른쪽 벽에 물음표',
  `<rect width="320" height="170" rx="10" fill="#EADFC3"/>
  <path d="M286 44L312 28V142L286 158z" fill="#C9A574" stroke="${INK}" stroke-width="2.5"/>
  <text class="before" x="299" y="98" text-anchor="middle" font-size="24" font-weight="700" fill="${INK}">?</text>
  ${sheet(248, 85)}${sheet(161, 94)}
  <g class="after">${beam([[100, 85], [175, 85]], TORCH)}<circle cx="175" cy="85" r="7" fill="${TORCH}" stroke="${INK}" stroke-width="1.5"/></g>
  ${sheet(100, 85)}
  ${beam([[54, 85], [100, 85]], TORCH)}
  <path d="M10 76h26l14-8v34l-14-8H10z" fill="#3B57A6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M206 128l-22 14m0 0l10 1m-10-1l4-9" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`, 170);
const BEND = [[34, 54], [230, 54], [230, 168]]; // ㄱ자 길
const BEND_ART = svg('위에서 본 ㄱ자 길. 왼쪽 끝에 붉은 램프, 아래쪽 끝에 유리 단추. 거울은 없음',
  `${maze(BEND, 48)}<g class="after">${beam([BEND[0], [254, 54]])}${splash([252, 54])}</g>${lamp(BEND[0])}${button(BEND[2])}`);
const AIR_ART = svg('왼쪽에 레이저, 오른쪽 벽에 붉은 점. 그 사이 깨끗한 공기에 물음표',
  `<rect width="320" height="120" rx="10" fill="#26304F"/>
  <rect x="284" y="10" width="26" height="100" rx="3" fill="#C9A574" stroke="${INK}" stroke-width="2.5"/>
  <rect x="14" y="50" width="54" height="20" rx="5" fill="#8A93B5" stroke="${INK}" stroke-width="2.5"/><rect x="66" y="54" width="8" height="12" fill="${INK}"/>
  <circle cx="284" cy="60" r="6" fill="${LASER}"/>
  <text class="before" x="178" y="71" text-anchor="middle" font-size="32" font-weight="700" fill="#FBF6EC">?</text>`, 120);

const STRAIGHT = (extra) => ({
  kind: 'choice',
  artOk: 'is-lit',
  wrongMsg: '빛은 옆으로 비켜 가지 못해. 길을 손가락으로 따라가 봐.',
  explain: '푸흡. 빛은 고집이 센 거지.',
  noLaugh: true,
  ...extra,
});

// ---------- 라운드 2: 거울 기울이기 ----------
const TILTS = ['/', '\\', ''];
const tiltIcon = (tilt, name) => `<svg viewBox="0 0 48 48" class="tilt" role="img" aria-label="${name}">${mirror([24, 24], tilt, 15)}</svg>`;
const TILT_ART = [tiltIcon('/', '╱ 모양 거울'), tiltIcon('\\', '╲ 모양 거울'), ''];
// 거울에 닿은 빛이 나가는 쪽 (y는 아래로 갈수록 커짐)
const bounce = ([dx, dy], tilt) => (tilt === '/' ? [-dy, -dx] : tilt === '\\' ? [dy, dx] : [dx, dy]);
const HALF = 26; // 길 너비의 절반
// 거울과 빛 사이의 각(45도) 부채꼴 두 개: 들어온 쪽·나간 쪽
function wedges([x, y], d, tilt) {
  const out = bounce(d, tilt);
  const arm = tilt === '/' ? [1, -1] : [1, 1];
  const one = ([ux, uy]) => { // 빛이 있는 쪽 u와 가장 가까운 거울 끝 사이
    const k = Math.sign(ux * arm[0] + uy * arm[1]);
    const R = 30; const m = [k * arm[0] * Math.SQRT1_2, k * arm[1] * Math.SQRT1_2];
    const sweep = ux * m[1] - uy * m[0] > 0 ? 1 : 0;
    return `<path d="M${x} ${y}L${x + ux * R} ${y + uy * R}A${R} ${R} 0 0 ${sweep} ${(x + m[0] * R).toFixed(1)} ${(y + m[1] * R).toFixed(1)}z" fill="#F2A93B" opacity=".75"/>`;
  };
  return one([-d[0], -d[1]]) + one(out);
}
// path: 길, at: 거울 자리, d: 들어오는 쪽
function tiltArts({ path, at, d, label, answer }) {
  const start = path[0];
  const end = path[path.length - 1];
  const near = [at[0] - d[0] * 46, at[1] - d[1] * 46];
  const ends = lamp(start) + button(end);
  const incoming = beam([start, [at[0] - d[0] * 24, at[1] - d[1] * 24]]) + arrow(near, d);
  const okOut = bounce(d, TILTS[answer]);
  const base = svg(label, `${maze(path, HALF * 2)}<g class="before">${incoming}</g>${mark(at)}
    <g class="after">${TILTS[answer] ? wedges(at, d, TILTS[answer]) + mirror(at, TILTS[answer]) : ''}${beam([start, at, end])}${arrow(near, d)}${arrow([at[0] + okOut[0] * 50, at[1] + okOut[1] * 50], okOut)}</g>${ends}`);
  const wrong = TILTS.map((tilt, i) => {
    if (i === answer) return '';
    const out = bounce(d, tilt);
    const hit = [at[0] + out[0] * HALF, at[1] + out[1] * HALF];
    return svg('고른 대로 놓았더니 빛이 벽에 닿음', `${maze(path, HALF * 2)}${tilt ? mirror(at, tilt) : ''}${beam([start, at, hit])}${arrow(near, d)}${splash(hit)}${ends}`);
  });
  return { art: base, wrongArts: wrong };
}
const TILT_HINT = '빛은 거울에 들어온 각과 똑같은 각으로 나가.';
const TILT = (ask, scene, hint) => ({
  kind: 'choice',
  ...tiltArts(scene),
  artOk: 'is-lit',
  ask,
  choices: ['', '', '거울 없음'], // 앞의 두 보기는 그림(╱, ╲)
  choiceArt: TILT_ART,
  answer: scene.answer,
  wrongMsg: '어, 벽이네. 다시 골라 봐.',
  explain: 'Nice angle. 쉬이익—',
  noLaugh: true,
  hints: [TILT_HINT, hint],
});

// ---------- 라운드 3: 거울 세기 ----------
// 모퉁이마다 맞는 거울 기울기를 길 방향에서 계산
const corners = (path) => path.slice(1, -1).map((p, i) => {
  const s = (a, b) => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
  const d = s(path[i], p); const o = s(p, path[i + 2]);
  const b = bounce(d, '/');
  return [p, b[0] === o[0] && b[1] === o[1] ? '/' : '\\'];
});
const countArt = (label, path, w, placed = []) => {
  const all = corners(path);
  const r = w * 0.36;
  return svg(label, `${maze(path, w)}<g class="after">${all.map(([p, t]) => mirror(p, t, r)).join('')}${beam(path)}</g>
    <g class="before">${placed.map((k) => mirror(all[k][0], all[k][1], r)).join('')}</g>${lamp(path[0])}${button(path[path.length - 1])}`);
};
const COUNT = (extra) => ({
  kind: 'fill',
  artOk: 'is-lit',
  eq: '거울 □개',
  eqLabel: '필요한 거울 수',
  okText: '딸깍. 거울 수가 맞습니다만.',
  noLaugh: true,
  msgs: { big: '너무 많습니다만.', small: '모자랍니다만.' },
  ...extra,
});
const COUNT_HINT = '빛이 방향을 바꾸는 곳이 몇 군데인지 세어 봐.';

const ROUNDS = [
  {
    who: 'kkam',
    line: '거울을 놓기 전에, 빛이 어떻게 가는지부터 보는 거지.',
    steps: [
      STRAIGHT({
        art: PAPER_ART,
        ask: '구멍 뚫린 종이 세 장을 나란히 세우고 손전등을 켜면, 빛이 구멍을 지나 벽을 비춰. 이때 가운데 종이를 옆으로 밀면 벽에 비친 빛은 어떻게 될까?',
        choices: ['그대로 있다', '사라진다', '두 개가 된다'], answer: 1,
        hints: ['빛은 곧게 나아가.', '구멍 세 개가 한 줄일 때만 빛이 지나가.'],
      }),
      STRAIGHT({
        art: BEND_ART,
        ask: 'ㄱ자 길에 거울 없이 불을 켜면 빛은 어떻게 될까?',
        choices: ['모퉁이를 돌아 길 끝까지 간다', '곧게 가다가 벽에 부딪힌다', '얼마 못 가서 사라진다'], answer: 1,
        wrongMsg: '빛은 옆으로 비켜 가지 못해. 불이 켜진 곳에서 손가락을 곧게 밀어 봐.',
        hints: ['빛은 곧게 나아가.', '길은 굽어도 빛은 따라 굽지 않아.'],
      }),
      STRAIGHT({
        art: AIR_ART,
        ask: '먼지가 없는 깨끗한 공기에서 레이저 빛줄기를 옆에서 보면 어떻게 보일까?',
        choices: ['더 굵게 보인다', '잘 보이지 않는다', '휘어 보인다'], answer: 1,
        wrongMsg: '빛줄기가 옆에서 보이려면 빛이 무언가에 부딪혀야 하는 거지. 깨끗한 공기에는 무엇이 떠 있을까?',
        hints: ['빛은 곧게 나아가.', '빛줄기는 먼지가 빛을 받아 반짝여서 보여.'],
      }),
    ],
  },
  {
    who: 'tipo',
    line: '거울은 모두 45도로 세워. Look, 거울을 어느 쪽으로 기울일지만 고르면 돼.',
    steps: [
      TILT('빛이 오른쪽으로 오다가 아래로 가야 해. 물음표 자리에 무엇을 놓을까?',
        { path: [[34, 60], [200, 60], [200, 170]], at: [200, 60], d: [1, 0], answer: 1, label: '위에서 본 길. 붉은 빛이 오른쪽으로 오다가 물음표 자리에서 길이 아래로 이어짐' },
        '╲에 오른쪽으로 온 빛이 닿으면 아래로 가.'),
      TILT('빛이 아래로 오다가 왼쪽으로 가야 해. 물음표 자리에 무엇을 놓을까?',
        { path: [[210, 28], [210, 140], [40, 140]], at: [210, 140], d: [0, 1], answer: 0, label: '위에서 본 길. 붉은 빛이 아래로 오다가 물음표 자리에서 길이 왼쪽으로 이어짐' },
        '아래로 온 빛은 ╱에서 왼쪽, ╲에서 오른쪽으로 가.'),
      TILT('빛이 오른쪽으로 오다가 그대로 오른쪽으로 가야 해. 물음표 자리에 무엇을 놓을까?',
        { path: [[34, 100], [286, 100]], at: [160, 100], d: [1, 0], answer: 2, label: '위에서 본 곧은 길. 붉은 빛이 오른쪽으로 오고, 물음표 자리 뒤에도 길이 오른쪽으로 이어짐' },
        '곧은 길에서는 빛이 저절로 곧게 가.'),
    ],
  },
  {
    who: 'ddal',
    line: '길 그림을 보고 필요한 거울 수를 눌러 주십시오. 남는 거울은 쓰지 않으셔도 됩니다만.',
    steps: [
      COUNT({
        art: countArt('위에서 본 ㄱ자 길', BEND, 48),
        ask: 'ㄱ자 길이에요. 빛을 길 끝까지 보내려면 거울이 몇 개 필요할까요?', answer: 1,
        hints: [COUNT_HINT, '길이 한 번 도는 거지.'],
      }),
      COUNT({
        art: countArt('위에서 본 ㄷ자 길', [[270, 45], [70, 45], [70, 155], [270, 155]], 48),
        ask: 'ㄷ자 길이에요. 빛을 길 끝까지 보내려면 거울이 몇 개 필요할까요?', answer: 2,
        hints: [COUNT_HINT, '길이 두 번 도는 거지.'],
      }),
      COUNT({
        art: countArt('위에서 본, 모퉁이가 다섯 곳인 길. 두 곳에는 거울이 이미 서 있음',
          [[28, 40], [100, 40], [100, 158], [180, 158], [180, 50], [260, 50], [260, 168]], 36, [0, 3]),
        ask: '모퉁이가 다섯 곳인 길에 거울 2개가 이미 서 있어요. 더 필요한 거울은 몇 개일까요?', answer: 3,
        eq: '더 필요한 거울 □개', eqLabel: '더 필요한 거울 수',
        hints: [COUNT_HINT, '다섯 군데에서 이미 거울이 있는 두 군데를 빼 봐.'],
      }),
    ],
  },
];

// ---------- 숨은 주문: 달의 반사경 ----------
const MOON_ART = svg('왼쪽 아래 지구에서 쏜 붉은 빛이 오른쪽 위 달에 놓인 반사경에 닿음',
  `<rect width="320" height="170" rx="10" fill="#1C2747"/>
  <g fill="#FBF6EC"><circle cx="40" cy="28" r="1.5"/><circle cx="120" cy="20" r="1.5"/><circle cx="190" cy="140" r="1.5"/><circle cx="150" cy="60" r="1.5"/><circle cx="300" cy="150" r="1.5"/></g>
  <circle cx="46" cy="126" r="32" fill="#3B7DB6"/><path d="M26 112q12-14 24-6t18 2q-4 16-18 14t-24-10zM38 142q10-8 22-2l-8 12z" fill="#6FB07F"/>
  <circle cx="270" cy="56" r="40" fill="#D8D5CC"/><circle cx="284" cy="40" r="7" fill="#BDB9AE"/><circle cx="278" cy="74" r="9" fill="#BDB9AE"/>
  <g class="before">${beam([[80, 112], [224, 66]])}</g>
  <g class="after">${beam([[80, 107], [224, 61]])}<path d="M224 75L90 118" stroke="${LASER}" stroke-width="5" stroke-linecap="round"/><path d="M77 122l15-13 5 16z" fill="${LASER}"/></g>
  <rect x="223" y="54" width="12" height="24" rx="2" transform="rotate(-18 229 66)" fill="#A9D6E5" stroke="${INK}" stroke-width="2.5"/>`, 170);
const BONUS = {
  offer: '작은 문 잠금은 풀렸어..... 달까지 다녀온 빛 이야기도 하나 있는 거지.',
  who: 'tipo',
  line: '달에는 1969년에 두고 온 반사경이 있어. 지구에서 쏜 빛이 거기 닿으면 어디로 갈까?',
  steps: [{
    kind: 'choice',
    art: MOON_ART,
    artOk: 'is-lit',
    ask: '반사경에 닿은 빛은 어디로 갈까?',
    choices: ['달에 스며든다', '빛이 온 쪽으로 되돌아간다', '달을 한 바퀴 돈다'],
    answer: 1,
    wrongMsg: '그 반사경은 빛을 돌려보내려고 만든 거야.',
    explain: 'Wow. 2.5초쯤이면 돌아온대. 쉬이익— 빛이 다녀온 시간을 재면 지구에서 달까지의 거리를 알 수 있어.',
    noLaugh: true,
    hints: ['반사는 빛이 부딪혀 되돌아 나오는 일이야.', '지구에서 그 빛을 다시 받아서 시간을 재.'],
  }],
};

// 2주 후 복습 퀴즈 (과학: 3지선다 4개, 구성문)
const REVIEW = [
  { q: '빛이 곧게 나아가는 성질은?', choices: ['빛의 직진', '빛의 반사', '빛의 색'], answer: 0,
    hints: ["'곧게 나아간다'는 뜻의 말이야.", "직선의 '직'과 같은 글자로 시작해."] },
  { q: '빛이 거울에 부딪혀 되돌아 나오는 것은?', choices: ['빛의 직진', '빛의 반사', '그림자'], answer: 1,
    hints: ['부딪혀서 돌아오는 일이야.', '달에 두고 온 물건의 이름을 떠올려 봐.'] },
  { q: '거울에 40도로 들어온 빛은 몇 도로 나갈까?', choices: ['20도', '40도', '80도'], answer: 1,
    hints: ['들어온 각과 나가는 각을 맞춰 봐.', '두 각은 똑같아.'] },
  { q: '빛을 직각으로 돌리려면 거울을 몇 도로 세울까?', choices: ['30도', '45도', '90도'], answer: 1,
    hints: ['들어올 때 각과 나갈 때 각을 더하면 90도야.', '90도를 똑같이 둘로 나눠 봐.'] },
];

export default {
  id: 's2-w07',
  conceptId: 'sci-light-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표
  clue: { id: 's2-w07', hash: '94e345311bd9da67f8ef2eb67fefe9799bf59660e8122e1ee722ca14947c2a17', ask: '통로 끝 작은 문 위에 불빛으로 나타난 네 글자는?' },
  stage: {
    episode: '19회차 · 시즌2 일곱째 회',
    title: '레이저 미로',
    host: 'kkam',
    shuffle: true, // 3지선다 보기를 할 때마다 섞음 (거울 그림의 모양은 돌리지 않음)
    intro: {
      line: '통로 입구에 붉은 램프가 하나 있어. 빛을 길 끝 유리 단추까지 보내면 작은 문이 열리는 거지.',
      start: '빛 따라가기',
      art: INTRO_ART,
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '빛이 유리 단추까지 닿았어. 작은 문 잠금이 풀린 거지.',
      findClue: '영상 속 작은 문 위에 불빛으로 나타난 네 글자를 적어 봐.',
      note: '집에서는 레이저 말고 손전등으로 해 봐요.',
      // 단서를 맞힌 뒤: 문틀 위 일곱 번째 전구가 켜지는 그림 + '띠링!'(집게)
      clueFx: { art: arcadeDoorSvg(7, { blink: true, label: '문틀 위 일곱 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '문틀 위 일곱 번째 전구가 켜진 거지. 이제 다섯 개 남았어.' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
