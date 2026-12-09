// 시즌2 '오락실 문' 그림: 1층 복도 끝 빨간 오락실 문 + 문 옆 놋쇠 동전 투입구 + 문틀 위 작은 둥근 전구 12개 (숫자 없음)
// 전구는 시즌2 회차를 하나 끝낼 때마다 하나씩 켜짐 (24회차에 12개가 다 켜지면 문이 열림)
// lit: 켜진 전구 수, blink: 마지막으로 켜진 전구를 반짝이게 (css .bulb.is-new)
// 글자·숫자·실제 화폐 도안은 그리지 않는다.

export const BULBS = 12;

const bulbs = (lit, blink) => Array.from({ length: BULBS }, (_, i) => {
  const x = 62 + i * 16;
  const on = i < lit;
  return `<circle class="bulb ${on ? 'is-on' : ''} ${on && blink && i === lit - 1 ? 'is-new' : ''}" cx="${x}" cy="22" r="5"/>`;
}).join('');

// 문 그림 (오락실 문 앞 화면·들어가기 그림)
export function arcadeDoorSvg(lit = 0, { blink = false, label = '빨간 오락실 문과 문 옆 놋쇠 투입구. 문틀 위 작은 전구 12개' } = {}) {
  return `<svg viewBox="0 0 320 200" class="exp-art arcade-art" role="img" aria-label="${label}, 켜진 전구 ${lit}개">
  <rect width="320" height="200" fill="#26304F"/>
  <rect y="172" width="320" height="28" fill="#1A2140"/>
  <path d="M0 172h320" stroke="#3B4670" stroke-width="2"/>
  <rect x="52" y="10" width="200" height="24" rx="12" fill="#1A2140" stroke="#5A6590" stroke-width="2"/>
  <g class="bulb-row">${bulbs(lit, blink)}</g>
  <rect x="92" y="42" width="120" height="130" fill="#B8323F" stroke="#5A1520" stroke-width="4"/>
  <rect x="100" y="50" width="104" height="114" fill="none" stroke="#8E2430" stroke-width="2"/>
  <circle cx="152" cy="84" r="20" fill="#0F1630" stroke="#C9A24A" stroke-width="4"/>
  <circle cx="198" cy="112" r="4" fill="#C9A24A"/>
  <g class="inlet">
    <rect x="232" y="86" width="40" height="58" rx="4" fill="#B8913A" stroke="#6E5220" stroke-width="3"/>
    <rect x="242" y="94" width="20" height="5" rx="2" fill="#2A1E0A"/>
    <circle cx="252" cy="114" r="8" fill="#3A4A66" stroke="#6E5220" stroke-width="2"/>
    <path d="M240 132h24v8h-24z" fill="#8A6A2A" stroke="#6E5220" stroke-width="2"/>
  </g>
</svg>`;
}

// 둥근 창 너머 동그란 불빛 두 개가 깜빡임 (13회차 단서를 맞힌 뒤, 몸통은 보여 주지 않음)
export const ROUND_WINDOW_EYES = `<svg viewBox="0 0 160 120" class="exp-art window-eyes" role="img" aria-label="오락실 문의 둥근 창 너머 깜깜한 안쪽에서 동그란 불빛 두 개가 깜빡임">
  <rect width="160" height="120" fill="#B8323F"/>
  <circle cx="80" cy="60" r="44" fill="#0F1630" stroke="#C9A24A" stroke-width="6"/>
  <g class="eyes"><circle cx="66" cy="58" r="6" fill="#F2E27A"/><circle cx="94" cy="58" r="6" fill="#F2E27A"/></g>
</svg>`;
