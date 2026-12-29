import { mountMascot } from './mascot.mjs';
import { createSnackScene } from './snack-scene.mjs';
import { registerAppWorker } from './pwa.mjs';

const stage = document.querySelector('#stage');
const button = document.querySelector('#bite');
const replay = document.querySelector('#replay');
const bites = document.querySelector('#bites');
const score = document.querySelector('#score');
const cue = document.querySelector('#cue');
const duration = 8000;
let eaten = 0;
let held = null;
let last;
let timer;
let frame;

function show(state, message) {
  stage.dataset.state = state;
  cue.textContent = message;
}

function finish(won) {
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  held = null;
  show(won ? 'done' : 'caught', won ? 'Hết bánh! Mèo vẫn chưa biết.' : 'Bị bắt quả tang rồi!');
  const focused = document.activeElement === button;
  button.hidden = true;
  replay.hidden = false;
  if (focused) replay.focus({ preventScroll: true });
}

function waitForCat() {
  if (!held) show('ready', 'Mèo quay đi rồi!');
  timer = setTimeout(() => {
    show(held ? 'alert' : 'sleepy', held ? 'Thả tay!' : 'Mèo sắp quay lại!');
    timer = setTimeout(() => {
      if (held) return finish(false);
      show('watch', 'Suỵt! Mèo đang nhìn.');
      timer = setTimeout(waitForCat, 950 + Math.random() * 900);
    }, 850 - 300 * eaten / duration);
  }, 1800 + Math.random() * 1000 - 1200 * eaten / duration);
}

function updateScore(now) {
  eaten = Math.min(duration, eaten + Math.max(0, now - last));
  last = now;
  bites.value = Math.floor(eaten * 100 / duration);
  score.textContent = bites.value + '%';
}

function chew(now) {
  updateScore(now);
  if (eaten === duration) return finish(true);
  frame = requestAnimationFrame(chew);
}

function hold(input) {
  if (held || button.hidden) return;
  held = input;
  if (stage.dataset.state === 'watch') return finish(false);
  if (!timer) waitForCat();
  if (stage.dataset.state === 'sleepy') show('alert', 'Thả tay!');
  else show('running', 'Măm măm…');
  last = performance.now();
  frame = requestAnimationFrame(chew);
}

function release(input) {
  if (!held || held !== input) return;
  held = null;
  cancelAnimationFrame(frame);
  updateScore(performance.now());
  if (eaten === duration) return finish(true);
  if (stage.dataset.state === 'alert') show('sleepy', 'Mèo sắp quay lại!');
  else show('ready', 'Gấu đang giả ngủ…');
}

function reset() {
  clearTimeout(timer);
  timer = null;
  cancelAnimationFrame(frame);
  held = null;
  eaten = bites.value = 0;
  score.textContent = '0%';
  show('ready', 'Mèo quay đi rồi!');
  button.hidden = false;
  replay.hidden = true;
  applyUpdate?.();
}

// A delayed touch click can hit the replay button after the cat catches the bear.
button.addEventListener('touchstart', event => event.preventDefault(), { passive: false });
button.addEventListener('pointerdown', (event) => {
  if (event.button || !event.isPrimary || button.hidden) return;
  button.setPointerCapture(event.pointerId);
  hold(event.pointerId);
});
button.addEventListener('pointerup', event => release(event.pointerId));
button.addEventListener('lostpointercapture', event => release(event.pointerId));
button.addEventListener('contextmenu', event => event.preventDefault());
button.addEventListener('keydown', event => {
  if (event.code !== 'Space' && event.key !== 'Enter') return;
  event.preventDefault();
  if (!event.repeat) hold(event.code);
});
button.addEventListener('keyup', event => release(event.code));
replay.addEventListener('click', () => {
  reset();
  button.focus({ preventScroll: true });
});
document.querySelector('#reset').addEventListener('click', reset);
button.addEventListener('blur', () => release(held));
window.addEventListener('blur', () => release(held));
const activities = document.querySelector('.activities');
activities.scrollLeft = activities.scrollWidth;
mountMascot(createSnackScene);
const applyUpdate = 'serviceWorker' in navigator ? registerAppWorker(() => !timer) : null;
