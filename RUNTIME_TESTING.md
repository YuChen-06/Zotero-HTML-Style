# Zotero Theme Switcher Runtime Testing

## Overview

Use this checklist before raising the compatibility ceiling or publishing a new XPI. A passing CI build does not count as a Zotero runtime test. Test the packaged XPI rather than a live dev reload so that the manifest, bundled scripts, and upgrade path are exercised together. For Zotero 10, the [official compatibility guide](https://www.zotero.org/support/dev/zotero_10_for_developers) specifies `10.0.*` after validation.

## Prerequisites

- Zotero 10.0.x and a separate regression run on Zotero 9.0.x
- Separate test profiles and data directories with no production library
- A fresh XPI from `npm ci && npm run ci`: `.scaffold/build/zotero-theme-switcher.xpi`

## Step 1: Create a Test Profile

1. Close Zotero completely
2. Open a terminal/command prompt
3. Run: `"C:\Program Files\Zotero\zotero.exe" -P`
4. Click "Create Profile" and name it "ThemeSwitcherTest"
5. Start Zotero and confirm it is using a disposable data directory before creating any fixture items.

## Step 2: Install the Test XPI

1. In Zotero, go to Tools → Add-ons
2. Click the gear icon → Install Add-on From File...
3. Navigate to `.scaffold/build/zotero-theme-switcher.xpi`
4. Click "Install"
5. Restart Zotero when prompted

## Step 3: Verify Installation

1. Go to Tools → Add-ons
2. Verify "Zotero Theme Switcher" appears in the list
3. Check that it shows as "Enabled" (not "Incompatible")

## Step 4: Test Theme Switching

1. Create a new item in your test library
2. Add an HTML attachment (e.g., save a webpage)
3. Open the HTML attachment in the Reader
4. Look for the theme button in the Reader toolbar (paintbrush icon)
5. Click the button to open the theme menu
6. Select different themes and verify the colors change

## Step 5: Test Preferences

1. Open Zotero Settings (on Linux and Windows: Edit → Settings; on macOS: Zotero → Settings).
2. Select "Zotero Theme Switcher" in the Settings sidebar.
3. Verify the theme selector, toolbar controls, and JSON controls are labeled.
4. Enter custom CSS variables in the JSON field and click Save.
5. Confirm the variables update an already-open HTML reader tab.
6. Click Reset to default and verify the overrides are removed from the open tab.

## Step 6: Check Debug Output

1. Go to Help → Debug Output Logging → Start
2. Perform the theme switching tests again
3. Go to Help → Debug Output Logging → View Output
4. Look for lines starting with "Theme Switcher:"
5. Expected debug messages:
   - "Theme Switcher: startup begin"
   - "Theme Switcher: startup complete"
   - "renderToolbar event received"
   - "applyToReader: applying theme X"
   - "Theme Switcher: shutdown begin"
   - "Theme Switcher: shutdown complete"

## Step 7: Test Hot Reload

1. Open multiple HTML attachments in the Reader
2. Save a change to the custom CSS variables in Settings.
3. Verify the custom variables update in all open HTML readers.

## Step 8: Test Cleanup

1. Close all Reader tabs
2. Go to Tools → Add-ons
3. Disable "Zotero Theme Switcher"
4. Restart Zotero
5. Verify no errors appear in debug output

## Step 9: Test a Manual Upgrade

1. Install the previous published XPI in a disposable Zotero 9 profile.
2. Set a theme and a custom color, leaving Zotero open.
3. Install the candidate XPI over the old one without uninstalling first.
4. Verify that the existing choices carry over and that the settings pane still opens.
5. Confirm that disabling and re-enabling the add-on reinitializes it without restarting Zotero.
6. On Zotero 10, separately test installing the candidate over a copy of the previous profile, where the previous XPI may initially be marked incompatible.

Checking an update feed URL is not the same as completing an in-app online update. Record those checks separately.

## Test Results Table

| Test                 | Result | Notes |
| -------------------- | ------ | ----- |
| Zotero Version       |        |       |
| OS                   |        |       |
| XPI Installed        |        |       |
| Plugin Enabled       |        |       |
| Theme Button Visible |        |       |
| Theme Menu Works     |        |       |
| Theme Changes Apply  |        |       |
| Preferences Load     |        |       |
| Hot Reload Works     |        |       |
| Debug Output Clean   |        |       |
| Shutdown Clean       |        |       |

## Troubleshooting

### Plugin shows as "Incompatible"

- Inspect the built XPI manifest and compare its `strict_max_version` with the actual Zotero version.
- Verify that you selected the candidate XPI, not the previous release.

### Theme button doesn't appear

- Check debug output for errors
- Verify you're opening an HTML attachment (not PDF)
- Try restarting Zotero

### Theme doesn't change

- Check debug output for "applyToReader" messages
- Verify the HTML document is loaded in the Reader
- Try closing and reopening the Reader tab

### Preferences don't load

- Check debug output for errors
- Try disabling and re-enabling the plugin

## Release Gate

- Record the exact Zotero and OS versions and which checks ran.
- Publish only the XPI that passed the runtime checks.
- Keep the XPI version, tag, update feed range, and package hash in sync.
- Verify that the published XPI and feed can be retrieved, and record whether the live update was completed in Zotero.
