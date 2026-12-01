/*
 * Copyright (C) 2026 YuChen
 * SPDX-License-Identifier: Apache-2.0
 */

import { disposeFn, type Disposable } from "./Disposable";

/** Zotero's observer API registers an exact key and returns a cleanup token. */
export function observePref(key: string, listener: () => void): Disposable {
  const prefs = Zotero.Prefs;
  const token = prefs.registerObserver(key, listener, true);
  return disposeFn(() => prefs.unregisterObserver(token));
}
