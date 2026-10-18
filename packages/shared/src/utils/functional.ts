/**
 * Functional utilities — pure higher-order functions and extension-style
 * helpers used to reduce repetitive, imperative code across the app.
 *
 * These exist to satisfy the "create & use extension functions / calculation
 * methods / higher-order functions for redundant tasks" requirement while
 * keeping every helper pure (no shared mutable state).
 */

/** pipe — left-to-right function composition. */
export function pipe<T>(value: T, ...fns: Array<(input: any) => any>): any {
  return fns.reduce((acc, fn) => fn(acc), value);
}

/** compose — right-to-left function composition. */
export function compose<T>(...fns: Array<(input: any) => any>): (value: T) => any {
  return (value: T) => fns.reduceRight((acc, fn) => fn(acc), value);
}

/** identity — returns its argument unchanged. */
export const identity = <T>(value: T): T => value;

/** tap — run a side effect and return the value unchanged (for logging/debug). */
export const tap =
  <T>(fn: (value: T) => void) =>
  (value: T): T => {
    fn(value);
    return value;
  };

/** debounce — delay execution until `ms` of quiet time. */
export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number
): (...args: A) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: A) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/** throttle — allow at most one execution per `ms` window. */
export function throttle<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number
): (...args: A) => void {
  let last = 0;
  return (...args: A) => {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      fn(...args);
    }
  };
}

/** memoize — cache results of a single-argument function by string key. */
export function memoize<A, R>(fn: (arg: A) => R): (arg: A) => R {
  const cache = new Map<string, R>();
  return (arg: A) => {
    const key = typeof arg === 'string' ? arg : JSON.stringify(arg);
    if (!cache.has(key)) cache.set(key, fn(arg));
    return cache.get(key) as R;
  };
}

/** maybe — null/undefined-safe map. */
export const maybe =
  <T, U>(fn: (value: T) => U) =>
  (value: T | null | undefined): U | null =>
    value == null ? null : fn(value);

/** prop — curried property accessor. */
export const prop =
  <T, K extends keyof T>(key: K) =>
  (obj: T): T[K] =>
    obj[key];

/** groupBy — bucket an array by a key selector. */
export const groupBy =
  <T>(keyFn: (item: T) => string) =>
  (items: T[]): Record<string, T[]> =>
    items.reduce((acc, item) => {
      const key = keyFn(item);
      (acc[key] ||= []).push(item);
      return acc;
    }, {} as Record<string, T[]>);

/** uniqueBy — de-duplicate an array by a key selector. */
export const uniqueBy =
  <T>(keyFn: (item: T) => string) =>
  (items: T[]): T[] => {
    const seen = new Set<string>();
    return items.filter((item) => {
      const key = keyFn(item);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

/** clamp — constrain a number within [min, max]. */
export const clamp = (min: number, max: number) => (value: number): number =>
  Math.min(max, Math.max(min, value));
