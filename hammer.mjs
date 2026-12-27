import { mountMascot } from './mascot.mjs';
import { createHammerScene } from './hammer-scene.mjs';
import { registerAppWorker } from './pwa.mjs';

const stage = document.querySelector('#stage');
const sound = document.querySelector('#sound');
const motion = document.querySelector('#motion');
const sensitivity = document.querySelector('#sensitivity');
const sensitivityLabel = document.querySelector('#sensitivity-label');
const levels = ['Rất thấp', 'Thấp', 'Vừa', 'Cao', 'Rất cao'];
const sensitivityKey = 'hammer-sensitivity';
const notice = document.querySelector('#notice');
const noise = stage.querySelector('.noise');
const toys = document.querySelectorAll('.toys button');
const sounds = document.querySelectorAll('.sounds button');
let selected = sounds[0];
let audio;
let output;
let settle;
let listening = false;
let lastShake = -Infinity;
let sensorTimeout;
let gravityReference;

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  registerAppWorker(() => !listening && stage.dataset.state === 'ready');
}

const repaint = mountMascot(canvas => {
  const scene = createHammerScene(canvas);
  return {
    resize: scene.resize,
    draw: (state, seconds) => scene.draw(state, seconds, stage.dataset.toy, stage.dataset.hit === 'shake'),
  };
});

// Frequency, end frequency, decay in seconds, waveform and relative gain.
const effects = {
  squeak: [[530, 1320, .15, 'triangle', 1], [950, 460, .13, 'sine', .45]],
  pop: [[410, 65, .095, 'sine', 1.5], [930, 135, .035, 'triangle', .5]],
  spring: [[170, 760, .32, 'triangle', .9], [340, 1520, .28, 'sine', .35]],
  bell: [[1150, 1150, .72, 'sine', .8], [2810, 2810, .28, 'sine', .27]],
  drum: [[205, 86, .38, 'sine', 1.6], [355, 205, .18, 'triangle', .6]],
  quack: [[370, 205, .19, 'sawtooth', .55], [400, 233, .17, 'triangle', .7]],
};

function unlock() {
  if (sound.ariaPressed !== 'true') return;
  try {
    if (!audio) {
      audio = new AudioContext();
      output = audio.createGain();
      output.connect(audio.destination);
    }
    if (audio.state !== 'running') audio.resume().catch(audioError);
  } catch {
    audioError();
  }
}

function audioError() {
  notice.textContent = 'Chưa phát được âm thanh. Hãy chạm lại để thử.';
}

function play(shake) {
  if (!audio || sound.ariaPressed !== 'true') return;
  const now = audio.currentTime;
  for (const delay of shake ? [0, .16, .32] : [0]) {
    const start = now + delay;
    for (const [from, to, duration, type, level] of effects[selected.value]) {
      const voice = audio.createOscillator();
      const envelope = audio.createGain();
      voice.type = type;
      voice.frequency.setValueAtTime(from, start);
      if (selected.value === 'squeak') voice.frequency.exponentialRampToValueAtTime(1420, start + .042);
      voice.frequency.exponentialRampToValueAtTime(to, start + duration);
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(level * .125, start + .008);
      envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
      voice.connect(envelope).connect(output);
      voice.start(start);
      voice.stop(start + duration);
    }
  }
}

function strike(shake = false) {
  if (!shake) unlock();
  play(shake);
  clearTimeout(settle);
  stage.dataset.hit = shake ? 'shake' : 'tap';
  if (stage.dataset.state === 'running') {
    // Restart the scene clock even for consecutive taps inside one swing.
    stage.dataset.state = 'ready';
    void stage.offsetWidth;
    queueMicrotask(() => { stage.dataset.state = 'running'; });
  } else {
    stage.dataset.state = 'running';
  }
  const word = selected.textContent;
  noise.textContent = shake ? word + ' ' + word.toLowerCase() + '!' : word + '!';
  settle = setTimeout(() => {
    stage.dataset.state = 'ready';
    delete stage.dataset.hit;
  }, shake ? 660 : 360);
}

stage.addEventListener('click', () => strike());
sound.addEventListener('click', () => {
  const enabled = sound.ariaPressed !== 'true';
  sound.ariaPressed = String(enabled);
  if (enabled) unlock();
  if (output) output.gain.value = enabled ? 1 : 0;
});

