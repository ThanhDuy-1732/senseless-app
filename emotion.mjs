import { mountMascot } from './mascot.mjs';
import { createEmotionScene } from './emotion-scene.mjs';
import { emotionActions } from './emotion-tasks.mjs';

const stage = document.querySelector('#stage');
const animal = document.querySelector('#animal');
const emotion = document.querySelector('#emotion');
const speech = document.querySelector('#speech');
const remaining = [];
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
    remaining.length = 0;
    return;
  }
  const nextSlot = Number(emotionSlot);
  if (nextSlot !== slot) {
    if (!remaining.length) remaining.push(...emotionActions.keys());
    const choices = remaining.filter((index) => index !== action);
    action = choices[Math.floor(Math.random() * choices.length)];
    remaining.splice(remaining.indexOf(action), 1);
    slot = nextSlot;
    stage.style.setProperty('--emotion-row', `${100 * (action + 1) / (emotionActions.length + 1)}%`);
  }
  if (state === 'running' && speech.textContent !== emotionActions[action]) speech.textContent = emotionActions[action];
}

for (const select of [animal, emotion]) select.addEventListener('change', updateSelection);
new MutationObserver(updatePerformance).observe(stage, {
  attributes: true,
  attributeFilter: ['data-state', 'data-emotion-slot'],
});
updateSelection();
stage.style.setProperty('--emotion-rows', emotionActions.length + 2);
updatePerformance();
