import { store, STATUS_MESSAGE } from './store.js';
import { h, bubble, normalize, clueHash, josa } from './ui.js';
import { sceneSvg } from './scene.js';
import { levelProgress, XP_LABEL } from './xp.js';
import { SEASON1, SEASON2, ALL_STAGES, TEAM_GOAL_ID, CLUE_TOTAL, DOOR_MAP, stageStatus, opensLabel, hostFor } from './stages/index.js';
import { arcadeDoorSvg, BULBS } from './stages/arcade.js';
import { LINES } from './characters.js';
import { AVATAR_PARTS, avatarSvg, normalizeAvatar } from './avatar.js';
import { youtubeId, embedUrl, watchUrl } from './video.js';
import { keypad, shuffled, soundRow } from './stages/engine.js';
import { stopSound } from './sound.js';

const root = document.getElementById('app');
let profile = null;
let teamBadge = false; // 공동 목표 달성 칭호 표시 여부 (휴게소 화면에서 갱신)
let settings = {};      // 회차 설정(공개 날짜·영상 주소), 로그인할 때 불러옴
let justUnlocked = '';  // 방금 열린 공간 ('floor2'): 다음 허브 화면에서 한 번 연출
const shownName = (p) => p.display_name || p.nickname;

function showError(err, retry) {
  root.replaceChildren(h('section', { class: 'panel' },
    bubble('kkam', err.message || '문제가 생긴 거지.'),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: retry }, '다시 시도'))));
}

async function guard(fn) {
  try { await fn(); } catch (err) { console.error(err); showError(err, () => guard(fn)); }
}

// ---------- 로그인 ----------
function renderLogin(message) {
  const idInput = h('input', { id: 'uid', name: 'uid', autocomplete: 'username', autocapitalize: 'none', required: true, value: store.lastId });
  const pwInput = h('input', { id: 'pw', name: 'pw', type: 'password', autocomplete: 'current-password', required: !store.isDemo });
  const remember = h('input', { id: 'remember', type: 'checkbox', checked: store.remember });
  const note = h('p', { class: 'form-note', role: 'alert' }, message || '');

  const form = h('form', {
    class: 'login',
    onsubmit: async (e) => {
      e.preventDefault();
      note.textContent = '';
      try {
        await store.login(idInput.value, pwInput.value, { remember: remember.checked });
        await boot();
      } catch (err) { note.textContent = err.message; }
    },
  },
  h('label', { for: 'uid' }, '아이디'), idInput,
  h('label', { for: 'pw' }, store.isDemo ? '비밀번호 (체험 모드에서는 비워도 돼요)' : '비밀번호'), pwInput,
  h('label', { class: 'check-row remember-row', for: 'remember' }, remember, ' 로그인 상태 유지'),
  h('p', { class: 'small muted remember-note' }, '친구나 가족과 같이 쓰는 기기라면 체크를 빼 주세요. 창을 닫으면 로그아웃돼요.'),
  note,
  h('button', { class: 'btn primary wide', type: 'submit' }, '휴게소 들어가기'));

  root.replaceChildren(h('section', { class: 'panel login-panel' },
    h('h1', { class: 'title' }, '어딘가 수상한 휴게소'),
    bubble('kkam', '…손님? 이름표부터 보여 주는 거지.', { big: true }),
    form,
    h('p', { class: 'signup-link' }, '처음 왔나요? ', h('button', { class: 'link', type: 'button', onclick: () => renderSignup() }, '가입 신청하기')),
    store.isDemo ? h('p', { class: 'demo-note' }, '체험 모드: 기록이 이 기기에만 저장돼요.') : null));
}

// ---------- 가입 신청 (아이디·비밀번호만, 대표님 승인 후 사용) ----------
function renderSignup() {
  const idInput = h('input', { id: 'su-id', autocomplete: 'username', autocapitalize: 'none', required: true, maxlength: 20 });
  const pwInput = h('input', { id: 'su-pw', type: 'password', autocomplete: 'new-password', required: true, minlength: 6 });
  const pw2Input = h('input', { id: 'su-pw2', type: 'password', autocomplete: 'new-password', required: true, minlength: 6 });
  const guardian = h('input', { id: 'su-guardian', type: 'checkbox' });
  const guardianRow = h('label', { class: 'check-row', for: 'su-guardian' }, guardian, ' 보호자(엄마·아빠 등)와 함께 신청하고 있어요');
  const age = (value, label) => h('label', { class: 'choice-chip' },
    h('input', { type: 'radio', name: 'su-age', value, onchange: () => { guardianRow.hidden = value !== 'child'; } }), ` ${label}`);
  const note = h('p', { class: 'form-note', role: 'alert' });
  guardianRow.hidden = true;

  const form = h('form', {
    class: 'login',
    onsubmit: async (e) => {
      e.preventDefault();
      note.textContent = '';
      if (pwInput.value !== pw2Input.value) { note.textContent = '비밀번호 두 칸이 서로 달라요.'; return; }
      const ageGroup = form.querySelector('input[name="su-age"]:checked')?.value;
      try {
        const res = await store.signup(idInput.value, pwInput.value, { ageGroup, guardianOk: guardian.checked });
        root.replaceChildren(h('section', { class: 'panel login-panel' },
          h('h1', { class: 'title' }, res.pending ? '신청 완료' : '가입 완료'),
          bubble('kkam', res.pending
            ? '신청서는 받은 거지. 대표님이 확인하고 승인하면 들어올 수 있는 거지.'
            : '체험 모드라 바로 들어갈 수 있는 거지.'),
          h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => renderLogin() }, '로그인 화면으로'))));
      } catch (err) { note.textContent = err.message; }
    },
  },
  h('label', { for: 'su-id' }, '아이디 (영어 소문자·숫자, 2~20글자)'), idInput,
  h('label', { for: 'su-pw' }, '비밀번호 (6글자 이상)'), pwInput,
  h('label', { for: 'su-pw2' }, '비밀번호 한 번 더'), pw2Input,
  h('fieldset', { class: 'age-field' },
    h('legend', {}, '누가 쓰나요?'),
    age('child', '어린이 (만 14세 미만)'), age('adult', '어른')),
  guardianRow,
  h('p', { class: 'small muted' }, '이름·학교·연락처는 받지 않아요. 아이디도 실제 이름 말고 별명으로 정해 주세요.'),
  note,
  h('button', { class: 'btn primary wide', type: 'submit' }, '가입 신청 보내기'));

  root.replaceChildren(h('section', { class: 'panel login-panel' },
    h('header', { class: 'stage-head' },
      h('button', { class: 'link', onclick: () => renderLogin() }, '로그인으로'),
      h('span', { class: 'stage-step' }, '가입 신청')),
    h('h1', { class: 'title' }, '가입 신청'),
    form));
}

