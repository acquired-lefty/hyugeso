import { charImg, charSvg, CHAR_NAME } from './characters.js';

export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

// big: 들어가기·결과·단서·복습·로그인처럼 캐릭터를 크게 보여 줄 곳 (Flow 캐릭터 그림)
// mood: big일 때 표정 (calm 평소 / serious 진지 / happy 웃음)
export function bubble(who, text, { big = false, mood = 'calm' } = {}) {
  return h('div', { class: `bubble bubble-${who}${big ? ' bubble-big' : ''}` },
    h('div', { class: 'bubble-face', html: big ? charImg(who, mood) : charSvg(who) }),
    h('div', { class: 'bubble-body' },
      h('span', { class: 'bubble-name' }, CHAR_NAME[who]),
      h('p', {}, text)));
}

// 숫자·한글 끝소리에 맞춰 을/를, 이/가 등을 붙임
const DIGIT_HAS_FINAL = { 0: true, 1: true, 2: false, 3: true, 4: false, 5: false, 6: true, 7: true, 8: true, 9: false };
export function josa(word, withFinal, withoutFinal) {
  const s = String(word);
  const last = s[s.length - 1];
  let hasFinal;
  if (/[0-9]/.test(last)) hasFinal = DIGIT_HAS_FINAL[last];
  else {
    const code = s.charCodeAt(s.length - 1);
    hasFinal = code >= 0xac00 && code <= 0xd7a3 ? (code - 0xac00) % 28 !== 0 : false;
  }
  return s + (hasFinal ? withFinal : withoutFinal);
}

export const normalize = (s) => String(s).replace(/\s+/g, '').toLowerCase();

// 영상 암호 지문: 띄어쓰기 무시·소문자로 바꾼 뒤 SHA-256 (회차 파일의 clue.hash와 비교)
export async function clueHash(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalize(s)));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
