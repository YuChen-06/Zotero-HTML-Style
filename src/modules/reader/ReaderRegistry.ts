/*
 * Copyright (C) 2026 YuChen
 * SPDX-License-Identifier: Apache-2.0
 */

import { createLogger } from "../utils/Logger";
import type { ZoteroReaderInstance } from "./ReaderAdapter";

/**
 * Tracks Reader instances using WeakRef for GC-friendly traversal.
 * Uses WeakMap for dedup + Set<WeakRef> for iteration.
 * compact() and forEachAlive prune dead refs on each traversal.
 */
export class ReaderRegistry {
  private readonly log = createLogger("ReaderRegistry");

  private readonly dedupe = new WeakMap<
    ZoteroReaderInstance,
    WeakRef<ZoteroReaderInstance>
  >();
  private readonly refs = new Set<WeakRef<ZoteroReaderInstance>>();

  public register(reader: ZoteroReaderInstance): void {
    if (this.dedupe.has(reader)) return;
    const ref = new WeakRef(reader);
    this.dedupe.set(reader, ref);
    this.refs.add(ref);
  }

  /** Iterate surviving readers. Prunes dead refs. Best-effort on errors. */
  public forEachAlive(fn: (reader: ZoteroReaderInstance) => void): void {
    for (const ref of Array.from(this.refs)) {
      const reader = ref.deref();
      if (!reader) {
        this.refs.delete(ref);
        continue;
      }
      try {
        fn(reader);
      } catch {
        /* best-effort */
      }
    }
  }

  /** Remove dead weak refs. Called before hot-refresh traversal. */
  public compact(): void {
    let removed = 0;
    for (const ref of Array.from(this.refs)) {
      if (!ref.deref()) {
        this.refs.delete(ref);
        removed++;
      }
    }
    if (removed > 0) {
      this.log.debug(`compact: removed=${removed}, refs=${this.refs.size}`);
    }
  }
}
