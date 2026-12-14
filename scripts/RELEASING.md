# Frankesso download checks

Leave the Windows and APK icons disabled until the exact release artifacts are
ready. Do not use Actions artifacts, debug APKs, or unverified mirrors.

1. Sign the Windows installer and Android APK and verify the expected publisher
   and Android certificate on the final build before upload. If the Windows
   download is a ZIP, verify the installer inside it before packaging. Keep
   signing credentials out of this repository.
2. Upload the final files to versioned HTTPS paths on
   `downloads.bunhouselabs.com`, for example
   `/frankesso/v2.0.0/frankesso-windows-x64.zip`. Do not replace files in place
   after publication.
3. Download each public URL without following a redirect and compare the full
   SHA-256 digest against the signed artifact you intended to publish. Check
   that the response is the file, not an error page, and sends it as an
   attachment. Scan and smoke-test the exact release files before enabling them.
4. Change each platform's button to an anchor on both the home and download
   pages. Preserve its ID, use the verified URL, add `rel="noreferrer"` and
   `data-sha256="<digest>"` and `data-size-bytes="<exact byte count>"`, and remove its “Coming soon” wrapper and label.
   On the download page show the digest in a visible
   `<code data-checksum-for="windows-download">…</code>` or
   `<code data-checksum-for="android-apk-download">…</code>`.
5. Run `python3 scripts/check_downloads.py`. The Pages workflow runs this gate
   before publishing. It validates link and checksum metadata, not the hosted
   bytes or publisher signature. Do not skip step 3.

## Explicitly approved unsigned Windows preview

The allowlist has one exact GitHub prerelease URL, size, and digest for the
unsigned Windows preview. Show the unsigned warning in the confirmation dialog before download. Verify the public artifact by downloading it over HTTPS,
following only the expected GitHub release-asset redirect, and checking its full
SHA-256 and file size before enabling the link. This exception does not cover
Android, other builds, or stable releases.

## Pinned signed Android release

For the direct Android APK hosted on GitHub, the gate pins the full versioned URL,
byte count, and digest. Check GitHub's asset digest against the signed APK and verify
its Android certificate and package ID before enabling the link. This does not
enable the Google Play icon or authorize a different package, key, or release.
