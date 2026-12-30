// 체험 모드로 공개된 모든 회차를 끝까지 실행하는 자동 검사 (CI: .github/workflows/check.yml)
// 각 회차 파일의 stage 설정(정답 포함)을 읽어 문제 형태별로 자동으로 풀고,
// 휴대폰·태블릿·PC 세 폭에서 가로 넘침, 화면 오류, 경험치 기록을 확인한다.
// 실행: python3 -m http.server 8000 & node tests/e2e.mjs   (BASE 환경변수로 주소 변경)
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SEASON1, ALL_STAGES, DOOR_MAP, hostFor } from '../js/stages/index.js';
import { boxTarget } from '../js/stages/engine.js';

// 영상 암호 (화면 코드에는 지문만 있음)
const ANSWERS = JSON.parse(readFileSync(new URL('./clue-answers.json', import.meta.url), 'utf8'));
const SOURCES = readFileSync(new URL('../assets/sounds/SOURCES.md', import.meta.url), 'utf8');
const hashOf = (w) => createHash('sha256').update(w.replace(/\s+/g, '').toLowerCase(), 'utf8').digest('hex');

const { chromium } = await import(process.env.PW_MODULE || 'playwright');
const BASE = process.env.BASE || 'http://localhost:8000/';
const SHOTS = process.env.SHOTS || '';
const WIDTHS = [['mobile', 390], ['tablet', 820], ['pc', 1440]];

// 실제 Supabase 대신 체험 모드로 실행
const DEMO_CONFIG = "export const CONFIG = { SUPABASE_URL: '', SUPABASE_ANON_KEY: '', EMAIL_DOMAIN: 'hyugeso.local', XP_PER_LEVEL: 200 };";

const errors = [];
const fail = (msg) => errors.push(msg);

// 숫자 버튼판: 칸을 고르고(칸이 여러 개일 때) 지운 뒤 숫자를 누름
async function enterNumbers(p, values) {
  for (const [i, v] of values.entries()) {
    if (values.length > 1) await p.locator('.pad-field').nth(i).click();
    await p.locator('.pad-key[aria-label="모두 지우기"]').click();
    await pressNumber(p, v);
  }
}

