/*
 * Copyright (C) 2026 YuChen
 * SPDX-License-Identifier: Apache-2.0
 */

/** Check if a document is HTML (vs PDF/EPUB/snapshot). */
export function isHTMLDocument(doc: Document): boolean {
  return doc.contentType?.toLowerCase().includes("html") ?? false;
}

/** Typed getElementById wrapper. */
export function getById<T extends HTMLElement>(
  doc: Document,
  id: string,
): T | null {
  return doc.getElementById(id) as T | null;
}
