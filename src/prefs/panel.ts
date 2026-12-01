import { ConfigManager } from "../modules/config/ConfigManager";
import {
  CompositeDisposable,
  disposeFn,
  type Disposable,
} from "../modules/utils/Disposable";
import { prettyJSON, safeParseJSON } from "../modules/utils/JsonUtils";
import type { ThemeKey } from "../themes";

type ValueElement = HTMLElement & { value?: unknown };

/** Bind the preferences panel. Idempotent — safe to call multiple times. */
export function bindPrefsPanel(win: Window, root: Element): Disposable {
  const marker = "data-ts-bound-prefs";
  if (root.hasAttribute(marker)) {
    return { dispose() {} };
  }

  const disposables = new CompositeDisposable();
  const cm = resolveConfigManager();
  const s = cm.getSettings();

  const themeList = root.querySelector<ValueElement>("#ts-default-theme");
  const clickList = root.querySelector<ValueElement>("#ts-click-behavior");
  const toolbarCb = root.querySelector<HTMLInputElement>("#ts-show-toolbar");
  const jsonArea = root.querySelector<HTMLTextAreaElement>("#ts-json");
  const btnSave = root.querySelector<HTMLButtonElement>("#ts-json-save");
  const btnReset = root.querySelector<HTMLButtonElement>("#ts-json-reset");

  if (themeList) {
    try {
      themeList.value = s.defaultTheme;
    } catch {
      /* ignore */
    }
    bind(
      themeList,
      "command",
      () => {
        try {
          cm.setPref(
            "defaultTheme",
            String(themeList.value ?? "light") as ThemeKey,
          );
        } catch (e) {
          alertErr(win, "保存默认主题", e);
        }
      },
      disposables,
    );
  }

  if (clickList) {
    try {
      clickList.value = s.clickBehavior;
    } catch {
      /* ignore */
    }
    bind(
      clickList,
      "command",
      () => {
        try {
          const raw = String(clickList.value ?? "menu");
          cm.setPref("clickBehavior", raw === "cycle" ? "cycle" : "menu");
        } catch (e) {
          alertErr(win, "保存按钮行为", e);
        }
      },
      disposables,
    );
  }

  if (toolbarCb) {
    try {
      toolbarCb.checked = s.showToolbar !== false;
    } catch {
      /* ignore */
    }
    bind(
      toolbarCb,
      "command",
      () => {
        try {
          cm.setPref("showToolbar", Boolean(toolbarCb.checked));
        } catch (e) {
          alertErr(win, "保存工具栏开关", e);
        }
      },
      disposables,
    );
  }

  if (jsonArea) {
    jsonArea.value = safePrettyJSON(
      (cm.getPref("customVariablesJSON") as string | undefined) ?? "{}",
    );
  }

  if (btnSave && jsonArea) {
    bind(
      btnSave,
      "command",
      () => {
        const txt = jsonArea.value.trim() || "{}";
        const parsed = safeParseJSON<unknown>(txt, {});
        if (!parsed.ok) {
          alertIfPossible(
            win,
            `JSON 解析失败：${parsed.errorMessage || "未知错误"}\n\n示例：\n{\n  "ts-bg": "#ffffff",\n  "ts-fg": "#000000"\n}`,
          );
          return;
        }
        const normalized = cm.parseCustomVariables(txt);
        if (normalized.errors.length > 0) {
          alertIfPossible(
            win,
            `JSON 校验失败：\n- ${normalized.errors.join("\n- ")}`,
          );
          return;
        }
        try {
          cm.setPref("customVariablesJSON", txt);
          jsonArea.value = safePrettyJSON(txt);
          alertIfPossible(win, "已保存。已打开的阅读器页签将实时热更新。");
        } catch (e) {
          alertErr(win, "保存", e);
        }
      },
      disposables,
    );
  }

  if (btnReset && jsonArea) {
    bind(
      btnReset,
      "command",
      () => {
        try {
          cm.setPref("customVariablesJSON", "{}");
          jsonArea.value = safePrettyJSON("{}");
          alertIfPossible(win, "已恢复默认 JSON ({}).");
        } catch (e) {
          alertErr(win, "恢复", e);
        }
      },
      disposables,
    );
  }

  const onUnload = () => disposables.dispose();
  // Zotero dispatches unload on the preference fragment's top-level elements.
  root.addEventListener("unload", onUnload, { once: true });
  win.addEventListener("unload", onUnload, { once: true });
  root.setAttribute(marker, "1");
  disposables.add(
    disposeFn(() => {
      root.removeEventListener("unload", onUnload);
      win.removeEventListener("unload", onUnload);
      root.removeAttribute(marker);
    }),
  );

  return { dispose: () => disposables.dispose() };
}

function safePrettyJSON(input: string): string {
  const parsed = safeParseJSON<unknown>(input || "{}", {});
  return parsed.ok ? prettyJSON(parsed.value, 2) : input || "{}";
}

function resolveConfigManager(): ConfigManager {
  try {
    const core = (
      addon as unknown as { api?: { getThemeSwitcherCore?: () => unknown } }
    )?.api?.getThemeSwitcherCore?.() as
      | { configManager?: ConfigManager }
      | undefined;
    if (core?.configManager) return core.configManager;
  } catch {
    /* ignore */
  }
  return new ConfigManager();
}

function bind(
  el: Element,
  event: string,
  handler: () => void,
  disposables: CompositeDisposable,
): void {
  el.addEventListener(event, handler);
  disposables.add(
    disposeFn(() => {
      try {
        el.removeEventListener(event, handler);
      } catch {
        /* best-effort */
      }
    }),
  );
}

function alertIfPossible(win: Window, msg: string): void {
  try {
    (win as any).alert?.(msg);
  } catch {
    /* ignore */
  }
}

function alertErr(win: Window, action: string, e: unknown): void {
  alertIfPossible(
    win,
    `${action}失败: ${e instanceof Error ? e.message : String(e)}`,
  );
}
