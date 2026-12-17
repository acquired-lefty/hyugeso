// 오리지널 캐릭터 트리오 (CLAUDE.md '캐릭터' 항목 참고)
const INK = '#1A1F33';

// Flow 등록 캐릭터(영상)와 같은 모습으로 단순화 (12/17 대표님 지시). 큰 화면은 assets/chars/*.webp 그림(bubble의 big)
const INNER = {
  kkam: `
    <ellipse cx="30" cy="92" rx="7" ry="4" fill="#FBF6EC" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="50" cy="92" rx="7" ry="4" fill="#FBF6EC" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="15" cy="64" rx="5" ry="8" fill="#FBF6EC" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="65" cy="64" rx="5" ry="8" fill="#FBF6EC" stroke="${INK}" stroke-width="2.5"/>
    <path d="M16 88V40Q16 12 40 12Q64 12 64 40V88Q64 91 61 91H19Q16 91 16 88z" fill="#FBF6EC" stroke="${INK}" stroke-width="3"/>
    <path d="M62 27l11-6-2 9zM62 30l10 6-9 2z" fill="#F2A93B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M17 34Q18 12 40 11Q62 12 63 34Q40 25 17 34z" fill="#F2A93B" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <g class="eyes"><path d="M28 44a4 4 0 0 0 8 0zM46 44a4 4 0 0 0 8 0z" fill="${INK}"/></g>
    <path d="M26 44h11M44 44h11" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M37 53q5 3 10-2" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M22 62H58V86Q58 90 54 90H26Q22 90 22 86z" fill="#F2A93B" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="26" cy="65" r="1.6" fill="${INK}"/><circle cx="54" cy="65" r="1.6" fill="${INK}"/>
    <rect x="27" y="71" width="23" height="11" rx="2" fill="none" stroke="${INK}" stroke-width="2"/>
    <rect x="47" y="68" width="7" height="15" rx="1.5" fill="#FBF6EC" stroke="${INK}" stroke-width="1.8"/>
    <path d="M47 79h7" stroke="#F2A93B" stroke-width="1.6"/>`,
  tipo: `
    <ellipse cx="30" cy="93" rx="7" ry="4" fill="#8ED8C9" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="50" cy="93" rx="7" ry="4" fill="#8ED8C9" stroke="${INK}" stroke-width="2.5"/>
    <path d="M62 50q15-4 12 14q-2 10-12 11" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M62 50q15-4 12 14q-2 10-12 11" fill="none" stroke="#8ED8C9" stroke-width="4" stroke-linecap="round"/>
    <path d="M18 62L5 47q-2-4 3-3L23 55z" fill="#8ED8C9" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="40" cy="66" rx="26" ry="25" fill="#8ED8C9" stroke="${INK}" stroke-width="3"/>
    <path d="M25 43q15-11 30 0z" fill="#8ED8C9" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="40" cy="43" rx="17" ry="4.5" fill="#8ED8C9" stroke="${INK}" stroke-width="2.5"/>
    <rect x="31" y="31" width="18" height="3.5" rx="1.5" fill="${INK}"/>
    <rect x="34" y="21" width="12" height="11" rx="1.5" fill="${INK}"/>
    <rect x="34" y="28" width="12" height="2" fill="#FBF6EC"/>
    <g class="eyes"><path d="M28 57a3.5 3.5 0 0 0 7 0zM45 57a3.5 3.5 0 0 0 7 0z" fill="${INK}"/></g>
    <path d="M26 57h10M44 57h10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M37 65h6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M24 70H56V84Q56 89 51 89H29Q24 89 24 84z" fill="#FBF6EC" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="28" cy="73" r="1.5" fill="${INK}"/><circle cx="52" cy="73" r="1.5" fill="${INK}"/>
    <rect x="29" y="76" width="20" height="8" rx="2" fill="none" stroke="${INK}" stroke-width="2"/>
    <rect x="46" y="74" width="6" height="13" rx="1.5" fill="#FBF6EC" stroke="${INK}" stroke-width="1.8"/>
    <path d="M46 83h6" stroke="#8ED8C9" stroke-width="1.6"/>`,
  ddal: `
    <rect x="24" y="86" width="11" height="10" rx="4" fill="#3B57A6" stroke="${INK}" stroke-width="2.5"/>
    <rect x="45" y="86" width="11" height="10" rx="4" fill="#3B57A6" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="12" cy="58" rx="5" ry="10" fill="#3B57A6" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="68" cy="58" rx="5" ry="10" fill="#3B57A6" stroke="${INK}" stroke-width="2.5"/>
    <rect x="30" y="3" width="20" height="8" rx="3" fill="#3B57A6" stroke="${INK}" stroke-width="2.5"/>
    <rect x="14" y="8" width="52" height="82" rx="8" fill="#3B57A6" stroke="${INK}" stroke-width="3"/>
    <rect x="20" y="14" width="40" height="21" rx="5" fill="#8ED8C9" stroke="${INK}" stroke-width="2"/>
    <g class="eyes"><path d="M26 24h7M47 24h7" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></g>
    <path d="M37 27h6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="19" y="40" width="30" height="29" rx="2" fill="#27345C" stroke="${INK}" stroke-width="2"/>
    <path d="M19 55h30" stroke="#8A93B8" stroke-width="1.5"/>
    <rect x="22" y="44" width="6" height="8" rx="1" fill="#E0533D"/><rect x="31" y="44" width="6" height="8" rx="1" fill="#F2C230"/><rect x="40" y="44" width="6" height="8" rx="1" fill="#7BC67E"/>
    <rect x="22" y="58" width="6" height="8" rx="1" fill="#CFE3F5"/><rect x="31" y="58" width="6" height="8" rx="1" fill="#F4A6B8"/><rect x="40" y="58" width="6" height="8" rx="1" fill="#E0533D"/>
    <rect x="52" y="42" width="9" height="21" rx="2" fill="#D8DCE6" stroke="${INK}" stroke-width="1.5"/>
    <rect x="55.5" y="45" width="2" height="7" rx="1" fill="${INK}"/>
    <circle cx="56.5" cy="57" r="2.3" fill="none" stroke="${INK}" stroke-width="1.5"/>
    <rect x="24" y="74" width="26" height="9" rx="2" fill="#0F1630" stroke="${INK}" stroke-width="2"/>
    <path d="M54 77h6M54 80h6" stroke="#0F1630" stroke-width="1.6" stroke-linecap="round"/>`,
};

