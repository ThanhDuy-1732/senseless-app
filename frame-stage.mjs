const columns = 14;
const cycles = {
  'face-mask': 3.2,
  commute: 2.4,
  work: 2.4,
  eat: 3.2,
  drink: 3.2,
  sleep: 3.6,
  chant: .96,
  cheer: 2.8,
  grazing: 30,
};

export function createFrameStage(canvas, stage, repaint) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const activity = stage.dataset.activity;
  const images = new Map();
  let width = 0;
  let height = 0;
  let lastFrame = '';

  function image(name) {
    if (!images.has(name)) {
      const file = new Image();
      file.onload = repaint;
      file.src = new URL('./assets/' + name + '.webp', import.meta.url);
      images.set(name, file);
    }
    return images.get(name);
  }

  function resize(clientWidth, clientHeight, pixelRatio) {
    const ratio = Math.min(pixelRatio, 1.75);
    canvas.width = Math.round(clientWidth * ratio);
    canvas.height = Math.round(clientHeight * ratio);
    width = Math.min(canvas.width, canvas.height * 1.2);
    height = width / 1.2;
    ctx.imageSmoothingQuality = 'high';
    ctx.imageSmoothingEnabled = activity !== 'grazing';
    lastFrame = '';
  }

  function frameAt(rows, sample) {
    const frameCount = columns * rows;
    return Math.min(frameCount - 1, Math.floor(sample * frameCount));
  }

  function paint(file, rows, frame) {
    const w = file.naturalWidth / columns;
    const h = file.naturalHeight / rows;
    ctx.drawImage(file, frame % columns * w, Math.floor(frame / columns) * h, w, h,
      (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const phase = active && activity === 'work' ? stage.dataset.workPhase : '';
    const effect = phase === 'fire' || phase === 'payday';
    const name = activity + '-' + (effect ? phase : active ? 'running' : state);
    const file = image(name);
    if (!file.complete || !file.naturalWidth) return false;
    const duration = effect ? 1.2 : cycles[activity];
    const rows = activity === 'grazing' ? 12 : state === 'done' || effect || activity === 'chant' ? 2 : 4;
    const sample = state === 'done' ? Math.min(seconds / 1.8, 1) : seconds % duration / duration;
    const frame = state === 'ready' ? 0 : frameAt(rows, sample);
    const flame = phase === 'payday' ? image('work-embers') : null;
    const hasFlame = flame && flame.complete && flame.naturalWidth;
    const heat = hasFlame ? Math.max(0, Math.round((60 - Number(stage.dataset.workCycle)) * 2) / 40) : 0;
    const sparkFrame = hasFlame ? frameAt(2, seconds % .84 / .84) : 0;
    const key = name + ':' + frame + ':' + heat + ':' + sparkFrame;
    if (lastFrame === key) return true;
    lastFrame = key;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state === 'ready') {
      ctx.drawImage(file, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    } else {
      paint(file, rows, frame);
    }
    if (hasFlame && heat > 0) {
      ctx.globalAlpha = heat;
      paint(flame, 2, sparkFrame);
      ctx.globalAlpha = 1;
    }
    return true;
  }

  return { resize, draw };
}
