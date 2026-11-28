const form = document.querySelector('#youtube-form');
const input = document.querySelector('#video-url');
const player = document.querySelector('#youtube-player');
const stage = document.querySelector('#stage');
const status = document.querySelector('#youtube-status');
const external = document.querySelector('#youtube-external');

function getVideoId(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }

  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
  const [, route, id, ...extra] = url.pathname.replace(/\/$/, '').split('/');
  if (extra.length) return null;
  let videoId;
  if (url.hostname === 'youtu.be' && !id) {
    videoId = route;
  } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
    if (route === 'watch' && !id) videoId = url.searchParams.get('v');
    if (['shorts', 'live', 'embed'].includes(route)) videoId = id;
  }
  return /^[A-Za-z0-9_-]{11}$/.test(videoId ?? '') ? videoId : null;
}

input.addEventListener('input', () => input.setCustomValidity(''));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = getVideoId(input.value);
  if (!id) {
    input.setCustomValidity('Dán liên kết đến một video, Shorts hoặc buổi phát trực tiếp trên YouTube.');
    input.reportValidity();
    return;
  }

  external.href = 'https://www.youtube.com/watch?v=' + id;
  external.hidden = false;
  const canEmbed = location.protocol === 'https:' || location.protocol === 'http:';
  status.textContent = canEmbed
    ? 'Video cần kết nối Internet. Nếu video không phát trong khung, hãy mở trên YouTube.'
    : 'Mở Senseless qua máy chủ web để phát video trong khung.';
  status.hidden = false;
  if (!canEmbed) return;

  player.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1';
  stage.hidden = true;
  player.hidden = false;
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  import('./pwa.mjs').then(({ registerAppWorker }) => {
    const applyUpdate = registerAppWorker(() => player.hidden && !input.value.trim());
    input.addEventListener('input', applyUpdate);
  }).catch(() => {});
}
