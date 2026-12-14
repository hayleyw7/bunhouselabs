(() => {
  const dialog = document.getElementById('platform-confirm');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const title = document.getElementById('platform-confirm-title');
  const detail = document.getElementById('platform-confirm-detail');
  const confirm = document.getElementById('platform-confirm-continue');
  let trigger = null;

  const installer = {
    'windows-download': ['Frankesso for Windows', 'Download for Windows'],
    'android-apk-download': ['Frankesso for Android', 'Download APK'],
  };
  for (const link of document.querySelectorAll('a[data-itch-game], a#windows-download, a#android-apk-download')) {
    const game = link.dataset.itchGame;
    const platform = Object.hasOwn(installer, link.id) ? installer[link.id] : null;
    const url = new URL(link.href);
    const bytes = Number(link.dataset.sizeBytes);
    if (game ? url.origin !== 'https://bunhouse.itch.io'
      : !platform || url.origin !== 'https://downloads.bunhouselabs.com' || !Number.isSafeInteger(bytes) || bytes <= 0) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
      event.preventDefault();
      trigger = link;
      title.textContent = game || platform[0];
      const unit = bytes >= 1e9 ? 1e9 : 1e6;
      const size = game ? '' : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(bytes / unit)} ${bytes >= 1e9 ? 'GB' : 'MB'}`;
      detail.hidden = Boolean(game);
      if (detail.hidden) {
        detail.textContent = '';
        dialog.removeAttribute('aria-describedby');
      } else {
        detail.textContent = link.id === 'android-apk-download' ? `${size}. Installs outside Google Play.` : `${size} download.`;
        dialog.setAttribute('aria-describedby', detail.id);
      }
      confirm.textContent = game ? 'Play on itch.io' : platform[1];
      confirm.href = url.href;
      dialog.showModal();
    });
  }
  confirm.addEventListener('click', () => {
    setTimeout(() => { if (dialog.open) dialog.close(); }, 0);
  });
  dialog.addEventListener('close', () => {
    confirm.removeAttribute('href');
    trigger?.focus();
    trigger = null;
  });
})();
