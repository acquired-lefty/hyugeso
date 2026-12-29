// 효과음 재생: 휴대폰(특히 아이폰)은 화면을 누른 뒤에만 소리를 낼 수 있어서, 반드시 버튼을 눌렀을 때 play()를 부른다.
// 소리 파일은 assets/sounds/회차/ 에 두고, 출처·이용 조건은 assets/sounds/SOURCES.md에 적는다.
let current = null;

export function stopSound() {
  if (!current) return;
  current.pause();
  current = null;
}

// 소리 파일을 통째로 받아 Web Audio로 내는 두 번째 방법. <audio>가 막히거나 실패하는 기기에서만 쓴다.
let plainFailed = false; // 한 번 실패하면 다음부터는 바로 두 번째 방법으로
let shared = null;
const pause = (ms) => new Promise((done) => { setTimeout(done, ms); });
const loadBytes = async (src) => {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.arrayBuffer();
};
// 버튼을 누른 순간에 불러야 아이폰이 소리를 허락함
function openAudio() {
  // 무음 스위치가 켜져 있어도 <audio>처럼 들리게 (지원하는 아이폰만)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* 지원 안 함 */ }
  shared ||= new (window.AudioContext || window.webkitAudioContext)();
  if (shared.state !== 'running') shared.resume().catch(() => {});
  return shared;
}
async function playDecoded(handle, src, done) {
  const ac = openAudio();
  const bytes = await loadBytes(src);
  const buffer = await new Promise((ok, no) => { ac.decodeAudioData(bytes, ok, no); });
  for (let i = 0; i < 10 && ac.state !== 'running'; i += 1) await pause(50);
  if (handle.stopped) return;
  if (ac.state !== 'running') throw new Error(`audio ${ac.state}`);
  const node = ac.createBufferSource();
  node.buffer = buffer;
  node.connect(ac.destination);
  node.onended = done;
  handle.node = node;
  node.start();
}

// 재생이 끝나면 onEnd, 두 방법 모두 안 되면 onError. 다른 소리로 넘어가서 멈춘 것은 오류로 치지 않는다.
export function playSound(src, { onEnd, onError } = {}) {
  stopSound();
  const handle = {
    pause() {
      handle.stopped = true;
      handle.audio?.pause();
      if (handle.node) { handle.node.onended = null; handle.node.stop(); }
    },
  };
  current = handle;
  const settle = (fn, err) => { if (current !== handle) return; current = null; fn?.(err); };
  const second = () => { playDecoded(handle, src, () => settle(onEnd)).catch((err) => settle(onError, err)); };
  if (plainFailed) { second(); return handle; }
  let failed = false;
  const fail = () => {
    if (failed || handle.stopped) return; // error 이벤트와 play() 거절이 함께 와도 한 번만
    failed = true;
    plainFailed = true;
    second();
  };
  handle.audio = new Audio(src);
  handle.audio.addEventListener('ended', () => settle(onEnd));
  handle.audio.addEventListener('error', fail);
  handle.audio.play().catch(fail);
  return handle;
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