// ---------- 상단 상태 ----------
function statusBar() {
  const pct = Math.round(levelProgress(profile.xp) * 100);
  return h('header', { class: 'status' },
    h('div', { class: 'who' },
      h('button', { class: 'who-btn', onclick: () => guard(renderProfile), 'aria-label': '내 프로필 꾸미기' },
        h('span', { class: 'who-avatar', html: avatarSvg(normalizeAvatar(profile.avatar, profile.nickname), { size: 36 }) }),
        h('strong', {}, shownName(profile))),
      h('span', { class: 'lv' }, `Lv.${profile.level}`),
      h('span', { class: 'title-badge' }, profile.title),
      teamBadge ? h('span', { class: 'title-badge team-badge' }, TEAM_TITLE) : null,
      profile.is_admin ? h('a', { class: 'link small', href: 'admin.html' }, '대시보드') : null),
    h('div', { class: 'xpbar', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': '다음 레벨까지' },
      h('span', { style: `width:${pct}%` })),
    h('button', { class: 'link small', onclick: async () => { await store.logout(); profile = null; teamBadge = false; renderLogin(); } }, '나가기'));
}

// ---------- 휴게소 (허브) ----------
const FLOOR2_STAGE = 's1-w06';   // 이 회차를 클리어하면 위층(2층 공간)이 열림
const BASEMENT_STAGE = 's1-w12'; // 이 회차를 클리어하면 지하가 열림
const TEAM_TITLE = '부엌 지킴이'; // 공동 목표 달성 + 한 번이라도 보탠 친구에게 붙는 칭호

const DOOR_LINE = {
  arcade: '오락실은 아직 잠겨 있는 거지. 부엌 주문부터.',
  bus: '버스는 아직 안 오는 거지. 시간표가 비어 있어.',
  floor2: '2층은 6회차 주문을 끝내면 불이 켜지는 거지.',
  rooftop: '옥상은 2층 계단으로 올라가는 거지. 6회차 주문을 끝내야 열리는 거지.',
  basement: '…거긴 아직. 12회차 번호 자물쇠를 풀어야 열리는 거지.',
};

async function renderHub() {
  const [clues, team, due, progress, helped] = await Promise.all([
    store.listClues(), store.teamGoal(TEAM_GOAL_ID), store.dueReviews(), store.allProgress(), store.helpedTeam(),
  ]);
  const teamDone = !!team && team.current >= team.target;
  teamBadge = teamDone && helped;
  const open = {
    kitchen: true, arcade: true, bus: false, // 오락실 문 앞(시즌2)은 항상 갈 수 있음
    floor2: !!progress[FLOOR2_STAGE]?.cleared,
    rooftop: !!progress[FLOOR2_STAGE]?.cleared, // 옥상은 2층에서 이어짐
    basement: !!progress[BASEMENT_STAGE]?.cleared,
  };

  const reviewAlert = due.length ? h('section', { class: 'review-alert' },
    bubble('kkam', `2주 전에 풀었던 주문, 기억나는지 보는 거지. 복습할 단서 ${due.length}개.`),
    h('button', { class: 'btn primary wide', onclick: () => guard(() => renderReview(due[0])) }, '복습하기')) : '';
  const unlock = justUnlocked && open[justUnlocked] ? justUnlocked : '';
  justUnlocked = '';
  const tip = h('div', { class: 'scene-tip' }, bubble('kkam', unlock === 'floor2'
    ? '위층 창문에 불이 켜진 거지. 계단도 생겼으니 창문을 눌러 올라가 보는 거지.'
    : teamDone
      ? '부엌 공동 목표를 다 채운 거지. 친구들 덕분에 휴게소가 반짝이는 거지.'
      : '불 켜진 문을 눌러 보는 거지.'));
  const scene = h('section', { class: `scene ${unlock ? `unlock-${unlock}` : ''}`, html: sceneSvg(open, { deco: teamDone, unlock, arcadeLit: arcadeLit(progress) }) });

  scene.querySelectorAll('[data-door]').forEach((el) => {
    const go = () => {
      const key = el.dataset.door;
      if (key === 'kitchen') guard(renderKitchen);
      else if (key === 'arcade') guard(renderArcade);
      else if (key === 'floor2' && open.floor2) guard(renderFloor2);
      else if (key === 'rooftop' && open.rooftop) guard(renderRooftop);
      else if (key === 'basement' && open.basement) guard(renderBasement);
      else tip.replaceChildren(bubble('kkam', DOOR_LINE[open[key] ? `${key}Open` : key] || DOOR_LINE[key]));
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  const teamPct = team ? Math.round((team.current / team.target) * 100) : 0;
  root.replaceChildren(
    statusBar(),
    // replaceChildren은 null을 "null" 글자로 표시하므로 빈 문자열 사용
    store.isDemo ? h('p', { class: 'demo-note' }, '체험 모드: 기록이 이 기기에만 저장돼요.') : '',
    h('div', { class: 'hub-layout' },
      scene,
      h('div', { class: 'hub-side' },
        reviewAlert,
        tip,
        h('section', { class: 'strip' },
          h('button', { class: 'strip-item strip-link', onclick: () => guard(renderClueBook) },
            h('span', { class: 'strip-label' }, '단서 도감 보기'),
            h('strong', {}, `${Object.keys(clues).length} / ${CLUE_TOTAL}`)),
          team ? h('div', { class: 'strip-item grow' },
            h('span', { class: 'strip-label' }, teamDone ? `${team.title} 달성!` : `${team.title}, 친구들과 함께`),
            h('div', { class: 'teambar' }, h('span', { style: `width:${teamPct}%` })),
            h('span', { class: 'small muted' }, `${team.current} / ${team.target}`)) : null))));
}

// ---------- 2층 (6회차 클리어 후): 복습실 + 단서 전시실 ----------
const pageHead = (label, back) => h('header', { class: 'stage-head' },
  h('button', { class: 'link', onclick: () => guard(back) }, back === renderHub ? '휴게소로' : '2층으로'),
  h('span', { class: 'stage-step' }, label));

// 2층·옥상 방에서 하는 회차 (stages/index.js의 place: 'floor2' | 'rooftop'). 둘 다 6회차 클리어로 열림
const roomsAt = (place) => SEASON1.filter((s) => s.place === place);
const PLACE_NAME = { floor2: '2층', rooftop: '옥상' };

// 2층에서 계단으로 이어지는 옥상 정원
async function renderRooftop() {
  const progress = await store.allProgress();
  const rooms = roomsAt('rooftop');
  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel rooftop' },
      pageHead('옥상', renderHub),
      h('h2', {}, '휴게소 옥상 정원'),
      bubble('kkam', '2층 계단 끝에 옥상 정원이 있는 거지. 밤바람이 시원한 거지.'),
      rooms.length ? h('ol', { class: 'weeks place-rooms' }, ...rooms.map((s) => weekCard(s, progress))) : '',
      h('div', { class: 'room-grid' },
        h('button', { class: 'room-btn', onclick: () => guard(renderFloor2) },
          h('strong', {}, '2층으로 내려가기'), h('span', { class: 'small' }, '가게들과 복습실, 단서 전시실이 있어요.')))));
}

async function renderFloor2() {
  const progress = await store.allProgress();
  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel floor2' },
      pageHead('2층', renderHub),
      h('h2', {}, '휴게소 2층 (옛 푸드코트)'),
      bubble('kkam', '2층 불이 켜진 거지. 가게마다 그 회차 주문이 있고, 지난 문제를 다시 푸는 방과 단서를 모아 둔 방도 있는 거지.'),
      roomsAt('floor2').length ? h('ol', { class: 'weeks floor2-rooms place-rooms' }, ...roomsAt('floor2').map((s) => weekCard(s, progress))) : '',
      h('div', { class: 'room-grid' },
        h('button', { class: 'room-btn', onclick: () => guard(renderRooftop) },
          h('strong', {}, '옥상 정원'), h('span', { class: 'small' }, '계단을 올라가면 옥상 정원이 있어요.')),
        h('button', { class: 'room-btn', onclick: () => guard(renderPracticeRoom) },
          h('strong', {}, '복습실'), h('span', { class: 'small' }, '끝낸 회차 문제를 언제든 다시 풀어요. 연습이라 경험치는 없어요.')),
        h('button', { class: 'room-btn', onclick: () => guard(renderGallery) },
          h('strong', {}, '단서 전시실'), h('span', { class: 'small' }, '모은 단서와 회차 영상을 다시 봐요.')))));
}

