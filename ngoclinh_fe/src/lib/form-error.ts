import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from './api-error';

/** Maps ApiError.fieldErrors onto react-hook-form fields and sets root error. */
export function applyFormApiError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  fallbackMessage: string,
) {
  if (error instanceof ApiError) {
    for (const field of fields) {
      const message = error.fieldErrors?.[field]?.[0];
      if (message) setError(field, { message });
    }
  }
  setError('root', {
    message: error instanceof Error ? error.message : fallbackMessage,
  });
}
