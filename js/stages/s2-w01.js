// 13회차 (시즌2 '오락실 문' 첫 회): 오락실 투입구의 비밀 (과학 3~4학년군 자석의 이용 [4과09-01])
// 자석 분류소(붙는다·안 붙는다) → 투입구 갈림길(안으로·반환구) → 자판남의 바구니(3지선다) → (숨은 주문) 냉장고 문
// 진행 캐릭터: 규리사 (13~14회차). 무대: 1층 복도 끝 빨간 오락실 문과 문 옆 놋쇠 투입구, 문틀 위 작은 전구 12개
//   — stages/index.js의 area: 'arcade'
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (구성문 주의점의 두 표현 포함).
// 영상과 다른 물건을 써서 답을 외우지 않고 직접 가르게 한다 (구성문).
// 사실 확인: 자석은 철·니켈·코발트를 끌어당기고 구리·알루미늄·놋쇠(구리+아연)는 끌어당기지 않음.
//   우리나라 동전 10원(구리 씌운 알루미늄)·50원(구리·아연·니켈)·100원·500원(구리·니켈 백동)은 자석에 붙지 않음
//   (한국조폐공사 화폐 정보 https://www.komsco.com, 초등 과학 3학년 '자석의 이용'). 냉장고 문 바깥 판은 철판.
import { mountStage } from './engine.js';
import { arcadeDoorSvg, ROUND_WINDOW_EYES } from './arcade.js';

// 물건 그림 (글자·도안 없음)
const ICON = {
  clip: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 30V11a6 6 0 0 1 12 0v17a4 4 0 0 1-8 0V13" fill="none" stroke="#7E8796" stroke-width="3" stroke-linecap="round"/></svg>`,
  can: `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="11" y="7" width="18" height="27" rx="3" fill="#C9CFD8" stroke="#6E7685" stroke-width="2"/><ellipse cx="20" cy="8" rx="9" ry="2.5" fill="#E4E8EE" stroke="#6E7685" stroke-width="1.5"/><path d="M14 14v14" stroke="#FFFFFF" stroke-width="2" opacity=".7"/></svg>`,
  wire: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 26c4-10 8 4 12-6s8 4 12-6" fill="none" stroke="#C46A2E" stroke-width="4" stroke-linecap="round"/><path d="M30 14l5-3" stroke="#E7A06A" stroke-width="3" stroke-linecap="round"/></svg>`,
  bell: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6a3 3 0 0 1 3 3c6 2 8 8 8 15l3 5H6l3-5c0-7 2-13 8-15a3 3 0 0 1 3-3z" fill="#D2A63E" stroke="#7A5A1E" stroke-width="2"/><circle cx="20" cy="33" r="3" fill="#7A5A1E"/></svg>`,
  nail: `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="10" y="6" width="20" height="5" rx="2" fill="#C8323F" stroke="#6E1A22" stroke-width="1.5"/><path d="M17 11h6v19l-3 6-3-6z" fill="#C8323F" stroke="#6E1A22" stroke-width="1.5"/></svg>`,
};