// ---------- 오락실 문 앞 (시즌2) ----------
// 문틀 위 전구: 시즌2 회차를 끝낸 수만큼 켜짐 (12개가 다 켜지면 문이 열림)
const arcadeLit = (progress) => Math.min(BULBS, SEASON2.filter((s) => progress[s.id]?.cleared).length);
const ARCADE_LINE = {
  kkam: '빨간 오락실 문 앞인 거지. 문틀 위 전구가 다 켜지면 문이 열린다는 거지.',
  tipo: '오락실 문 앞이야. 전구가 하나씩 켜지는 중. Not bad.',
  ddal: '오락실 문 앞입니다만. 전구가 다 켜지면 문이 열립니다만.',
};

async function renderArcade() {
  const progress = await store.allProgress();
  const lit = arcadeLit(progress);
  const open = SEASON2.filter((s) => stageStatus(s, { settings }) === 'open');
  const who = hostFor(open.length ? open[open.length - 1].week : SEASON2[0].week);
  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel arcade' },
      h('header', { class: 'stage-head' },
        h('button', { class: 'link', onclick: () => guard(renderHub) }, '휴게소로'),
        h('span', { class: 'stage-step' }, '오락실 문 앞')),
      h('h2', {}, '1층 복도 끝, 오락실 문 앞'),
      h('div', { class: 'exp-figure arcade-door', 'data-lit': lit, html: arcadeDoorSvg(lit) }),
      bubble(who, ARCADE_LINE[who]),
      h('ol', { class: 'weeks arcade-weeks' }, ...SEASON2.map((s) => weekCard(s, progress)))));
}

async function renderPracticeRoom() {
  const progress = await store.allProgress();
  const done = ALL_STAGES.filter((s) => s.load && progress[s.id]?.cleared);
  const items = await Promise.all(done.map(async (s) => ({ s, mod: (await s.load()).default })));
  const usable = items.filter(({ mod }) => mod.review?.length);
  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel' },
      pageHead('복습실', renderFloor2),
      h('h2', {}, '복습실'),
      bubble('kkam', usable.length ? '풀고 싶은 회차를 고르는 거지. 몇 번이고 다시 해도 되는 거지.' : '아직 다시 풀 회차가 없는 거지.'),
      h('ol', { class: 'gallery' }, ...usable.map(({ s, mod }) => h('li', { class: 'gallery-item' },
        h('span', {}, h('strong', {}, `${s.week}회 `), s.subject),
        h('button', { class: 'btn primary small', onclick: () => guard(() => renderPractice(s, mod)) }, '연습하기'))))));
}

