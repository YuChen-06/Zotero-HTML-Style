# Zotero Theme Switcher

Zotero Reader 的 HTML 阅读配色插件，只作用于在 Zotero 阅读器中打开的 HTML 附件，不改变 PDF 或 Zotero 主界面的主题。

## 安装与升级

1. 从 [GitHub 最新发行版](https://github.com/YuChen-06/Zotero-HTML-Style/releases/latest) 下载 `zotero-theme-switcher.xpi`。不要下载 Source code 压缩包。
2. 在 Zotero 中打开 **工具 → 插件**（英文为 **Tools → Plugins**），把 XPI 拖到插件窗口，或从齿轮菜单选择从文件安装。
3. 打开一个 HTML 附件，在阅读器工具栏点击主题按钮。如果已经装过同一插件，可以直接覆盖安装，不必先卸载。

| 项目            | 范围                                       |
| --------------- | ------------------------------------------ |
| v0.2.2 声明兼容 | Zotero 7.0 至 10.0.x，不含 Zotero 11       |
| v0.2.2 实际验证 | Linux 上的 Zotero 9.0.4 和 10.0.8          |
| 尚未验证        | Zotero 7/8，以及 Windows、macOS 的运行行为 |

已验证项目和 XPI 校验值见 [v0.2.2 发布说明](https://github.com/YuChen-06/Zotero-HTML-Style/releases/tag/v0.2.2)。第三方目录的版本与兼容信息可能滞后，请以本仓库的发行版为准。

## 使用

- 工具栏按钮默认打开主题菜单，也可以在插件设置中改成点击时循环切换。
- 内置 7 种主题：`light`、`deep-night`、`midnight`、`beige`、`green-dou`、`lilac` 和 `deep-beige`。
- 在 Zotero 的 **设置 → Zotero Theme Switcher** 中可以设默认主题、显示或隐藏按钮，并保存或重置自定义 CSS 变量。保存后，已打开的 HTML 附件也会刷新样式。

自定义变量使用 JSON 对象，例如：

```json
{
  "ts-bg": "#ffffff",
  "ts-fg": "#000000"
}
```

如果看不到按钮，先确认打开的是 **HTML 附件**，而不是 PDF、网页链接或条目详情。

## 开发

CI 使用 Node.js 22。使用仓库锁文件安装依赖并运行完整检查：

```bash
npm ci
npm run ci
```

构建包位于 `.scaffold/build/zotero-theme-switcher.xpi`。见 [开发指南](DEVELOPMENT.md)和[运行测试指南](RUNTIME_TESTING.md)。

## 许可

本项目使用 [Apache License 2.0](LICENSE)。XPI 同时附带第三方 toolkit 的许可证。

---

<details>
<summary>English</summary>

## Zotero Theme Switcher

A reading-theme add-on for HTML attachments opened in Zotero Reader. It does not change PDF themes or the Zotero interface theme.

### Install or update

1. Download `zotero-theme-switcher.xpi` from the [latest GitHub release](https://github.com/YuChen-06/Zotero-HTML-Style/releases/latest), not a source-code archive.
2. In Zotero, open **Tools → Plugins** and drag the XPI into the window, or use the gear menu to install from a file.
3. Open an HTML attachment and select the theme button in the reader toolbar. To update an existing copy manually, install the new XPI over it without uninstalling first.

| Item                          | Scope                                    |
| ----------------------------- | ---------------------------------------- |
| v0.2.2 declared compatibility | Zotero 7.0 through 10.0.x, not Zotero 11 |
| v0.2.2 tested                 | Zotero 9.0.4 and 10.0.8 on Linux         |
| Not runtime-tested            | Zotero 7/8 and Windows/macOS             |

See the [v0.2.2 release notes](https://github.com/YuChen-06/Zotero-HTML-Style/releases/tag/v0.2.2) for validated checks and the XPI checksum. Third-party listings may lag behind the GitHub release.

### Use

The reader toolbar button opens a theme menu by default or cycles through themes if configured. The seven presets are `light`, `deep-night`, `midnight`, `beige`, `green-dou`, `lilac`, and `deep-beige`.

Open **Settings → Zotero Theme Switcher** to choose a default theme, toggle the toolbar button, or save and reset custom CSS variables as a JSON object (see the example above). Saving refreshes open HTML reader tabs. If the button is missing, check that you opened an HTML attachment rather than a PDF, web link, or item record.

### Build and test

CI uses Node.js 22. Run `npm ci` and then `npm run ci`. The installable XPI is `.scaffold/build/zotero-theme-switcher.xpi`. See the [development guide](DEVELOPMENT.md) and [runtime testing guide](RUNTIME_TESTING.md).

[Apache License 2.0](LICENSE). The XPI also includes the third-party toolkit license.

</details>
