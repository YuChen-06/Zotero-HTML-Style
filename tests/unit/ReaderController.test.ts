import { expect } from "chai";
import { ConfigManager } from "../../src/modules/config/ConfigManager.js";
import type { ReaderEventHandler } from "../../src/modules/reader/ReaderAdapter.js";
import { ReaderController } from "../../src/modules/reader/ReaderController.js";
import type { StyleInjector } from "../../src/modules/style/StyleInjector.js";
import { UIRenderer } from "../../src/modules/ui/UIRenderer.js";

describe("Reader lifecycle and sandbox errors", function () {
  const globals = globalThis as unknown as { Zotero?: unknown };
  let previous: unknown;
  let logs: string[];
  let controller: ReaderController;
  let manager: ConfigManager;
  let applied: number;
  let api: {
    callbacks: Set<ReaderEventHandler>;
    registerEventListener(type: string, callback: ReaderEventHandler): void;
    unregisterEventListener(type: string, callback: ReaderEventHandler): void;
  };

  beforeEach(function () {
    previous = globals.Zotero;
    logs = [];
    applied = 0;
    api = {
      callbacks: new Set(),
      registerEventListener(_type, callback) {
        this.callbacks.add(callback);
      },
      unregisterEventListener(_type, callback) {
        this.callbacks.delete(callback);
      },
    };
    globals.Zotero = {
      locale: "en-US",
      Reader: api,
      Prefs: { get() {} },
      debug(message: string) {
        logs.push(message);
      },
    };
    manager = new ConfigManager();
    controller = new ReaderController({
      configManager: manager,
      styleInjector: {
        applyToDocumentTree() {
          applied++;
        },
      } as unknown as StyleInjector,
    });
    controller.start();
  });

  afterEach(function () {
    controller.dispose();
    if (previous === undefined) delete globals.Zotero;
    else globals.Zotero = previous;
  });

  function trigger(getElementById: () => unknown) {
    const callback = [...api.callbacks][0]!;
    const doc = { contentType: "text/html", getElementById } as Document;
    callback({
      doc,
      reader: { _iframeWindow: { document: doc } as Window },
      append() {
        throw new Error("Unexpected duplicate toolbar button");
      },
    });
  }

  it("unregisters using the Reader API's receiver on disable", function () {
    expect(api.callbacks.size).to.equal(1);
    controller.dispose();
    expect(api.callbacks.size).to.equal(0);
    expect(manager.onChange).to.equal(null);
  });

  it("recognizes an existing toolbar button without a global DOM constructor", function () {
    const doc = {
      getElementById: () => ({ localName: "button" }),
    } as unknown as Document;
    new UIRenderer().render({
      doc,
      append: () => expect.fail("Unexpected duplicate toolbar button"),
      tooltip: "Fixture",
      clickBehavior: "menu",
      currentTheme: "light",
      themes: [],
      onPickTheme() {},
      onCycleTheme() {},
    });
  });

  it("reports failures at the reader boundary without attachment details", async function () {
    trigger(() => {
      throw new TypeError("fixture-only attachment path");
    });
    await Promise.resolve();
    await Promise.resolve();
    expect(logs.join("\n")).to.include("Could not render toolbar: TypeError");
    expect(logs.join("\n")).not.to.include("fixture-only attachment path");
  });

  it("does not style a reader after disposal while an application is pending", async function () {
    trigger(() => ({ localName: "button" }));
    controller.dispose();
    await Promise.resolve();
    await Promise.resolve();
    expect(applied).to.equal(0);
  });

  it("still applies styles when an already-rendered toolbar is active", async function () {
    trigger(() => ({ localName: "button" }));
    await Promise.resolve();
    await Promise.resolve();
    expect(applied).to.equal(1);
  });
});
