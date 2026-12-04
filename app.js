const byId = (id) => document.getElementById(id);
const stage = byId('stage');
const timer = byId('timer');
const progress = byId('progress');
const start = byId('start');
const reset = byId('reset');
const presets = [...document.querySelectorAll('.preset')];
const modeButtons = [...document.querySelectorAll('[data-timer-mode]')];
const durationOptions = byId('duration-label').parentElement;
const chantSound = byId('chant-sound');
const chantBeatMs = Number(stage.dataset.beatMs);
const durationDialog = byId('duration-dialog');
const minutes = byId('minutes');
const seconds = byId('seconds');

const activity = stage.dataset.activity;
const activityMessages = {
  cheer: {
    ready: ['Đội hình đủ ba. Đồng đều thì hên xui.', 'Đội Gà đã sẵn sàng', 'Bắt đầu cổ vũ'],
    running: ['Cố lên! Trứng ơi, bên kia!', 'Đội Gà đang cổ vũ', 'Tạm dừng'],
    paused: ['Khoan, Gà lấy hơi!', 'Đã tạm dừng', 'Tiếp tục cổ vũ'],
    done: ['Hết giờ! Cả đội còn nguyên vỏ.', 'Đã hết giờ cổ vũ', 'Cổ vũ lại'],
  },
  emotion: {
    ready: ['Chọn cảm xúc cho bạn diễn!', 'Sẵn sàng', 'Bắt đầu diễn'],
    running: ['Đang biểu cảm', 'Đang biểu diễn', 'Tạm dừng'],
    paused: ['Nghỉ một chút nha.', 'Đã tạm dừng', 'Tiếp tục'],
    done: ['Cảm ơn bạn đã xem!', 'Đã hết giờ biểu diễn', 'Diễn lại'],
  },
  chant: {
    ready: ['Mèo đã chuẩn bị mõ.', 'Sẵn sàng tụng kinh', 'Bắt đầu tụng'],
    running: ['Thong thả theo từng nhịp.', 'Đang tụng kinh', 'Tạm dừng'],
    paused: ['Dừng mõ một chút.', 'Đã tạm dừng', 'Tụng tiếp'],
    done: ['Đã hết giờ tụng kinh.', 'Đã hoàn tất', 'Tụng lại'],
  },
  eat: {
    ready: ['Mời bạn một miếng!', 'Mèo sẵn sàng ăn', 'Bắt đầu ăn'],
    running: ['Rộp rộp, ngon quá!', 'Mèo đang ăn', 'Tạm dừng'],
    paused: ['Đặt bánh xuống đã.', 'Đã tạm dừng', 'Ăn tiếp'],
    done: ['No căng bụng!', 'Đã hết giờ ăn', 'Ăn lại'],
  },
  drink: {
    ready: ['Cạn ly nào!', 'Mèo sẵn sàng uống', 'Bắt đầu uống'],
    running: ['Ực ực, mát ghê!', 'Mèo đang uống nước', 'Tạm dừng'],
    paused: ['Để ly xuống xíu.', 'Đã tạm dừng', 'Uống tiếp'],
    done: ['Mát cả người!', 'Đã hết giờ uống', 'Uống lại'],
  },
  sleep: {
    ready: ['Cho Mèo ngủ xíu nha.', 'Mèo sẵn sàng ngủ', 'Bắt đầu ngủ'],
    running: ['Khò khò…', 'Mèo đang ngủ', 'Tạm dừng'],
    paused: ['Đang tạm dừng giấc ngủ.', 'Đã tạm dừng', 'Ngủ tiếp'],
    done: ['Dậy thôi, Mèo ơi!', 'Đã đến giờ thức dậy', 'Ngủ lại'],
  },
  commute: {
    ready: ['Lên Vision thôi!', 'Bò sẵn sàng đi làm', 'Bắt đầu đi làm'],
    running: ['Bò đang bon bon!', 'Đang trên đường đi làm', 'Tạm dừng'],
    paused: ['Tấp vào lề nghỉ chút.', 'Đã tạm dừng', 'Đi tiếp'],
    done: ['Tới công ty rồi!', 'Đã đến nơi', 'Đi lại'],
  },
  work: {
    ready: ['Deadline tới đâu rồi?', 'Bò sẵn sàng làm việc', 'Bắt đầu làm việc'],
    running: ['Cạch cạch, đang xử lý!', 'Bò đang làm việc', 'Tạm dừng'],
    paused: ['Nghỉ tay, nhấp cà phê.', 'Đã tạm dừng', 'Làm tiếp'],
    done: ['Xong việc, đóng máy!', 'Đã hết phiên làm việc', 'Làm lại'],
  },
  brushing: {
    ready: ['Chải cùng mình nha!', 'Răng Bé sẵn sàng', 'Bắt đầu chải'],
    running: ['Xoẹt xoẹt xoẹt!', 'Răng Bé đang chải', 'Tạm dừng'],
    paused: ['Nghỉ lấy hơi xíu.', 'Đã tạm dừng', 'Chải tiếp'],
    done: ['Sạch bóng luôn!', 'Đã chải xong', 'Chải lại'],
  },
  laundry: {
    ready: ['Cho đồ vào lồng nào!', 'Máy Giặt Bé sẵn sàng', 'Bắt đầu giặt'],
    running: ['Ù ù, quay đều!', 'Máy Giặt Bé đang quay', 'Tạm dừng'],
    paused: ['Nghỉ một nhịp nha.', 'Đã tạm dừng', 'Giặt tiếp'],
    done: ['Đến giờ lấy đồ rồi!', 'Đã giặt xong', 'Giặt lại'],
  },
  'face-mask': {
    ready: ['Đắp mặt nạ cùng mình nha!', 'Bé Mặt Nạ sẵn sàng', 'Bắt đầu đắp'],
    running: ['Thư giãn một chút nha.', 'Đang đắp mặt nạ', 'Tạm dừng'],
    paused: ['Mình đợi bạn nha.', 'Đã tạm dừng', 'Tiếp tục'],
    done: ['Đến giờ tháo mặt nạ rồi!', 'Đã hết giờ', 'Đắp lại'],
  },
};
const messages = activityMessages[activity];
const storageKey = `senseless.${activity}.seconds`;
const maxSeconds = 99 * 60 + 59;
const validDuration = (value) => Number.isInteger(value) && value >= 1 && value <= maxSeconds;

