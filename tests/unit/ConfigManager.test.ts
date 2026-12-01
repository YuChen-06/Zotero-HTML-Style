import { expect } from "chai";
import {
  ConfigManager,
  type ConfigChangeEvent,
} from "../../src/modules/config/ConfigManager.js";

const prefix = "extensions.zotero.theme-switcher.";
const keys = [
  "defaultTheme",
  "customVariablesJSON",
  "clickBehavior",
  "showToolbar",
];

describe("ConfigManager preference changes", function () {
  const globals = globalThis as unknown as { Zotero?: unknown };
  let previous: unknown;
  let manager: ConfigManager;
  let events: ConfigChangeEvent[];
  let handlers: Map<
    symbol,
    { name: string; callback: (value: unknown) => void }
  >;
  let values: Map<string, unknown>;

  beforeEach(function () {
    previous = globals.Zotero;
    handlers = new Map();
    values = new Map();
    globals.Zotero = {
      Prefs: {
        get(name: string, global: boolean) {
          expect(global).to.equal(true);
          return values.get(name);
        },
        set(name: string, value: unknown, global: boolean) {
          expect(global).to.equal(true);
          values.set(name, value);
          for (const observer of handlers.values()) {
            if (observer.name === name) observer.callback(value);
          }
        },
        registerObserver(
          name: string,
          callback: (value: unknown) => void,
          global: boolean,
        ) {
          expect(global).to.equal(true);
          const token = Symbol(name);
          handlers.set(token, { name, callback });
          return token;
        },
        unregisterObserver(token: symbol) {
          expect(handlers.delete(token)).to.equal(true);
        },
      },
    };
    manager = new ConfigManager();
    events = [];
    manager.onChange = (event) => events.push(event);
  });

  afterEach(function () {
    manager.dispose();
    if (previous === undefined) delete globals.Zotero;
    else globals.Zotero = previous;
  });

  it("registers exact global keys and unregisters their tokens", function () {
    manager.startObserve();
    expect(Array.from(handlers.values(), ({ name }) => name)).to.deep.equal(
      keys.map((key) => prefix + key),
    );
    expect(events[0]?.changedKeys).to.deep.equal(keys);
    manager.dispose();
    expect(handlers.size).to.equal(0);
  });

  it("publishes the updated settings in a single batched event", async function () {
    manager.startObserve();
    manager.setPref("customVariablesJSON", '{"ts-bg":"#123456"}');
    manager.setPref("showToolbar", false);
    await Promise.resolve();
    expect(events.map(({ source }) => source)).to.deep.equal(["init", "prefs"]);
    expect(events[1]?.changedKeys).to.deep.equal([
      "customVariablesJSON",
      "showToolbar",
    ]);
    expect(events[1]?.settings.customVariables).to.deep.equal({
      "ts-bg": "#123456",
    });
    expect(events[1]?.settings.showToolbar).to.equal(false);
  });
});
