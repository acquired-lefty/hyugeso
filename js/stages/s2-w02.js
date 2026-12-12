// 14회차 (시즌2 '오락실 문' 둘째 회): 핀볼 판의 기울기 (수학 각도 [4수03-24], 관련 [4수03-02])
// 각 고르기(예각·직각·둔각) → 각도기 읽기(숫자 버튼) → 판 돌리기(각을 넣고 발사) → (숨은 주문) 일직선 위 세 각
// 진행 캐릭터: 규리사 (13~14회차). 조연 집게는 대사 없이 정답 때 눈 깜빡 + '띠링!' 글자
// 무대: 오락실 문 둥근 창 너머 핀볼 기계 — stages/index.js의 area: 'arcade'
// 영상 암호와 같거나 비슷한 표현은 화면·해설·힌트·제목에 쓰지 않는다 (구성문 금지 낱말 포함).
// 사실 확인: 직각 = 90°, 예각은 0°보다 크고 직각보다 작은 각, 둔각은 직각보다 크고 180°보다 작은 각, 일직선(평각) = 180°
//   (2022 개정 수학과 교육과정 4학년 '각도' [4수03-24]).
//   공은 판에 들어온 각과 같은 각으로 튀어 나간다(반사의 법칙을 판과 이루는 각으로 표현, 공의 회전·마찰은 무시한 단순 모형).
//   판 돌리기: 공이 꺾인 뒤 길과 처음 길 사이의 각을 g라 하면 판과 들어오는 길의 각 = (180 − g) ÷ 2 → g 90·120·60 → 45·30·60
import { mountStage } from './engine.js';
import { arcadeDoorSvg } from './arcade.js';

// 각도(수학 방향: 오른쪽 0°, 시계 반대 방향)로 점 찍기 (SVG는 y가 아래로 커짐)
const pt = (c, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)];
};
const f1 = (n) => n.toFixed(1);
// a1에서 a2까지 시계 반대 방향 호
const arc = (c, r, a1, a2) => {
  const [x1, y1] = pt(c, r, a1); const [x2, y2] = pt(c, r, a2);
  return `M${f1(x1)} ${f1(y1)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${f1(x2)} ${f1(y2)}`;
};

// 라운드 1: 공이 아래에서 올라와 판에 닿은 자리. 공이 올라온 길(아래쪽)과 판 사이의 각에 호 표시 (숫자 없음)
function angleArt(deg) {
  const C = [160, 92];
  const b1 = pt(C, 96, 270 - deg); const b2 = pt(C, 96, 90 - deg); // 판(한 직선)의 양 끝
  const down = pt(C, 90, 270);
  const ballAt = pt(C, 74, 270);
  return `<svg viewBox="0 0 320 190" class="exp-art angle-art" role="img" aria-label="핀볼 판 그림: 공이 아래에서 올라와 판에 닿음. 공이 올라온 길과 판 사이의 각에 호가 그려져 있음">
  <rect x="2" y="2" width="316" height="186" rx="14" fill="#1C2747" stroke="#C9A574" stroke-width="3"/>
  <path d="M${C[0]} ${C[1]}V${f1(down[1])}" stroke="#8ED8C9" stroke-width="3" stroke-dasharray="6 5"/>
  <line x1="${f1(b1[0])}" y1="${f1(b1[1])}" x2="${f1(b2[0])}" y2="${f1(b2[1])}" stroke="#C9A574" stroke-width="9" stroke-linecap="round"/>
  <path d="${arc(C, 40, 270 - deg, 270)}L${C[0]} ${C[1]}Z" fill="#F2A93B" fill-opacity=".35" stroke="none"/><path d="${arc(C, 40, 270 - deg, 270)}" fill="none" stroke="#F2A93B" stroke-width="3.5"/>
  <circle cx="${C[0]}" cy="${C[1]}" r="4" fill="#7A5A2E"/>
  <circle cx="${f1(ballAt[0])}" cy="${f1(ballAt[1])}" r="8" fill="#E4E8EE" stroke="#6E7685" stroke-width="2"/>
  <path d="M${f1(ballAt[0] + 16)} ${f1(ballAt[1] + 10)}v-16m-5 5l5-5 5 5" fill="none" stroke="#E4E8EE" stroke-width="2"/>
</svg>`;
}

