import { charNested } from './characters.js';

const lock = (x, y) => `
  <g transform="translate(${x} ${y})" class="lock">
    <path d="M4 9V5a6 6 0 0 1 12 0v4" fill="none" stroke="#8A93B8" stroke-width="3"/>
    <rect x="0" y="9" width="20" height="15" rx="3" fill="#8A93B8"/>
  </g>`;

// open: { kitchen, arcade, bus, basement, floor2, rooftop } — 문/공간이 열렸는지
// deco: true면 공동 목표 달성 장식(지붕 전구 줄과 축하 깃발)을 그림 (움직이지 않음)
// unlock: 'floor2'면 위층 창문 불이 켜지고 계단이 나타나는 연출용 요소를 넣음 (CSS .unlock-floor2)
// arcadeLit: 오락실 문틀 위 작은 전구 12개 중 켜진 수 (시즌2 회차를 끝낸 수)
export function sceneSvg(open, { deco = false, unlock = '', arcadeLit = 0 } = {}) {
  const door = (key, label, body) => `
    <g data-door="${key}" class="door ${open[key] ? 'door-open' : 'door-locked'}"
       tabindex="0" role="button" aria-label="${label}${open[key] ? ', 열려 있음' : ', 잠겨 있음'}">${body}</g>`;

  return `
<svg viewBox="0 0 360 320" class="scene-svg" role="group" aria-label="밤의 휴게소">
  <rect width="360" height="320" fill="#1C2747"/>
  <g fill="#FBF6EC" opacity=".7">
    <circle cx="30" cy="30" r="1.5"/><circle cx="92" cy="54" r="1"/><circle cx="160" cy="22" r="1.5"/>
    <circle cx="214" cy="60" r="1"/><circle cx="252" cy="18" r="1"/><circle cx="340" cy="86" r="1.5"/>
  </g>
  <circle cx="306" cy="42" r="17" fill="#FBF6EC"/>
  <circle cx="314" cy="36" r="15" fill="#1C2747"/>

  <rect y="268" width="360" height="52" fill="#141C36"/>
  <path d="M0 296H360" stroke="#F2A93B" stroke-width="3" stroke-dasharray="18 14" opacity=".5"/>

  <rect x="20" y="130" width="240" height="138" fill="#27345C" stroke="#0F1630" stroke-width="3"/>
  <rect x="12" y="118" width="256" height="16" fill="#33427A"/>
  <path d="M70 116v4M210 116v4" stroke="#8A93B8" stroke-width="3"/>
  <rect x="40" y="78" width="200" height="38" rx="6" fill="#0F1630" stroke="#F2A93B" stroke-width="2"/>
  <text x="140" y="104" text-anchor="middle" class="sign">어딘가 <tspan class="flicker">수상한</tspan> 휴게소</text>

  ${door('kitchen', '부엌문', `
    <path d="M40 268L104 268L128 304L16 304Z" fill="#F2A93B" opacity=".16"/>
    <rect x="40" y="170" width="64" height="98" fill="#F2A93B" stroke="#0F1630" stroke-width="3"/>
    <rect x="48" y="180" width="48" height="32" fill="#FBF6EC" opacity=".85"/>
    <circle cx="94" cy="228" r="3.5" fill="#1A1F33"/>
    <text x="72" y="162" text-anchor="middle" class="door-label">부엌</text>`)}

  ${door('arcade', '오락실 문', `
    <rect x="150" y="170" width="64" height="98" fill="${open.arcade ? '#B8323F' : '#1C2747'}" stroke="#E5658F" stroke-width="3" opacity="${open.arcade ? 1 : 0.75}"/>
    <text x="182" y="162" text-anchor="middle" class="door-label neon">오락실</text>
    ${open.arcade ? `<circle cx="182" cy="198" r="9" fill="#0F1630" stroke="#C9A24A" stroke-width="2.5"/>
    <rect x="218" y="214" width="10" height="16" rx="2" fill="#B8913A" stroke="#6E5220" stroke-width="1.5"/>
    <g class="arcade-bulbs" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<circle cx="${153.5 + i * 5.3}" cy="174" r="1.8" fill="${i < arcadeLit ? '#F2E27A' : '#4A5580'}"/>`).join('')}</g>` : lock(172, 204)}`)}

  ${door('bus', '버스 승강장', `
    <rect x="300" y="152" width="6" height="116" fill="#8A93B8"/>
    <rect x="280" y="128" width="46" height="28" rx="4" fill="#3B57A6" stroke="#FBF6EC" stroke-width="2"/>
    <text x="303" y="147" text-anchor="middle" class="bus-label">승강장</text>
    ${lock(293, 176)}`)}

  ${door('rooftop', '옥상 정원', `
    <rect x="240" y="76" width="40" height="42" fill="transparent"/>
    <g transform="translate(-122 -59) scale(1.5)">
      <path d="M244 117h22" stroke="${open.rooftop ? '#8ED8C9' : '#8A93B8'}" stroke-width="2"/>
      <path d="M245 117v-6M250 117v-6M255 117v-6M260 117v-6M265 117v-6M244 112h22" stroke="${open.rooftop ? '#8ED8C9' : '#4A5580'}" stroke-width="1.2"/>
      <g fill="${open.rooftop ? '#8ED8C9' : '#4A5580'}">
        <rect x="250" y="101" width="5" height="11" rx="2.5"/><rect x="247" y="104" width="3" height="5" rx="1.5"/><rect x="255" y="103" width="3" height="5" rx="1.5"/>
      </g>
      <rect x="248" y="111" width="9" height="6" fill="${open.rooftop ? '#C9A574' : '#4A5580'}"/>
    </g>
    <text x="261" y="86" text-anchor="middle" class="door-label small">옥상</text>`)}

  ${door('floor2', '2층 창문', `
    <rect x="216" y="137" width="40" height="26" rx="3" fill="${open.floor2 ? '#F2A93B' : '#0F1630'}" stroke="${open.floor2 ? '#FBF6EC' : '#8A93B8'}" stroke-width="2"/>
    <path d="M236 137v26" stroke="${open.floor2 ? '#B67518' : '#27345C'}" stroke-width="2"/>
    ${unlock === 'floor2' ? '<rect class="floor2-dim" x="215" y="136" width="42" height="28" rx="3" fill="#0F1630"/>' : ''}
    <text x="236" y="175" text-anchor="middle" class="door-label small">2층</text>`)}

  ${open.floor2 ? `<g class="stairs" aria-hidden="true" pointer-events="none">
    <path d="M226 230h6v-10h6v-10h6v-10h6v-10h4" fill="none" stroke-width="3" stroke-linejoin="round"/>
    <path d="M226 222l24-36" fill="none" stroke-width="1.5" opacity=".7"/>
  </g>` : ''}

  ${door('basement', '지하로 가는 문', `
    <rect x="222" y="252" width="34" height="14" fill="#0F1630" stroke="#8A93B8" stroke-width="2"/>
    <text x="239" y="245" text-anchor="middle" class="door-label small">지하</text>
    <rect x="214" y="232" width="50" height="38" fill="transparent"/>`)}

  ${deco ? `
    <g class="deco" aria-hidden="true">
      <path d="M12 118Q76 132 140 118Q204 132 268 118" fill="none" stroke="#8A93B8" stroke-width="1.5"/>
      ${[24, 48, 72, 96, 120, 160, 184, 208, 232, 256].map((x, i) => `<circle cx="${x}" cy="${123 + (i % 2) * 2}" r="3.2" fill="${['#F2A93B', '#8ED8C9', '#E5658F'][i % 3]}"/>`).join('')}
      <path d="M244 78v40" stroke="#8A93B8" stroke-width="2"/>
      <path d="M246 80h26l-6 7 6 7h-26z" fill="#E5658F"/>
    </g>` : ''}

  ${charNested('kkam', 108, 214, 40)}
</svg>`;
}