// 연습 문제: 기록·경험치 없음, 오답은 방향만, 한 번 틀리면 힌트 버튼 (말은 그 회차 진행 캐릭터)
function renderPractice(meta, mod) {
  const item = mod.review[Math.floor(Math.random() * mod.review.length)];
  const who = hostFor(meta.week);
  const L = LINES[who];
  let hintStep = 0;
  const talk = h('div', { class: 'talk' }, bubble(who, `${meta.week}회차 연습. ${L.pickFirst}`));
  const say = (text) => talk.replaceChildren(bubble(who, text));
  const hintBtn = h('button', {
    class: 'btn ghost', disabled: true,
    onclick: () => {
      if (hintStep >= item.hints.length) { say(L.noMore); return; }
      say(item.hints[hintStep]); hintStep += 1;
    },
  }, '힌트 보기');
  const actions = h('div', { class: 'actions' });
  const again = h('button', { class: 'btn ghost', onclick: () => renderPractice(meta, mod) }, '다른 문제');
  const answer = reviewAnswer(item, {
    mix: !!mod.stage?.shuffle,
    onRight: () => {
      say(`${item.choices ? item.choices[item.answer] : `${item.answer}${item.unit}`}. ${L.practiceOk}`);
      actions.replaceChildren(again, h('button', { class: 'btn primary', onclick: () => guard(renderPracticeRoom) }, '복습실로'));
    },
    onWrong: (dir) => { hintBtn.disabled = false; say(`${dir === 'more' ? L.tooMany : dir === 'less' ? L.tooFew : L.notIt} ${L.offer}`); },
    onEmpty: () => say(item.choices ? L.pickFirst : L.typeFirst),
  });
  actions.replaceChildren(again, hintBtn, ...answer.buttons);
  root.replaceChildren(
    statusBar(),
    h('div', { class: 'stage-holder' },
      h('section', { class: 'stage' },
        h('header', { class: 'stage-head' },
          h('button', { class: 'link', onclick: () => guard(renderPracticeRoom) }, '복습실로'),
          h('span', { class: 'stage-step' }, '연습')),
        h('h2', {}, `${meta.week}회차 연습: ${meta.subject}`),
        talk, h('p', { class: 'ask' }, item.q), answer.el, actions)));
}

// 복습 문제 답하기 칸: 숫자 답은 숫자 버튼, 보기가 있으면 3지선다
// onWrong('more' | 'less' | 'no'), 답하면 버튼을 잠그고, unlock()으로 다시 풀 수 있게 함
// mix: 보기 순서 섞기 (회차 stage.shuffle, 8회차부터)
function reviewAnswer(item, { onRight, onWrong, onEmpty, mix = false }) {
  let el;
  let get;
  const lock = (on) => el.querySelectorAll('button').forEach((b) => { b.disabled = on; });
  const judge = (v) => {
    if (v == null) { onEmpty(); return; }
    if (v === item.answer) { lock(true); onRight(); return; }
    onWrong(item.choices ? 'no' : v > item.answer ? 'more' : 'less');
  };
  if (item.choices) {
    const btns = item.choices.map((c, i) => h('button', { class: 'choice-btn', 'data-i': i, onclick: () => judge(i) }, c));
    el = h('div', { class: 'choice-list' }, ...(mix ? shuffled(btns) : btns));
    return { el, buttons: [], lock, judge };
  }
  const pad = keypad(item.unit);
  el = pad.el;
  get = pad.get;
  const check = h('button', { class: 'btn primary', onclick: () => judge(get()) }, '확인');
  return { el, buttons: [check], lock, judge, check };
}

async function renderGallery() {
  const clues = await store.listClues();
  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel' },
      pageHead('단서 전시실', renderFloor2),
      h('h2', {}, '단서 전시실'),
      bubble('kkam', '모은 단서와 회차 영상을 모아 둔 거지. 못 찾은 단서는 영상을 다시 보면 있는 거지.'),
      h('ol', { class: 'gallery' }, ...ALL_STAGES.map((s) => {
        const got = clues[s.id];
        // 공개 날짜 전에는 영상 버튼을 숨김 (회차 카드 weekCard와 같은 기준, 대표님은 미리보기 가능)
        const st = stageStatus(s, { isAdmin: !!profile.is_admin, settings });
        const video = st === 'open' || st === 'preview' ? youtubeId(settings[s.id]?.video_url) : null;
        return h('li', { class: 'gallery-item' },
          h('span', {}, h('strong', {}, `${s.week}회 `), s.title, ' · ', h('strong', { class: 'clue-word' }, got ? got.word || '✓' : '?')),
          video ? h('button', { class: 'btn ghost small', onclick: () => guard(() => renderVideo(s, renderGallery)) }, '영상 보기') : '');
      }))));
}

// ---------- 지하 (12회차 클리어 후) ----------
// 지하: 옛 주인 관리실 (12회차 클리어로 열림). 벽 지도 7칸(DOOR_MAP), 초록 장부, 고리 하나짜리 열쇠걸이, 시즌1 단서 12개
function officeSvg(clues) {
  const slots = Array.from({ length: DOOR_MAP.total }, (_, i) => {
    const id = DOOR_MAP.pieces[i];
    const got = id && clues[id];
    const x = 30 + (i % 4) * 34; const y = 26 + Math.floor(i / 4) * 30;
    return `<rect x="${x}" y="${y}" width="30" height="26" rx="2" class="map-cell ${got ? 'is-got' : ''}"/>${got ? `<path d="M${x + 5} ${y + 18}q8-12 14-4t6-8" fill="none" stroke="#7A5A2E" stroke-width="2"/>` : ''}`;
  }).join('');
  return `<svg viewBox="0 0 320 170" class="office-art" role="img" aria-label="옛 주인 관리실: 벽 지도, 초록 장부, 고리가 하나 있는 열쇠걸이">
    <rect width="320" height="170" fill="#2A2A3A"/><rect y="132" width="320" height="38" fill="#3A2A22"/>
    <rect x="22" y="16" width="154" height="78" rx="4" fill="#E8D9B5" stroke="#8A6A33" stroke-width="3"/>${slots}
    <rect x="196" y="22" width="56" height="40" rx="4" fill="#8A6A33" stroke="#5A3A22" stroke-width="2"/>
    <path d="M224 34v10q0 6 5 6" fill="none" stroke="#C9A24A" stroke-width="3" stroke-linecap="round"/>
    <rect x="186" y="118" width="120" height="16" fill="#6E4A2E"/>
    <rect x="206" y="100" width="54" height="18" rx="2" fill="#3F7A4A" stroke="#1F4A2A" stroke-width="2"/><path d="M212 106h40" stroke="#C9E2CC" stroke-width="1.5"/>
  </svg>`;
}