export const CHAR_NAME = { kkam: '규리사', tipo: '티포', ddal: '자판남' };

// 각 캐릭터의 웃음소리 (대본·게임 공통)
export const LAUGH = { kkam: '푸흡.', tipo: '쉬이익— not bad.', ddal: '딸깍, 딸깍. 정확합니다만.' };

// 화면 공통 대사 (그 회차 진행 캐릭터가 말함: 들어가기·힌트·결과·암호·복습)
export const LINES = {
  kkam: {
    offer: '힌트를 봐도 괜찮은 거지.', noMore: '힌트는 다 말한 거지. 이제 네 차례.', notIt: '음… 그건 아닌 거지.',
    tooMany: '음… 너무 많은 거지.', tooFew: '음… 조금 모자란 거지.', typeFirst: '숫자를 먼저 눌러 주는 거지.', right: '기억하고 있는 거지.',
    retry: '다시 해 본 거지. 경험치는 처음 한 번만 주는 거지. 그래도 연습은 남는 거지.',
    findClue: '영상에서 암호를 찾았다면 입력해 보는 거지.',
    clueWrong: '음… 그 암호는 아닌 거지. 영상을 다시 보고 와도 되는 거지.',
    clueGot: (xp) => `푸흡. 단서 카드 획득. 경험치 +${xp}인 거지.`, clueHave: '이미 가진 단서인 거지.', clueAlready: '이 단서는 이미 도감에 있는 거지.',
    reviewIntro: (w) => `${w}회차 복습인 거지. 천천히 생각해도 되는 거지.`,
    reviewOk: (xp) => `푸흡. 기억하고 있는 거지. 경험치 +${xp}.`, reviewAgain: '한 번 더. 힌트를 봐도 괜찮은 거지.',
    reviewEnd: '괜찮은 거지. 복습은 잊은 걸 다시 꺼내 보는 연습인 거지.', practiceAgain: '연습으로 한 번 더 푸는 거지.',
    practiceOk: '맞는 거지. 연습이라 경험치는 없는 거지.', pickFirst: '답을 먼저 골라 주는 거지.',
  },
  tipo: {
    offer: '힌트 봐도 돼. Okay?', noMore: '힌트는 다 말했어. 이제 네 차례.', notIt: '음… 그건 아니야.',
    tooMany: '음… 너무 많아.', tooFew: '음… 모자라.', typeFirst: '숫자부터 눌러.', right: 'Perfect.',
    retry: '다시 해 봤네. 경험치는 처음 한 번만. 그래도 연습은 not bad.',
    findClue: '영상에서 암호 찾았으면 입력해. Okay?',
    clueWrong: '음… 그 암호는 아니야. 영상 다시 보고 와.',
    clueGot: (xp) => `쉬이익— 단서 카드 획득. 경험치 +${xp}. Perfect.`, clueHave: '이미 가진 단서야.', clueAlready: '이 단서는 이미 도감에 있어.',
    reviewIntro: (w) => `${w}회차 복습. 천천히. Okay?`,
    reviewOk: (xp) => `쉬이익— 기억하고 있네. 경험치 +${xp}.`, reviewAgain: '한 번 더. 힌트 봐도 돼.',
    reviewEnd: '괜찮아. 복습은 잊은 걸 다시 꺼내는 연습이야.', practiceAgain: '연습으로 한 번 더. Okay.',
    practiceOk: '맞아. 연습이라 경험치는 없어.', pickFirst: '답부터 골라.',
  },
  ddal: {
    offer: '힌트를 봐도 괜찮습니다만.', noMore: '힌트는 다 말했습니다만. 이제 차례입니다만.', notIt: '음… 그건 아닌 것 같습니다만.',
    tooMany: '음… 너무 많습니다만.', tooFew: '음… 조금 모자랍니다만.', typeFirst: '숫자를 먼저 눌러 주셔야 합니다만.', right: '기억하고 있습니다만.',
    retry: '다시 하셨습니다만. 경험치는 처음 한 번만 드립니다만. 연습은 남습니다만.',
    findClue: '영상에서 암호를 찾으셨다면 입력하시면 됩니다만.',
    clueWrong: '음… 그 암호는 아닙니다만. 영상을 다시 보고 오셔도 됩니다만.',
    clueGot: (xp) => `딸깍, 딸깍. 단서 카드 획득입니다만. 경험치 +${xp}.`, clueHave: '이미 가진 단서입니다만.', clueAlready: '이 단서는 이미 도감에 있습니다만.',
    reviewIntro: (w) => `${w}회차 복습입니다만. 천천히 생각하셔도 됩니다만.`,
    reviewOk: (xp) => `딸깍, 딸깍. 기억하고 계십니다만. 경험치 +${xp}.`, reviewAgain: '한 번 더입니다만. 힌트를 봐도 괜찮습니다만.',
    reviewEnd: '괜찮습니다만. 복습은 잊은 걸 다시 꺼내는 연습입니다만.', practiceAgain: '연습으로 한 번 더 풉니다만.',
    practiceOk: '맞습니다만. 연습이라 경험치는 없습니다만.', pickFirst: '답을 먼저 골라 주셔야 합니다만.',
  },
};

// 큰 화면용 그림 (Flow 표정 시트에서 배경만 지움). 표정: calm 평소 / serious 진지 / happy 웃음
export const MOODS = ['calm', 'serious', 'happy'];
export const charImg = (key, mood = 'calm') =>
  `<img class="char-img char-${key}" src="assets/chars/${key}-${MOODS.includes(mood) ? mood : 'calm'}.webp" alt="" width="180" height="180" decoding="async">`;

export const charSvg = (key, cls = '') =>
  `<svg viewBox="0 0 80 100" class="char char-${key} ${cls}" aria-hidden="true">${INNER[key]}</svg>`;

// 장면 SVG 안에 넣을 때 사용
export const charNested = (key, x, y, w) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.25}" viewBox="0 0 80 100" class="char char-${key}">${INNER[key]}</svg>`;
