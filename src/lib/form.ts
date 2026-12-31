import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError, fieldPath } from "./api";

/**
 * Maps server-side field errors (`errors: [{ path, message }]`) onto
 * react-hook-form fields. Returns true when at least one error was applied.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  if (!(error instanceof ApiError) || error.errors.length === 0) return false;
  const seen = new Set<string>();
  let applied = false;
  for (const fieldError of error.errors) {
    const name = fieldPath(fieldError.path);
    if (seen.has(name)) continue;
    seen.add(name);
    setError(name as Path<T>, { type: "server", message: fieldError.message });
    applied = true;
  }
  return applied;
}
