(() => {
  const dialog = document.getElementById('platform-confirm');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const title = document.getElementById('platform-confirm-title');
  const detail = document.getElementById('platform-confirm-detail');
  const confirm = document.getElementById('platform-confirm-continue');
  let trigger = null;

  const windowsUnsignedRelease = { href: 'https://github.com/hayleyw7/frankesso-ai/releases/download/v2.0.0-windows/Frankesso-2.0.0-Windows-x64-Online-Setup.exe', sha256: '2d91b63d5d2401feffde912a9b0a96aed05528d288ab879a1c8c7b2fba88f75d', size: 17109511 };
  const androidRelease = { href: 'https://github.com/hayleyw7/frankesso-ai/releases/download/v2.0.2-android/Frankesso-2.0.2-Android-arm64.apk', sha256: 'bd6783d576ff7f1401ec200aa2abbe86ac3f3260536d7a3bc99720ee6d4fbe28', size: 1123436068 };
  const installer = {
    'windows-download': ['Frankesso for Windows', 'Proceed'],
    'android-apk-download': ['Frankesso for Android', 'Proceed'],
  };
  for (const link of document.querySelectorAll('a#windows-download, a#android-apk-download')) {
    const platform = Object.hasOwn(installer, link.id) ? installer[link.id] : null;
    const url = new URL(link.href);
    const bytes = Number(link.dataset.sizeBytes);
    const unsignedWindows = link.id === 'windows-download' && link.dataset.unsignedRelease === 'true'
      && url.href === windowsUnsignedRelease.href && link.dataset.sha256 === windowsUnsignedRelease.sha256 && bytes === windowsUnsignedRelease.size;
    const android = link.id === 'android-apk-download' && url.href === androidRelease.href
      && link.dataset.sha256 === androidRelease.sha256 && bytes === androidRelease.size;
    if (!platform || (!unsignedWindows && !android && url.origin !== 'https://downloads.bunhouselabs.com') || !Number.isSafeInteger(bytes) || bytes <= 0) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
      event.preventDefault();
      trigger = link;
      title.textContent = platform[0];
      const unit = bytes >= 1e9 ? 1e9 : 1e6;
      const size = `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(bytes / unit)} ${bytes >= 1e9 ? 'GB' : 'MB'}`;
      detail.hidden = false;
      detail.textContent = unsignedWindows ? "Frankesso is an indie app, and its Windows installer isn’t signed yet. You might see a Windows warning when you open it. You’ll only need an internet connection during setup." : link.id === 'android-apk-download' ? `${size}. For ARM64 devices running Android 8 or later. Installs outside Google Play.` : `${size} download.`;
      dialog.setAttribute('aria-describedby', detail.id);
      confirm.textContent = platform[1];
      confirm.setAttribute('aria-label', 'Proceed with ' + (link.id === 'windows-download' ? 'Windows' : 'Android') + ' download');
      confirm.href = url.href;
      dialog.showModal();
    });
  }
  confirm.addEventListener('click', () => {
    setTimeout(() => { if (dialog.open) dialog.close(); }, 0);
  });
  dialog.addEventListener('close', () => {
    confirm.removeAttribute('href');
    confirm.removeAttribute('aria-label');
    trigger?.focus();
    trigger = null;
  });
})();
