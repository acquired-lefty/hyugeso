// 회차 스테이지 공통 틀: 들어가기 → 본 라운드 → 숨은 주문 → finish
// 회차 파일은 문제 내용(cfg)만 적고 mountStage(root, cfg, ctx)를 부른다. 예시: s1-w03.js
//
// cfg = {
//   episode: '3회차', title: '쿠키 공평하게 나누기',
//   host: 'tipo',                      // 그 회차 진행 캐릭터(hostFor): 들어가기·힌트·결과
//   intro: { line, start, art? },      // 첫 대사, 시작 버튼 글자, 장면 그림(선택)
//   rounds: [{ who, label?, line, steps: [step, …] }],   // 본 라운드 3개
//   bonus: { offer, who, line, steps },                    // 숨은 주문 (선택)
//   extra: { label, skip, who, line, steps },               // 본 라운드와 숨은 주문 사이의 선택 문제. skip 버튼으로 건너뛸 수 있음, 경험치 없음 (20회차 소리 듣기)
//   result: { clear, findClue },       // 결과 화면 대사 (선택, 없으면 characters.js LINES)
//   shuffle: true,                     // 여러 항목을 나열하는 문제(칸 나누기·모두 고르기·짝·3지선다·복습 보기)를 할 때마다 섞어 보여 줌 (8회차부터 필수)
// }
// step.kind: boxes(상자 담기) / sort(칸 나누기) / pick(모두 고르기) / choice(고르기)
//            deal(한 바퀴씩 나눠 담기) / div(몫·나머지) / fill(빈칸 숫자) / listen(소리 듣고 고르기)
//            pairs(짝마다 더 높은/큰 쪽 누르기: 칸 나누기의 짝 버전, 4회차)
//            table(자료 목록을 보고 표 빈칸을 숫자 버튼으로, 11회차)
//            review(복습 문제 pool에서 하나: 숫자 답은 숫자 버튼, 보기가 있으면 3지선다. 6회차 중간 복습)
//            launch(판 돌리기: 각을 숫자 버튼으로 넣고 발사, 공이 튀는 길을 보여 줌. 14회차)
//            draw(칸 누르기 따라 그리기: 본보기 그림을 보고 n×n 누름판의 칸을 켜고 끔, 16회차)
//            beat(박자에 맞춰 누르기: 준비 박 뒤 박마다 버튼을 누름, 소리 + 시간 판정, 17회차)
// 고르기(choice·listen)의 보기는 항상 3개. 숫자 답은 화면 숫자 버튼(0~9)으로만 입력
// fill의 strip: { total, per, placed? } 1분 한 칸짜리 시간 띠. [한 판 놓기]를 누르면 한 판 길이가 띠 아래에 놓임 (21회차)
// step.after: { text, sounds } 정답 뒤에 한 줄 설명과 소리 버튼을 보여 줌 (20회차)
// 모든 step에 hints: ['개념', '구체적으로 쪼개기'] (2단계)
import { h, bubble, josa } from '../ui.js';
import { LAUGH, LINES } from '../characters.js';
import { playSound, stopSound, startDrum } from '../sound.js';

const VOICE = LINES; // 캐릭터별 말투 (characters.js)

// 몫·나머지 오답 피드백 (방향만, 정답은 말하지 않음)
const DIV_MSG = {
  kkam: { qBig: '음… 몫이 너무 큰 거지. 그만큼씩 주면 모자라는 거지.', qSmall: '음… 몫이 너무 작은 거지. 더 나눠 줄 수 있는 거지.', rBig: '몫은 맞는 거지… 나머지가 너무 큰 거지.', rSmall: '몫은 맞는 거지… 나머지가 모자란 거지.' },
  tipo: { qBig: 'Stop. 한 접시에 그만큼 주면 쿠키가 모자라.', qSmall: '음… 몫이 너무 작아. 한 접시를 다시 세어 봐.', rBig: '음… 나머지가 너무 커.', rSmall: '음… 나머지가 모자라.' },
  ddal: { qBig: '몫이 너무 큽니다만. 그만큼씩 주면 쿠키가 모자랍니다만.', qSmall: '몫이 너무 작습니다만. 아직 더 나눠 줄 수 있습니다만.', rBig: '몫은 맞습니다만… 나머지가 너무 큽니다만.', rSmall: '몫은 맞습니다만… 나머지가 모자랍니다만.' },
};

// 오답 후 힌트를 바로 권하는 형태 (보기가 적어 두 번 틀리면 답이 좁혀짐)
const OFFER_FIRST = new Set(['choice', 'listen']);

const BOX_NAME = { 100: '통', 10: '봉지', 1: '낱개' };
// 상자 담기의 정답 합계 (tests/e2e.mjs도 사용)
export const boxTarget = (s) => s.target ?? s.per * s.times;

// 숫자 버튼판 (0~9, 최대 4자리). 칸이 여러 개면 칸을 눌러 고른 뒤 숫자를 누름
// fields: [{ label, unit }] → { el, get(i) } (빈칸이면 null)
export function numberPad(fields) {
  const vals = fields.map(() => '');
  let cur = 0;
  const outs = fields.map((f, i) => h('button', {
    class: 'pad-field', type: 'button', 'aria-pressed': String(i === 0), 'aria-label': `${f.label || '답'} 칸`,
    onclick: () => { cur = i; show(); },
  }, f.label ? h('span', { class: 'pad-label' }, f.label) : '', h('output', { class: 'pad-val' }, '?'), h('span', { class: 'pad-unit' }, f.unit || '')));
  function show() {
    outs.forEach((o, i) => {
      o.querySelector('.pad-val').textContent = vals[i] || '?';
      o.setAttribute('aria-pressed', String(i === cur));
    });
  }
  const type = (d) => { if (vals[cur].length < 4) vals[cur] = vals[cur] === '0' ? d : vals[cur] + d; };
  const key = (label, fn, aria) => h('button', { class: 'pad-key', type: 'button', 'aria-label': aria || label, onclick: () => { fn(); show(); } }, label);
  const el = h('div', { class: 'keypad' },
    h('div', { class: `pad-screen ${fields.length > 1 ? 'multi' : ''}`, 'aria-live': 'polite' }, ...outs),
    h('div', { class: 'pad-keys' },
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(String(n), () => type(String(n)))),
      key('지우기', () => { vals[cur] = ''; }, '모두 지우기'),
      key('0', () => type('0')),
      key('⌫', () => { vals[cur] = vals[cur].slice(0, -1); }, '한 칸 지우기')));
  if (fields.length === 1) outs[0].disabled = true; // 칸이 하나면 고를 필요 없음
  show();
  return { el, get: (i = 0) => (vals[i] === '' ? null : Number(vals[i])) };
}
export const keypad = (unit) => numberPad([{ unit }]);

// 보기 순서를 섞어 보여 줌 (회차 cfg.shuffle 또는 step.shuffle). 정답 판정은 원래 순서 기준이라 그대로
export const shuffled = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const mixIf = (on, arr) => (on ? shuffled(arr) : arr);
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];

const cookies = (n) => Array.from({ length: n }, () => h('span', { class: 'cookie', 'aria-hidden': 'true' }));

