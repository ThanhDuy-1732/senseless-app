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
  const geometry = new PlaneGeometry(1.2, 1, 144, 120);
  const rest = geometry.attributes.position.clone();
  const color = rest.clone();
  geometry.setAttribute('color', color);
  const surface = geometry.attributes.position;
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
    for (let i = 0; i < rest.count; i++) {
      const x = rest.getX(i);
      const y = rest.getY(i);
      let depth = 0;
      let pullX = 0;
      let pullY = 0;
      for (const dent of dents) {
        const dx = x - dent.x;
        const dy = y - dent.y;
        const falloff = 1 - (dx * dx + dy * dy) / (radius * radius);
        if (falloff <= 0) continue;
        const weight = falloff * falloff * dent.strength * (1 - depth);
        depth += weight;
        pullX += weight * (dx * .42 + dent.x * .18);
        pullY += weight * (dy * .42 + dent.y * .18);
      }
      color.setXYZ(i, 1 - depth * .2, 1 - depth * .52, 1 - depth * .33);
      const dome = .14 - .16 * (x * x + y * y);
      surface.setXYZ(i, x - pullX, y - pullY, dome - depth * .15);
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
    const frameWidth = frames.naturalWidth / 14;
    const size = radius * 2 * height;
    for (const dent of dents) {
      const frame = Math.round((1 - dent.strength) * 13);
      ctx.drawImage(frames, frame * frameWidth, 0, frameWidth, frames.height,
        width / 2 + dent.x * height - size * .6, height * (.5 - dent.y) - size / 2, size * 1.2, size);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  return { resize, draw };
}

const repaint = mountMascot(createScene, createFallback);

function update() {
  clearTimeout(wake);
  const now = performance.now();
  let delay = Infinity;
  dents = dents.filter(dent => now < dent.start + hold + release);
  for (const dent of dents) {
    const remaining = dent.start + hold - now;
    if (remaining > 0) {
      delay = Math.min(delay, remaining % 1000 || 1000);
    } else if (reducedMotion.matches) {
      delay = Math.min(delay, remaining + release);
    } else {
      const t = -remaining / release;
      dent.strength = 1 - t * t * (3 - 2 * t);
      delay = 16;
    }
  }
  status.hidden = !dents.length;
  if (dents.length) {
    const seconds = Math.ceil((dents.at(-1).start + hold - now) / 1000);
    const label = seconds > 0 ? `Phồng lại sau ${seconds} giây` : 'Đang phồng lại…';
    if (status.textContent !== label) status.textContent = label;
    wake = setTimeout(update, delay);
  } else {
    applyUpdate?.();
  }
  repaint();
}

function reset() {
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

function press(u, v) {
  if (!image || u < 0 || u >= 1 || v < 0 || v >= 1) return;
  const column = Math.floor(u * image.naturalWidth);
  const row = Math.floor(v * image.naturalHeight);
  if (pixels[(row * image.naturalWidth + column) * 4 + 3] < 80) return;
  const x = (u - .5) * 1.2;
  const y = .5 - v;
  dents = dents.filter(dent => Math.hypot(dent.x - x, dent.y - y) > .05);
  dents.push({ x, y, start: performance.now(), strength: 1 });
  update();
}

squeeze.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  const rect = squeeze.getBoundingClientRect();
  press((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
});
squeeze.addEventListener('click', event => {
  if (event.detail === 0) press(.5, .5);
});
for (const button of shapes) button.addEventListener('click', () => selectShape(button));
document.querySelector('#reset').addEventListener('click', reset);
document.addEventListener('visibilitychange', update);
reducedMotion.addEventListener('change', update);
const nav = document.querySelector('.activities');
document.fonts.ready.then(() => { nav.scrollLeft = nav.scrollWidth; });
selectShape(shapes[0]);
