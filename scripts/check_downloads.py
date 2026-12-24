"""Keep Bunhouse installer links pinned to reviewed, versioned downloads."""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

PAGES = ("index.html", "frankesso/index.html")
PLATFORMS = {"windows-download": ("exe", "zip"), "android-apk-download": ("apk",)}
HOST = "https://downloads.bunhouselabs.com"
WINDOWS_UNSIGNED_RELEASE = ("https://github.com/hayleyw7/frankesso-ai/releases/download/v2.0.0-windows/Frankesso-2.0.0-Windows-x64-Online-Setup.exe", "2d91b63d5d2401feffde912a9b0a96aed05528d288ab879a1c8c7b2fba88f75d", "17109511")

ANDROID_RELEASE = ("https://github.com/hayleyw7/frankesso-ai/releases/download/v2.0.2-android/Frankesso-2.0.2-Android-arm64.apk", "bd6783d576ff7f1401ec200aa2abbe86ac3f3260536d7a3bc99720ee6d4fbe28", "1123436068")


class DownloadPage(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.controls = {name: [] for name in PLATFORMS}
        self.checksums = {name: [] for name in PLATFORMS}
        self.current_checksum = None
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        key = props.get("id")
        if key in self.controls:
            if len(props) != len(attrs):
                raise ValueError(f"{key}: duplicate HTML attribute")
            self.controls[key].append((tag, props))
        if tag == "code" and props.get("data-checksum-for") in self.checksums:
            self.current_checksum = props["data-checksum-for"]
            self.checksums[self.current_checksum].append("")

    def handle_data(self, data):
        if self.current_checksum:
            self.checksums[self.current_checksum][-1] += data

    def handle_endtag(self, tag):
        if tag == "code":
            self.current_checksum = None


def validate(pages):
    found = {}
    for path in PAGES:
        page = DownloadPage(pages[path])
        for key, extensions in PLATFORMS.items():
            entries = page.controls[key]
            if len(entries) != 1:
                raise ValueError(f"{path}: expected one {key} control")
            tag, attrs = entries[0]
            if any(name.startswith("on") for name in attrs):
                raise ValueError(f"{path}: {key} must not have inline event handlers")
            href = attrs.get("href")
            digest = attrs.get("data-sha256")
            size = attrs.get("data-size-bytes")
            if tag == "button" and "disabled" in attrs and not href and not digest and not size:
                state = None
            else:
                suffix = "|".join(extensions)
                url = rf"{re.escape(HOST)}/frankesso/v[0-9]+\.[0-9]+\.[0-9]+/frankesso-[a-z0-9]+(?:[._-][a-z0-9]+)*\.(?:{suffix})"
                unsigned_release = attrs.get("data-unsigned-release") == "true"
                approved_unsigned_release = key == "windows-download" and unsigned_release and (href, digest, size) == WINDOWS_UNSIGNED_RELEASE
                approved_host = not unsigned_release and re.fullmatch(url, href or "")
                approved_android = key == "android-apk-download" and not unsigned_release and (href, digest, size) == ANDROID_RELEASE
                if (tag != "a" or not (approved_host or approved_unsigned_release or approved_android)
                        or not re.fullmatch(r"[a-f0-9]{64}", digest or "")
                        or not digest.strip("0")
                        or not re.fullmatch(r"[1-9][0-9]{0,11}", size or "")
                        or {"target", "ping"} & attrs.keys()
                        or "noreferrer" not in (attrs.get("rel") or "").split()):
                    raise ValueError(f"{path}: {key} needs an approved HTTPS URL and SHA-256")
                state = href, digest, size
            if path == "frankesso/index.html":
                checksums = page.checksums[key]
                if state and [value.strip() for value in checksums] != [digest]:
                    raise ValueError(f"{path}: show the matching SHA-256 for {key}")
                if not state and checksums:
                    raise ValueError(f"{path}: remove stale SHA-256 for disabled {key}")
            if key in found and found[key] != state:
                raise ValueError(f"{key}: home and download page do not match")
            found[key] = state


def main():
    root = Path(__file__).resolve().parents[1] / "dist"
    try:
        validate({path: (root / path).read_text(encoding="utf-8") for path in PAGES})
    except ValueError as error:
        print(error, file=sys.stderr)
        return 1
    print("Frankesso download controls passed validation.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
