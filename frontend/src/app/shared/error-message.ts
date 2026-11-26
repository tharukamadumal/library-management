import { HttpErrorResponse } from '@angular/common/http';

// Converts an HttpErrorResponse into a friendly user-facing error message.
export function errorMessage(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'Cannot reach the server. Is the backend running on port 3000?';
  }
  return err.error?.message ?? `Request failed (${err.status})`;
}