async function renderBasement() {
  const clues = await store.listClues();
  const mapCount = DOOR_MAP.pieces.filter((id) => clues[id]).length;
  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel basement' },
      pageHead('지하', renderHub),
      h('h2', {}, '옛 주인 관리실'),
      h('div', { class: 'exp-figure office-map', 'data-filled': mapCount, html: officeSvg(clues) }),
      bubble('ddal', mapCount
        ? `벽 지도가 ${DOOR_MAP.total}칸 중 ${mapCount}칸 채워졌습니다만. 나머지 칸은 다음 시즌에 채워집니다만.`
        : '벽 지도는 아직 비어 있습니다만. 12회차 영상 끝부분을 보시면 첫 칸이 채워집니다만.'),
      h('h3', {}, '시즌1 단서'),
      h('ol', { class: 'clue-grid' }, ...SEASON1.map((s) => h('li', { class: `clue-card ${clues[s.id] ? 'is-got' : ''}` },
        h('span', { class: 'clue-week' }, `${s.week}회`),
        h('strong', { class: 'clue-word' }, clues[s.id]?.word || (clues[s.id] ? '✓' : '?')))))));
}

// ---------- 단서 도감 ----------
async function renderClueBook() {
  const clues = await store.listClues();
  const day = (iso) => new Date(iso).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' });
  const cards = ALL_STAGES.map((s) => {
    const got = clues[s.id];
    return h('li', { class: `clue-card ${got ? 'is-got' : ''}` },
      h('span', { class: 'clue-week' }, `${s.week}회`),
      h('strong', { class: 'clue-word' }, got ? got.word || '✓' : '?'),
      h('span', { class: 'small muted' }, got ? `${day(got.at)} 발견` : s.title));
  });
  const count = Object.keys(clues).length;

  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel clue-book' },
      h('header', { class: 'stage-head' },
        h('button', { class: 'link', onclick: () => guard(renderHub) }, '휴게소로'),
        h('span', { class: 'stage-step' }, '단서 도감')),
      h('h2', {}, `단서 도감 ${count} / ${CLUE_TOTAL}`),
      bubble('kkam', count
        ? '모은 단서는 지하의 잠긴 방을 여는 열쇠가 되는 거지. 하나도 잃어버리면 안 되는 거지.'
        : '아직 단서가 없는 거지. 영상에서 암호를 찾아 부엌에서 입력하는 거지.'),
      h('ol', { class: 'clue-grid' }, ...cards)));
}

// ---------- 부엌 (회차 목록) ----------
// 부엌 주문판 대사: 지금 열려 있는 가장 최근 회차의 진행 캐릭터가 말함 (2회마다 교대)
const KITCHEN_LINE = {
  kkam: '이번 회차 주문만 열려 있는 거지. 나머지는… 기다리는 거지.',
  tipo: '이번 회차 주문만 열려 있어. 나머지는… 기다려. not bad한 건 원래 천천히 와.',
  ddal: '이번 회차 주문만 열려 있습니다만. 나머지는 날짜가 되면 열립니다만.',
};
function kitchenHost() {
  const open = SEASON1.filter((s) => stageStatus(s, { settings }) === 'open');
  const who = hostFor(open.length ? open[open.length - 1].week : 1);
  return bubble(who, KITCHEN_LINE[who]);
}


// 회차 카드 (부엌 주문판·2층 방 목록 공통). inKitchen이면 2층 회차는 "2층에서" 안내만
function weekCard(s, progress, { inKitchen = false } = {}) {
  const done = progress[s.id]?.cleared;
  const st = stageStatus(s, { isAdmin: !!profile.is_admin, settings });
  const playable = st === 'open' || st === 'preview';
  const label = st === 'soon' ? opensLabel(s, settings) : '잠김';
  const video = youtubeId(settings[s.id]?.video_url);
  const upstairs = inKitchen && s.place;
  const floor2Open = !!progress[FLOOR2_STAGE]?.cleared;
  let actions;
  if (upstairs && playable) {
    actions = floor2Open
      ? h('div', { class: 'week-actions' }, h('button', { class: 'btn primary small', onclick: () => guard(homeOf(s).go) }, `${PLACE_NAME[s.place]} ${josa(s.room, '으로', '로')}`))
      : h('span', { class: 'small muted' }, `6회차를 끝내면 ${PLACE_NAME[s.place]}이 열려요`);
  } else if (playable) {
    actions = h('div', { class: 'week-actions' },
      h('button', { class: 'btn primary small', onclick: () => guard(() => runStage(s)) }, done ? '다시 하기' : '시작'),
      video ? h('button', { class: 'btn ghost small', onclick: () => guard(() => renderVideo(s)) }, '영상 보기') : null,
      h('button', { class: 'btn ghost small', onclick: () => guard(() => renderClue(s)) }, '암호 입력'));
  } else {
    actions = h('span', { class: 'small muted' }, done ? '완료' : label);
  }
  return h('li', { class: `week ${done ? 'is-done' : playable ? 'is-open' : 'is-locked'}` },
    h('span', { class: 'week-num' }, `${s.week}회`),
    h('div', { class: 'week-body' },
      h('strong', {}, s.title),
      h('span', { class: 'small muted' }, s.subject, s.place ? ` · ${PLACE_NAME[s.place]} ${s.room}` : '',
        st === 'preview' ? h('span', { class: 'nowrap' }, ` · 미리보기 (${opensLabel(s, settings)})`) : null)),
    actions);
}

// 회차가 시작되는 곳: 2층·옥상 방 회차는 그곳, 나머지는 부엌
const homeOf = (s) => ({
  floor2: { go: renderFloor2, label: '2층으로' },
  rooftop: { go: renderRooftop, label: '옥상으로' },
  arcade: { go: renderArcade, label: '오락실 문 앞으로' },
}[s.place || s.area] || { go: renderKitchen, label: '부엌으로' });

