/*
 * Copyright (C) 2026 YuChen
 * SPDX-License-Identifier: Apache-2.0
 */

import pkg from "../../../package.json";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface Logger {
  debug(message: string): void;
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

/** Create a prefixed logger for a module. Debug output is gated by __env__. */
export function createLogger(moduleName: string): Logger {
  // ponytail: __env__ is a build-time constant (esbuild define); default to production in tests
  const isDev = typeof __env__ !== "undefined" && __env__ === "development";
  const prefix = `[${pkg.config.addonName}][${moduleName}]`;

  function print(level: LogLevel, message: string): void {
    const msg = `${prefix} ${message}`;
    const z =
      typeof Zotero !== "undefined"
        ? (Zotero as unknown as { debug?: (msg: string) => void })
        : null;
    if (z && typeof z.debug === "function") {
      z.debug(msg);
      return;
    }
    const c: Partial<Console> = console;
    const fn =
      level === "error"
        ? c.error
        : level === "warn"
          ? c.warn
          : level === "info"
            ? c.info
            : c.log;
    if (typeof fn === "function") fn.call(console, msg);
  }

  return {
    debug(message: string): void {
      if (isDev) print("debug", message);
    },
    info(message: string): void {
      print("info", message);
    },
    warn(message: string): void {
      print("warn", message);
    },
    error(message: string): void {
      print("error", message);
    },
  };
}
