import {
  AmbientLight, DirectionalLight, Mesh, MeshStandardMaterial, OrthographicCamera,
  PlaneGeometry, Scene, SRGBColorSpace, CanvasTexture, WebGLRenderer,
} from './assets/three-r187.min.mjs';
import { mountMascot } from './mascot.mjs';
import { registerAppWorker } from './pwa.mjs';

const stage = document.querySelector('#stage');
const squeeze = document.querySelector('#squeeze');
const status = stage.querySelector('output');
const shapes = document.querySelectorAll('.shapes button');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hold = 5000;
const release = 2000;
const radius = .24;
let dents = [];
const drags = new Map();
let image;
let pixels;
let wake;
const applyUpdate = 'serviceWorker' in navigator && location.protocol !== 'file:'
  ? registerAppWorker(() => !dents.length) : null;

function createScene(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-.6, .6, .5, -.5, .1, 5);
  camera.position.z = 2;
  const light = new DirectionalLight(0xffffff, 3.3);
  light.position.set(-1, 1, 1);
  scene.add(light, new AmbientLight(0xffffff, 1.25));

  const texture = new CanvasTexture();
  texture.colorSpace = SRGBColorSpace;
  const scale = 120;
  const columns = 1.2 * scale;
  const geometry = new PlaneGeometry(1.2, 1, columns, scale);
  const rest = geometry.attributes.position.clone();
  const color = rest.clone();
  geometry.setAttribute('color', color);
  const surface = geometry.attributes.position;
  const depths = new Float32Array(rest.count);
  scene.add(new Mesh(geometry, new MeshStandardMaterial({ map: texture, transparent: true, vertexColors: true })));

  function resize(width, height, ratio) {
    renderer.setPixelRatio(Math.min(ratio, 2));
    renderer.setSize(width, height, false);
  }

  function draw() {
    if (!image) return false;
    if (texture.image !== image) {
      texture.image = image;
      texture.needsUpdate = true;
    }
    // Only visit the patch under each fingertip. Overlapping samples form one groove.
    depths.fill(0);
    surface.array.fill(0);
    for (const dent of dents) {
      const left = Math.max(0, Math.ceil((dent.x + .6 - radius) * scale));
      const right = Math.min(columns, Math.floor((dent.x + .6 + radius) * scale));
      const top = Math.max(0, Math.ceil((.5 - dent.y - radius) * scale));
      const bottom = Math.min(scale, Math.floor((.5 - dent.y + radius) * scale));
      for (let row = top; row <= bottom; row++) {
        for (let col = left; col <= right; col++) {
          const i = row * (columns + 1) + col;
          const x = rest.getX(i);
          const y = rest.getY(i);
          const dx = x - dent.x;
          const dy = y - dent.y;
          const falloff = 1 - (dx * dx + dy * dy) / (radius * radius);
          if (falloff <= 0) continue;
          const depth = falloff * falloff * dent.strength;
          depths[i] = Math.max(depths[i], depth);
          // Average the pull so the texture stays continuous between nearby samples.
          surface.setXYZ(i, surface.getX(i) + dx * depth, surface.getY(i) + dy * depth,
            surface.getZ(i) + depth);
        }
      }
    }
    for (let i = 0; i < rest.count; i++) {
      const depth = depths[i];
      color.setXYZ(i, 1 - depth * .38, 1 - depth * .68, 1 - depth * .48);
      const x = rest.getX(i);
      const y = rest.getY(i);
      const pull = surface.getZ(i) ? .32 * depth / surface.getZ(i) : 0;
      const dome = .14 - .16 * (x * x + y * y);
      surface.setXYZ(i, x * (1 - .26 * depth) - surface.getX(i) * pull,
        y * (1 - .26 * depth) - surface.getY(i) * pull, dome - depth * .26);
    }
    color.needsUpdate = true;
    surface.needsUpdate = true;
    geometry.computeVertexNormals();
    renderer.render(scene, camera);
  }
  return { resize, draw };
}