async function renderKitchen() {
  const progress = await store.allProgress();
  const list = h('ol', { class: 'weeks' }, ...SEASON1.map((s) => weekCard(s, progress, { inKitchen: true })));

  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel kitchen' },
      h('header', { class: 'stage-head' },
        h('button', { class: 'link', onclick: () => guard(renderHub) }, '휴게소로'),
        h('span', { class: 'stage-step' }, '부엌')),
      h('h2', {}, '부엌 주문판'),
      kitchenHost(),
      list));
}

// ---------- 영상 단서 입력 ----------
async function renderClue(stageMeta, afterResult) {
  const mod = (await stageMeta.load()).default;
  if (!mod.clue.hash) throw new Error('이 회차 암호는 아직 준비 중인 거지. 나중에 다시 오는 거지.');
  const who = hostFor(stageMeta.week);
  const L = LINES[who];
  const already = await store.hasClue(mod.clue.id);
  const backLabel = afterResult ? '휴게소로' : homeOf(stageMeta).label;
  const goBack = () => guard(afterResult ? renderHub : homeOf(stageMeta).go);
  const input = h('input', { id: 'clue', autocomplete: 'off' });
  const note = h('div', { class: 'talk' }, bubble(who, already ? L.clueAlready : mod.clue.ask, { big: true }));
  const submitBtn = h('button', { class: 'btn primary', type: 'submit' }, '확인');
  let bar = statusBar();

  const form = h('form', {
    class: 'clue-form',
    onsubmit: async (e) => {
      e.preventDefault();
      const wrong = () => note.replaceChildren(bubble(who, L.clueWrong, { big: true, mood: 'serious' }));
      const typed = normalize(input.value);
      if (!typed || await clueHash(typed) !== mod.clue.hash) { wrong(); return; }
      submitBtn.disabled = true;
      let res;
      try { res = await store.collectClue(profile, mod.clue.id, typed); } catch (err) {
        note.replaceChildren(bubble(who, err.message, { big: true, mood: 'serious' })); submitBtn.disabled = false; return;
      }
      if (!res.ok) { wrong(); submitBtn.disabled = false; return; }
      profile = res.profile;
      if (res.isNew) {
        note.replaceChildren(bubble(who, L.clueGot(res.gained), { big: true, mood: 'happy' }));
        const fresh = statusBar(); bar.replaceWith(fresh); bar = fresh;
      } else {
        note.replaceChildren(bubble(who, L.clueHave, { big: true }));
      }
      // 문 지도 칸을 채우는 단서면 몇 칸째인지 알림 (12회차부터)
      if (DOOR_MAP.pieces.includes(mod.clue.id)) {
        const mine = await store.listClues();
        const k = DOOR_MAP.pieces.filter((id) => mine[id]).length;
        note.after(h('div', { class: 'unlock-banner map-banner', role: 'status' },
          h('strong', {}, `지도 조각 ${k}/${DOOR_MAP.total}`),
          h('span', { class: 'small' }, '지하 옛 주인 관리실의 벽 지도에 한 칸이 채워졌어요.')));
      }
      // 회차별 단서 연출 (13회차: 둥근 창 너머 불빛 두 개 + '띠링!')
      const fx = mod.stage?.result?.clueFx;
      if (fx && !root.querySelector('.clue-fx')) {
        note.after(h('div', { class: 'clue-fx', role: 'status' },
          h('div', { class: 'exp-figure', html: fx.art }),
          fx.sound ? h('strong', { class: 'clue-fx-sound' }, fx.sound) : '',
          bubble(who, fx.line)));
      }
      // 맞힌 뒤에는 확인 버튼을 다음 화면으로 가는 버튼으로 바꿈
      input.disabled = true;
      const next = h('button', { class: 'btn primary', type: 'button', onclick: goBack }, backLabel);
      submitBtn.replaceWith(next);
      next.focus();
    },
  },
  h('label', { for: 'clue' }, '영상 암호'), input,
  submitBtn);

  root.replaceChildren(
    bar,
    h('section', { class: 'panel clue-panel' },
      h('header', { class: 'stage-head' },
        h('button', { class: 'link', onclick: goBack }, backLabel),
        h('span', { class: 'stage-step' }, `${stageMeta.week}회차 단서`)),
      clueVideo(stageMeta),
      note,
      already
        ? h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: goBack }, backLabel))
        : form));
}

// ---------- 복습 퀴즈 (첫 클리어 14일 후) ----------
// 두 번 안에 맞히면 정답으로 기록하고 경험치, 두 번 다 틀리면 오답으로 기록 (정답은 알려 주지 않음)
const REVIEW_TRIES = 2;

async function findStageByConcept(conceptId) {
  for (const s of ALL_STAGES.filter((x) => x.open && x.load)) {
    const mod = (await s.load()).default;
    if (mod.conceptId === conceptId) return { meta: s, mod };
  }
  return null;
}

