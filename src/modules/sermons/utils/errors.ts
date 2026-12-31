import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";
import { ApiRequestError } from "@/lib/api/baseApi";
import { toast } from "@/lib/toast";

const isValidationError = (error: unknown): error is ApiRequestError =>
  error instanceof ApiRequestError && error.status === 422;

/** QueryProvider ya avisa de los errores 422. */
export function notifyError(title: string, error: { message: string }) {
  if (!isValidationError(error)) toast.error(title, { description: error.message });
}

/** Pone los errores de validación de Laravel junto a su campo. */
export function showServerErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>) {
  if (!isValidationError(error)) return;
  const { errors = {} } = (error.details ?? {}) as { errors?: Record<string, string[]> };
  Object.entries(errors).forEach(([name, [message]]) => setError(name as FieldPath<T>, { message }));
}