export function mountStage(root, cfg, { finish, exit }) {
  const host = cfg.host;
  const stats = { attempts: 0, hints: 0, bonus: false };
  const leave = () => { stopSound(); exit(); };
  const done = () => { stopSound(); finish({ ...stats }); };

  // cfg.wheels: 번호 자물쇠 숫자 바퀴 (12회차). 본 라운드를 하나 끝낼 때마다 그 라운드 칸에 숫자가 채워지고, 다 차면 자물쇠가 열림
  let filled = 0;
  const wheelLock = () => {
    if (!cfg.wheels) return '';
    const cells = cfg.wheels.map((d, i) => h('span', { class: `wheel ${i < filled ? 'is-set' : ''}` }, i < filled ? String(d) : ''));
    const el = h('div', { class: `wheel-door ${filled >= cfg.wheels.length ? 'is-open' : ''}` },
      h('div', { class: 'wheel-lock', role: 'img' },
        h('span', { class: 'wheel-shackle', 'aria-hidden': 'true' }),
        h('div', { class: 'wheel-body' }, h('div', { class: 'wheel-window' }, ...cells))));
    const label = () => el.firstChild.setAttribute('aria-label',
      `번호 자물쇠 ${cfg.wheels.map((d, i) => (i < filled ? d : '빈칸')).join(', ')}${filled >= cfg.wheels.length ? ', 열림' : ''}`);
    label();
    el.fill = (k) => {
      filled = Math.max(filled, k + 1);
      cells[k].textContent = String(cfg.wheels[k]);
      cells[k].classList.add('is-set', 'is-new');
      if (filled >= cfg.wheels.length) el.classList.add('is-open');
      label();
    };
    return el;
  };

  const header = (label) => h('header', { class: 'stage-head' },
    h('button', { class: 'link', onclick: leave }, '휴게소로'),
    h('span', { class: 'stage-step' }, label));

  function intro() {
    root.replaceChildren(h('section', { class: 'stage' },
      header(cfg.episode),
      h('h2', {}, cfg.title),
      wheelLock(),
      bubble(host, cfg.intro.line, { big: true }),
      // intro.art: 들어가기 장면 그림 (선택, 10회차 옥상 화단)
      cfg.intro.art ? h('div', { class: 'exp-figure intro-art', html: cfg.intro.art }) : '',
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => round(0) }, cfg.intro.start))));
  }

  // 한 라운드: steps를 하나씩 풀고, 다 풀면 onDone
  // skip: 건너뛰기 버튼 글자 (선택 문제에만, 맞히면 사라짐)
  function play(r, label, isBonus, onDone, skip) {
    const talk = h('div', { class: 'talk' }, bubble(r.who, r.line));
    const say = (who, text) => talk.replaceChildren(bubble(who, text));
    const progress = h('p', { class: 'muted small step-progress' });
    const body = h('div', { class: 'round-body' });
    const actions = h('div', { class: 'actions' });
    const lock = isBonus ? '' : wheelLock();
    const skipRow = skip ? h('div', { class: 'actions skip-row' }, h('button', { class: 'btn ghost', onclick: () => { stopSound(); onDone(); } }, skip)) : '';
    root.replaceChildren(h('section', { class: 'stage' }, header(label), lock, talk, progress, body, actions, skipRow));

    function step(i) {
      stopSound();
      if (i >= r.steps.length) { onDone(); return; }
      const s = r.steps[i];
      progress.textContent = r.steps.length > 1 ? `문제 ${i + 1} / ${r.steps.length}` : '';
      let wrongHere = 0;
      let hintStep = 0;
      let offerFirst = OFFER_FIRST.has(s.kind);

      const hintBtn = h('button', {
        class: 'btn ghost',
        onclick: () => {
          if (hintStep >= s.hints.length) { say(host, VOICE[host].noMore); return; }
          if (!isBonus) stats.hints += 1;
          say(host, s.hints[hintStep]);
          hintStep += 1;
        },
      }, '힌트 보기');

      const ctx = {
        r, s, body, actions, hintBtn, say,
        mix: s.shuffle ?? !!cfg.shuffle, // 보기 섞기
        offerFirst: () => { offerFirst = true; },
        attempt: () => { stats.attempts += 1; },
        correct(text) {
          stopSound();
          // s.noLaugh: 정답 대사를 웃음소리 없이 그대로 (구성문의 정답 대사가 따로 있을 때)
          say(r.who, s.noLaugh ? text : `${LAUGH[r.who]}${text ? ` ${text}` : ''}`);
          // 소리 버튼은 정답 뒤에도 다시 들을 수 있게 남겨 둠
          body.querySelectorAll('button:not(.sound-btn)').forEach((b) => { b.disabled = true; });
          hintBtn.disabled = true;
          if (s.after) body.append(h('p', { class: 'small after-note' }, s.after.text), ...(s.after.sounds ? soundRow(s.after.sounds) : []));
          if (skip && i === r.steps.length - 1) skipRow.remove();
          const last = i === r.steps.length - 1;
          const k = cfg.rounds.indexOf(r);
          if (last && lock && k >= 0 && k < cfg.wheels.length) lock.fill(k);
          actions.replaceChildren(h('button', { class: 'btn primary', onclick: () => step(i + 1) }, last ? '다음으로' : '다음 문제'));
        },
        wrong(msg) {
          wrongHere += 1;
          const offer = hintStep === 0 && (wrongHere >= 2 || offerFirst);
          say(r.who, offer ? `${msg} ${VOICE[r.who].offer}` : msg);
        },
      };
      body.replaceChildren();
      KINDS[s.kind](ctx);
    }
    step(0);
  }

  function round(i) {
    if (i >= cfg.rounds.length) { extra(); return; }
    const r = cfg.rounds[i];
    play(r, r.label || `라운드 ${i + 1} / ${cfg.rounds.length}`, false, () => round(i + 1));
  }

  function extra() {
    if (!cfg.extra) { bonusOffer(); return; }
    play(cfg.extra, cfg.extra.label, true, bonusOffer, cfg.extra.skip);
  }

  function bonusOffer() {
    if (!cfg.bonus) { done(); return; }
    root.replaceChildren(h('section', { class: 'stage' },
      header('숨은 주문'),
      bubble(cfg.bonus.offerWho || host, cfg.bonus.offer),
      h('div', { class: 'actions' },
        h('button', { class: 'btn ghost', onclick: done }, '오늘은 여기까지'),
        h('button', { class: 'btn primary', onclick: () => play(cfg.bonus, '숨은 주문', true, () => { stats.bonus = true; done(); }) }, '도전하기'))));
  }

  intro();
}

// 소리 버튼 줄 + 재생 상태 글 (누를 때만 재생). sounds: [{ label, src, tone? }], tone: 버튼 색 'cream'·'mint'·'amber' (20회차)
export function soundRow(sounds, onError) {
  const status = h('p', { class: 'muted small sound-status', role: 'status' });
  const btns = sounds.map((snd) => {
    const btn = h('button', {
      class: `btn sound-btn ${snd.tone ? `tone-${snd.tone}` : ''}`, type: 'button',
      onclick: () => {
        document.querySelectorAll('.sound-btn.is-playing').forEach((b) => b.classList.remove('is-playing'));
        document.querySelectorAll('.sound-status').forEach((x) => { x.textContent = ''; });
        btn.classList.add('is-playing');
        status.textContent = `${snd.label} 재생 중…`;
        playSound(snd.src, {
          onEnd: () => { btn.classList.remove('is-playing'); status.textContent = '다시 들으려면 한 번 더 누르세요.'; },
          onError: () => { if (!btn.classList.contains('is-playing')) return; btn.classList.remove('is-playing'); status.textContent = '소리가 안 나와요. 기기 소리를 켜고 다시 눌러 보세요.'; onError?.(); },
        });
      },
    }, h('span', { class: 'sound-icon', 'aria-hidden': 'true' }, '▶'), snd.label);
    return btn;
  });
  return [h('div', { class: 'sound-row' }, ...btns), status];
}