// 라운드 2: 각도기(바깥 눈금은 왼쪽이 0, 안쪽 눈금은 오른쪽이 0). 가운데 점과 오른쪽 기준선이 맞춰져 있고 판이 한 눈금을 가리킴
// 판은 안쪽까지만 굵게, 눈금까지는 가는 선으로 이어 숫자를 가리지 않게 함 (숫자에는 종이색 테두리)
function protractorArt(deg) {
  const C = [170, 162]; const R = 146;
  const ticks = Array.from({ length: 181 }, (_, a) => {
    const big = a % 10 === 0; const mid = a % 5 === 0;
    const [x1, y1] = pt(C, R, a); const [x2, y2] = pt(C, R - (big ? 13 : mid ? 9 : 5), a);
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#5A4520" stroke-width="${big ? 1.8 : mid ? 1.2 : 0.6}"/>`;
  }).join('');
  const halo = 'paint-order="stroke" stroke="#FBF0D2" stroke-width="4" stroke-linejoin="round"';
  const labels = Array.from({ length: 19 }, (_, k) => k * 10).map((a) => {
    const at = Math.min(176, Math.max(4, a)); // 양 끝 숫자는 기준선 위로 조금 올림
    const [ox, oy] = pt(C, R - 24, at); const [ix, iy] = pt(C, R - 42, at);
    return `<text x="${f1(ox)}" y="${f1(oy + 4)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1A1F33" ${halo}>${180 - a}</text>`
      + `<text x="${f1(ix)}" y="${f1(iy + 4)}" text-anchor="middle" font-size="10" font-weight="700" fill="#A0401E" ${halo}>${a}</text>`;
  }).join('');
  const tip = pt(C, R + 12, deg); const inner = pt(C, R - 58, deg);
  return `<svg viewBox="0 0 340 186" class="exp-art protractor-art" role="img" aria-label="각도기 그림: 가운데 점과 오른쪽 기준선이 맞춰져 있고, 판이 눈금 하나를 가리킴. 바깥 눈금은 왼쪽이 0, 안쪽 눈금은 오른쪽이 0">
  <path d="M${C[0] - R} ${C[1]}A${R} ${R} 0 0 1 ${C[0] + R} ${C[1]}Z" fill="#FBF0D2" stroke="#8A6A33" stroke-width="2"/>
  ${ticks}
  <line x1="${C[0]}" y1="${C[1]}" x2="${f1(tip[0])}" y2="${f1(tip[1])}" stroke="#B0742E" stroke-width="2"/>
  ${labels}
  <line x1="${C[0]}" y1="${C[1]}" x2="${C[0] + R + 14}" y2="${C[1]}" stroke="#2E8C7A" stroke-width="4" stroke-linecap="round"/>
  <text x="${C[0] + R - 30}" y="${C[1] + 16}" text-anchor="middle" font-size="11" font-weight="700" fill="#2E8C7A">기준선</text>
  <line x1="${C[0]}" y1="${C[1]}" x2="${f1(inner[0])}" y2="${f1(inner[1])}" stroke="#B0742E" stroke-width="7" stroke-linecap="round"/>
  <circle cx="${f1(tip[0])}" cy="${f1(tip[1])}" r="3" fill="#B0742E"/>
  <circle cx="${C[0]}" cy="${C[1]}" r="4.5" fill="#1A1F33"/>
</svg>`;
}