const defaultPreset = presets.find((button) => button.getAttribute('aria-pressed') === 'true');
let duration = Number(defaultPreset.dataset.seconds) * 1000;
try {
  const saved = Number(localStorage.getItem(storageKey));
  if (validDuration(saved)) duration = saved * 1000;
} catch {
  // The timer still works when storage is blocked.
}

let countUp = false;
let elapsed = 0;
let startedAt = 0;
let interval;
let state = 'ready';
let alarmAudio;
let lastChantBeat = -1;

function playTimerAlarm() {
  if (alarmAudio?.state !== 'running') return;

  const now = alarmAudio.currentTime;
  const tone = alarmAudio.createOscillator();
  const volume = alarmAudio.createGain();
  tone.frequency.setValueAtTime(660, now);
  tone.frequency.setValueAtTime(880, now + 0.19);
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.24, now + 0.02);
  volume.gain.linearRampToValueAtTime(0, now + 0.15);
  volume.gain.setValueAtTime(0, now + 0.19);
  volume.gain.linearRampToValueAtTime(0.24, now + 0.21);
  volume.gain.linearRampToValueAtTime(0, now + 0.46);
  tone.connect(volume);
  volume.connect(alarmAudio.destination);
  tone.start(now);
  tone.stop(now + 0.46);
}

function playChantBeat() {
  if (document.hidden || alarmAudio?.state !== 'running') return;
  const beat = Math.floor(elapsed / chantBeatMs);
  if (beat === lastChantBeat) return;
  lastChantBeat = beat;
  if (!chantSound.checked || elapsed % chantBeatMs > 120) return;

  const now = alarmAudio.currentTime;
  const tone = alarmAudio.createOscillator();
  const volume = alarmAudio.createGain();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(730, now);
  tone.frequency.exponentialRampToValueAtTime(510, now + .035);
  volume.gain.setValueAtTime(.17, now);
  volume.gain.exponentialRampToValueAtTime(.001, now + .11);
  tone.connect(volume);
  volume.connect(alarmAudio.destination);
  tone.start(now);
  tone.stop(now + .11);
}

function renderTime() {
  if (activity === 'emotion') {
    const slot = String(Math.floor(elapsed / 30_000));
    if (stage.dataset.emotionSlot !== slot) stage.dataset.emotionSlot = slot;
  }
  if (activity === 'work') {
    const cycleSeconds = (elapsed % 60_000) / 1000;
    stage.dataset.workCycle = cycleSeconds;
    const phase = cycleSeconds < 30 ? 'typing' : cycleSeconds < 40 ? 'fire' : 'payday';
    if (stage.dataset.workPhase !== phase) stage.dataset.workPhase = phase;
    if (cycleSeconds >= 40) stage.style.setProperty('--work-heat', 1 - (cycleSeconds - 40) / 20);
  }
  const wholeSeconds = countUp
    ? Math.floor(elapsed / 1000)
    : Math.ceil((duration - elapsed) / 1000);
  const hours = countUp ? Math.floor(wholeSeconds / 3600) : 0;
  const totalMinutes = Math.floor(wholeSeconds / 60);
  const parts = hours
    ? [hours, totalMinutes % 60, wholeSeconds % 60]
    : [totalMinutes, wholeSeconds % 60];
  const digits = parts.map((part) => String(part).padStart(2, '0'));
  if (timer.textContent !== digits.join(':')) {
    timer.replaceChildren(digits[0]);
    for (const text of digits.slice(1)) {
      const separator = document.createElement('span');
      separator.textContent = ':';
      timer.append(separator, text);
    }
    timer.classList.toggle('timer-hours', hours > 0);
  }
  if (!countUp) {
    progress.max = duration;
    progress.value = elapsed;
  }
}

