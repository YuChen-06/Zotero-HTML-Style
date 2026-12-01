import { BasicTool } from "zotero-plugin-toolkit";
import Addon from "./addon";
import pkg from "../package.json";
import { ConfigManager } from "./modules/config/ConfigManager";
import { ReaderController } from "./modules/reader/ReaderController";
import { StyleInjector } from "./modules/style/StyleInjector";

const basicTool = new BasicTool();
const zoteroGlobal = basicTool.getGlobal("Zotero") as any;

interface ThemeSwitcherCore {
  configManager: ConfigManager;
  styleInjector: StyleInjector;
  readerController: ReaderController;
}

let coreSingleton: ThemeSwitcherCore | null = null;

export function getThemeSwitcherCore(): ThemeSwitcherCore {
  if (coreSingleton) return coreSingleton;

  const configManager = new ConfigManager();
  const styleInjector = new StyleInjector();
  const readerController = new ReaderController({
    configManager,
    styleInjector,
  });

  coreSingleton = {
    configManager,
    styleInjector,
    readerController,
  };
  return coreSingleton;
}

// Always use hooks from this bundle, including after an upgrade or re-enable.
const addonInstance = new Addon();
addonInstance.api.getThemeSwitcherCore = getThemeSwitcherCore;
_globalThis.addon = addonInstance;
zoteroGlobal[pkg.config.addonInstance] = addonInstance;