// 숨은 주문: 일직선 위 세 각 35°, ?, 35° + 판 옆 작은 서랍과 집게 (정답 뒤 .is-open: 집게가 서랍을 집어 올림)
const BONUS_ART = (() => {
  const C = [140, 140];
  const r1 = pt(C, 110, 35); const r2 = pt(C, 110, 145);
  const l1 = pt(C, 56, 17.5); const l2 = pt(C, 44, 90); const l3 = pt(C, 56, 162.5);
  return `<svg viewBox="0 0 320 170" class="exp-art straight-art" role="img" aria-label="일직선 위 한 점에서 각 세 개가 나란히: 양쪽은 35도, 가운데는 물음표. 오른쪽 위에 작은 서랍과 집게">
  <rect x="2" y="2" width="316" height="166" rx="14" fill="#FBF6EC" stroke="#C9A574" stroke-width="2"/>
  <line x1="20" y1="${C[1]}" x2="262" y2="${C[1]}" stroke="#1A1F33" stroke-width="3"/>
  <line x1="${C[0]}" y1="${C[1]}" x2="${f1(r1[0])}" y2="${f1(r1[1])}" stroke="#1A1F33" stroke-width="3"/>
  <line x1="${C[0]}" y1="${C[1]}" x2="${f1(r2[0])}" y2="${f1(r2[1])}" stroke="#1A1F33" stroke-width="3"/>
  <path d="${arc(C, 34, 0, 35)}" fill="none" stroke="#2E8C7A" stroke-width="2.5"/>
  <path d="${arc(C, 26, 35, 145)}" fill="none" stroke="#E5658F" stroke-width="2.5"/>
  <path d="${arc(C, 34, 145, 180)}" fill="none" stroke="#2E8C7A" stroke-width="2.5"/>
  <text x="${f1(l1[0] + 4)}" y="${f1(l1[1] + 4)}" font-size="13" font-weight="700" fill="#2E8C7A">35°</text>
  <text x="${f1(l2[0])}" y="${f1(l2[1] + 5)}" text-anchor="middle" font-size="16" font-weight="700" fill="#E5658F">?</text>
  <text x="${f1(l3[0] - 30)}" y="${f1(l3[1] + 4)}" font-size="13" font-weight="700" fill="#2E8C7A">35°</text>
  <g class="drawer-set">
    <g class="claw-lift">
      <path d="M284 6V22" stroke="#9AA3B2" stroke-width="2"/>
      <rect x="275" y="20" width="18" height="12" rx="4" fill="#C9CFD8" stroke="#5A6272" stroke-width="1.5"/>
      <g class="claw-eyes"><circle cx="280.5" cy="26" r="2.2" fill="#F2A93B"/><circle cx="287.5" cy="26" r="2.2" fill="#F2A93B"/></g>
      <path d="M277 32q-5 7 0 12M284 32v12M291 32q5 7 0 12" fill="none" stroke="#9AA3B2" stroke-width="2.2" stroke-linecap="round"/>
      <g class="drawer"><rect x="266" y="44" width="36" height="22" rx="3" fill="#B8913A" stroke="#6E5220" stroke-width="2"/><circle cx="284" cy="55" r="3" fill="#6E5220"/></g>
    </g>
    <rect x="262" y="66" width="44" height="74" rx="4" fill="#3B57A6" stroke="#1C2747" stroke-width="2"/>
    <text class="ding" x="250" y="30" text-anchor="end" font-size="14" font-weight="700" fill="#E5658F">띠링!</text>
  </g>
</svg>`;
})();

const R1_HINTS = [
  '직각은 공책 모서리처럼 반듯한 각인 거지.',
  '직각 모서리를 각 위에 겹쳐 보면 되는 거지.',
];
const R1_STEP = (deg, answer, explain) => ({
  kind: 'choice',
  art: angleArt(deg),
  ask: '공이 올라온 길과 판 사이, 호를 그린 각은?',
  choices: ['예각', '직각', '둔각'],
  answer,
  wrongMsg: '음… 공책 모서리(직각)보다 좁은지 넓은지 대 보는 거지.',
  explain,
  hints: R1_HINTS,
});