// 투입구 토큰 그림
const TOKEN = {
  brass: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#D2A63E" stroke="#7A5A1E" stroke-width="2"/><circle cx="20" cy="20" r="4" fill="#FBF6EC" stroke="#7A5A1E" stroke-width="1.5"/></svg>`,
  fake: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#B8723A" stroke="#3A3A44" stroke-width="3"/><path d="M9 26a14 14 0 0 0 10 8" stroke="#3A3A44" stroke-width="3" fill="none"/></svg>`,
  ring: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="18" cy="20" r="14" fill="#D2A63E" stroke="#7A5A1E" stroke-width="2"/><circle cx="18" cy="20" r="4" fill="#FBF6EC" stroke="#7A5A1E" stroke-width="1.5"/><ellipse cx="25" cy="20" rx="9" ry="5" fill="none" stroke="#6E7685" stroke-width="2.5" transform="rotate(-25 25 20)"/></svg>`,
};

// 라운드 2: 투입구 속 갈림길. 정답을 맞히면 토큰이 각자 길로 굴러감 (css .inlet-path.is-rolled, 동작 줄이기면 바로 제자리)
const INLET = `<svg viewBox="0 0 260 150" class="exp-art inlet-path" role="img" aria-label="투입구 속 길: 자석 옆에서 두 갈래로 나뉨. 왼쪽 갈래는 반환구, 아래 길은 오락실 안으로">
  <rect width="260" height="150" rx="8" fill="#F3E6C8" stroke="#8A6A33" stroke-width="2"/>
  <path d="M150 10v120" stroke="#8A6A33" stroke-width="16" stroke-linecap="round" opacity=".35"/>
  <path d="M150 60L70 112" stroke="#8A6A33" stroke-width="16" stroke-linecap="round" opacity=".35"/>
  <path d="M112 44a14 14 0 1 1 0 28h-8v-8h8a6 6 0 1 0 0-12h-8v-8z" fill="#C8323F" stroke="#6E1A22" stroke-width="1.5"/>
  <rect x="100" y="44" width="6" height="8" fill="#D9DDE4"/><rect x="100" y="64" width="6" height="8" fill="#D9DDE4"/>
  <text x="58" y="136" text-anchor="middle" font-size="13" font-weight="700" fill="#1A1F33">반환구</text>
  <text x="194" y="136" text-anchor="middle" font-size="13" font-weight="700" fill="#1A1F33">안으로</text>
  <g class="token t-in"><circle cx="150" cy="16" r="8" fill="#D2A63E" stroke="#7A5A1E" stroke-width="2"/></g>
  <g class="token t-back1"><circle cx="150" cy="16" r="8" fill="#B8723A" stroke="#3A3A44" stroke-width="2"/></g>
  <g class="token t-back2"><circle cx="150" cy="16" r="8" fill="#D2A63E" stroke="#6E7685" stroke-width="2.5"/></g>
</svg>`;

const ROUNDS = [
  {
    who: 'kkam',
    line: '자석 분류소인 거지. 물건마다 자석에 붙는지, 안 붙는지 칸을 고르는 거지.',
    steps: [{
      kind: 'sort',
      ask: '물건마다 [붙는다] 또는 [안 붙는다]를 골라요.',
      bins: [{ key: 'stick', name: '붙는다' }, { key: 'nostick', name: '안 붙는다' }],
      items: [
        ['철 클립', 'stick', ICON.clip],
        ['알루미늄 캔', 'nostick', ICON.can],
        ['구리 전선 토막', 'nostick', ICON.wire],
        ['놋쇠 종', 'nostick', ICON.bell],
        ['빨간 페인트를 칠한 철 못', 'stick', ICON.nail],
      ],
      wrongMsg: '반짝인다고 다 붙는 건 아니야. 무엇으로 만들었는지 떠올려 봐.',
      itemMsgs: { 4: '색을 칠해도 안의 재료는 그대로야.' },
      okText: '철로 만든 것만 붙은 거지.',
      hints: [
        '자석은 철로 된 물건을 끌어당기는 거지.',
        '이 물건은 철이야, 아니야? 그것만 생각해.',
      ],
    }],
  },
  {
    who: 'tipo',
    line: '투입구 속 길은 두 갈래야. 자석 옆을 지날 때 철이 있으면 자석 쪽 반환구로, 없으면 그대로 안으로. 토큰마다 길을 골라 봐.',
    steps: [{
      kind: 'sort',
      art: INLET,
      artOk: 'is-rolled',
      ask: '토큰마다 [안으로] 또는 [반환구]를 골라요.',
      bins: [{ key: 'in', name: '안으로' }, { key: 'back', name: '반환구' }],
      items: [
        ['아무것도 끼지 않은 놋쇠 토큰', 'in', TOKEN.brass],
        ['검은 철 원판에 구리색을 얇게 입힌 토큰', 'back', TOKEN.fake],
        ['구멍에 철 스프링 고리를 끼운 놋쇠 토큰', 'back', TOKEN.ring],
      ],
      wrongMsg: '음… 자석 옆을 지날 때 무엇이 끌려갈지 봐.',
      okText: '철이 섞인 토큰만 반환구로 굴러갔어.',
      hints: [
        '철이 조금이라도 있으면 자석이 끌어당겨.',
        '동전 말고 동전에 붙어 있는 것도 살펴 봐.',
      ],
    }],
  },
  {
    who: 'ddal',
    line: '1층 제 바구니에 동전이 잔뜩 있습니다만. 두 가지만 여쭙겠습니다만.',
    steps: [
      {
        kind: 'choice',
        ask: '구릿빛 동전 두 개가 색·크기·무게가 똑같아. 그런데 하나만 자석에 붙어. 왜 그럴까?',
        choices: ['붙는 동전 안에 철이 들어 있어서', '붙는 동전이 더 반짝여서', '붙는 동전이 더 차가워서'],
        answer: 0,
        wrongMsg: '음… 자석이 무엇을 보고 끌어당기는지 다시 생각해 보십시오.',
        explain: '눈으로 보이는 색이 아니라 동전을 만든 재료가 자석을 움직입니다만.',
        hints: [
          '자석은 색을 보지 않아.',
          '자석이 끌어당기는 금속 이름을 떠올려 봐.',
        ],
      },
      {
        kind: 'choice',
        art: arcadeDoorSvg(0, { label: '문틀 위 작은 전구 12개가 모두 꺼진 오락실 문' }),
        artOk: 'bulb-first',
        ask: '우리나라 동전 네 가지에 자석을 대면?',
        choices: ['하나도 안 붙는다', '은빛 동전만 붙는다', '모두 붙는다'],
        answer: 0,
        wrongMsg: '음… 우리나라 동전을 무엇으로 만들었는지 떠올려 보십시오.',
        explain: '우리나라 동전은 철이 아닌 금속으로 만들어서 하나도 안 붙습니다만. 앗, 문틀 위 전구 하나에 불이 들어왔습니다만.',
        hints: [
          '자석은 색을 보지 않아.',
          '자석이 끌어당기는 금속 이름을 떠올려 봐.',
        ],
      },
    ],
  },
];

// 숨은 주문: 집에서 볼 수 있는 자석 (영상에 없는 물건)
const BONUS = {
  offer: '투입구는 통과한 거지… 집에 있는 자석 이야기도 하나 해 볼 거지?',
  who: 'tipo',
  line: '냉장고 문에 붙여 둔 자석 있지? 그 자석이 문에 붙는 까닭은 뭘까?',
  steps: [{
    kind: 'choice',
    ask: '냉장고 자석이 냉장고 문에 붙는 까닭은?',
    choices: ['문 바깥 판이 철판이어서', '문이 차가워서', '문에 풀이 발라져 있어서'],
    answer: 0,
    wrongMsg: '음… 자석이 끌어당기는 건 재료야.',
    explain: '냉장고 문 바깥 판은 얇은 철판이야. 그래서 자석이 딱 붙어.',
    hints: [
      '자석은 철로 된 물건을 끌어당기는 거지.',
      '냉장고 문을 만든 판이 무엇인지 생각해 보는 거지.',
    ],
  }],
};

// 2주 후 복습 퀴즈 (과학: 3지선다)
const REVIEW = [
  { q: '자석에 붙는 것은?', choices: ['철 가위 날', '구리 동전', '플라스틱 자'], answer: 0,
    hints: ['자석은 철을 끌어당기는 거지.', '셋 중 철로 만든 것을 찾는 거지.'] },
  { q: '놋쇠 동전을 투입구가 돌려보낸 까닭은?', choices: ['끼운 철 고리를 자석이 끌어당겨서', '놋쇠가 자석에 붙어서', '동전이 너무 가벼워서'], answer: 0,
    hints: ['놋쇠는 자석에 붙지 않는 거지.', '동전에 끼워 둔 것이 무엇이었는지 떠올리는 거지.'] },
  { q: '어떤 동전이 자석에 붙을까?', choices: ['속에 철이 들어 있는 동전', '색이 진한 동전', '크기가 큰 동전'], answer: 0,
    hints: ['자석은 색이나 크기를 보지 않는 거지.', '자석이 끌어당기는 재료를 떠올리는 거지.'] },
];

export default {
  id: 's2-w01',
  conceptId: 'sci-magnet-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표(대표님이 대시보드에서 넣음)
  clue: { id: 's2-w01', hash: 'ef14558d0330e77d8cd7e7c1ec5ced4fdd52d21b20be8f061fd5030d37e42399', ask: '영상 끝부분, 투입구 유리창에 떠오른 네 글자는?' },
  stage: {
    episode: '13회차 · 시즌2 첫 회',
    title: '오락실 투입구의 비밀',
    host: 'kkam',
    shuffle: true, // 나열형 문제의 보기를 할 때마다 섞음
    intro: {
      line: '1층 복도 끝, 빨간 오락실 문 앞인 거지. 문 옆 놋쇠 투입구가 동전을 자꾸 돌려보내는 거지. 왜 그런지 자석으로 가려 보는 거지.',
      start: '투입구 살펴보기',
      art: arcadeDoorSvg(0, { label: '빨간 오락실 문과 문 옆 놋쇠 투입구. 문틀 위 작은 전구 12개는 모두 꺼져 있음' }),
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '철이 있는지 없는지, 자석으로 가려낸 거지. 푸흡, 제법인 거지.',
      findClue: '영상 끝부분, 투입구 유리창에 떠오른 네 글자를 넣어 보는 거지.',
      // 단서를 맞힌 뒤: 둥근 창 너머 불빛 두 개 (다음 회차 예고, 몸통은 보여 주지 않음)
      clueFx: { art: ROUND_WINDOW_EYES, sound: '띠링!', line: '…방금 둥근 창 너머에서 뭔가 깜빡인 거지. 문은 아직 잠겨 있는데.' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