async function renderReview(review) {
  const found = await findStageByConcept(review.concept_id);
  const questions = found?.mod.review || [];
  if (!questions.length) throw new Error('이 복습 문제는 아직 준비 중인 거지. 나중에 다시 오는 거지.');
  const { meta } = found;
  const item = questions[Math.floor(Math.random() * questions.length)];
  const who = hostFor(meta.week);
  const L = LINES[who];
  // 3지선다는 두 번이면 답이 좁혀져서 한 번만, 숫자 답은 두 번까지
  const maxTries = item.choices ? 1 : REVIEW_TRIES;

  let tries = 0;
  let hintStep = 0;
  let practice = false;

  const talk = h('div', { class: 'talk' }, bubble(who, L.reviewIntro(meta.week), { big: true }));
  const say = (text) => talk.replaceChildren(bubble(who, text));
  const hintBtn = h('button', { class: 'btn ghost', type: 'button', disabled: true, onclick: showHint }, '힌트 보기');
  const actions = h('div', { class: 'actions' });

  function showHint() {
    if (hintStep >= item.hints.length) { say(L.noMore); return; }
    say(item.hints[hintStep]);
    hintStep += 1;
  }

  function endButtons(extra) {
    answer.lock(true);
    actions.replaceChildren(
      extra || '',
      h('button', { class: 'btn primary', type: 'button', onclick: () => guard(renderHub) }, '휴게소로'));
  }

  const shown = () => (item.choices ? item.choices[item.answer] : `${item.answer}${item.unit}`);
  const answer = reviewAnswer(item, {
    mix: !!found.mod.stage?.shuffle,
    onEmpty: () => say(item.choices ? L.pickFirst : L.typeFirst),
    onRight: () => guard(async () => {
      tries += 1;
      if (practice) { say(`${shown()}. ${L.practiceOk}`); endButtons(); return; }
      const res = await store.answerReview(profile, review.id, true, meta.id);
      profile = res.profile;
      say(`${L.reviewOk(res.gained)}${res.levelUp ? ` Lv.${profile.level}!` : ''}`);
      endButtons();
    }),
    onWrong: (d) => guard(async () => {
      tries += 1;
      const dir = d === 'more' ? L.tooMany : d === 'less' ? L.tooFew : L.notIt;
      if (practice || tries < maxTries) {
        hintBtn.disabled = false;
        say(`${dir} ${L.reviewAgain}`);
        return;
      }
      answer.lock(true);
      profile = (await store.answerReview(profile, review.id, false, meta.id)).profile;
      say(`${dir} ${L.reviewEnd}`);
      endButtons(h('button', {
        class: 'btn ghost', type: 'button',
        onclick: () => {
          practice = true; tries = 0;
          answer.lock(false); hintBtn.disabled = false;
          actions.replaceChildren(hintBtn, ...answer.buttons);
          say(L.practiceAgain);
        },
      }, '연습으로 다시 풀기'));
    }),
  });
  actions.replaceChildren(hintBtn, ...answer.buttons);

  root.replaceChildren(
    statusBar(),
    h('div', { class: 'stage-holder' },
      h('section', { class: 'stage review-form' },
        h('header', { class: 'stage-head' },
          h('button', { class: 'link', onclick: () => guard(renderHub) }, '휴게소로'),
          h('span', { class: 'stage-step' }, '복습 퀴즈')),
        h('h2', {}, `${meta.week}회차 복습: ${meta.subject}`),
        talk,
        h('p', { class: 'ask' }, item.q),
        answer.el,
        actions)));
}

// ---------- 내 프로필 (아바타 꾸미기·닉네임) ----------
const PART_LABEL = { base: '모양', color: '색', eyes: '눈', acc: '꾸미기' };

async function renderProfile() {
  const draft = normalizeAvatar(profile.avatar, profile.nickname);
  const preview = h('div', { class: 'avatar-preview' });
  const paint = () => { preview.innerHTML = avatarSvg(draft, { size: 120, label: '내 아바타 미리보기' }); };
  const groups = Object.entries(AVATAR_PARTS).map(([part, options]) => {
    const btns = options.map((o) => h('button', {
      type: 'button', class: 'part-btn', 'aria-pressed': String(draft[part] === o.id),
      style: o.hex ? `--swatch:${o.hex}` : null,
      onclick: () => {
        draft[part] = o.id;
        btns.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i].id === o.id)));
        paint();
      },
    }, o.hex ? h('span', { class: 'swatch' }) : null, o.name));
    return h('fieldset', { class: 'part-group' }, h('legend', {}, PART_LABEL[part]), h('div', { class: 'part-row' }, ...btns));
  });
  paint();

  const nameInput = h('input', { id: 'pf-name', maxlength: 12, value: profile.display_name_pending || profile.display_name || '' });
  const note = h('p', { class: 'form-note', role: 'status' });
  const pendingNote = () => (profile.display_name_pending
    ? `"${profile.display_name_pending}"는 대표님 승인을 기다리는 중이에요.`
    : '닉네임은 대표님이 승인하면 보여요. 실제 이름은 적지 말아 주세요.');
  const pendingEl = h('p', { class: 'small muted' }, pendingNote());

  const save = h('button', {
    class: 'btn primary', type: 'button',
    onclick: async () => {
      save.disabled = true; note.textContent = '';
      try {
        const name = nameInput.value.trim();
        profile = await store.updateMyProfile(profile, { avatar: { ...draft }, name: name && name !== profile.display_name ? name : null });
        note.textContent = '저장했어요.';
        pendingEl.textContent = pendingNote();
        root.querySelector('.status').replaceWith(statusBar());
      } catch (err) { note.textContent = err.message; } finally { save.disabled = false; }
    },
  }, '저장');

  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel profile-panel' },
      h('header', { class: 'stage-head' },
        h('button', { class: 'link', onclick: () => guard(renderHub) }, '휴게소로'),
        h('span', { class: 'stage-step' }, '내 프로필')),
      h('h2', {}, '내 프로필'),
      h('div', { class: 'profile-grid' },
        h('div', { class: 'profile-left' }, preview,
          h('p', { class: 'small muted' }, `아이디: ${profile.nickname}`)),
        h('div', { class: 'profile-right' }, ...groups)),
      h('label', { for: 'pf-name', class: 'pf-label' }, '닉네임 (12글자까지)'),
      nameInput, pendingEl, note,
      h('div', { class: 'actions' }, save)));
}

// ---------- 회차 연계 영상 ----------
function videoBlock(id) {
  return h('div', { class: 'video-block' },
    h('div', { class: 'video-frame' },
      h('iframe', {
        src: embedUrl(id), title: '회차 영상', loading: 'lazy', allowfullscreen: true,
        allow: 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen',
        referrerpolicy: 'strict-origin-when-cross-origin',
      })),
    h('a', { class: 'link small', href: watchUrl(id), target: '_blank', rel: 'noopener' }, '화면이 안 나오면 유튜브에서 보기'));
}

// 암호 입력 화면: 펼치면 영상이 나옴 (펼치기 전에는 영상을 불러오지 않음)
function clueVideo(stageMeta) {
  const id = youtubeId(settings[stageMeta.id]?.video_url);
  if (!id) return '';
  const box = h('details', { class: 'clue-video' }, h('summary', {}, '영상 다시 보기'));
  box.addEventListener('toggle', () => { if (box.open && !box.querySelector('.video-block')) box.append(videoBlock(id)); });
  return box;
}