// 보기 순서가 섞여도(stage.shuffle) 글자로 정확히 찾아 누름
const exact = (t) => new RegExp(`^\\s*${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
const btnText = (p, sel, text) => p.locator(sel).filter({ hasText: exact(text) });
// 원래 순서 번호(data-i)로 찾음: 화면에서 섞여도 같은 보기를 누름
const nth = (p, sel, i) => p.locator(`${sel}[data-i="${i}"]`);

const clickText = (p, text) => p.locator(`.stage button:text-is("${text}")`).click();

// 문제 형태별 자동 풀이 (정답 제출까지)
const SOLVE = {
  async boxes(p, s) {
    let rest = boxTarget(s);
    for (const b of [...s.boxes].sort((x, y) => y - x)) {
      const n = Math.floor(rest / b); rest -= n * b;
      for (let i = 0; i < n; i += 1) await p.locator(`.box[data-unit="${b}"]`).click();
    }
    await clickText(p, s.send || '주방으로 보내기');
  },
  async pairs(p, s) {
    for (const [i, pr] of s.pairs.entries()) await p.locator(`.pair-row[data-i="${i}"] .pair-btn[data-side="${pr.pick}"]`).click();
    await clickText(p, '칸에 넣기');
  },
  async sort(p, s) {
    for (const [i, [, key]] of s.items.entries()) await p.locator(`.sort-item[data-i="${i}"] .state-${key}`).click();
    await clickText(p, '칸에 넣기');
  },
  async pick(p, s) {
    // 보기 순서가 섞일 수 있어(shuffle) 글자로 찾아 누름
    for (const [i, [, ok]] of s.items.entries()) if (ok) await nth(p, '.pick-btn', i).click();
    await clickText(p, '골랐어');
  },
  async choice(p, s) { await nth(p, '.choice-btn', s.answer).click(); },
  async listen(p, s) {
    await p.locator('.sound-btn').first().click();
    await nth(p, '.choice-btn', s.answer).click();
  },
  async deal(p, s) {
    for (let i = 0; i < Math.floor(s.n / s.d); i += 1) await clickText(p, '한 바퀴 돌리기');
    await enterNumbers(p, [Math.floor(s.n / s.d), s.n % s.d]);
    await clickText(p, '확인');
  },
  async div(p, s) {
    await enterNumbers(p, [Math.floor(s.n / s.d), s.n % s.d]);
    await clickText(p, '확인');
  },
  async table(p, s) { await enterNumbers(p, s.cols.map((c) => c.answer)); await clickText(p, '확인'); },
  async fill(p, s) {
    if (s.strip) await tryStrip(p, s);
    await enterNumbers(p, [s.answer]);
    await clickText(p, '확인');
  },
  async launch(p, s) { await enterNumbers(p, [s.answer]); await clickText(p, '발사'); },
  async draw(p, s) {
    for (const [row, col] of s.cells) await p.locator(`.draw-cell[data-r="${row}"][data-c="${col}"]`).click();
    await clickText(p, s.send || '다 그렸어요');
  },
  // 박마다 맞는 버튼을 누름. 박 시각은 화면(performance.now 기준 data-t0)에서 읽음
  async beat(p, s) {
    await p.locator('.stage .actions .btn.primary').click();
    await runBeat(p, s, 0);
  },
  async review(p, s) {
    const q = await p.locator('.stage .ask').innerText();
    await answerItem(p, s.pool.find((x) => x.q === q));
  },
};

// 시간 띠 (21회차): 넘칠 때까지 한 판씩 놓으면 넘친 판만 색이 바뀌고, 처음 놓인 판보다 더 뺄 수는 없음
async function tryStrip(p, { strip: { total, per, placed = 0 } }) {
  const max = Math.ceil(total / per);
  const now = () => p.locator('.strip-game').count();
  const add = p.locator('.strip-add'); const sub = p.locator('.strip-sub');
  while (await sub.isEnabled()) await sub.click(); // 앞서 놓아 본 판이 있으면 처음으로
  if (await now() !== placed) fail(`strip ${total}/${per}: 처음 놓인 판 ${await now()}`);
  if (await p.locator('.strip-min').count() !== total) fail(`strip ${total}/${per}: 띠 칸 수가 다름`);
  for (let i = placed; i < max; i += 1) await add.click();
  const over = await p.locator('.strip-game.is-over').count();
  if (await now() !== max || over !== (max * per > total ? 1 : 0) || await add.isEnabled()) fail(`strip ${total}/${per}: 끝까지 놓은 모습이 다름`);
}

// 이미 시작한 북에 맞춰 누름. shift(ms): 일부러 늦거나 이르게, flip: 버튼을 바꿔 누름
async function runBeat(p, s, shift, flip = false) {
  await p.waitForFunction(() => !document.querySelector('.beat-btn')?.disabled);
  await p.evaluate(({ period, group, prep, beats, shift: d, flip: f }) => new Promise((done) => {
    const t0 = Number(document.querySelector('.beat-figure').dataset.t0);
    let k = prep;
    const timer = setInterval(() => {
      if (k >= prep + beats || document.querySelector('.beat-btn')?.disabled !== false) { clearInterval(timer); done(); return; }
      if (performance.now() < t0 + k * period * 1000 + d) return;
      const strong = group ? (k % group === 0) !== f : false;
      document.querySelector(group ? `.beat-${strong ? 'strong' : 'weak'}` : '.beat-any')
        .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
      k += 1;
    }, 4);
  }), { period: s.period, group: s.group || 0, prep: s.prep ?? 4, beats: s.beats ?? 8, shift, flip });
}

// 박자 문제의 오답: 이르게 / 늦게 / (센·여린) 버튼을 바꿔 누르면 그 문구가 나오고 처음부터
async function tryWrongBeat(p, s, tag) {
  // 판정 범위(tol)를 조금 벗어난 시각. 이른 쪽은 박 간격의 절반을 넘으면 준비 박으로 보아 무시되므로 그 안에서
  const tol = (s.tol ?? 0.15) * 1000;
  const early = -Math.min(s.period * 500 - 5, tol + 100);
  const cases = [['early', early, false], ['late', tol + 40, false], ...(s.group ? [['button', 0, true]] : [])];
  for (const [key, shift, flip] of cases) {
    await p.locator('.stage .actions .btn.primary').click();
    await runBeat(p, s, shift, flip);
    const said = await p.locator('.talk p').innerText();
    if (!said.startsWith(s.msgs[key])) fail(`${tag}: 박자 오답(${key}) 문구가 다름 (${said})`);
    if (await p.locator('.beat-art [data-cell].is-on').count()) fail(`${tag}: 박자 오답 뒤 판이 꺼지지 않음`);
  }
}

async function pressNumber(p, n) {
  for (const d of String(n)) await p.locator(`.pad-key[aria-label="${d}"]`).click();
}

// 복습 문제 하나 맞히기 (숫자 답 또는 3지선다)
async function answerItem(p, item) {
  if (item.choices) { await nth(p, '.choice-btn', item.answer).click(); return; }
  await enterNumbers(p, [item.answer]);
  await clickText(p, '확인');
}

// ---------- 게임 규칙 점검 (CLAUDE.md "게임 규칙") ----------
// 3지선다 보기 3개, 진행 캐릭터 2회마다 교대, 복습 형식(수학 숫자·과학 3지선다), 암호가 화면에 새지 않음
function checkRules(meta, mod, answer) {
  const tag = `rules/${meta.id}`;
  const st = mod.stage;
  if (st.host !== hostFor(meta.week)) fail(`${tag}: 진행 캐릭터 ${st.host} (규칙: ${hostFor(meta.week)})`);
  const steps = [...st.rounds, ...(st.extra ? [st.extra] : []), ...(st.bonus ? [st.bonus] : [])].flatMap((r) => r.steps);
  // 소리 파일이 실제로 있고 출처가 적혀 있는지
  const sounds = [...steps.flatMap((s) => [...(s.sounds || []), ...(s.after?.sounds || [])]), ...(st.result?.sound ? [st.result.sound] : [])];
  for (const { src } of sounds) {
    if (!existsSync(new URL(`../${src}`, import.meta.url))) fail(`${tag}: 소리 파일이 없음 ${src}`);
    else if (!SOURCES.includes(src.replace('assets/sounds/', ''))) fail(`${tag}: SOURCES.md에 출처가 없음 ${src}`);
  }
  for (const s of steps) {
    if ((s.kind === 'choice' || s.kind === 'listen') && s.choices.length !== 3) fail(`${tag}: 보기 ${s.choices.length}개 (3개여야 함): ${s.ask}`);
    if (s.hints?.length !== 2 && s.kind !== 'review') fail(`${tag}: 힌트는 2단계여야 함: ${s.ask || s.kind}`);
  }
  // 모든 회차: 나열형 문제 보기 섞기 필수
  if (st.shuffle !== true) fail(`${tag}: stage.shuffle: true (보기 섞기)가 필요함`);
  const science = meta.subject.startsWith('과학');
  for (const item of mod.review || []) {
    if (item.choices && item.choices.length !== 3) fail(`${tag}: 복습 보기 ${item.choices.length}개: ${item.q}`);
    if (science && !item.choices) fail(`${tag}: 과학 회차 복습은 3지선다여야 함: ${item.q}`);
    // reviewChoices: 대표님이 수학 회차 복습을 3지선다로 정한 경우(11회차)
    if (meta.subject.startsWith('수학') && item.choices && !mod.reviewChoices) fail(`${tag}: 수학 회차 복습은 숫자 답이어야 함: ${item.q}`);
  }
  if (meta.open && !((mod.review || []).length >= 3 && mod.review.length <= 4)) fail(`${tag}: 복습 문제는 3~4개 (지금 ${(mod.review || []).length}개)`);
  if (answer) {
    // 암호를 반으로 나눠 사이에 두 글자까지 끼어도 걸러냄 (예: '자리를 차지')
    const w = answer.replace(/\s+/g, '');
    const half = Math.ceil(w.length / 2);
    const leak = new RegExp(`${w.slice(0, half)}.{0,2}${w.slice(half)}`);
    const text = JSON.stringify({ st, review: mod.review, ask: mod.clue.ask, title: meta.title }).replace(/\s+/g, '');
    if (leak.test(text)) fail(`${tag}: 화면 문구에 암호 '${answer}'와 거의 같은 표현이 있음`);
  }
}

// 숫자 답의 오답: 하나 크게·하나 작게 넣으면 방향 문구가 나오고, 정답 뒤 연출(artOk)은 나오지 않음
async function tryWrongNumber(p, s, tag) {
  const answers = s.kind === 'fill' ? [s.answer] : s.cols.map((c) => c.answer);
  for (const [key, d] of [['big', 1], ['small', -1]]) {
    await enterNumbers(p, answers.map((v, i) => (i === 0 ? v + d : v)));
    await clickText(p, '확인');
    const said = await p.locator('.talk p').innerText();
    if (!said.includes(s.msgs[key])) fail(`${tag}: 숫자 오답(${key}) 문구가 다름 (${said})`);
    if (s.artOk && await p.locator(`.exp-figure.${s.artOk}`).count()) fail(`${tag}: 오답인데 정답 연출이 나옴`);
  }
}

// 오답을 내 보고 피드백이 나오는지 확인 (고르기·숫자·박자 형태)
async function tryWrong(p, s, tag, hinted = false) {
  if (s.kind === 'beat') { await tryWrongBeat(p, s, tag); return; }
  if (s.kind === 'fill' || s.kind === 'table') { await tryWrongNumber(p, s, tag); return; }
  if (s.kind !== 'choice' && s.kind !== 'listen') return;
  // 틀린 보기마다 다른 그림(wrongArts)이면 하나씩 눌러 그림이 바뀌는지 확인 (19회차)
  for (const [i, art] of (s.wrongArts || []).entries()) {
    if (i === s.answer) continue;
    await nth(p, '.choice-btn', i).click();
    const same = await p.evaluate((x) => { const d = document.createElement('div'); d.innerHTML = x; return document.querySelector('.stage .exp-figure').innerHTML === d.innerHTML; }, art);
    if (!same) fail(`${tag}: 오답 ${i} 그림이 바뀌지 않음`);
  }
  const wrongIdx = s.choices.findIndex((_, i) => i !== s.answer);
  await nth(p, '.choice-btn', wrongIdx).click();
  const said = await p.locator('.talk p').innerText();
  // 이미 힌트를 본 문제에서는 힌트를 다시 권하지 않는 것이 맞음
  if (!hinted && !/힌트/.test(said)) fail(`${tag}: 고르기 오답 뒤 힌트 권유가 없음 (${said})`);
}

// 소리 버튼을 누르면 '재생 중'이 되고 오류 문구가 나오지 않는지
async function playsSound(p, snd, tag) {
  const loaded = p.waitForResponse((r) => r.url().endsWith(snd.src), { timeout: 5000 }).then((r) => r.ok(), () => false);
  await p.locator('.sound-btn').filter({ hasText: snd.label }).last().click();
  await p.waitForTimeout(150);
  const state = (await p.locator('.sound-status').allInnerTexts()).join('');
  if (!state.includes(`${snd.label} 재생 중`)) fail(`${tag}: 소리 '${snd.label}' 상태 (${state})`);
  // 같은 파일을 다시 누르면 브라우저 저장본을 쓸 수 있어, 응답은 저장본이 아닐 때만 확인
  const seen = await p.evaluate((src) => performance.getEntriesByType('resource').some((e) => e.name.endsWith(src)), snd.src);
  if (!seen && !(await loaded)) fail(`${tag}: 소리 파일을 받지 못함 ${snd.src}`);
}

async function playRound(p, r, tag, { useHint, wrong, afterLast }) {
  for (let i = 0; i < r.steps.length; i += 1) {
    const s = r.steps[i];
    if (!SOLVE[s.kind]) { fail(`${tag}: 자동 풀이가 없는 문제 형태 ${s.kind}`); return; }
    // 첫 화면에 힌트 버튼이 없는 형태(예: 한 바퀴 돌리기)는 다음 라운드에서 힌트를 씀
    let hintedHere = false;
    if (useHint.left && await p.locator('.stage button:text-is("힌트 보기")').count()) {
      useHint.left = false;
      hintedHere = true;
      await clickText(p, '힌트 보기');
      const said = await p.locator('.talk p').innerText();
      if (said !== s.hints[0]) fail(`${tag}: 힌트 문구가 다름 (${said})`);
    }
    if (wrong) await tryWrong(p, s, tag, hintedHere);
    await SOLVE[s.kind](p, s);
    // 정답 뒤 한 줄 설명과 소리 버튼 (20회차): 누르면 소리 파일이 실제로 재생되는지
    if (s.after) {
      if ((await p.locator('.after-note').innerText()) !== s.after.text) fail(`${tag}: 정답 뒤 설명이 없음`);
      for (const snd of s.after.sounds || []) await playsSound(p, snd, tag);
    }
    if (afterLast && i === r.steps.length - 1) await afterLast();
    const next = i === r.steps.length - 1 ? '다음으로' : '다음 문제';
    await p.locator(`.stage button:text-is("${next}")`).click();
  }
}

async function checkOverflow(p, w, tag) {
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  if (sw > w) fail(`${tag}: 가로 넘침 ${sw}px > ${w}px`);
}

const browser = await chromium.launch();
const stages = [];
for (const meta of ALL_STAGES.filter((s) => s.open && s.load)) {
  const mod = (await meta.load()).default;
  const answer = ANSWERS[meta.id];
  if (!answer) fail(`${meta.id}: tests/clue-answers.json에 암호가 없음`);
  else if (hashOf(answer) !== mod.clue.hash) fail(`${meta.id}: 회차 파일의 clue.hash가 암호 '${answer}'와 맞지 않음`);
  stages.push({ meta, mod, answer: answer || '' });
}
for (const meta of ALL_STAGES.filter((s) => s.load)) checkRules(meta, (await meta.load()).default, ANSWERS[meta.id]);

for (const [name, w] of WIDTHS) {
  const full = name === 'mobile';
  const p = await (await browser.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' })).newPage();
  p.setDefaultTimeout(10000);
  p.on('pageerror', (e) => fail(`${name}: 화면 오류 ${e.message}`));
  await p.route('**/js/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: DEMO_CONFIG }));
  await p.route(/jsdelivr|fonts\.googleapis|fonts\.gstatic/, (r) => r.abort());
  await p.clock.setFixedTime(new Date('2027-01-07T09:00:00+09:00')); // 모든 회차 공개 이후 (21회차 2027-01-07)
  await p.goto(BASE);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.fill('#uid', 'tester');
  await p.click('text=휴게소 들어가기');
  await p.waitForSelector('.scene');

  for (const { meta, mod, answer } of stages) {
    const tag = `${name}/${meta.id}`;
    try {
      if (meta.area === 'arcade') {
        // 시즌2: 휴게소의 빨간 오락실 문 → 오락실 문 앞 회차 목록
        await p.click('[data-door="arcade"]');
        await p.waitForSelector('.arcade-weeks');
        await p.locator('.arcade-weeks .week', { hasText: meta.title }).locator('button:text-is("시작")').click();
      } else if (meta.place) {
        await p.click('[data-door="kitchen"]');
        await p.waitForSelector('.weeks');
        // 2층·옥상 방 회차: 부엌 카드는 2층으로 안내 → 2층 방 목록에서 시작
        await p.locator('.week', { hasText: meta.title }).locator('.btn').first().click();
        await p.waitForSelector('.place-rooms');
        await p.locator('.place-rooms .week', { hasText: meta.title }).locator('button:text-is("시작")').click();
      } else {
        await p.click('[data-door="kitchen"]');
        await p.waitForSelector('.weeks');
        await p.locator('.week', { hasText: meta.title }).locator('button:text-is("시작")').click();
      }
      await p.waitForSelector('.stage h2');
      await checkOverflow(p, w, `${tag}/intro`);
      await clickText(p, mod.stage.intro.start);
      const hint = { left: full }; // 휴대폰 폭에서는 힌트를 한 번 써 보고 '힌트 없이' 경험치가 빠지는지 확인
      for (const [i, r] of mod.stage.rounds.entries()) {
        // 12회차 번호 자물쇠: 라운드를 끝낼 때마다 숫자 바퀴가 한 칸씩 채워지고, 다 차면 열림
        const wheels = mod.stage.wheels;
        const afterLast = wheels && (async () => {
          const shown = (await p.locator('.wheel.is-set').allInnerTexts()).join('');
          if (shown !== wheels.slice(0, i + 1).join('')) fail(`${tag}/r${i + 1}: 숫자 바퀴 ${shown}`);
          const isOpen = await p.locator('.wheel-door.is-open').count();
          if (!!isOpen !== (i === wheels.length - 1)) fail(`${tag}/r${i + 1}: 자물쇠 열림 상태가 다름`);
        });
        await playRound(p, r, `${tag}/r${i + 1}`, { useHint: hint, wrong: full, afterLast });
        await checkOverflow(p, w, `${tag}/r${i + 1}`);
      }
      // 선택 문제 (20회차 소리 듣기): 태블릿 폭에서는 건너뛰고, 나머지 폭에서는 풀어 봄
      if (mod.stage.extra) {
        const x = mod.stage.extra;
        await checkOverflow(p, w, `${tag}/extra`);
        if (name === 'tablet') await clickText(p, x.skip);
        else {
          await playRound(p, x, `${tag}/extra`, { useHint: {}, wrong: full, afterLast: async () => {
            if (await p.locator(`.stage button:text-is("${x.skip}")`).count()) fail(`${tag}/extra: 맞힌 뒤에도 건너뛰기 버튼이 있음`);
            await checkOverflow(p, w, `${tag}/extra-after`);
          } });
        }
      }
      if (mod.stage.bonus) {
        await clickText(p, '도전하기');
        await playRound(p, mod.stage.bonus, `${tag}/bonus`, { useHint: {}, wrong: full });
      }
      await p.waitForSelector('.result');
      if (!(await p.locator(`.result .bubble-${hostFor(meta.week)}`).count())) fail(`${tag}: 결과 화면 대사가 진행 캐릭터가 아님`);
      if (mod.stage.result?.sound) await playsSound(p, mod.stage.result.sound, `${tag}/result`);
      if (mod.stage.result?.seasonBoard) {
        const n = await p.locator('.season-board li.is-done').count();
        if (n !== SEASON1.filter((s) => s.open && s.load).length) fail(`${tag}: 시즌 클리어 표시 ${n}칸`);
        await p.click('.egg-btn');
        if (!(await p.locator('.egg-line p').innerText()).includes(mod.stage.result.egg.line)) fail(`${tag}: 떡밥 대사가 없음`);
      }
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-${meta.id}-result.png`, fullPage: true });
      // 결과 화면의 '오늘은 여기까지'(21회차): 가장 큰 단추이고 휴게소로 돌아감. 태블릿 폭에서는 눌러 보고 오락실 목록에서 암호를 입력
      const bye = mod.stage.result?.bye;
      let clueBack = '휴게소로';
      if (bye) {
        const area = async (t) => { const b = await p.locator(`.result .actions button:text-is("${t}")`).boundingBox(); return b.width * b.height; };
        if (await area(bye) <= await area('암호 입력')) fail(`${tag}: '${bye}' 단추가 가장 크지 않음`);
      }
      if (bye && name === 'tablet') {
        await p.click(`.result button:text-is("${bye}")`);
        await p.waitForSelector('.scene');
        await p.click('[data-door="arcade"]');
        await p.locator('.arcade-weeks .week', { hasText: meta.title }).locator('button:text-is("암호 입력")').click();
        clueBack = '오락실 문 앞으로';
      } else await p.click('.result >> text=암호 입력');
      await p.fill('#clue', '틀린 암호');
      await p.click('.clue-form button:text-is("확인")');
      if (!/아닌|아니|아닙/.test(await p.locator('.talk p').innerText())) fail(`${tag}: 틀린 암호가 통과됨`);
      await p.fill('#clue', ` ${answer.slice(0, 2)} ${answer.slice(2)} `); // 띄어쓰기는 무시되어야 함
      await p.click('.clue-form button:text-is("확인")');
      const said = await p.locator('.talk p').innerText();
      if (!/단서 카드 획득/.test(said)) fail(`${tag}: 암호 입력 실패 (${said})`);
      if (!(await p.locator(`.talk .bubble-${hostFor(meta.week)}`).count())) fail(`${tag}: 암호 화면 대사가 진행 캐릭터가 아님`);
      await checkOverflow(p, w, `${tag}/clue`);
      // 회차별 단서 연출 (13회차 둥근 창 불빛)
      if (mod.stage.result?.clueFx && !(await p.locator('.clue-fx').count())) fail(`${tag}: 단서 연출이 없음`);
      // 문 지도 칸을 채우는 단서: 맞힌 뒤에만 '○/7' 안내
      if (DOOR_MAP.pieces.includes(meta.id)) {
        const banner = await p.locator('.map-banner').innerText();
        if (!banner.includes(`${DOOR_MAP.pieces.indexOf(meta.id) + 1}/${DOOR_MAP.total}`)) fail(`${tag}: 지도 안내 ${banner}`);
      }

      const db = await p.evaluate(() => JSON.parse(localStorage.getItem('hyugeso-demo-v1')));
      const log = db.xpLog.filter((x) => x.stage_id === meta.id).map((x) => x.source).sort().join(',');
      const expect = ['clear', 'team', 'clue', ...(mod.stage.bonus ? ['bonus'] : []), ...(full && !hint.left ? [] : ['no_hint'])].sort().join(',');
      if (log !== expect) fail(`${tag}: 경험치 기록 ${log} (기대 ${expect})`);
      if (!db.progress[meta.id]?.cleared) fail(`${tag}: 클리어 기록 없음`);
      await p.click(`.clue-form button:text-is("${clueBack}")`);
      if (clueBack !== '휴게소로') { await p.waitForSelector('.arcade'); await p.click('.arcade .stage-head button'); }
      await p.waitForSelector('.scene');
      // 중간 미션 첫 클리어 뒤 허브: 위층 불·계단 연출
      if (meta.id === 's1-w06') {
        if (!(await p.locator('.scene.unlock-floor2 .stairs').count())) fail(`${tag}: 위층 해금 연출이 없음`);
        if (!/위층/.test(await p.locator('.scene-tip p').innerText())) fail(`${tag}: 위층 해금 대사가 없음`);
      }
      // 12회차 첫 클리어 뒤 지하(옛 주인 관리실): 벽 지도 칸이 채워짐
      if (meta.id === 's1-w12') {
        await p.click('[data-door="basement"]');
        await p.waitForSelector('.office-map');
        const got = await p.locator('.office-map .map-cell.is-got').count();
        if (got !== 1) fail(`${tag}: 관리실 벽 지도 ${got}칸`);
        if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-basement.png`, fullPage: true });
        await checkOverflow(p, w, `${tag}/basement`);
        await p.click('.basement .stage-head button');
        await p.waitForSelector('.scene');
      }
      // 시즌2 회차 첫 클리어 뒤: 오락실 문틀 전구가 하나 켜짐
      if (meta.area === 'arcade') {
        await p.click('[data-door="arcade"]');
        await p.waitForSelector('.arcade-door');
        const lit = await p.locator('.arcade-door .bulb.is-on').count();
        const want = stages.filter((x) => x.meta.area === 'arcade' && stages.indexOf(x) <= stages.findIndex((y) => y.meta === meta)).length;
        if (lit !== want) fail(`${tag}: 오락실 문 전구 ${lit}개 (기대 ${want})`);
        if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-arcade.png`, fullPage: true });
        await checkOverflow(p, w, `${tag}/arcade`);
        await p.click('.arcade .stage-head button');
        await p.waitForSelector('.scene');
      }
      await p.click('.strip-link');
      const card = p.locator('.clue-card').nth(ALL_STAGES.indexOf(meta));
      if ((await card.locator('.clue-word').innerText()) !== answer.replace(/\s+/g, '')) fail(`${tag}: 단서 도감에 암호가 안 보임`);
      await p.click('.clue-book button:text-is("휴게소로")');
      await p.waitForSelector('.scene');
      console.log(`ok  ${tag}`);
    } catch (err) {
      fail(`${tag}: ${err.message.split('\n').slice(0, 4).join(' ')}`);
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-${meta.id}-fail.png`, fullPage: true });
      await p.goto(BASE); await p.waitForSelector('.scene');
    }
  }
  if (full) await extraChecks(p, w);
  await p.context().close();
}
await browser.close();

// 만드는 중인 회차(load는 있고 open: false)와 2층·지하 화면 (휴대폰 폭에서 한 번)
async function extraChecks(p, w) {
  const draft = ALL_STAGES.filter((s) => !s.open && s.load);
  for (const meta of draft) {
    const tag = `draft/${meta.id}`;
    try {
      const mod = (await meta.load()).default;
      await p.evaluate(async (id) => {
        const m = (await import(`./js/stages/${id}.js`)).default;
        const app = document.getElementById('app');
        app.replaceChildren(); window.__done = null;
        m.mount(app, { finish: (r) => { window.__done = r; }, exit: () => {} });
      }, meta.id);
      await clickText(p, mod.stage.intro.start);
      for (const [i, r] of mod.stage.rounds.entries()) {
        await playRound(p, r, `${tag}/r${i + 1}`, { useHint: {}, wrong: true });
        await checkOverflow(p, w, `${tag}/r${i + 1}`);
      }
      if (mod.stage.bonus) { await clickText(p, '도전하기'); await playRound(p, mod.stage.bonus, `${tag}/bonus`, { useHint: {} }); }
      const done = await p.evaluate(() => window.__done);
      if (!done || done.bonus !== !!mod.stage.bonus) fail(`${tag}: 끝까지 가지 못함 ${JSON.stringify(done)}`);
      console.log(`ok  ${tag}`);
    } catch (err) { fail(`${tag}: ${err.message.split('\n')[0]}`); }
  }

  // 2주 후 복습 퀴즈: 예약 날짜를 앞당겨 공개된 회차의 복습을 모두 풀어 봄
  try {
    await p.evaluate(() => {
      const db = JSON.parse(localStorage.getItem('hyugeso-demo-v1'));
      db.reviews.forEach((r, i) => { r.due_at = new Date(Date.now() - (100 - i) * 1000).toISOString(); });
      localStorage.setItem('hyugeso-demo-v1', JSON.stringify(db));
    });
    for (const { meta, mod } of stages) {
      await p.goto(BASE); await p.waitForSelector('.scene');
      await p.click('.review-alert button');
      await p.waitForSelector('.stage .ask');
      const head = await p.locator('.stage h2').innerText();
      const { mod: m, meta: mt } = stages.find((x) => head.startsWith(`${x.meta.week}회차`));
      const q = await p.locator('.stage .ask').innerText();
      const item = m.review.find((x) => x.q === q);
      if (!(await p.locator(`.talk .bubble-${hostFor(mt.week)}`).count())) fail(`review/${mt.id}: 복습 대사가 진행 캐릭터가 아님`);
      await answerItem(p, item);
      try { await p.locator('.talk p', { hasText: '+40' }).waitFor({ timeout: 5000 }); } catch { fail(`review/${mt.id}: 복습 정답 경험치 없음 (${await p.locator('.talk p').innerText()})`); }
      await checkOverflow(p, w, `review/${mt.id}`);
      void meta; void mod;
    }
    console.log('ok  review');
  } catch (err) { fail(`review: ${err.message.split('\n')[0]}`); }

  // 로그인 상태 유지: 끄면 새 탭(같은 브라우저)에서는 다시 로그인, 켜면 아이디 기억·새 탭에서도 로그인 유지
  try {
    const ctx = p.context();
    const openTab = async () => {
      const t = await ctx.newPage();
      await t.route('**/js/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: DEMO_CONFIG }));
      await t.route(/jsdelivr|fonts\.googleapis|fonts\.gstatic/, (r) => r.abort());
      await t.goto(BASE);
      await t.waitForSelector('.scene, #uid');
      return t;
    };
    const login = async (remember) => {
      await p.goto(BASE); await p.waitForSelector('.scene');
      await p.click('.status button:text-is("나가기")'); await p.waitForSelector('#uid');
      if ((await p.locator('#remember').isChecked()) !== remember) await p.click('#remember');
      await p.fill('#uid', 'tester'); await p.click('text=휴게소 들어가기'); await p.waitForSelector('.scene');
    };
    await login(false);
    await p.reload(); await p.waitForSelector('.scene, #uid');
    if (!(await p.locator('.scene').count())) fail('remember: 상태 유지를 꺼도 같은 탭 새로고침은 로그인이 남아야 함');
    let t = await openTab();
    if (await t.locator('.scene').count()) fail('remember: 상태 유지를 껐는데 새 탭에서 로그인돼 있음');
    if (await t.locator('#uid').inputValue()) fail('remember: 상태 유지를 껐는데 아이디가 기억됨');
    await t.close();
    await login(true);
    t = await openTab();
    if (!(await t.locator('.scene').count())) fail('remember: 상태 유지를 켰는데 새 탭에서 로그인이 풀림');
    await t.click('.status button:text-is("나가기")'); await t.waitForSelector('#uid');
    if ((await t.locator('#uid').inputValue()) !== 'tester') fail('remember: 아이디가 기억되지 않음');
    await checkOverflow(t, w, 'remember/login');
    await t.close();
    // 새 탭에서 나가기를 했으므로 다음 검사를 위해 다시 로그인
    await p.goto(BASE); await p.waitForSelector('#uid');
    await p.fill('#uid', 'tester'); await p.click('text=휴게소 들어가기'); await p.waitForSelector('.scene');
    console.log('ok  remember');
  } catch (err) { fail(`remember: ${err.message.split('\n')[0]}`); }

  // 소리: <audio>가 막힌 기기(앱 안 보기 창 등)에서도 두 번째 방법(Web Audio)으로 끝까지 재생되는지, 없는 파일은 오류로 알리는지
  try {
    const q = await (await browser.newContext({ serviceWorkers: 'block' })).newPage();
    q.setDefaultTimeout(10000);
    await q.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('막힘', 'NotSupportedError')); });
    await q.route(/jsdelivr|fonts\.googleapis|fonts\.gstatic/, (r) => r.abort());
    await q.goto(BASE);
    for (const [src, want] of [['assets/sounds/s2-w08/do-1.mp3', 'end'], ['assets/sounds/s2-w08/do-2.mp3', 'end'], ['assets/sounds/none.mp3', 'error']]) {
      await q.evaluate(async (x) => {
        const { playSound } = await import('./js/sound.js');
        const b = document.createElement('button');
        b.id = 'snd-test';
        b.onclick = () => playSound(x, { onEnd: () => { b.dataset.r = 'end'; }, onError: () => { b.dataset.r = 'error'; } });
        document.body.replaceChildren(b);
        b.textContent = '소리';
      }, new URL(src, BASE).href);
      await q.click('#snd-test');
      await q.waitForSelector('#snd-test[data-r]');
      const got = await q.getAttribute('#snd-test', 'data-r');
      if (got !== want) fail(`sound: ${src} → ${got} (기대 ${want})`);
    }
    await q.context().close();
    console.log('ok  sound');
  } catch (err) { fail(`sound: ${err.message.split('\n')[0]}`); }

  // 2층: 6회차 클리어 기록을 넣고 복습실·전시실 확인
  try {
    await p.evaluate(() => {
      const db = JSON.parse(localStorage.getItem('hyugeso-demo-v1'));
      db.progress['s1-w06'] = { stage_id: 's1-w06', cleared: true, attempts: 1, hints_used: 0, cleared_at: new Date().toISOString() };
      localStorage.setItem('hyugeso-demo-v1', JSON.stringify(db));
    });
    await p.goto(BASE); await p.waitForSelector('.scene');
    await p.click('[data-door="floor2"]');
    await p.click('.room-btn:has-text("복습실")');
    await p.locator('.gallery-item').first().locator('button').click();
    const mod = (await SEASON1[0].load()).default;
    const q = await p.locator('.stage .ask').innerText(); // 문제는 무작위라 화면에서 읽음
    const it = mod.review.find((x) => x.q === q);
    await enterNumbers(p, [it.answer + 1]);
    await clickText(p, '확인');
    if (!/너무 많은/.test(await p.locator('.talk p').innerText())) fail('floor2: 연습 오답 피드백 없음');
    await clickText(p, '⌫'); await clickText(p, '지우기');
    await pressNumber(p, it.answer);
    await clickText(p, '확인');
    if (!/맞는 거지/.test(await p.locator('.talk p').innerText())) fail('floor2: 연습 정답 처리 안 됨');
    await checkOverflow(p, w, 'floor2/practice');
    await p.click('.actions button:text-is("복습실로")');
    await p.click('button:text-is("2층으로")');
    await p.click('.room-btn:has-text("단서 전시실")');
    const words = await p.locator('.gallery .clue-word').allInnerTexts();
    if (!words.includes(ANSWERS['s1-w01'])) fail(`floor2: 전시실에 단서가 안 보임 (${words.join(',')})`);
    await checkOverflow(p, w, 'floor2/gallery');
    // 전시실 '영상 보기': 공개된 회차만 나오고, 공개 날짜 전 회차는 숨김
    const last = stages[stages.length - 1].meta;
    const videoButtons = async (opensAt) => {
      await p.evaluate(({ first, id, date }) => {
        const db = JSON.parse(localStorage.getItem('hyugeso-demo-v1'));
        const video_url = 'https://youtu.be/abcdefghijk';
        db.settings = { [first]: { stage_id: first, video_url }, [id]: { stage_id: id, opens_at: date, video_url } };
        localStorage.setItem('hyugeso-demo-v1', JSON.stringify(db));
      }, { first: SEASON1[0].id, id: last.id, date: opensAt });
      await p.goto(BASE); await p.waitForSelector('.scene');
      await p.click('[data-door="floor2"]');
      await p.click('.room-btn:has-text("단서 전시실")');
      await p.waitForSelector('.gallery');
      const has = (m) => p.locator('.gallery-item').nth(ALL_STAGES.indexOf(m)).locator('button:text-is("영상 보기")').count();
      return `${await has(SEASON1[0])},${await has(last)}`;
    };
    const before = await videoButtons('2099-01-01');
    if (before !== '1,0') fail(`floor2: 공개 전 전시실 영상 버튼 ${before} (기대 1,0)`);
    const after = await videoButtons(last.opensAt);
    if (after !== '1,1') fail(`floor2: 공개 뒤 전시실 영상 버튼 ${after} (기대 1,1)`);
    console.log('ok  floor2');
  } catch (err) { fail(`floor2: ${err.message.split("\n").slice(0, 3).join(" ")}`); if (SHOTS) await p.screenshot({ path: `${SHOTS}/floor2-fail.png`, fullPage: true }); }
}

if (errors.length) {
  console.error(`\n실패 ${errors.length}건\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(`\n모든 회차 통과 (${stages.length}개 × ${WIDTHS.length}폭)`);
