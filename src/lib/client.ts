// Browser-only helpers shared by tool scripts. Import from a tool's <script>.

import { fileExtension, track } from './analytics';

/** querySelector that throws instead of returning null, scoped to a root. */
export function $<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Element not found: ${selector}`);
  return el;
}

export function $$<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

/**
 * Copy text to the clipboard. Reports a tool_copy event on success; pass
 * { track: false } for copies that are not a tool result (e.g. the share link).
 */
export async function copyText(text: string, options: { track?: boolean } = {}): Promise<boolean> {
  const ok = await writeClipboard(text);
  if (ok && options.track !== false) track('tool_copy');
  return ok;
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const focused = document.activeElement;
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    // An open modal dialog makes the rest of the page inert: a textarea outside it cannot be selected
    (Array.from(document.querySelectorAll('dialog[open]')).at(-1) ?? document.body).append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
    return ok;
  }
}

/** Localized "Copied" label; BaseLayout writes it to <html data-copied>. */
function copiedLabel(): string {
  return document.documentElement.dataset.copied || '已複製';
}

/** Briefly swap a button's label to confirm an action. Default label is the page locale's "Copied". */
export function flashButton(button: HTMLElement, label = copiedLabel(), ms = 1400): void {
  const original = button.dataset.label ?? button.textContent ?? '';
  button.dataset.label = original;
  button.textContent = label;
  button.classList.add('is-done');
  window.setTimeout(() => {
    // A tool may have changed data-label in the meantime, when the button now does something else.
    button.textContent = button.dataset.label ?? original;
    button.classList.remove('is-done');
  }, ms);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  track('tool_download', { file_extension: fileExtension(filename) });
}

export function debounce<A extends unknown[]>(fn: (...args: A) => void, ms = 150): (...args: A) => void {
  let timer: number | undefined;
  return (...args: A) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), ms);
  };
}

/** Read a persisted value; tools use this to remember the last options. Never throws. */
export function loadPref<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`tool:${key}`);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function savePref(key: string, value: unknown): void {
  try {
    localStorage.setItem(`tool:${key}`, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

/** Like loadPref, but for this tab only: it survives a reload and ends when the tab is closed. */
export function loadTabState(key: string): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(`tool:${key}`) ?? 'null');
  } catch {
    return null;
  }
}

/** Saves for this tab only; null removes it. */
export function saveTabState(key: string, value: unknown): void {
  try {
    if (value === null) sessionStorage.removeItem(`tool:${key}`);
    else sessionStorage.setItem(`tool:${key}`, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

/**
 * Global delegated handler: any element with data-copy="<selector>" copies the
 * value / text of the target when clicked. Installed once by BaseLayout.
 */
export function installCopyButtons(): void {
  document.addEventListener('click', async (event) => {
    const button = (event.target as Element | null)?.closest<HTMLElement>('[data-copy]');
    if (!button) return;
    const target = document.querySelector<HTMLElement>(button.dataset.copy ?? '');
    if (!target) return;
    const text =
      target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement ? target.value : target.innerText;
    if (!text) return;
    if (await copyText(text)) flashButton(button);
  });
}
