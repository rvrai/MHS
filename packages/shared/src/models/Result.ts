/**
 * Result model — a pure, discriminated-union result type.
 *
 * Replaces the ad-hoc `try/catch + { success: boolean }` pattern scattered
 * across the app with a single composable `Success<T> | Failure<E>` contract.
 * This is the foundation for the "Success / Error / Failure models" requirement:
 * every user-facing operation can be expressed uniformly and rendered
 * consistently (success toast, error toast, or empty/failure state).
 *
 * Follows SOLID: a single responsibility (represent an outcome), open for
 * extension via map/flatMap/fold without modifying existing behavior.
 */

export interface AppError {
  code: string;
  message: string;
  details?: unknown;
}

export type Result<T, E = AppError> = Success<T> | Failure<E>;

export interface Success<T> {
  ok: true;
  value: T;
}

export interface Failure<E> {
  ok: false;
  error: E;
}

/** Constructors */
export const success = <T>(value: T): Success<T> => ({ ok: true, value });
export const failure = <E = AppError>(error: E): Failure<E> => ({ ok: false, error });

/** Type guards */
export const isSuccess = <T, E>(r: Result<T, E>): r is Success<T> => r.ok === true;
export const isFailure = <T, E>(r: Result<T, E>): r is Failure<E> => r.ok === false;

/** Transform the success value (Functor). */
export const map =
  <T, U, E = AppError>(fn: (value: T) => U) =>
  (r: Result<T, E>): Result<U, E> =>
    isSuccess(r) ? success(fn(r.value)) : r;

/** Chain a fallible operation on the success value (Monad). */
export const flatMap =
  <T, U, E = AppError>(fn: (value: T) => Result<U, E>) =>
  (r: Result<T, E>): Result<U, E> =>
    isSuccess(r) ? fn(r.value) : r;

/** Unwrap with a default on failure. */
export const getOrElse =
  <T, E>(fallback: T) =>
  (r: Result<T, E>): T =>
    isSuccess(r) ? r.value : fallback;

/** Map the error (useful for translating error codes). */
export const mapError =
  <T, E, F>(fn: (error: E) => F) =>
  (r: Result<T, E>): Result<T, F> =>
    isFailure(r) ? failure(fn(r.error)) : r;

/** Collapse a Result into a single value. */
export const fold =
  <T, E, U>(onSuccess: (value: T) => U, onFailure: (error: E) => U) =>
  (r: Result<T, E>): U =>
    isSuccess(r) ? onSuccess(r.value) : onFailure(r.error);

/** Wrap a throwing synchronous function into a Result. */
export function tryCatch<T, E = AppError>(
  fn: () => T,
  toError?: (err: unknown) => E
): Result<T, E> {
  try {
    return success(fn());
  } catch (err) {
    const error = (
      toError
        ? toError(err)
        : {
            code: 'UNEXPECTED',
            message: err instanceof Error ? err.message : String(err),
          }
    ) as E;
    return failure(error);
  }
}

/** Wrap a throwing asynchronous function into a Promise<Result>. */
export async function tryCatchAsync<T, E = AppError>(
  fn: () => Promise<T>,
  toError?: (err: unknown) => E
): Promise<Result<T, E>> {
  try {
    return success(await fn());
  } catch (err) {
    const error = (
      toError
        ? toError(err)
        : {
            code: 'UNEXPECTED',
            message: err instanceof Error ? err.message : String(err),
          }
    ) as E;
    return failure(error);
  }
}

/** Build a user-facing AppError from an unknown thrown value. */
export const toAppError = (err: unknown, code = 'UNEXPECTED'): AppError => ({
  code,
  message: err instanceof Error ? err.message : String(err),
});
