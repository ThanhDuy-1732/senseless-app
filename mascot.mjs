import { OrthographicCamera, Scene, WebGLRenderer } from './assets/three-r187.min.mjs';

export function createMascotStage(canvas, cameraX) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera();
  camera.position.set(cameraX, 1.3, 9);
  camera.lookAt(0, -.08, 0);

  function resize(width, height, pixelRatio) {
    renderer.setPixelRatio(Math.min(pixelRatio, 1.75));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const halfHeight = Math.max(2.12, 2.18 / aspect);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.updateProjectionMatrix();
  }

  return { scene, resize, render: () => renderer.render(scene, camera) };
}

export function mountMascot(createScene) {
  const stage = document.querySelector('#stage');
  const canvas = stage.querySelector('.mascot-canvas');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Keep the rendered 3D frames visible when WebGL 2 is unavailable.
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) return;
  const scene = createScene(canvas);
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
    if (!stage.dataset.renderer) stage.dataset.renderer = 'webgl';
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
