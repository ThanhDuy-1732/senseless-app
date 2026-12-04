(() => {
  const root = document.documentElement;
  const button = document.createElement('button');
  button.className = 'button fullscreen-toggle';
  button.type = 'button';
  button.textContent = 'Toàn màn hình';
  document.querySelector('.intro').append(button);

  let requesting = false;
  let previousScroll = 0;
  const mode = () => root.dataset.activityFullscreen;

  function setMode(next) {
    if (next) {
      root.dataset.activityFullscreen = next;
      window.scrollTo(0, 0);
    } else {
      delete root.dataset.activityFullscreen;
      window.scrollTo(0, previousScroll);
    }
    button.textContent = next ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  }

  button.addEventListener('click', async () => {
    if (requesting) return;
    requesting = true;
    try {
      if (mode() === 'native') {
        await document.exitFullscreen().catch(() => {});
      } else if (mode() === 'focus') {
        setMode();
      } else {
        previousScroll = window.scrollY;
        if (document.fullscreenEnabled && root.requestFullscreen) {
          try {
            await root.requestFullscreen();
            if (root.matches(':fullscreen')) setMode('native');
            return;
          } catch {
            // Keep the activity usable in a focused layout if the browser blocks fullscreen.
          }
        }
        setMode('focus');
      }
    } finally {
      requesting = false;
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (mode() === 'native' && !root.matches(':fullscreen')) setMode();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || mode() !== 'focus' ||
        document.fullscreenElement || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    button.focus({ preventScroll: true });
    setMode();
  });
})();
