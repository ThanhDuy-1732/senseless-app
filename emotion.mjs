import { mountMascot } from './mascot.mjs';
import { createEmotionScene } from './emotion-scene.mjs';

const stage = document.querySelector('#stage');
const animal = document.querySelector('#animal');
const emotion = document.querySelector('#emotion');
const speech = document.querySelector('#speech');
const actions = ['Nhún người', 'Ngoảnh đầu', 'Nghiêng người'];
let slot = -1;
let action = -1;

const repaint = mountMascot((canvas) => {
  const scene = createEmotionScene(canvas);
  return {
    resize: scene.resize,
    draw: (state, seconds) => scene.draw(state, seconds, animal.value, emotion.value, action),
  };
});

function updateSelection() {
  stage.style.setProperty('--emotion-frames', `url("./assets/emotion-${animal.value}-${emotion.value}.webp")`);
  repaint?.();
}

function updatePerformance() {
  const { state, emotionSlot } = stage.dataset;
  const active = state === 'running' || state === 'paused';
  animal.disabled = emotion.disabled = active;
  if (state === 'ready' || state === 'done') {
    slot = action = -1;
    return;
  }
  const nextSlot = Number(emotionSlot);
  if (nextSlot !== slot) {
    const choices = actions.filter((_, index) => index !== action);
    action = actions.indexOf(choices[Math.floor(Math.random() * choices.length)]);
    slot = nextSlot;
    stage.style.setProperty('--emotion-row', `${(action + 1) * 25}%`);
  }
  if (state === 'running' && speech.textContent !== actions[action]) speech.textContent = actions[action];
}

for (const select of [animal, emotion]) select.addEventListener('change', updateSelection);
new MutationObserver(updatePerformance).observe(stage, {
  attributes: true,
  attributeFilter: ['data-state', 'data-emotion-slot'],
});
updateSelection();
updatePerformance();