for (const button of toys) {
  button.addEventListener('click', () => {
    for (const toy of toys) toy.ariaPressed = String(toy === button);
    stage.dataset.toy = button.value;
    repaint?.();
  });
}
for (const button of sounds) {
  button.addEventListener('click', () => {
    selected.ariaPressed = 'false';
    selected = button;
    selected.ariaPressed = 'true';
    strike();
  });
}

function showSensitivity() {
  const label = levels[sensitivity.valueAsNumber - 1];
  sensitivityLabel.textContent = label;
  sensitivity.setAttribute('aria-valuetext', label);
}

try {
  const saved = Number(localStorage.getItem(sensitivityKey));
  if (Number.isInteger(saved) && saved >= 1 && saved <= levels.length) sensitivity.value = saved;
} catch {
  // Storage can be blocked in private browsing.
}
showSensitivity();
sensitivity.addEventListener('input', showSensitivity);
sensitivity.addEventListener('change', () => {
  try {
    localStorage.setItem(sensitivityKey, sensitivity.value);
  } catch {
    // The slider still works for this session.
  }
});

function stopMotion(message = '') {
  clearTimeout(sensorTimeout);
  window.removeEventListener('devicemotion', onMotion);
  listening = false;
  gravityReference = null;
  motion.ariaPressed = 'false';
  if (message === unavailable && !matchMedia('(pointer: coarse)').matches) {
    motion.dataset.simulate = 'true';
    sensitivity.closest('.shake-sensitivity').hidden = true;
    motion.querySelector('span').textContent = 'Mô phỏng lắc';
    motion.removeAttribute('aria-pressed');
  } else {
    motion.querySelector('span').textContent = 'Bật lắc điện thoại';
  }
  notice.textContent = message;
}

function onMotion(event) {
  if (document.hidden || !listening) return;
  const linear = event.acceleration;
  const hasLinear = linear && [linear.x, linear.y, linear.z].some(Number.isFinite);
  const sample = hasLinear ? linear : event.accelerationIncludingGravity;
  if (!sample || ![sample.x, sample.y, sample.z].some(Number.isFinite)) return;
  if (sensorTimeout) {
    clearTimeout(sensorTimeout);
    sensorTimeout = null;
    notice.textContent = '';
  }
  const now = performance.now();
  const level = sensitivity.valueAsNumber;
  const threshold = [21, 17, 13, 4.5, 1.25][level - 1];
  let strength;
  if (hasLinear) {
    gravityReference = null;
    strength = Math.hypot(sample.x, sample.y, sample.z);
  } else {
    // On fast sensors a gentle shake spans several small changes, each below the threshold.
    const base = gravityReference && now - gravityReference.time < 300 ? gravityReference : null;
    strength = base ? Math.hypot(sample.x - base.x, sample.y - base.y, sample.z - base.z) : 0;
    if (!base || level <= 3 || now - base.time >= 100) {
      gravityReference = { x: sample.x, y: sample.y, z: sample.z, time: now };
    }
  }
  if (!Number.isFinite(strength) || strength < threshold || now - lastShake < 680) return;
  lastShake = now;
  strike(true);
}

const unavailable = 'Không nhận được chuyển động. Bạn vẫn có thể chạm để gõ.';
motion.addEventListener('click', async () => {
  if (listening) {
    stopMotion();
    return;
  }
  if (motion.dataset.simulate) {
    unlock();
    strike(true);
    return;
  }
  if (!window.isSecureContext || !window.DeviceMotionEvent) {
    stopMotion(unavailable);
    return;
  }
  unlock();
  motion.disabled = true;
  try {
    if (typeof DeviceMotionEvent.requestPermission === 'function' && await DeviceMotionEvent.requestPermission() !== 'granted') {
      stopMotion('Hãy cho phép truy cập chuyển động để bật lắc.');
      return;
    }
    listening = true;
    motion.ariaPressed = 'true';
    motion.querySelector('span').textContent = 'Tắt lắc điện thoại';
    notice.textContent = 'Đang tìm cảm biến…';
    window.addEventListener('devicemotion', onMotion);
    sensorTimeout = setTimeout(() => stopMotion(unavailable), 3500);
  } catch {
    stopMotion('Hãy cho phép truy cập chuyển động để bật lắc.');
  } finally {
    motion.disabled = false;
  }
});

document.addEventListener('visibilitychange', () => {
  gravityReference = null;
  if (output) output.gain.value = document.hidden || sound.ariaPressed !== 'true' ? 0 : 1;
  if (!document.hidden && listening) unlock();
});
const nav = document.querySelector('.activities');
document.fonts.ready.then(() => { nav.scrollLeft = nav.scrollWidth; });