const R2_STEP = (deg) => ({
  kind: 'fill',
  art: protractorArt(deg),
  ask: '판이 가리키는 눈금은 몇 도?',
  eq: '판과 기준선 사이 = □°',
  eqLabel: '판과 기준선 사이는 몇 도',
  answer: deg,
  near: 10,
  msgs: {
    far: '음… 기준선이 0에서 시작하는 쪽 눈금을 읽었는지 봐.',
    big: '음… 조금 커. 눈금을 한 칸씩 다시 세어 봐.',
    small: '음… 조금 모자라. 눈금을 한 칸씩 다시 세어 봐.',
  },
  okText: `${deg}도.`,
  hints: [
    '기준선이 닿은 쪽의 0부터 세는 거지.',
    '큰 눈금은 10도씩인 거지.',
  ],
});

const R3_HINTS = [
  '공은 들어온 각과 같은 각으로 튀어 나가는 거지.',
  '판을 따라 그은 직선은 180도인 거지. 180에서 꺾인 각을 빼고 둘로 나눠 보는 거지.',
];
const R3_MSGS = {
  up: '공이 구멍보다 위로 갔습니다만. 판을 조금 덜 세워 보십시오.',
  down: '공이 구멍보다 아래로 갔습니다만. 판을 조금 더 세워 보십시오.',
  range: '판은 0도보다 크고 90도보다 작게 맞춥니다만.',
};
const R3_STEP = (gap, answer, where) => ({
  kind: 'launch',
  gap,
  answer,
  ask: `${where} ? 표시한 각(판과 '공이 올라오는 길' 사이)을 몇 도로 맞출까?`,
  msgs: R3_MSGS,
  okText: `${answer}도, 공이 구멍으로 쏙 들어갔습니다만.`,
  hints: R3_HINTS,
});

const ROUNDS = [
  {
    who: 'kkam',
    line: '공이 아래에서 올라와 판에 닿는 자리인 거지. 공이 올라온 길과 판 사이에 생긴 각이 어떤 각인지 고르는 거지.',
    steps: [
      R1_STEP(40, 0, '공책 모서리보다 좁으니 예각인 거지.'),
      R1_STEP(90, 1, '공책 모서리처럼 반듯하니 직각인 거지.'),
      R1_STEP(130, 2, '공책 모서리보다 넓으니 둔각인 거지.'),
    ],
  },
  {
    who: 'tipo',
    line: 'Okay, 이번엔 각도기야. 가운데 점과 기준선은 맞춰 뒀어. 판이 가리키는 눈금을 읽어 봐.',
    steps: [R2_STEP(30), R2_STEP(60), R2_STEP(120)],
  },
  {
    who: 'ddal',
    line: '이제 판을 직접 돌려 공을 구멍에 넣을 차례입니다만. 각을 넣고 [발사]를 누르면 집게가 공을 쏩니다만.',
    steps: [
      R3_STEP(90, 45, '구멍이 판 바로 왼쪽이라 공이 90°로 꺾여야 합니다만.'),
      R3_STEP(120, 30, '꺾인 길과 처음 길 사이가 120°인 자리에 구멍이 있습니다만.'),
      R3_STEP(60, 60, '꺾인 길과 처음 길 사이가 60°인 자리에 구멍이 있습니다만.'),
    ],
  },
];

// 숨은 주문: 일직선 위 세 각
const BONUS = {
  offer: '공은 구멍에 다 넣은 거지… 판 옆 각 하나만 더 풀어 볼 거지?',
  who: 'tipo',
  line: '일직선 위 한 점에서 각 세 개가 나란히 있어. 양쪽은 35도씩. 가운데는 몇 도일까?',
  steps: [{
    kind: 'fill',
    art: BONUS_ART,
    artOk: 'is-open',
    ask: '가운데 각은 몇 도?',
    eq: '가운데 각 = □°',
    eqLabel: '가운데 각은 몇 도',
    answer: 110,
    msgs: { big: '음… 너무 커. 세 각을 더하면 일직선이 돼야 해.', small: '음… 모자라. 세 각을 더하면 일직선이 돼야 해.' },
    okText: '110도. 어, 집게가 판 옆 작은 서랍을 집어 올렸어.',
    hints: [
      '일직선은 180도인 거지.',
      '180에서 35를 두 번 빼 보는 거지.',
    ],
  }],
};

