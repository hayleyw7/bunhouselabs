"""Keep app privacy headings as one accessible title and an intact policy phrase."""

import re
from html.parser import HTMLParser
from pathlib import Path

DIST = Path(__file__).resolve().parents[1] / "dist"
APP_NAMES = {
    "critterwave": "Critterwave",
    "whimsy-grove": "Whimsy Grove",
    "frankesso": "Frankesso",
    "limerickster": "Limerickster",
}


class PrivacyHeading(HTMLParser):
    def __init__(self):
        super().__init__()
        self.headings = []
        self.heading = None
        self.policy_type = False

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if tag == "h1":
            self.heading = {"text": "", "types": []}
            self.headings.append(self.heading)
        elif self.heading is not None and tag == "span" and "policy-title-type" in props.get("class", "").split():
            self.policy_type = True
            self.heading["types"].append("")

    def handle_endtag(self, tag):
        if tag == "span" and self.policy_type:
            self.policy_type = False
        if tag == "h1":
            self.heading = None

    def handle_data(self, data):
        if self.heading is not None:
            self.heading["text"] += data
            if self.policy_type:
                self.heading["types"][-1] += data


def main():
    for slug, name in APP_NAMES.items():
        parser = PrivacyHeading()
        parser.feed((DIST / slug / "privacy" / "index.html").read_text(encoding="utf-8"))
        assert parser.headings == [
            {"text": f"{name} Privacy Policy", "types": ["Privacy Policy"]}
        ], f"{slug}: product and policy heading must remain distinct within one h1"

    index = PrivacyHeading()
    index.feed((DIST / "privacy" / "index.html").read_text(encoding="utf-8"))
    assert index.headings == [{"text": "Privacy policies", "types": []}]

    css = (DIST / "privacy-layout.css").read_text(encoding="utf-8")
    assert re.search(r"(?m)^\.policy-card h1 \.policy-title-type\{display:block\}", css)
    assert re.search(
        r"@media\(max-width:38rem\)\{\s*"
        r"\.policy-card h1 \.policy-title-type\{display:inline-block;max-width:100%\}",
        css,
    ), "mobile must preserve natural, intact phrase wrapping"
    print("Privacy heading checks passed for all four policies and the privacy index.")


if __name__ == "__main__":
    main()
