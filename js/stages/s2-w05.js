// 17회차 (시즌2 '오락실 문' 다섯째 회): 발판 게임과 박자 (체육 3~4학년군 표현 [4체03-05], 관련 [4체03-02])
// 북소리 3지선다 → 박 12개에서 센 박 모두 고르기 → 박자에 맞춰 누르기(새 형태 beat) → (숨은 주문) 사람들은 언제 두드릴까
// 진행 캐릭터: 자판남 (17~18회차). 무대: 1층 복도, 오락실 문 왼쪽 벽 높은 곳의 긴 판(8칸)과 그 아래 발판 게임기(발판 4개 + 가운데 설 자리)
// 북이 울릴 때 불이 들어오는 발판의 위치는 박과 상관없음. 박에 따라 다른 것은 밟는 세기뿐 (영상과 같음)
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (구성문 금지 표현 포함, 지난 회차 암호도).
// 사실 확인: 소리에 반응하는 시간 약 0.14~0.16초 (https://bionumbers.hms.harvard.edu/bionumber.aspx?id=110800).
//   박자에 맞춰 두드리면 박보다 조금 먼저 두드리는 경향 (https://pmc.ncbi.nlm.nih.gov/articles/PMC3677131).
//   편하게 걷는 빠르기 1초에 약 2걸음 (https://cspeech.ucd.ie/Fred/docs/MacDougallMoore.pdf).
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';
import { charNested } from '../characters.js';

const RIGHT = '정확합니다만.....';

// 긴 판 8칸 + 발판 게임기(위에서 본 십자: 앞·뒤·왼·오른 발판, 가운데 설 자리). x·y는 그림 안에서의 자리
const panel = (lit = 0) => Array.from({ length: 8 }, (_, i) =>
  `<rect data-cell="${i}" x="${46 + i * 29}" y="17" width="25" height="18" rx="3" fill="${i < lit ? '#F2A93B' : '#2C3A66'}"/>`).join('');
const PADS = [[160, 76], [160, 168], [92, 122], [228, 122]]; // 뒤·앞·왼·오른
const machine = (lit = -1) => `
  <path d="M62 54h196l22 136H40z" fill="#5E7F86" stroke="#1C2747" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="160" cy="122" rx="26" ry="14" fill="none" stroke="#C9D8D6" stroke-width="2" stroke-dasharray="4 4"/>
  ${PADS.map(([x, y], i) => `<ellipse data-pad="${i}" cx="${x}" cy="${y}" rx="31" ry="16" fill="${i === lit ? '#F2A93B' : '#33414F'}" stroke="#1C2747" stroke-width="3"/>`).join('')}`;
const wall = `<rect width="320" height="200" fill="#EADFC3"/><rect y="50" width="320" height="150" fill="#7E9BA0"/><path d="M0 50h320" stroke="#1C2747" stroke-width="2"/>
  <rect x="38" y="10" width="244" height="32" rx="6" fill="#1C2747" stroke="#8A7650" stroke-width="3"/>`;

const PLAY_ART = `<svg viewBox="0 0 320 200" class="exp-art beat-art" role="img" aria-label="벽 높은 곳에 여덟 칸으로 나뉜 긴 판이 있고, 아래 바닥에 둥근 발판 네 개가 앞, 뒤, 왼쪽, 오른쪽에 놓인 발판 게임기가 있음. 북이 울릴 때마다 발판 하나에 불이 들어옴">
  ${wall}${panel()}${machine()}
</svg>`;

const INTRO_ART = `<svg viewBox="0 0 320 200" class="exp-art" role="img" aria-label="오락실 문 왼쪽 벽 높은 곳의 긴 판은 꺼져 있고, 그 아래 발판 게임기의 앞쪽 발판에 불이 들어와 있음. 옆에 자판남이 서 있음">
  ${wall}${panel()}${machine(1)}
  ${charNested('ddal', 262, 64, 54)}
</svg>`;