// ---------- 문제 형태 ----------

// 몫·나머지 입력 칸 + 확인
function divInputs({ r, body, actions, hintBtn, say, attempt, correct, wrong }, n, d) {
  const pad = numberPad([{ label: '몫' }, { label: '나머지' }]);
  body.append(
    h('p', { class: 'div-eq', 'aria-label': `${n} 나누기 ${d}는 몫 몇, 나머지 몇` }, `${n} ÷ ${d} = □ … □`),
    h('p', { class: 'muted small pad-help' }, '몫 칸이나 나머지 칸을 누르고 숫자를 눌러요.'),
    pad.el);
  actions.replaceChildren(hintBtn, h('button', {
    class: 'btn primary',
    onclick: () => {
      const q = pad.get(0);
      const rem = pad.get(1);
      if (q == null || rem == null) { say(r.who, VOICE[r.who].typeFirst); return; }
      attempt();
      const Q = Math.floor(n / d);
      const R = n % d;
      const m = DIV_MSG[r.who];
      if (q === Q && rem === R) { correct(`${n} ÷ ${d} = ${Q} … ${R}.`); return; }
      // 몫이 틀리면 몫 방향만, 몫이 맞으면 나머지 방향만 알려 줌
      if (q !== Q) wrong(q > Q ? m.qBig : m.qSmall);
      else wrong(rem > R ? m.rBig : m.rSmall);
    },
  }, '확인'));
}

// 시간 띠 (21회차): 위 줄은 모래시계 시간(1분 한 칸), 아래 줄은 놓은 판. 시간을 넘기는 판까지 하나 놓아 볼 수 있음
function stripBoard({ total, per, placed = 0 }) {
  const max = Math.ceil(total / per);
  const cw = 300 / (max * per);
  const n = (v) => Number(v.toFixed(1));
  let k = placed;
  const fig = h('div', { class: 'exp-figure strip-figure' });
  const status = h('p', { class: 'muted small strip-status', role: 'status' });
  const add = h('button', { class: 'btn strip-add', type: 'button', onclick: () => { k += 1; draw(); } }, '한 판 놓기');
  const sub = h('button', { class: 'btn ghost strip-sub', type: 'button', onclick: () => { k -= 1; draw(); } }, '한 판 빼기');
  function draw() {
    const end = n(10 + total * cw);
    const over = k * per > total;
    fig.innerHTML = `<svg viewBox="0 0 320 112" class="exp-art strip-art" role="img" aria-label="${total}칸짜리 시간 띠. 아래에 ${per}칸짜리 판이 ${k}개 놓임">
  <rect width="320" height="112" rx="10" fill="#EADFC3"/>
  <text x="10" y="20" font-size="14" font-weight="700" fill="#1A1F33">모래시계 ${total}분</text>
  ${Array.from({ length: total }, (_, i) => `<rect class="strip-min" x="${n(10 + i * cw)}" y="28" width="${n(cw)}" height="24" fill="#F6DDA6" stroke="#7A5A2E" stroke-width="1.5"/>`).join('')}
  ${Array.from({ length: k }, (_, i) => `<g class="strip-game ${(i + 1) * per > total ? 'is-over' : ''}"><rect x="${n(11 + i * per * cw)}" y="62" width="${n(per * cw - 2)}" height="32" rx="5" fill="${(i + 1) * per > total ? '#F3C3D2' : '#8ED8C9'}" stroke="#1A1F33" stroke-width="2"/>${Array.from({ length: per - 1 }, (__, j) => `<path d="M${n(10 + (i * per + j + 1) * cw)} 63v7" stroke="#1A1F33" stroke-width="1.5"/>`).join('')}</g>`).join('')}
  <path d="M${end} 24V102" stroke="#A33A62" stroke-width="3" stroke-dasharray="5 4"/>
  ${Array.from({ length: k }, (_, i) => `<text x="${n(10 + (i + 0.5) * per * cw)}" y="87" text-anchor="middle" font-size="14" font-weight="700" fill="#1A1F33" paint-order="stroke" stroke="${(i + 1) * per > total ? '#F3C3D2' : '#8ED8C9'}" stroke-width="6">한 판</text>`).join('')}</svg>`;
    add.disabled = k >= max;
    sub.disabled = k <= placed;
    status.textContent = over ? '빨간 점선이 모래시계가 끝나는 때예요. 마지막 판이 넘었어요.' : `띠 한 칸은 1분, 한 판은 ${per}칸이에요.`;
  }
  draw();
  return [fig, h('div', { class: 'strip-btns' }, sub, add), status];
}