function setState(next) {
  state = next;
  stage.dataset.state = next;
  const [speech, caption, label] = messages[next];
  byId('speech').textContent = speech;
  byId('stage-caption').textContent = caption;
  byId('start-label').textContent = label;
  start.toggleAttribute('data-running', next === 'running');
  reset.disabled = next === 'ready';
  for (const button of modeButtons) {
    button.disabled = next === 'running' || next === 'paused';
  }

  const selectedSeconds = duration / 1000;
  const matchesPreset = presets.some((button) => Number(button.dataset.seconds) === selectedSeconds);
  for (const button of presets) {
    const selected = button.dataset.seconds
      ? Number(button.dataset.seconds) === selectedSeconds
      : !matchesPreset;
    button.setAttribute('aria-pressed', String(selected));
    button.disabled = next === 'running' || next === 'paused';
  }

  renderTime();
}

function tick() {
  if (state !== 'running') return;
  elapsed = Math.max(elapsed, Date.now() - startedAt);
  if (!countUp && elapsed >= duration) {
    elapsed = duration;
    clearInterval(interval);
    setState('done');
    playTimerAlarm();
    return;
  }
  renderTime();
}

function resetTimer() {
  clearInterval(interval);
  elapsed = 0;
  setState('ready');
}

function setDuration(value) {
  if (!validDuration(value)) return;
  duration = value * 1000;
  try {
    localStorage.setItem(storageKey, String(value));
  } catch {
    // The new duration remains available for this visit.
  }
  resetTimer();
}

start.addEventListener('click', () => {
  if (state === 'running') {
    tick();
    if (state === 'running') {
      clearInterval(interval);
      setState('paused');
    }
    return;
  }
  if (state === 'done') elapsed = 0;
  if (state !== 'paused') lastChantBeat = -1;
  if ((!countUp || chantSound) && window.AudioContext) {
    // Unlock audio with the button press, before the timer ends.
    alarmAudio ??= new AudioContext();
    if (alarmAudio.state !== 'running') alarmAudio.resume().catch(() => {});
  }
  startedAt = Date.now() - elapsed;
  setState('running');
  interval = setInterval(() => {
    tick();
    if (chantSound && state === 'running') playChantBeat();
  }, 50);
});

reset.addEventListener('click', () => {
  start.focus();
  resetTimer();
});
document.addEventListener('visibilitychange', tick);
window.addEventListener('pageshow', tick);

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    const nextCountUp = button.dataset.timerMode === 'countup';
    if (countUp === nextCountUp) return;
    countUp = nextCountUp;
    for (const option of modeButtons) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    durationOptions.hidden = countUp;
    progress.hidden = countUp;
    timer.setAttribute('aria-label', countUp ? 'Thời gian đã trôi qua' : 'Thời gian còn lại');
    resetTimer();
  });
}

for (const button of presets) {
  if (button.dataset.seconds) {
    button.addEventListener('click', () => setDuration(Number(button.dataset.seconds)));
  }
}

byId('custom').addEventListener('click', () => {
  minutes.value = Math.floor(duration / 60_000);
  seconds.value = (duration / 1000) % 60;
  seconds.setCustomValidity('');
  durationDialog.showModal();
});
for (const field of [minutes, seconds]) {
  field.addEventListener('input', () => seconds.setCustomValidity(''));
}
byId('duration-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const value = minutes.valueAsNumber * 60 + seconds.valueAsNumber;
  if (!validDuration(value)) {
    seconds.setCustomValidity('Chọn thời lượng ít nhất 1 giây.');
    seconds.reportValidity();
    return;
  }
  setDuration(value);
  durationDialog.close();
});
for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}
setState('ready');

const install = byId('install');
const standalone = matchMedia('(display-mode: standalone)');
let installPrompt;

function updateInstallButton() {
  install.hidden = standalone.matches || navigator.standalone === true;
}

updateInstallButton();
standalone.addEventListener('change', updateInstallButton);
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => {
  installPrompt = undefined;
  install.hidden = true;
});
install.addEventListener('click', async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = undefined;
    try {
      const choice = await prompt.prompt();
      if (choice.outcome === 'accepted') install.hidden = true;
      return;
    } catch {
      // Offer browser-specific installation directions instead.
    }
  }
  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  byId('install-instructions').textContent = isAppleMobile
    ? 'Mở trang trong Safari, bấm Chia sẻ rồi chọn Thêm vào màn hình chính.'
    : 'Mở menu trình duyệt và chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính. Trên Safari cho Mac, chọn Tệp → Thêm vào Dock.';
  byId('install-dialog').showModal();
});

if ('serviceWorker' in navigator) {
  import('./pwa.mjs').then(({ registerAppWorker }) => {
    const applyUpdate = registerAppWorker(() => state === 'ready' && !durationDialog.open);
    new MutationObserver(applyUpdate).observe(stage, {
      attributes: true, attributeFilter: ['data-state'],
    });
    durationDialog.addEventListener('close', applyUpdate);
  }).catch(() => {});
}
