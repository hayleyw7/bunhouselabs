(() => {
  const dialog = document.getElementById('platform-confirm');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const title = document.getElementById('platform-confirm-title');
  const detail = document.getElementById('platform-confirm-detail');
  const confirm = document.getElementById('platform-confirm-continue');
  let trigger = null;

  const windowsPreview = { href: 'https://github.com/hayleyw7/frankesso-ai/releases/download/v2.0.0-windows-preview.1/Frankesso-2.0.0-Windows-x64-Online-Setup.exe', sha256: '2d91b63d5d2401feffde912a9b0a96aed05528d288ab879a1c8c7b2fba88f75d', size: 17109511 };
  const androidRelease = { href: 'https://github.com/hayleyw7/frankesso-ai/releases/download/v2.0.1-android-preview.1/Frankesso-2.0.1-Android-arm64.apk', sha256: '3177fb7cc7a2c731a534af5f4bb18f1f8ae854f7f17cc30ef11e464400e65aac', size: 1123436068 };
  const installer = {
    'windows-download': ['Frankesso for Windows', 'Download for Windows'],
    'android-apk-download': ['Frankesso for Android', 'Download APK'],
  };
  for (const link of document.querySelectorAll('a[data-itch-game], a[data-limerickster-link], a#windows-download, a#android-apk-download')) {
    const game = link.dataset.itchGame;
    const limerickster = link.hasAttribute('data-limerickster-link');
    const platform = Object.hasOwn(installer, link.id) ? installer[link.id] : null;
    const url = new URL(link.href);
    const bytes = Number(link.dataset.sizeBytes);
    const preview = link.id === 'windows-download' && link.dataset.unsignedPreview === 'true'
      && url.href === windowsPreview.href && link.dataset.sha256 === windowsPreview.sha256 && bytes === windowsPreview.size;
    const android = link.id === 'android-apk-download' && url.href === androidRelease.href
      && link.dataset.sha256 === androidRelease.sha256 && bytes === androidRelease.size;
    if (game ? url.origin !== 'https://bunhouse.itch.io'
      : limerickster ? url.href !== 'https://bunhouselabs-limerickster.hf.space/'
      : !platform || (!preview && !android && url.origin !== 'https://downloads.bunhouselabs.com') || !Number.isSafeInteger(bytes) || bytes <= 0) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
      event.preventDefault();
      trigger = link;
      title.textContent = game || (limerickster ? 'Limerickster' : preview ? 'Frankesso' : platform[0]);
      const unit = bytes >= 1e9 ? 1e9 : 1e6;
      const size = (game || limerickster) ? '' : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(bytes / unit)} ${bytes >= 1e9 ? 'GB' : 'MB'}`;
      detail.hidden = Boolean(game || limerickster);
      if (detail.hidden) {
        detail.textContent = '';
        dialog.removeAttribute('aria-describedby');
      } else {
        detail.textContent = preview ? "Frankesso is an indie app, and its Windows installer isn’t signed yet. You might see a Windows warning when you open it. You’ll only need an internet connection during setup." : link.id === 'android-apk-download' ? `${size}. For ARM64 devices running Android 8 or later. Installs outside Google Play.` : `${size} download.`;
        dialog.setAttribute('aria-describedby', detail.id);
      }
      confirm.textContent = game ? 'Play on itch.io' : limerickster ? 'Open on Hugging Face' : platform[1];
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