const R1_HINTS = ['박은 같은 간격으로 되풀이되는 소리입니다.', '몇 초에 몇 번 울리는지부터 세어 보십시오.'];
const ASK1 = (ask, choices, answer, wrongMsg) => ({ kind: 'choice', ask, choices, answer, wrongMsg, explain: RIGHT, noLaugh: true, hints: R1_HINTS });

// 라운드 2: 박 12개 한 줄에서 센 박 모두 고르기. 순서가 문제 내용이라 이 문제만 섞지 않음(shuffle: false)
const STRONG = (name, rule, group) => ({
  kind: 'pick',
  row: true,
  shuffle: false,
  ask: `${name}(${rule})가 되풀이돼요. 센 박을 모두 골라요.`,
  items: Array.from({ length: 12 }, (_, i) => [String(i + 1), i % group === 0]),
  msgs: {
    few: '센 박이 더 있는 거지.',
    many: '한 묶음이 몇 박인지 다시 세는 거지.',
    swap: '한 묶음이 몇 박인지 다시 세는 거지.',
  },
  okText: '규칙만 알면 열두 개도 금방인 거지. 푸흡.',
  noLaugh: true,
  hints: ['센 박은 묶음마다 맨 앞에 오는 거지.', '1번에서 시작해서 한 묶음의 박 수만큼 건너뛰는 거지.'],
});

// 라운드 3: 박자에 맞춰 누르기. tol(판정 범위, 초)은 ±0.2 (12/22 대표님 결정, 구성문 제안값은 ±0.15)
const BEAT = (ask, extra) => ({
  kind: 'beat',
  prep: 4,
  beats: 8,
  tol: 0.2,
  art: PLAY_ART,
  ask,
  msgs: {
    early: '조금 빨랐어. 박 사이 간격을 느껴 봐.',
    late: '조금 늦었어. 소리를 기다리지 말고 세어 봐.',
    button: '센 박에는 크게야.',
  },
  okText: '음… not bad. 박을 뒤쫓지 않고 맞이했네.',
  noLaugh: true,
  hints: ['박은 간격이 늘 같아. 다음 박이 언제 올지 알 수 있어.', '준비 박 네 번을 소리 내어 세고, 그 빠르기 그대로 눌러 봐.'],
  ...extra,
});

const ROUNDS = [
  {
    who: 'ddal',
    line: '박자에 맞추려면 먼저 북소리를 알아야 합니다.',
    steps: [
      ASK1('북이 1초에 두 번, 같은 간격으로 울립니다. 방금 북이 울렸다면 다음 북은 언제 울릴까요?',
        ['0.5초 뒤', '1초 뒤', '2초 뒤'], 0, '간격이 같다면, 1초를 둘로 나눈 만큼입니다만.'),
      ASK1('북소리를 듣고 나서 뛰면 왜 조금 늦을까요?',
        ['귀가 듣고, 뇌가 알아차리고, 몸에 명령이 가는 시간이 걸려서', '북소리가 너무 커서', '발판이 너무 멀어서'], 0, '소리가 몸까지 가는 길을 떠올려 보십시오.'),
      ASK1('북이 점점 빨라지면 동작은 어떻게 해야 할까요?',
        ['작게', '크게', '그대로'], 0, '다음 박까지 시간이 짧아집니다만.'),
    ],
  },
  {
    who: 'kkam',
    line: '센 박이 어디 오는지 알면 크게 뛸 데를 아는 거지.',
    steps: [
      STRONG('네 박자', '센·여린·여린·여린', 4),
      STRONG('세 박자', '센·여린·여린', 3),
      STRONG('두 박자', '센·여린', 2),
    ],
  },
  {
    who: 'tipo',
    line: '음… 소리를 듣고 누르면 늦어. 박을 세면서 다음 박을 기다려 봐.',
    steps: [
      BEAT('느린 박이에요. 준비 박 네 번을 센 다음, 박마다 [밟기]를 눌러 판 여덟 칸을 밝혀요.', { period: 1 }),
      BEAT('조금 빠른 박이에요. 준비 박 네 번을 센 다음, 박마다 [밟기]를 눌러요.', { period: 0.5 }),
      BEAT('네 박자(센·여린·여린·여린)예요. 준비 박 네 번을 센 다음, 센 박에는 [크게], 여린 박에는 [작게]를 눌러요.', { period: 1, group: 4 }),
    ],
  },
];

