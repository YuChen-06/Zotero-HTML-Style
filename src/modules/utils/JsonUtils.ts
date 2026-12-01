/*
 * Copyright (C) 2026 YuChen
 * SPDX-License-Identifier: Apache-2.0
 */

/** Safe JSON parse — returns {ok, value, errorMessage} instead of throwing. */
export function safeParseJSON<T>(
  raw: string,
  fallback: T,
): {
  ok: boolean;
  value: T;
  errorMessage?: string;
} {
  try {
    return { ok: true, value: JSON.parse(raw) as T };
  } catch (e) {
    return {
      ok: false,
      value: fallback,
      errorMessage: e instanceof Error ? e.message : String(e),
    };
  }
}

/** JSON.stringify with fallback to "{}" on failure. */
export function prettyJSON(value: unknown, spaces = 2): string {
  try {
    return JSON.stringify(value, null, spaces);
  } catch {
    return "{}";
  }
}

const CSS_VAR_KEY_RE = /^[a-zA-Z_][a-zA-Z0-9_-]*$/;

/**
 * Normalize unknown JSON value to Record<string, string> for CSS variable injection.
 * Coerces all values to strings; filters invalid key names.
 */
export function normalizeToStringMap(value: unknown): {
  vars: Record<string, string>;
  errors: string[];
} {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return {
      vars: {},
      errors: ['JSON 必须是对象（Object），例如：{"ts-bg": "#ffffff"}'],
    };
  }

  const errors: string[] = [];
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(value)) {
    if (!CSS_VAR_KEY_RE.test(k)) {
      errors.push(`变量名不合法: ${k}`);
      continue;
    }
    vars[k] = String(v);
  }

  return { vars, errors };
}