// 2주 후 복습 퀴즈 (수학: 숫자 답)
const REVIEW = [
  { q: '각도기의 가운데 점과 기준선을 맞추니, 다른 변이 기준선 쪽 0에서 시작하는 눈금 70에 닿았어. 이 각은 몇 도?', answer: 70, unit: '도',
    hints: ['기준선이 닿은 쪽의 0부터 세는 거지.', '그 쪽 눈금이 가리키는 수가 바로 각의 크기인 거지.'] },
  { q: '일직선 위 한 점에서 한쪽 각이 130도야. 나머지 각은 몇 도?', answer: 50, unit: '도',
    hints: ['일직선은 180도인 거지.', '180에서 130을 빼 보는 거지.'] },
  { q: '직각을 똑같이 둘로 나누면 한 각은 몇 도?', answer: 45, unit: '도',
    hints: ['직각은 90도인 거지.', '90을 2로 나눠 보는 거지.'] },
  { q: '공이 판에 25도로 들어왔어. 판에서 몇 도로 튀어 나갈까?', answer: 25, unit: '도',
    hints: ['공은 들어온 각과 같은 각으로 튀어 나가는 거지.', '들어온 각을 그대로 쓰면 되는 거지.'] },
];

export default {
  id: 's2-w02',
  conceptId: 'math-angle-01',
  review: REVIEW,
  // 암호는 화면 코드에 두지 않고 지문(SHA-256)만 둔다. 실제 암호: tests/clue-answers.json, 서버는 clue_keys 표(대표님이 대시보드에서 넣음)
  clue: { id: 's2-w02', hash: '6b30d1060945fa6ce6f02256f1c2cbfea4d27e4cd86402b89a21409696666c26', ask: '영상 끝부분, 김 서린 창에 떠오른 네 글자는?' },
  stage: {
    episode: '14회차 · 시즌2 둘째 회',
    title: '핀볼 판의 기울기',
    host: 'kkam',
    shuffle: true, // 나열형 문제의 보기를 할 때마다 섞음
    intro: {
      line: '오락실 문 둥근 창 너머에 핀볼 기계가 보이는 거지. 집게가 공을 쏘면, 판이 기운 만큼 공이 튀는 길이 달라지는 거지. 각을 재서 공을 구멍에 넣어 보는 거지.',
      start: '핀볼 판 들여다보기',
      art: arcadeDoorSvg(1, { label: '빨간 오락실 문과 둥근 창, 문 옆 놋쇠 투입구. 문틀 위 작은 전구 12개 중 첫 번째만 켜져 있음' }),
    },
    rounds: ROUNDS,
    bonus: BONUS,
    result: {
      clear: '각을 재서 판을 맞추니 공이 구멍으로 쏙 들어간 거지. 푸흡, 제법인 거지.',
      findClue: '영상 끝부분, 김 서린 창에 떠오른 네 글자를 넣어 보는 거지.',
      // 단서를 맞힌 뒤: 문틀 위 두 번째 전구가 켜지는 그림 + '띠링!'
      clueFx: { art: arcadeDoorSvg(2, { blink: true, label: '문틀 위 두 번째 전구가 켜진 오락실 문' }), sound: '띠링!', line: '…문틀 위 전구가 하나 더 켜진 거지. 둥근 창 너머에서 집게 눈도 깜빡인 거지.' },
    },
  },
  mount(root, ctx) { mountStage(root, this.stage, ctx); },
};