const BONUS = {
  offer: '판은 다 밝아졌습니다만..... 북에 대해 하나만 더 보시겠습니까?',
  who: 'ddal',
  line: '사람들에게 박자에 맞춰 책상을 두드리게 하면, 재미있는 일이 생깁니다.',
  steps: [{
    kind: 'choice',
    ask: '박자에 맞춰 두드리는 사람들은 박과 비교해 언제 두드리는 일이 많을까요?',
    choices: ['박보다 아주 조금 먼저', '박보다 아주 조금 늦게', '박이 끝나고 한참 뒤'],
    answer: 0,
    wrongMsg: '다음 박을 짐작하고 몸을 준비한다고 보는 연구자들이 있습니다만.',
    explain: RIGHT,
    noLaugh: true,
    hints: ['박을 뒤쫓지 않고, 앞에서 맞이합니다.', '몸이 다음 박을 기다리며 준비하고 있다면, 조금 빨라질까요, 늦어질까요?'],
  }],
};

// 2주 후 복습 퀴즈 (체육: 3지선다 4개, 구성문)
const REVIEW = [
  { q: '같은 간격으로 되풀이되는 소리 하나하나를 무엇이라고 할까?', choices: ['박', '화음', '가락'], answer: 0,
    hints: ['북이 한 번 울리면 한 ○.', '시계 초침처럼 같은 간격.'] },
  { q: '소리를 듣고 나서 몸이 움직이기까지 걸리는 시간은?', choices: ['반응 시간', '쉬는 시간', '박자'], answer: 0,
    hints: ['귀 → 뇌 → 몸.', "듣고 '반응'하는 데 걸리는 시간."] },
  { q: '센·여린·여린이 되풀이되면 일곱 번째 박은?', choices: ['센 박', '여린 박', '알 수 없다'], answer: 0,
    hints: ['센 박은 1, 4, …번째.', '1에서 시작해 3씩 건너뛰어 봐.'] },
  { q: '사람이 편하게 걸을 때, 1초에 대개 몇 걸음쯤 걸을까?', choices: ['약 2걸음', '약 5걸음', '약 10걸음'], answer: 0,
    hints: ['처음 울린 북의 빠르기와 비슷해.', '하나, 둘 하면 1초쯤.'] },
];

export default {
  id: 's2-w05',
  conceptId: 'pe-rhythm-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표
  clue: { id: 's2-w05', hash: 'be38adbd3f41b1a04841c0c81c33973416307bf8d4d44c977c6dbc153e63700e', ask: '영상에서 벽 높은 곳의 긴 판에 불빛 글자로 나타난 암호는?' },
  stage: {
    episode: '17회차 · 시즌2 다섯째 회',
    title: '발판 게임과 박자',
    host: 'ddal',
    shuffle: true, // 나열형 문제의 보기를 할 때마다 섞음 (라운드 2의 박 12개만 순서대로)
    intro: {
      line: '오락실 문 왼쪽 벽 아래, 발판 게임기에 불이 들어왔습니다. 북소리에 맞춰 보겠습니다만.....',
      start: '북 울리기',
      art: INTRO_ART,
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '판이 끝까지 밝아졌습니다. 다섯 번째 전구입니다만.....',
      retry: '같은 빠르기로 한 번 더. 저와 닮았습니다.',
      findClue: '영상 끝부분, 벽 높은 곳의 긴 판에 불빛 글자로 나타난 네 글자를 넣어 주십시오.',
      // 단서를 맞힌 뒤: 문틀 위 다섯 번째 전구가 켜지는 그림 + '띠링!'
      clueFx: { art: arcadeDoorSvg(5, { blink: true, label: '문틀 위 다섯 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '문틀 위 다섯 번째 전구가 켜졌습니다. 둥근 창 너머 집게 눈도 깜빡였습니다만.....' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
