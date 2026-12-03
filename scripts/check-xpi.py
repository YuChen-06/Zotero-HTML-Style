"""Verify the content contract of a built Theme Switcher XPI."""

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = {
    "bootstrap.js",
    "content/preferences.xhtml",
    "content/scripts/theme-switcher.js",
    "HTMLICON.png",
    "LICENSE",
    "LICENSE-zotero-plugin-toolkit",
    "locale/en-US/theme-switcher-main.ftl",
    "locale/en-US/theme-switcher-preferences.ftl",
    "locale/zh-CN/theme-switcher-preferences.ftl",
    "manifest.json",
    "prefs.js",
}


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("xpi", type=Path)
    args = parser.parse_args()
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    source = json.loads((ROOT / "addon/manifest.json").read_text(encoding="utf-8"))
    with ZipFile(args.xpi) as archive:
        require(archive.testzip() is None, "XPI contains a damaged entry")
        names = archive.namelist()
        require(len(names) == len(set(names)), "XPI contains duplicate paths")
        for name in names:
            path = PurePosixPath(name)
            require(
                not path.is_absolute()
                and ":" not in name
                and "\\" not in name
                and ".." not in path.parts,
                f"Invalid archive path: {name}",
            )
        missing = REQUIRED.difference(names)
        require(not missing, f"XPI missing entries: {', '.join(sorted(missing))}")
        manifest = json.loads(archive.read("manifest.json"))
        zotero = manifest["applications"]["zotero"]
        expected_range = source["applications"]["zotero"]
        require(manifest["version"] == package["version"], "Version mismatch")
        require(zotero["id"] == package["config"]["addonID"], "Add-on ID mismatch")
        for key in ("strict_min_version", "strict_max_version"):
            require(zotero[key] == expected_range[key], f"Compatibility mismatch: {key}")
        expected_feed = (
            "https://github.com/YuChen-06/Zotero-HTML-Style/releases/download/release/"
            + ("update-beta.json" if "-" in package["version"] else "update.json")
        )
        require(zotero["update_url"] == expected_feed, "Unexpected update feed URL")
        for name in ("LICENSE", "LICENSE-zotero-plugin-toolkit"):
            origin = ROOT / (name if name == "LICENSE" else "node_modules/zotero-plugin-toolkit/LICENSE")
            if origin.is_file():
                require(archive.read(name).decode().splitlines() == origin.read_text(
                    encoding="utf-8"
                ).splitlines(), f"License contents differ: {name}")
            else:
                require(bool(archive.read(name).strip()), f"Empty license: {name}")

    digest = hashlib.sha256(args.xpi.read_bytes()).hexdigest()
    print(f"XPI OK: {manifest['version']}, {zotero['id']}, SHA-256 {digest}")


if __name__ == "__main__":
    main()
