export function registerAppWorker(canReload) {
  const workers = navigator.serviceWorker;
  let controller = workers.controller;
  let updatePending = false;
  let reloading = false;

  function applyUpdate() {
    if (!updatePending || reloading || document.hidden || !canReload()) return;
    reloading = true;
    location.reload();
  }

  workers.addEventListener('controllerchange', () => {
    const next = workers.controller;
    // The first installation already serves the page the user opened.
    if (controller && next && next !== controller) updatePending = true;
    controller = next;
    applyUpdate();
  });

  workers.register('./sw.js', { updateViaCache: 'none' }).then((registration) => {
    function checkForUpdate() {
      if (document.hidden) return;
      applyUpdate();
      if (!reloading && navigator.onLine) registration.update().catch(() => {});
    }

    document.addEventListener('visibilitychange', checkForUpdate);
    window.addEventListener('online', checkForUpdate);
    window.addEventListener('pageshow', checkForUpdate);
    setInterval(checkForUpdate, 60_000);
    if (controller) checkForUpdate();

    const offline = document.getElementById('offline');
    if (offline) workers.ready.then(() => { offline.hidden = false; });
  }).catch(() => {});

  return applyUpdate;
}