const KINDS = {
  // 1회차: 100·10·1 단위 상자를 담아 레시피 × 주문 수 만들기
  // 기본은 1회차 방식(레시피 × 주문서). 다른 단위로 쓸 때(6회차 돈: 천 원·백 원)는
  // target(정답 합계), names(단위 이름), art(단위별 그림 class), cards(위쪽 카드), ask, item, send, cartNote, okText, msgs로 바꿈
  boxes(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong } = ctx;
    const target = boxTarget(s);
    const names = s.names || BOX_NAME;
    const art = (b) => s.art?.[b] || String(b);
    const fmt = (n) => (s.money ? n.toLocaleString('ko-KR') : String(n));
    const cart = Object.fromEntries(s.boxes.map((b) => [b, 0]));
    const totalEl = h('strong', { class: 'total-num' }, '0');
    const cartEl = h('div', { class: 'cart-chips' });
    const total = () => s.boxes.reduce((sum, b) => sum + b * cart[b], 0);
    function refresh() {
      totalEl.textContent = fmt(total());
      cartEl.replaceChildren(...s.boxes.filter((b) => cart[b] > 0).map((b) =>
        h('button', { class: `chip chip-${art(b)}`, 'aria-label': `${names[b]} 하나 빼기`, onclick: () => { cart[b] -= 1; refresh(); } },
          `${names[b]} ×${cart[b]}`)));
      if (!cartEl.children.length) cartEl.append(h('span', { class: 'muted' }, '아직 비어 있어요'));
    }
    const cards = s.cards || [
      { cls: 'recipe', tag: '레시피', line: `${s.dish} 1${s.dishUnit}`, big: `${s.item} ${s.per}${s.unit}` },
      { cls: 'slip', tag: '주문서', line: s.dish, big: `${s.times}${s.dishUnit}` },
    ];
    body.append(
      h('div', { class: 'order' }, ...cards.map((c) => h('div', { class: c.cls }, h('span', { class: 'tag' }, c.tag), h('p', {}, c.line), h('p', { class: 'big' }, c.big)))),
      h('p', { class: 'ask' }, s.ask || `창고에서 ${josa(s.item, '을', '를')} 몇 ${s.unit} 꺼내야 할까?`),
      h('div', { class: 'shelf' }, ...s.boxes.map((b) => h('button', { class: `box box-${art(b)}`, 'data-unit': b, onclick: () => { cart[b] += 1; refresh(); } },
        h('span', { class: 'box-art' }), h('span', { class: 'box-label' }, s.names ? names[b] : `${b}${s.unit} ${names[b]}`)))),
      h('div', { class: 'cart' },
        h('div', { class: 'cart-total' }, h('span', {}, `담은 ${s.item}`), totalEl, h('span', {}, s.unit)),
        h('p', { class: 'muted small' }, s.cartNote || '담은 상자를 누르면 하나씩 빠져요.'),
        cartEl));
    refresh();
    actions.replaceChildren(
      h('button', { class: 'btn ghost', onclick: () => { s.boxes.forEach((b) => { cart[b] = 0; }); refresh(); } }, '비우기'),
      hintBtn,
      h('button', {
        class: 'btn primary',
        onclick: () => {
          const t = total();
          if (t === 0) { say(r.who, s.msgs?.empty || '상자를 먼저 담아야 하는 거지.'); return; }
          attempt();
          if (t === target) { correct(s.okText ?? `${s.item} ${target}${s.unit}, 딱 맞는 거지.`); return; }
          wrong(t > target ? (s.msgs?.over || '음… 너무 많은 거지. 상자가 넘쳐.') : (s.msgs?.under || '음… 조금 모자란 거지.'));
        },
      }, s.send || '주방으로 보내기'));
  },

  // 칸 나누기: 물건마다 칸 버튼을 누름 (어느 물건이 틀렸는지는 말하지 않고, 칸마다 넘치는지·모자란지만)
  // 짝마다 하나 고르기: 고른 쪽은 첫 번째 칸(예: 높은 소리), 나머지는 두 번째 칸.
  // 틀리면 몇 짝이 바뀌었는지만 알려 줌 (어느 짝인지는 말하지 않음)
  // s.pairs: [{ a, b, pick: 'a' | 'b' }], s.bins: ['높은 소리', '낮은 소리'], s.msgs.swap(n)
  pairs(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong } = ctx;
    const chosen = s.pairs.map(() => null);
    const rows = s.pairs.map((pr, i) => {
      const btns = ['a', 'b'].map((side) => h('button', {
        class: 'pair-btn', 'aria-pressed': 'false', 'data-side': side,
        onclick: () => { chosen[i] = side; refresh(); },
      }, h('span', { class: 'pair-tag' }), pr[side]));
      const num = h('span', { class: 'pair-num' });
      return { btns, num, el: h('li', { class: 'pair-row', 'data-i': i }, num, h('div', { class: 'pair-btns' }, ...mixIf(ctx.mix, btns))) };
    });
    const shown = mixIf(ctx.mix, rows);
    shown.forEach((row, k) => { row.num.textContent = `짝 ${k + 1}`; });
    function refresh() {
      rows.forEach((row, i) => row.btns.forEach((b, j) => {
        const side = j === 0 ? 'a' : 'b';
        const state = chosen[i] == null ? 'none' : chosen[i] === side ? 'first' : 'second';
        b.setAttribute('aria-pressed', String(state === 'first'));
        b.dataset.bin = state;
        b.querySelector('.pair-tag').textContent = state === 'none' ? '' : s.bins[state === 'first' ? 0 : 1];
      }));
    }
    body.append(h('p', { class: 'ask' }, s.ask), h('ol', { class: 'pair-list' }, ...shown.map((row) => row.el)));
    refresh();
    actions.replaceChildren(hintBtn, h('button', {
      class: 'btn primary',
      onclick: () => {
        if (chosen.includes(null)) { say(r.who, s.msgs.notAll); return; }
        attempt();
        const off = chosen.filter((c, i) => c !== s.pairs[i].pick).length;
        if (!off) { correct(s.okText || ''); return; }
        wrong(s.msgs.swap(off));
      },
    }, '칸에 넣기'));
  },

  sort(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong } = ctx;
    const picked = s.items.map(() => null);
    const countEls = Object.fromEntries(s.bins.map((b) => [b.key, h('strong', {}, '0')]));
    const rows = s.items.map(([name], i) => {
      const btns = s.bins.map((b) => h('button', {
        class: `state-btn state-${b.key}`, 'aria-pressed': 'false',
        onclick: () => { picked[i] = b.key; refresh(); },
      }, b.name));
      return { btns, el: h('li', { class: `sort-item ${s.items[i][2] ? 'has-art' : ''}`, 'data-i': i },
        // 물건마다 그림을 붙일 수 있음: items: [[이름, 칸, SVG]] (8회차 동물)
        s.items[i][2] ? h('span', { class: 'sort-art', html: s.items[i][2] }) : '', h('span', { class: 'sort-name' }, name), h('div', { class: 'state-group', role: 'group', 'aria-label': `${name} 칸 고르기`, style: `grid-template-columns: repeat(${s.bins.length}, 1fr)` }, ...btns)) };
    });
    function refresh() {
      rows.forEach((row, i) => row.btns.forEach((b, j) => b.setAttribute('aria-pressed', String(picked[i] === s.bins[j].key))));
      for (const b of s.bins) countEls[b.key].textContent = picked.filter((p) => p === b.key).length;
    }
    // s.art: 위쪽 그림, s.artOk: 정답 뒤 그림에 붙일 class (13회차 토큰이 굴러가는 연출)
    const fig = s.art ? h('div', { class: 'exp-figure', html: s.art }) : '';
    body.append(
      fig,
      h('p', { class: 'ask' }, s.ask),
      h('ul', { class: 'sort-list' }, ...mixIf(ctx.mix, rows).map((row) => row.el)),
      h('div', { class: 'bins' }, ...s.bins.map((b) => h('div', { class: `bin bin-${b.key}` }, h('span', {}, `${b.name} 칸`), countEls[b.key]))));
    refresh();
    actions.replaceChildren(
      h('button', { class: 'btn ghost', onclick: () => { picked.fill(null); refresh(); } }, '비우기'),
      hintBtn,
      h('button', {
        class: 'btn primary',
        onclick: () => {
          if (picked.includes(null)) { say(r.who, s.emptyMsg || '아직 칸을 안 고른 물건이 있는 거지.'); return; }
          attempt();
          if (picked.every((p, i) => p === s.items[i][1])) {
            if (s.artOk && fig) fig.classList.add(s.artOk);
            correct(s.okText);
            return;
          }
          // s.wrongMsg: 칸 개수 대신 회차 구성문의 방향 문구, s.itemMsgs: 특정 물건을 틀렸을 때 덧붙이는 문구 (13회차)
          const extra = Object.entries(s.itemMsgs || {}).find(([i]) => picked[i] !== s.items[i][1]);
          if (s.wrongMsg) { wrong(extra ? `${s.wrongMsg} ${extra[1]}` : s.wrongMsg); return; }
          const off = s.bins.map((b) => {
            const have = picked.filter((p) => p === b.key).length;
            const need = s.items.filter(([, k]) => k === b.key).length;
            return have === need ? null : { name: b.name, over: have > need };
          }).filter(Boolean);
          wrong(off.length
            ? `음… ${off.map((o, i) => (i < off.length - 1
              ? `${o.name} 칸은 ${o.over ? '넘치고' : '모자라고'}`
              : `${o.name} 칸은 ${o.over ? '넘치는' : '모자란'} 거지.`)).join(', ')}`
            : '음… 칸마다 개수는 맞는데, 자리가 바뀐 물건이 있는 거지.');
        },
      }, '칸에 넣기'));
  },

  // 맞는 것 모두 고르기: 고른 개수가 많은지·모자란지만 알려 줌
  pick(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong } = ctx;
    const on = s.items.map(() => false);
    // s.art: 그림(SVG). 그림 속 [data-pick="번호"] 요소를 눌러도 같은 보기가 골라짐 (5회차 원의 선)
    const fig = s.art ? h('div', { class: 'exp-figure pick-figure', html: s.art }) : null;
    const toggle = (i) => { on[i] = !on[i]; refresh(); };
    // 보기마다 그림을 붙일 수 있음: items: [[이름, 정답 여부, SVG], …] (7회차 피자)
    // s.row: 보기를 한 줄로 늘어놓음 (17회차 박 12개. 순서가 문제 내용이라 step.shuffle: false와 함께)
    // s.numbered: '피자'면 보이는 순서대로 "피자 ①, ②…" 이름을 붙임 (섞여도 번호가 차례대로 보이게)
    const order = mixIf(ctx.mix, s.items.map((_, i) => i));
    const pos = Object.fromEntries(order.map((i, k) => [i, k]));
    const btns = s.items.map(([name, , pic], i) => h('button', { class: `pick-btn ${pic ? 'has-art' : ''}`, 'aria-pressed': 'false', 'data-i': i, onclick: () => toggle(i) },
      pic ? h('span', { class: 'pick-art', html: pic }) : '', s.numbered ? `${s.numbered} ${CIRCLED[pos[i]]}` : name));
    function refresh() {
      btns.forEach((b, i) => b.setAttribute('aria-pressed', String(on[i])));
      fig?.querySelectorAll('[data-pick]').forEach((el) => el.classList.toggle('is-on', on[Number(el.dataset.pick)]));
    }
    fig?.querySelectorAll('[data-pick]').forEach((el) => el.addEventListener('click', () => { if (!btns[0].disabled) toggle(Number(el.dataset.pick)); }));
    body.append(fig || '', h('p', { class: 'ask' }, s.ask), h('div', { class: `pick-grid ${s.art || s.items.some((it) => it[2]) ? 'pick-grid-6' : ''} ${s.row ? 'pick-row' : ''}` }, ...order.map((i) => btns[i])));
    actions.replaceChildren(hintBtn, h('button', {
      class: 'btn primary',
      onclick: () => {
        const have = on.filter(Boolean).length;
        if (!have) { say(r.who, VOICE[r.who].pickFirst); return; }
        attempt();
        if (on.every((v, i) => v === s.items[i][1])) { correct(s.okText); return; }
        const need = s.items.filter(([, v]) => v).length;
        wrong(have > need ? s.msgs.many : have < need ? s.msgs.few : s.msgs.swap);
      },
    }, '골랐어'));
  },

  // 고르기: 누르면 바로 확인, 정답이면 한 줄 설명
  choice(ctx) {
    const { r, s, body, actions, hintBtn, attempt, correct, wrong } = ctx;
    // s.artOk: 정답을 맞히면 그림에 붙일 class (예: 9회차 양팔저울이 기우는 연출)
    // s.wrongArts: 틀린 보기마다 위쪽 그림을 바꿔 보여 줌 (19회차 고른 거울대로 빛이 가는 길). 정답이면 원래 그림으로 돌아옴
    const fig = s.art ? h('div', { class: 'exp-figure', html: s.art }) : '';
    body.append(
      fig,
      h('p', { class: 'ask' }, s.ask),
      h('div', { class: 'choice-list' }, ...mixIf(ctx.mix, s.choices.map((c, i) => h('button', {
        class: 'choice-btn', 'data-i': i,
        onclick: () => {
          attempt();
          if (s.wrongArts && fig) fig.innerHTML = s.wrongArts[i] || s.art;
          if (i === s.answer && s.artOk && fig) fig.classList.add(s.artOk);
          if (i === s.answer) correct(s.explain || '');
          else wrong(s.wrongMsgs?.[i] || s.wrongMsg || VOICE[r.who].notIt);
        },
      // s.choiceArt: 보기마다 그림 (11회차 다섯 묶음 표시)
      }, s.choiceArt?.[i] ? h('span', { class: 'choice-art', html: s.choiceArt[i] }) : '', c)))));
    actions.replaceChildren(hintBtn);
  },

  // 소리 듣고 고르기: 소리 버튼을 눌러야 재생 (휴대폰 자동 재생 제한)
  listen(ctx) {
    const { r, s, body, say } = ctx;
    body.append(...soundRow(s.sounds, () => say(r.who, '…소리가 안 들리면 기기 소리를 켜 보는 거야.')));
    KINDS.choice(ctx);
  },

  // 한 바퀴 돌리기를 누를 때마다 접시마다 1개씩, 더 못 돌리면 멈추고 몫·나머지 입력
  deal(ctx) {
    const { r, s, body, actions, say } = ctx;
    let left = s.n;
    const plates = Array.from({ length: s.d }, () => 0);
    const tray = h('div', { class: 'tray-cookies' });
    const plateEls = plates.map((_, i) => h('div', { class: 'plate' },
      h('div', { class: 'plate-cookies' }), h('span', { class: 'plate-name' }, `접시 ${i + 1}`)));
    function draw() {
      tray.replaceChildren(...cookies(left));
      tray.setAttribute('aria-label', `쟁반에 남은 쿠키 ${left}개`);
      plateEls.forEach((el, i) => {
        el.firstChild.replaceChildren(...cookies(plates[i]));
        el.setAttribute('aria-label', `접시 ${i + 1}에 쿠키 ${plates[i]}개`);
      });
    }
    const turnBtn = h('button', {
      class: 'btn primary',
      onclick: () => {
        left -= s.d;
        for (let i = 0; i < s.d; i += 1) plates[i] += 1;
        draw();
        if (left >= s.d) return;
        say(r.who, `${s.stopLine} ${s.ask}`);
        body.append(h('p', { class: 'muted small' }, '한 접시에 담긴 수가 몫, 쟁반에 남은 수가 나머지예요.'));
        divInputs(ctx, s.n, s.d);
      },
    }, '한 바퀴 돌리기');
    body.append(
      h('p', { class: 'ask' }, `쿠키 ${s.n}개를 접시 ${s.d}개에 똑같이 나눠 담아요.`),
      h('div', { class: 'tray', role: 'img' }, h('span', { class: 'tray-name' }, '쟁반'), tray),
      h('div', { class: 'plates' }, ...plateEls));
    actions.replaceChildren(turnBtn);
    draw();
  },

  div(ctx) {
    ctx.body.append(h('p', { class: 'ask' }, ctx.s.story));
    divInputs(ctx, ctx.s.n, ctx.s.d);
  },

  // 복습 문제: pool에서 하나를 골라 출제. 숫자 답은 숫자 버튼, 보기가 있으면 3지선다
  review(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong, offerFirst } = ctx;
    const item = s.pool[Math.floor(Math.random() * s.pool.length)];
    s.hints = item.hints; // 힌트 버튼이 이 문제의 힌트를 말하게 함
    body.append(s.from ? h('p', { class: 'muted small' }, s.from) : '', h('p', { class: 'ask' }, item.q));
    if (item.choices) {
      offerFirst(); // 3지선다는 첫 오답부터 힌트 권유
      body.append(h('div', { class: 'choice-list' }, ...mixIf(ctx.mix, item.choices.map((c, i) => h('button', {
        class: 'choice-btn', 'data-i': i,
        onclick: () => { attempt(); if (i === item.answer) correct(`${c}. ${VOICE[r.who].right}`); else wrong(VOICE[r.who].notIt); },
      }, c)))));
      actions.replaceChildren(hintBtn);
      return;
    }
    const pad = keypad(item.unit);
    body.append(pad.el);
    actions.replaceChildren(hintBtn, h('button', {
      class: 'btn primary',
      onclick: () => {
        const v = pad.get();
        if (v == null) { say(r.who, VOICE[r.who].typeFirst); return; }
        attempt();
        if (v === item.answer) { correct(`${item.answer}${item.unit}. ${VOICE[r.who].right}`); return; }
        wrong(v > item.answer ? VOICE[r.who].tooMany : VOICE[r.who].tooFew);
      },
    }, '확인'));
  },

  // 표 빈칸 채우기: 자료 목록을 보고 항목별 수와 합계를 숫자 버튼으로 (11회차)
  // s.rows: 자료 목록(순서 그대로 보여 줌), s.cols: [{ label, answer, unit? }], 틀리면 첫 번째로 틀린 칸의 방향만
  // s.grid: 자료 목록 대신 두 줄 표 [[줄 이름, 칸, …], …]. '㉠'처럼 cols의 label로 시작하는 칸은 빈칸으로 표시 (18회차 교환표)
  // s.art·s.artOk: 위쪽 그림과 정답 뒤 붙일 class (18회차 셔터)
  table(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong } = ctx;
    const pad = numberPad(s.cols.map((c) => ({ label: c.label, unit: c.unit })));
    const fig = s.art ? h('div', { class: 'exp-figure', html: s.art }) : '';
    const isBlank = (t) => s.cols.some((c) => t.startsWith(c.label));
    body.append(
      fig,
      h('p', { class: 'ask' }, s.ask),
      s.grid
        ? h('table', { class: 'pair-table' }, h('tbody', {}, ...s.grid.map(([name, ...cells]) => h('tr', {},
          h('th', { scope: 'row' }, name), ...cells.map((t) => h('td', { class: isBlank(t) ? 'is-blank' : '' }, t))))))
        : h('ol', { class: 'ledger' }, ...s.rows.map((row) => h('li', {}, row))),
      h('p', { class: 'muted small pad-help' }, s.cols.length > 1 ? '칸을 누르고 숫자를 눌러요.' : '숫자를 눌러요.'),
      pad.el);
    actions.replaceChildren(hintBtn, h('button', {
      class: 'btn primary',
      onclick: () => {
        const vals = s.cols.map((_, i) => pad.get(i));
        if (vals.some((v) => v == null)) { say(r.who, VOICE[r.who].typeFirst); return; }
        attempt();
        const k = s.cols.findIndex((c, i) => vals[i] !== c.answer);
        if (k < 0) {
          if (s.artOk && fig) fig.classList.add(s.artOk);
          correct(s.okText || '');
          return;
        }
        const c = s.cols[k];
        wrong(`${c.label} 칸이 ${vals[k] > c.answer ? s.msgs.big : s.msgs.small} ${s.msgs.tail || ''}`.trim());
      },
    }, '확인'));
  },

  // 빈칸 숫자: 식 속 □에 들어갈 수 (많다/모자라다만 알려 줌)
  // s.near + s.msgs.far: 정답과 s.near보다 크게 차이 나면 방향 대신 far 문구 (14회차 각도기 반대쪽 눈금)
  // s.artOk: 정답 뒤 그림에 붙일 class (14회차 숨은 주문 서랍)
  fill(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong } = ctx;
    const pad = numberPad([{ label: '□' }]);
    const fig = s.art ? h('div', { class: 'exp-figure', html: s.art }) : '';
    body.append(
      fig,
      h('p', { class: 'ask' }, s.ask),
      ...(s.strip ? stripBoard(s.strip) : []),
      h('p', { class: 'div-eq', 'aria-label': s.eqLabel || s.eq }, s.eq),
      pad.el);
    actions.replaceChildren(hintBtn, h('button', {
      class: 'btn primary',
      onclick: () => {
        const v = pad.get();
        if (v == null) { say(r.who, VOICE[r.who].typeFirst); return; }
        attempt();
        if (v === s.answer) {
          if (s.artOk && fig) fig.classList.add(s.artOk);
          correct(s.okText);
          return;
        }
        if (s.near != null && s.msgs.far && Math.abs(v - s.answer) > s.near) { wrong(s.msgs.far); return; }
        wrong(v > s.answer ? s.msgs.big : s.msgs.small);
      },
    }, '확인'));
  },

  // 판 돌리기 (14회차): 판과 '공이 올라오는 길' 사이의 각을 숫자 버튼으로 넣고 [발사]
  // → 판이 그 각으로 돌고, 공이 아래에서 똑바로 올라와 판에 맞은 뒤 들어온 각과 같은 각으로 튀어 나감
  // s.answer: 구멍에 들어가는 각(1~89), s.gap: 꺾인 뒤 길과 처음 길 사이의 각(그림에 표시, = 180 − 2 × answer)
  // s.msgs: { up(공이 구멍보다 위로 = 각이 작음), down(아래로 = 각이 큼), range(0 이하·90 이상) }
  launch(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong } = ctx;
    const P = [210, 100]; const S = [210, 212]; const L = 116; const B = 40;
    const dir = (deg) => { const a = (deg * Math.PI) / 180; return [-Math.sin(a), -Math.cos(a)]; }; // 위쪽에서 왼쪽으로 deg만큼
    const at = (d, len) => [P[0] + d[0] * len, P[1] + d[1] * len];
    const hole = at(dir(2 * s.answer), L);
    // 꺾인 길과 처음 길(아래쪽) 사이 각 표시
    const arcR = 30;
    const a0 = [P[0], P[1] + arcR];
    const a1 = at(dir(2 * s.answer), arcR);
    const mid = dir(90 + s.answer); // 아래쪽과 구멍 쪽의 가운데 방향
    const lab = at(mid, arcR + 18);
    const svg = `<svg viewBox="0 0 320 232" class="exp-art launch-art" role="img" aria-label="핀볼 판 그림: 공은 아래에서 똑바로 올라와 판에 맞음. 구멍 쪽으로 꺾인 길과 처음 길 사이의 각은 ${s.gap}도. 판 아래쪽과 공이 올라오는 길 사이의 각에 물음표">
  <rect x="2" y="2" width="316" height="228" rx="14" fill="#1C2747" stroke="#C9A574" stroke-width="3"/>
  <path d="M${S[0]} ${S[1] - 10}V${P[1]}" stroke="#8ED8C9" stroke-width="2" stroke-dasharray="5 5"/>
  <path d="M${P[0]} ${P[1]}L${hole[0].toFixed(1)} ${hole[1].toFixed(1)}" stroke="#F2A93B" stroke-width="2" stroke-dasharray="5 5" opacity=".8"/>
  <path d="M${a0[0]} ${a0[1]}A${arcR} ${arcR} 0 0 1 ${a1[0].toFixed(1)} ${a1[1].toFixed(1)}" fill="none" stroke="#F2A93B" stroke-width="2"/>
  <text x="${lab[0].toFixed(1)}" y="${(lab[1] + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="#F2A93B">${s.gap}°</text>
  <circle class="hole" cx="${hole[0].toFixed(1)}" cy="${hole[1].toFixed(1)}" r="11" fill="#0B1022" stroke="#C9A24A" stroke-width="3"/>
  <line class="board" x1="${P[0]}" y1="${P[1] - B}" x2="${P[0]}" y2="${P[1] + B}" stroke="#C9A574" stroke-width="8" stroke-linecap="round"/>
  <path class="ask-arc" fill="#8ED8C9" fill-opacity=".35" stroke="#8ED8C9" stroke-width="3"/>
  <text class="ask-lab" text-anchor="middle" font-size="16" font-weight="700" fill="#8ED8C9">?</text>
  <circle cx="${P[0]}" cy="${P[1]}" r="3.5" fill="#7A5A2E"/>
  <rect x="${S[0] - 7}" y="${S[1] + 2}" width="14" height="14" rx="3" fill="#7E8796" stroke="#3A3A44" stroke-width="1.5"/>
  <g class="claw" transform="translate(252 192)">
    <path d="M0 -26V-12" stroke="#9AA3B2" stroke-width="2"/>
    <rect x="-10" y="-14" width="20" height="14" rx="5" fill="#C9CFD8" stroke="#5A6272" stroke-width="1.5"/>
    <g class="claw-eyes"><circle cx="-4" cy="-7" r="2.6" fill="#F2A93B"/><circle cx="4" cy="-7" r="2.6" fill="#F2A93B"/></g>
    <path d="M-8 0q-6 8 0 14M0 0v14M8 0q6 8 0 14" fill="none" stroke="#9AA3B2" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <text class="ding" x="276" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#E5658F">띠링!</text>
  <circle class="ball" cx="${S[0]}" cy="${S[1] - 6}" r="7" fill="#E4E8EE" stroke="#6E7685" stroke-width="2"/>
</svg>`;
    const fig = h('div', { class: 'exp-figure launch-figure', html: svg });
    const art = fig.firstChild;
    const board = art.querySelector('.board');
    const ball = art.querySelector('.ball');
    let shown = 20; // 처음 판 기울기(그림용, 세 문제 모두 같음 — 답의 실마리가 되지 않게)
    // 판 아래쪽 끝과 '공이 올라오는 길'(아래쪽) 사이 각: 아이가 넣는 각. 판이 돌면 같이 움직임
    const askArc = art.querySelector('.ask-arc');
    const askLab = art.querySelector('.ask-lab');
    const AR = 46;
    const setBoard = (deg) => {
      board.setAttribute('transform', `rotate(${-deg} ${P[0]} ${P[1]})`);
      const [x1, y1] = at(dir(180), AR); const [x2, y2] = at(dir(180 + deg), AR);
      askArc.setAttribute('d', `M${P[0]} ${P[1]}L${x1.toFixed(1)} ${y1.toFixed(1)}A${AR} ${AR} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}Z`);
      const [lx, ly] = at(dir(180 + deg / 2), AR + 16);
      askLab.setAttribute('x', (lx + 8).toFixed(1)); askLab.setAttribute('y', (ly + 5).toFixed(1));
    };
    const setBall = ([x, y], o = 1) => { ball.setAttribute('cx', x.toFixed(1)); ball.setAttribute('cy', y.toFixed(1)); ball.setAttribute('opacity', String(o)); };
    setBoard(shown);
    const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const tween = (ms, fn) => new Promise((done) => {
      if (still()) { fn(1); done(); return; }
      const t0 = performance.now();
      const tick = (t) => { const k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(tick); else done(); };
      requestAnimationFrame(tick);
    });
    const pad = keypad('°');
    body.append(fig, h('p', { class: 'ask' }, s.ask), pad.el);
    const fire = h('button', {
      class: 'btn primary',
      onclick: async () => {
        const v = pad.get();
        if (v == null) { say(r.who, VOICE[r.who].typeFirst); return; }
        if (v <= 0 || v >= 90) { say(r.who, s.msgs.range); return; }
        attempt();
        fire.disabled = true;
        art.classList.remove('is-hit');
        const from = shown;
        await tween(350, (k) => setBoard(from + (v - from) * k));
        shown = v;
        askLab.textContent = `${v}°`;
        await tween(450, (k) => setBall([S[0], S[1] - 6 + (P[1] - S[1] + 6) * k]));
        const end = at(dir(2 * v), v === s.answer ? L : 150);
        await tween(650, (k) => setBall([P[0] + (end[0] - P[0]) * k, P[1] + (end[1] - P[1]) * k], v === s.answer ? 1 - 0.6 * k : 1 - 0.7 * k));
        if (v === s.answer) {
          art.classList.add('is-hit');
          correct(s.okText);
          return;
        }
        setBall([S[0], S[1] - 6]);
        fire.disabled = false;
        wrong(v < s.answer ? s.msgs.up : s.msgs.down);
      },
    }, '발사');
    actions.replaceChildren(hintBtn, fire);
  },

  // 칸 누르기 따라 그리기 (16회차): 본보기(s.model SVG)를 보고 n×n 누름판의 칸을 누름. 누르면 켜지고 다시 누르면 꺼짐
  // s.n: 한 줄 칸 수(기본 9), s.cells: 켜야 할 칸 [[행, 열], …](1부터, 위→아래·왼→오), s.fixed: 처음부터 켜져 있고 바꿀 수 없는 칸
  // 켜진 칸 수가 다르면 msgs.count, 수는 같고 자리가 다르면 msgs.place (어느 칸인지는 말하지 않음)
  draw(ctx) {
    const { r, s, body, actions, hintBtn, say, attempt, correct, wrong } = ctx;
    const n = s.n || 9;
    const id = (row, col) => `${row},${col}`;
    const fixed = new Set((s.fixed || []).map(([a, b]) => id(a, b)));
    const want = new Set(s.cells.map(([a, b]) => id(a, b)));
    const on = new Set();
    const cells = [];
    for (let row = 1; row <= n; row += 1) {
      for (let col = 1; col <= n; col += 1) {
        const k = id(row, col);
        const lockedOn = fixed.has(k);
        const b = h('button', {
          class: `draw-cell ${lockedOn ? 'is-fixed' : ''}`, type: 'button', 'data-r': row, 'data-c': col,
          'aria-pressed': String(lockedOn), 'aria-label': `${row}째 줄 ${col}째 칸${lockedOn ? ', 처음부터 켜져 있음' : ''}`,
          disabled: lockedOn,
          onclick: () => { if (on.has(k)) on.delete(k); else on.add(k); b.setAttribute('aria-pressed', String(on.has(k))); count.textContent = on.size; },
        });
        cells.push(b);
      }
    }
    const count = h('strong', {}, '0');
    body.append(
      h('p', { class: 'ask' }, s.ask),
      h('div', { class: 'draw-wrap' },
        h('figure', { class: 'draw-model' }, h('div', { class: 'draw-model-art', html: s.model }), h('figcaption', { class: 'muted small' }, '본보기')),
        h('div', { class: 'draw-board', role: 'group', 'aria-label': `가로 ${n}칸, 세로 ${n}칸 누름판`, style: `grid-template-columns: repeat(${n}, 1fr)` }, ...cells)),
      h('p', { class: 'muted small draw-count' }, '내가 켠 칸 ', count, '개'));
    actions.replaceChildren(
      h('button', { class: 'btn ghost', onclick: () => { on.clear(); cells.forEach((c) => { if (!c.disabled) c.setAttribute('aria-pressed', 'false'); }); count.textContent = '0'; } }, '모두 끄기'),
      hintBtn,
      h('button', {
        class: 'btn primary',
        onclick: () => {
          if (!on.size) { say(r.who, s.msgs.empty); return; }
          attempt();
          if (on.size === want.size && [...want].every((k) => on.has(k))) { correct(s.okText); return; }
          wrong(on.size !== want.size ? s.msgs.count : s.msgs.place);
        },
      }, s.send || '다 그렸어요'));
  },

  // 박자에 맞춰 누르기 (17회차): 북이 같은 간격으로 울림. 준비 박(s.prep, 기본 4) 동안은 세기만 하고, 이어지는 s.beats(기본 8)박마다 누름
  // 박과의 차이가 ±s.tol초(기본 0.15) 안이면 긴 판이 한 칸 밝아지고, 벗어나면 그 문제를 처음부터
  // s.period: 박 간격(초), s.group: 있으면 묶음(4 = 센·여린·여린·여린)마다 '크게'·'작게' 버튼, s.art(): 그림 SVG([data-cell] 판 칸, [data-pad] 발판)
  // s.msgs: { early, late, button }. 소리가 안 나도 발판 불만 보고 할 수 있음
  beat(ctx) {
    const { s, body, actions, hintBtn, attempt, correct, wrong } = ctx;
    const prep = s.prep ?? 4;
    const count = s.beats ?? 8;
    const tol = (s.tol ?? 0.15) * 1000;
    const gap = s.period * 1000;
    const strong = (k) => (s.group ? k % s.group === 0 : false);
    const all = Array.from({ length: prep + count }, (_, k) => ({ at: k * s.period, strong: strong(k) }));
    const fig = h('div', { class: 'exp-figure beat-figure', html: s.art });
    const cells = [...fig.querySelectorAll('[data-cell]')];
    const pads = [...fig.querySelectorAll('[data-pad]')];
    const status = h('p', { class: 'beat-status', role: 'status' }, '');
    let run = null; // { t0, next(다음에 누를 박 번호), padOf }

    const keys = (s.group ? [['strong', '크게'], ['weak', '작게']] : [['any', '밟기']]).map(([key, label]) => {
      const b = h('button', { class: `beat-btn beat-${key}`, type: 'button', 'data-hit': key, disabled: true }, label);
      // 손가락이 닿는 순간을 잼(click은 손을 뗄 때라 늦음). 키보드는 click으로 들어옴(detail 0)
      b.addEventListener('pointerdown', (e) => { if (e.button === 0) hit(key); });
      b.addEventListener('click', (e) => { if (e.detail === 0) hit(key); });
      return b;
    });
    const start = h('button', { class: 'btn primary', onclick: go }, s.send || '북 울리기');
    const light = (n) => cells.forEach((c, i) => c.classList.toggle('is-on', i < n));
    const padsOff = () => pads.forEach((p) => p.classList.remove('is-on', 'is-strong'));

    function stop() {
      run = null;
      stopSound();
      padsOff();
      keys.forEach((b) => { b.disabled = true; });
      start.disabled = false;
      hintBtn.disabled = false;
    }
    function miss(msg) {
      stop();
      light(0);
      status.textContent = '처음부터 다시 해 봐요.';
      start.textContent = '다시 북 울리기';
      attempt();
      wrong(msg);
    }
    function hit(key) {
      if (!run?.t0) return;
      const now = performance.now();
      if (now - run.last < 90) return; // 손가락이 떨려 두 번 닿은 것
      const off = now - (run.t0 + run.next * gap);
      if (run.next === prep && off < -gap / 2) return; // 준비 박에 누른 것은 세지 않음
      run.last = now;
      if (off < -tol) { miss(s.msgs.early); return; }
      if (off > tol) { miss(s.msgs.late); return; }
      if (s.group && (key === 'strong') !== strong(run.next)) { miss(s.msgs.button); return; }
      run.next += 1;
      light(run.next - prep);
      if (run.next < prep + count) return;
      // 마지막 북소리가 끊기지 않게 조금 뒤에 마침
      const mine = run;
      mine.done = true;
      keys.forEach((b) => { b.disabled = true; });
      setTimeout(() => {
        if (run !== mine || !fig.isConnected) return;
        stop();
        attempt();
        status.textContent = '';
        correct(s.okText || '');
      }, 450);
    }
    async function go() {
      const mine = { t0: 0, next: prep, last: -1000, shown: -1, padOf: [] };
      run = mine;
      light(0);
      start.disabled = true;
      hintBtn.disabled = true;
      status.textContent = '준비 박 네 번은 세기만 해요.';
      // 작은 화면: 시작 버튼이 아래에 있어 그림과 누를 버튼이 함께 보이게 올림
      keys[0].scrollIntoView({ block: 'nearest' });
      fig.scrollIntoView({ block: 'nearest' });
      // 발판 네 개 중 하나에 불: 바로 앞과 다른 발판(위치는 박과 상관없음)
      all.forEach((_, k) => {
        const rest = pads.map((__, i) => i).filter((i) => i !== mine.padOf[k - 1]);
        mine.padOf.push(rest[Math.floor(Math.random() * rest.length)]);
      });
      const t0 = await startDrum(all);
      if (run !== mine || !fig.isConnected) return;
      if (t0 == null) { stop(); return; }
      mine.t0 = t0;
      fig.dataset.t0 = String(t0); // 자동 검사가 박 시각을 읽음
      keys.forEach((b) => { b.disabled = false; });
      const tick = () => {
        if (run !== mine) return;
        if (!fig.isConnected) { run = null; return; } // 화면을 나감
        const t = performance.now() - t0;
        const k = Math.floor(t / gap);
        if (k !== mine.shown && k >= 0 && k < all.length) {
          mine.shown = k;
          padsOff();
          pads[mine.padOf[k]]?.classList.add('is-on', ...(all[k].strong ? ['is-strong'] : []));
          if (k < prep) status.textContent = `준비 ${k + 1}`;
          else if (k === prep) status.textContent = '지금부터 박마다 눌러요!';
        }
        if (k >= 0 && t - k * gap > Math.min(gap * 0.55, 380)) padsOff();
        // 박을 놓침: 다음 박 쪽에 더 가까워지면 늦은 것으로 봄
        if (!mine.done && t - mine.next * gap > Math.max(tol, gap / 2)) { miss(s.msgs.late); return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    // 다른 앱으로 넘어가면 화면이 멈추므로 조용히 멈춤(틀린 것으로 세지 않음)
    const onHide = () => {
      if (!fig.isConnected) { document.removeEventListener('visibilitychange', onHide); return; }
      if (document.hidden && run && !run.done) { stop(); light(0); status.textContent = '잠깐 멈췄어요. 다시 북을 울려 주세요.'; }
    };
    document.addEventListener('visibilitychange', onHide);

    body.append(h('p', { class: 'ask' }, s.ask), fig, status,
      h('div', { class: 'beat-keys' }, ...keys),
      h('p', { class: 'muted small' }, '소리가 안 들리면 발판에 불이 켜지는 때에 맞춰 눌러요.'));
    actions.replaceChildren(hintBtn, start);
  },
};
