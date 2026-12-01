import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect } from "chai";

const source = readFileSync(
  new URL("../../addon/bootstrap.js", import.meta.url),
  "utf8",
)
  .replaceAll("__addonInstance__", "ThemeSwitcher")
  .replaceAll("__addonRef__", "theme-switcher");

const payload = { id: "theme-switcher@local", rootURI: "jar:file:///a.xpi!/" };

function harness(rejectRegistration = false) {
  const events: string[] = [];
  const stale = {
    hooks: {
      onStartup: () => events.push("stale startup"),
      onShutdown: () => events.push("stale shutdown"),
    },
  };
  const fresh = {
    hooks: {
      onStartup: () => events.push("new startup"),
      onShutdown: () => events.push("new shutdown"),
    },
  };
  const zotero = {
    ThemeSwitcher: stale as typeof fresh | undefined,
    PreferencePanes: {
      async register(options: Record<string, string>) {
        expect(options).to.deep.equal({
          pluginID: payload.id,
          id: "theme-switcher-preferences",
          src: "content/preferences.xhtml",
        });
        events.push("register");
        if (rejectRegistration) throw new Error("pane registration failed");
      },
    },
  };
  type Bootstrap = {
    startup: (args: typeof payload) => Promise<void>;
    shutdown: (args: typeof payload, reason: number) => Promise<void>;
  };
  const bootstrap = runInNewContext(source + "\n({ startup, shutdown })", {
    Zotero: zotero,
    APP_SHUTDOWN: 1,
    Services: {
      io: { newURI: (url: string) => url },
      scriptloader: {
        loadSubScript(url: string) {
          expect(url).to.equal(
            payload.rootURI + "content/scripts/theme-switcher.js",
          );
          zotero.ThemeSwitcher = fresh;
        },
      },
    },
    Components: {
      classes: {
        "@mozilla.org/addons/addon-manager-startup;1": {
          getService: () => ({
            registerChrome: () => ({
              destruct: () => events.push("chrome cleanup"),
            }),
          }),
        },
      },
      interfaces: { amIAddonManagerStartup: {} },
    },
  }) as Bootstrap;
  return { bootstrap, events, zotero, fresh };
}

describe("bootstrap preference pane", function () {
  it("registers after startup and clears the owned instance on disable", async function () {
    const { bootstrap, events, zotero, fresh } = harness();
    await bootstrap.startup(payload);
    expect(zotero.ThemeSwitcher).to.equal(fresh);
    expect(events).to.deep.equal(["new startup", "register"]);

    await bootstrap.shutdown(payload, 4);
    expect(zotero.ThemeSwitcher).to.equal(undefined);
    expect(events).to.deep.equal([
      "new startup",
      "register",
      "new shutdown",
      "chrome cleanup",
    ]);
  });

  it("cleans up if pane registration fails", async function () {
    const { bootstrap, events, zotero } = harness(true);
    let error: unknown;
    try {
      await bootstrap.startup(payload);
    } catch (e) {
      error = e;
    }

    expect(error)
      .to.be.an("error")
      .with.property("message", "pane registration failed");
    expect(zotero.ThemeSwitcher).to.equal(undefined);
    expect(events).to.deep.equal([
      "new startup",
      "register",
      "new shutdown",
      "chrome cleanup",
    ]);
  });
});
