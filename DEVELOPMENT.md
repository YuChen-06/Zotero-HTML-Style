# Development Guide

## Build and check

CI uses Node.js 22. Its build matrix covers Ubuntu 24.04 (x64), Windows Server 2025 (x64), and macOS 15 (arm64). Each job checks the built XPI, not a running Zotero instance. Install dependencies from the lockfile, then run the full check:

```bash
npm ci
npm run ci
```

| Command              | Purpose                                                         |
| -------------------- | --------------------------------------------------------------- |
| `npm run build`      | Build the XPI and check TypeScript types                        |
| `npm run typecheck`  | Check TypeScript types without building                         |
| `npm run test:unit`  | Run Mocha unit tests; Zotero is not required                    |
| `npm run lint:check` | Run Prettier and ESLint checks                                  |
| `npm run start`      | Open the scaffold development environment                       |
| `npm run test`       | Run scaffold integration tests with a local Zotero installation |

The build writes the add-on directory to `.scaffold/build/addon/` and the installable package to `.scaffold/build/zotero-theme-switcher.xpi`. The scaffold can regenerate tracked preference and localization types during the build. The build command disables the scaffold update notifier.

## Review runtime changes

Use a dedicated Zotero profile and test the packaged XPI, not only a development reload. The [runtime testing guide](RUNTIME_TESTING.md) covers install, upgrade, HTML reader theme switching, preferences, and release checks. The [v0.2.2 release notes](https://github.com/YuChen-06/Zotero-HTML-Style/releases/tag/v0.2.2) record the tested runtime versions.

The manifest declares Zotero 7.0 through 10.0.x. The compatibility range is not a claim that every version and platform has been tested. After changing Zotero-facing reader APIs or the manifest, rerun the runtime checklist and record exact versions.

## Release notes

Before publishing, keep the manifest and tag versions, XPI, and update-feed version and hash in sync. Use the canonical `YuChen-06/Zotero-HTML-Style` GitHub path. The build copies the project license and the toolkit license into the package. Link the release notes from the README if the tested version or compatibility changes.

## Source export

For software copyright materials, `node scripts/generate_source_dump.js` writes the TypeScript source export to the gitignored `source_code_dump.txt`.
