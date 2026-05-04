export function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required DOM element #${id}`);
  }
  return el as T;
}

export function maybeById<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

export function setText(id: string, value: string | number): void {
  const el = maybeById(id);
  if (el) {
    el.textContent = String(value);
  }
}

export function setDisplay(id: string, display: string): void {
  const el = maybeById(id);
  if (el) {
    el.style.display = display;
  }
}

export function toggleDisplay(id: string, visibleDisplay = 'block'): boolean {
  const el = maybeById(id);
  if (!el) {
    return false;
  }
  const isHidden = getComputedStyle(el).display === 'none';
  el.style.display = isHidden ? visibleDisplay : 'none';
  return isHidden;
}

export function on<K extends keyof HTMLElementEventMap>(
  id: string,
  event: K,
  handler: (event: HTMLElementEventMap[K]) => void,
): void {
  const el = maybeById(id);
  if (el) {
    el.addEventListener(event, handler as EventListener);
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function now(): number {
  return performance.now();
}