function createFallback(canvas) {
  const ctx = canvas.getContext('2d');
  const frames = new Image();
  frames.onload = () => repaint();
  frames.src = getComputedStyle(stage).getPropertyValue('--mascot-running').trim().slice(1, -1);

  function resize(width, height, ratio) {
    canvas.width = Math.round(width * Math.min(ratio, 2));
    canvas.height = Math.round(height * Math.min(ratio, 2));
  }

  function draw() {
    if (!image || !frames.naturalWidth) return false;
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);
    // Clip each local shadow to the selected shape, including narrow ears and tips.
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = dents.length > 1 ? .82 : 1;
    const frameWidth = frames.naturalWidth / 14;
    const size = radius * 2 * height;
    for (const dent of dents) {
      const frame = Math.round((1 - dent.strength) * 13);
      ctx.drawImage(frames, frame * frameWidth, 0, frameWidth, frames.height,
        width / 2 + dent.x * height - size * .6, height * (.5 - dent.y) - size / 2, size * 1.2, size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  return { resize, draw };
}

const repaint = mountMascot(createScene, createFallback);

function update() {
  clearTimeout(wake);
  const now = performance.now();
  let delay = Infinity;
  // A held point starts its own recovery clock when its finger moves or lifts.
  let lastRelease = 0;
  dents = dents.filter(dent => dent.start === null || now < dent.start + hold + release);
  for (const dent of dents) {
    if (dent.start === null) continue;
    lastRelease = Math.max(lastRelease, dent.start);
    const remaining = dent.start + hold - now;
    if (remaining > 0) {
      delay = Math.min(delay, remaining);
    } else if (reducedMotion.matches) {
      delay = Math.min(delay, remaining + release);
    } else {
      const t = -remaining / release;
      dent.strength = 1 - t * t * (3 - 2 * t);
      delay = 16;
    }
  }
  status.hidden = !dents.length || drags.size > 0;
  if (!status.hidden) {
    const remaining = lastRelease + hold - now;
    const seconds = Math.ceil(remaining / 1000);
    if (seconds > 0) delay = Math.min(delay, remaining % 1000 || 1000);
    const label = seconds > 0 ? `Phồng lại sau ${seconds} giây` : 'Đang phồng lại…';
    if (status.textContent !== label) status.textContent = label;
  }
  if (Number.isFinite(delay)) wake = setTimeout(update, delay);
  if (!dents.length) applyUpdate?.();
  repaint();
}

function reset() {
  drags.clear();
  dents = [];
  update();
}

async function selectShape(button) {
  for (const choice of shapes) choice.setAttribute('aria-pressed', choice === button);
  const selected = button.querySelector('img');
  squeeze.setAttribute('aria-label', 'Bóp ' + button.textContent);
  stage.style.setProperty('--mascot-ready', `url("${selected.src}")`);
  image = null;
  reset();
  try {
    await selected.decode();
    if (button.getAttribute('aria-pressed') !== 'true') return;
    const mask = document.createElement('canvas');
    mask.width = selected.naturalWidth;
    mask.height = selected.naturalHeight;
    const ctx = mask.getContext('2d');
    ctx.drawImage(selected, 0, 0);
    pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
    image = selected;
    repaint();
  } catch {
    if (button.getAttribute('aria-pressed') !== 'true') return;
    status.textContent = 'Chưa tải được hình. Hãy chọn lại.';
    status.hidden = false;
  }
}

function press(u, v, start) {
  if (!image || u < 0 || u >= 1 || v < 0 || v >= 1) return;
  const column = Math.floor(u * image.naturalWidth);
  const row = Math.floor(v * image.naturalHeight);
  if (pixels[(row * image.naturalWidth + column) * 4 + 3] < 80) return;
  const x = (u - .5) * 1.2;
  const y = .5 - v;
  dents = dents.filter(dent => dent.start === null || (dent.x - x) ** 2 + (dent.y - y) ** 2 > .05 ** 2);
  const dent = { x, y, start, strength: 1 };
  dents.push(dent);
  return dent;
}

function point(event) {
  const rect = squeeze.getBoundingClientRect();
  const u = (event.clientX - rect.left) / rect.width;
  const v = (event.clientY - rect.top) / rect.height;
  return { u, v };
}

function trace(drag, event) {
  const { u, v } = point(event);
  const du = u - drag.u;
  const dv = v - drag.v;
  const distance = Math.hypot(du * 1.2, dv);
  if (distance < .055 && drag.tip) return;
  const now = performance.now();
  if (drag.tip) drag.tip.start = now;
  // Fill gaps when a quick swipe crosses the toy in just a few events.
  const steps = Math.max(1, Math.round(distance / .08));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    drag.tip = press(drag.u + du * t, drag.v + dv * t, i === steps ? null : now);
  }
  drag.u = u;
  drag.v = v;
}

squeeze.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !image) return;
  squeeze.setPointerCapture(event.pointerId);
  const { u, v } = point(event);
  drags.set(event.pointerId, { u, v, tip: press(u, v, null) });
  update();
});
squeeze.addEventListener('pointermove', event => {
  const drag = drags.get(event.pointerId);
  if (!drag) return;
  const samples = event.getCoalescedEvents?.();
  if (samples?.length) {
    for (const sample of samples) trace(drag, sample);
  } else {
    trace(drag, event);
  }
  update();
});

function endDrag(event) {
  const drag = drags.get(event.pointerId);
  if (!drag) return;
  if (event.type === 'pointerup') trace(drag, event);
  if (drag.tip) drag.tip.start = performance.now();
  drags.delete(event.pointerId);
  update();
}

squeeze.addEventListener('pointerup', endDrag);
squeeze.addEventListener('pointercancel', endDrag);
squeeze.addEventListener('lostpointercapture', endDrag);
squeeze.addEventListener('contextmenu', event => event.preventDefault());
squeeze.addEventListener('click', event => {
  if (event.detail === 0) {
    press(.5, .5, performance.now());
    update();
  }
});
for (const button of shapes) button.addEventListener('click', () => selectShape(button));
document.querySelector('#reset').addEventListener('click', reset);
document.addEventListener('visibilitychange', update);
reducedMotion.addEventListener('change', update);
const nav = document.querySelector('.activities');
document.fonts.ready.then(() => { nav.scrollLeft = nav.scrollWidth; });
selectShape(shapes[0]);
