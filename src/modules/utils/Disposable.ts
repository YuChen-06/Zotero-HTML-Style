/*
 * Copyright (C) 2026 YuChen
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Disposable {
  dispose(): void;
}

/** Create a Disposable from a cleanup function. Idempotent. */
export function disposeFn(fn: () => void): Disposable {
  let disposed = false;
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      fn();
    },
  };
}

/** Manage multiple disposables. Disposes in LIFO order. */
export class CompositeDisposable implements Disposable {
  private disposed = false;
  private readonly items: Disposable[] = [];

  public add<T extends Disposable>(d: T): T {
    if (this.disposed) {
      d.dispose();
      return d;
    }
    this.items.push(d);
    return d;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (let i = this.items.length - 1; i >= 0; i--) {
      try {
        this.items[i].dispose();
      } catch {
        /* best-effort */
      }
    }
    this.items.length = 0;
  }
}
