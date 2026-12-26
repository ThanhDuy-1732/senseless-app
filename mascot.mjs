import {
  ACESFilmicToneMapping, OrthographicCamera, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer,
} from './assets/three-r187.min.mjs';

export function createMascotStage(canvas, cameraX, studio = false) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = studio ? new PerspectiveCamera(28, 1, .1, 35) : new OrthographicCamera();
  const distance = 10.6;
  const homeAngle = Math.atan2(cameraX, 9);
  let framed = false;
  camera.position.set(cameraX, 1.3, 9);
  camera.lookAt(0, -.08, 0);
  if (studio) {
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.17;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
  }

  function resize(width, height, pixelRatio) {
    renderer.setPixelRatio(Math.min(pixelRatio, 1.75));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const halfHeight = Math.max(2.12, 2.18 / aspect);
    if (studio) {
      camera.aspect = aspect;
      camera.fov = 2 * Math.atan(halfHeight / distance) * 180 / Math.PI;
    } else {
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.left = -halfHeight * aspect;
      camera.right = halfHeight * aspect;
    }
    camera.updateProjectionMatrix();
  }

  function render(seconds = 0) {
    if (studio) {
      if (!framed) {
        const narrow = (canvas.clientWidth || canvas.width) < 470;
        scene.traverse((object) => {
          if (narrow && object.isLight && object.castShadow) object.shadow.mapSize.set(768, 768);
          if (object.isMesh && object.material.isMeshStandardMaterial &&
              !object.material.transparent && !object.userData.skipShadow) {
            object.castShadow = true;
            object.receiveShadow = true;
          }
        });
        framed = true;
      }
      const angle = homeAngle + .035 * Math.sin(seconds * 1.15);
      camera.position.set(Math.sin(angle) * distance,
        1.36 + .14 * Math.sin(seconds * .87), Math.cos(angle) * distance);
      camera.lookAt(0, -.065, 0);
    }
    renderer.render(scene, camera);
  }

  return { scene, resize, render };
}

export function mountMascot(createScene, createFallback) {
  const stage = document.querySelector('#stage');
  const canvas = stage.querySelector('.mascot-canvas');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const webgl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!webgl && !stage.hasAttribute('data-frame-fallback')) return;
  let scene = webgl ? createScene(canvas) : createFallback?.(canvas);
  let frame = 0;
  let started = performance.now();
  let offset = 0;
  let state = stage.dataset.state;
  let contextLost = false;

  function paint(now) {
    frame = 0;
    if (contextLost || !scene) return;
    const elapsed = offset + (now - started) / 1000;
    const stillPose = state === 'done' ? 1.8 : state === 'ready' ? .2 : 0;
    const drew = scene.draw(state, reducedMotion.matches ? stillPose : state === 'paused' ? offset : elapsed);
    if (drew !== false && !stage.dataset.renderer) stage.dataset.renderer = webgl ? 'webgl' : 'frames';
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
    if (!clientWidth || !clientHeight || contextLost || !scene) return;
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
  if (scene) {
    resize();
  } else {
    import('./frame-stage.mjs').then(({ createFrameStage }) => {
      scene = createFrameStage(canvas, stage, repaint);
      resize();
    }).catch(() => {});
  }
  return repaint;
}
