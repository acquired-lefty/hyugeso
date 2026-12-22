// 효과음 재생: 휴대폰(특히 아이폰)은 화면을 누른 뒤에만 소리를 낼 수 있어서, 반드시 버튼을 눌렀을 때 play()를 부른다.
// 소리 파일은 assets/sounds/회차/ 에 두고, 출처·이용 조건은 assets/sounds/SOURCES.md에 적는다.
let current = null;

export function stopSound() {
  if (!current) return;
  current.pause();
  current = null;
}

// 재생이 끝나면 onEnd, 파일을 못 불러오거나 재생이 막히면 onError
export function playSound(src, { onEnd, onError } = {}) {
  stopSound();
  const audio = new Audio(src);
  current = audio;
  audio.addEventListener('ended', () => { if (current === audio) current = null; onEnd?.(); });
  audio.addEventListener('error', () => { if (current === audio) current = null; onError?.(); });
  audio.play().catch(() => { if (current === audio) current = null; onError?.(); });
  return audio;
}

// 북소리 (17회차): 소리 파일 없이 Web Audio로 만든 "둥" 소리. 반드시 버튼을 눌렀을 때 부른다.
// beats: [{ at(시작부터 초), strong }] → 첫 박 시각(performance.now 기준 ms)을 돌려줌. 화면과 판정은 이 시각에 맞춘다.
// 소리를 못 내는 기기(오디오 없음·막힘)에서도 시각만 돌려주므로 화면 깜빡임으로 할 수 있다.
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

function drumHit(ac, out, t, strong) {
  const body = ac.createOscillator();
  const g = ac.createGain();
  body.type = 'triangle'; // 작은 휴대폰 스피커에서도 들리게 배음이 있는 소리
  body.frequency.setValueAtTime(strong ? 230 : 330, t);
  body.frequency.exponentialRampToValueAtTime(strong ? 75 : 140, t + 0.12);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(strong ? 0.95 : 0.4, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (strong ? 0.34 : 0.18));
  body.connect(g).connect(out);
  body.start(t);
  body.stop(t + 0.4);
}

export async function startDrum(beats, lead = 0.6) {
  stopSound();
  let ac = null;
  const handle = { pause() { handle.stopped = true; ac?.close().catch(() => {}); ac = null; } };
  current = handle;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    // 오디오 장치가 없으면 resume()이 끝나지 않을 수 있어 잠깐만 기다림
    await Promise.race([ac.resume(), wait(300)]);
    await wait(150); // 스피커(블루투스 등) 지연 값이 잡힐 때까지
  } catch { ac = null; }
  if (handle.stopped) return null;
  if (!ac || ac.state !== 'running') return performance.now() + lead * 1000;
  const out = ac.createGain();
  out.gain.value = 0.9;
  out.connect(ac.destination);
  const t0 = ac.currentTime + lead;
  // 귀에 들리는 시각 = 오디오 시각 + 출력 지연
  const delay = Math.min(0.4, ac.outputLatency || ac.baseLatency || 0);
  const start = performance.now() + (t0 - ac.currentTime + delay) * 1000;
  for (const b of beats) drumHit(ac, out, t0 + b.at, b.strong);
  return start;
}
