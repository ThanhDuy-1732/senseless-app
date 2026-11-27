import { createToothScene } from './tooth-scene.mjs';

const stage = document.querySelector('#stage');
const canvas = document.querySelector('.mascot-canvas');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function startScene() {
  // Keep the rendered 3D frames visible when WebGL 2 is unavailable.
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) return;
  const scene = createToothScene(canvas);
  let frame = 0;
  let started = performance.now();
  let offset = 0;
  let state = stage.dataset.state;
  let contextLost = false;

  function paint(now) {
    frame = 0;
    if (contextLost) return;
    const elapsed = offset + (now - started) / 1000;
    const stillPose = state === 'done' ? 1.8 : state === 'ready' ? .2 : 0;
    scene.draw(state, reducedMotion.matches ? stillPose : state === 'paused' ? offset : elapsed);
    stage.dataset.renderer = 'webgl';
    if (!reducedMotion.matches && !document.hidden &&
        (state === 'running' || (state === 'done' && elapsed < 1.8) || (state === 'ready' && elapsed < .9))) {
      frame = requestAnimationFrame(paint);
    }
  }

  function repaint() {
    cancelAnimationFrame(frame);
    if (!contextLost) frame = requestAnimationFrame(paint);
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight || contextLost) return;
    scene.resize(clientWidth, clientHeight, devicePixelRatio);
    repaint();
  }

  function syncState() {
    const next = stage.dataset.state;
    if (next === state) return;
    const now = performance.now();
    if (next === 'paused') offset += (now - started) / 1000;
    else if (state !== 'paused' || next !== 'running') offset = 0;
    state = next;
    started = now;
    repaint();
  }

  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(syncState).observe(stage, { attributes: true, attributeFilter: ['data-state'] });
  document.addEventListener('visibilitychange', repaint);
  reducedMotion.addEventListener('change', repaint);
  canvas.addEventListener('webglcontextlost', () => {
    contextLost = true;
    cancelAnimationFrame(frame);
    delete stage.dataset.renderer;
  });
  resize();
}

startScene();