async function renderVideo(stageMeta, back = homeOf(stageMeta).go) {
  const id = youtubeId(settings[stageMeta.id]?.video_url);
  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel video-panel' },
      h('header', { class: 'stage-head' },
        h('button', { class: 'link', onclick: () => guard(back) }, back === renderGallery ? '전시실로' : homeOf(stageMeta).label),
        h('span', { class: 'stage-step' }, `${stageMeta.week}회차 영상`)),
      h('h2', {}, stageMeta.title),
      id ? videoBlock(id) : bubble('kkam', '이 회차 영상은 아직 준비 중인 거지.'),
      bubble('kkam', '영상 속에 암호가 숨어 있는 거지. 찾으면 입력하는 거지.'),
      h('div', { class: 'actions' },
        h('button', { class: 'btn ghost', onclick: () => guard(() => runStage(stageMeta)) }, '게임 시작'),
        h('button', { class: 'btn primary', onclick: () => guard(() => renderClue(stageMeta)) }, '암호 입력'))));
}

// ---------- 스테이지 실행 ----------
async function runStage(meta) {
  const mod = (await meta.load()).default;
  const holder = h('div', { class: 'stage-holder' });
  root.replaceChildren(holder);
  mod.mount(holder, {
    exit: () => guard(homeOf(meta).go),
    finish: (result) => guard(() => completeStage(meta, mod, result)),
  });
}

// 결과 화면 구석의 작은 그림 (다음 회차로 이어지는 떡밥). 누르면 한 줄 대사
function resultEgg(who, egg) {
  const line = h('div', { class: 'egg-line', role: 'status' });
  return h('div', { class: 'result-egg' },
    h('button', { class: 'egg-btn', type: 'button', 'aria-label': egg.label || '작은 그림', html: egg.art,
      onclick: () => line.replaceChildren(bubble(who, egg.line)) }),
    line);
}

async function completeStage(meta, mod, result) {
  // 첫 클리어 판단과 경험치 계산은 store(실제 모드는 서버 함수)가 함
  const res = await store.completeStage(profile, {
    stageId: meta.id, conceptId: mod.conceptId,
    attempts: result.attempts, hints: result.hints, bonus: result.bonus,
  });
  profile = res.profile;
  const firstClear = res.first;
  const teamHelped = res.first;
  const who = hostFor(meta.week);
  const lines = { ...LINES[who], ...(mod.stage?.result || {}) }; // 회차별 결과 대사가 있으면 우선
  // 중간 미션 첫 클리어: 위층 해금 (허브에서 불 켜짐·계단 연출)
  const unlockFloor2 = firstClear && meta.id === FLOOR2_STAGE;
  if (unlockFloor2) justUnlocked = 'floor2';
  // seasonBoard: 시즌1 회차 클리어 표시 1~12 (12회차 결과 화면)
  const done = lines.seasonBoard ? await store.allProgress() : null;
  const board = done ? h('ol', { class: 'season-board', 'aria-label': '시즌1 클리어 표시' }, ...SEASON1.map((s) =>
    h('li', { class: done[s.id]?.cleared ? 'is-done' : '' }, h('span', {}, `${s.week}`), done[s.id]?.cleared ? h('strong', { 'aria-label': '클리어' }, '✓') : ''))) : '';

  root.replaceChildren(
    statusBar(),
    h('section', { class: 'panel result' },
      h('h2', {}, '주문 완료!'),
      firstClear && lines.clear ? bubble(who, lines.clear, { big: true, mood: 'happy' }) : '',
      unlockFloor2 ? h('div', { class: 'unlock-banner', role: 'status' },
        h('strong', {}, '휴게소 위층에 불이 켜졌어요!'),
        h('span', { class: 'small' }, '휴게소로 돌아가면 위층 창문과 계단이 보여요. 복습실과 단서 전시실이 있어요.')) : '',
      res.levelUp ? h('div', { class: 'levelup' },
        h('span', {}, '레벨 업'),
        h('strong', {}, `Lv.${profile.level} ${profile.title}`)) : null,
      firstClear
        ? h('ul', { class: 'xp-list' }, ...res.rows.map((r) =>
          h('li', {}, h('span', {}, XP_LABEL[r.source]), h('strong', {}, `+${r.amount}`))))
        : bubble(who, lines.retry, { big: true }),
      teamHelped ? h('p', { class: 'small muted' }, '부엌 공동 목표가 한 칸 찼어요.') : null,
      board,
      bubble(who, lines.findClue),
      lines.note ? h('p', { class: 'small muted result-note' }, lines.note) : '',
      ...(lines.sound ? soundRow([lines.sound]) : []), // 20회차 완성된 노래 (누르면 재생)
      lines.egg ? resultEgg(who, lines.egg) : '',
      h('div', { class: 'actions' },
        // lines.bye: 회차를 마치고 멈추는 단추를 가장 크게 (21회차 '오늘은 여기까지'). 없으면 '휴게소로'
        h('button', { class: lines.bye ? 'btn primary bye' : 'btn ghost', onclick: () => { stopSound(); guard(renderHub); } }, lines.bye || '휴게소로'),
        h('button', { class: lines.bye ? 'btn ghost' : 'btn primary', onclick: () => { stopSound(); guard(() => renderClue(meta, true)); } }, '암호 입력'))));
}

// ---------- 시작 ----------
async function boot() {
  const uid = await store.currentUser();
  if (!uid) { renderLogin(); return; }
  profile = await store.loadProfile();
  if (!profile) {
    await store.logout();
    renderLogin('프로필을 찾지 못했어요. 대표님께 아이디 설정을 확인해 달라고 해 주세요.');
    return;
  }
  if ((profile.status || 'approved') !== 'approved') {
    await store.logout();
    renderLogin(STATUS_MESSAGE[profile.status] || STATUS_MESSAGE.pending);
    return;
  }
  settings = await store.loadSettings();
  await renderHub();
}

guard(async () => { await store.init(); await boot(); });
