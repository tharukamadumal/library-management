// MIDDLEWARE / validation helpers: reusable functions that validate inputs and throw BadRequestError (400).
import { BadRequestError } from '../models/AppError';

// Accepts a positive whole number (from a string or number); returns it as a number.
export function parseId(value: unknown, fieldName = 'id'): number {
  const text = String(value ?? '').trim();
  if (!/^[1-9]\d*$/.test(text)) {
    throw new BadRequestError(`${fieldName} must be a positive whole number`);
  }
  const id = Number(text);
  if (!Number.isSafeInteger(id) || id > 2147483647) {
    throw new BadRequestError(`${fieldName} is too large`);
  }
  return id;
}

export function requireText(value: unknown, fieldName: string, maxLength = 150): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new BadRequestError(`${fieldName} is required and must be a non-empty string`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new BadRequestError(`${fieldName} must be at most ${maxLength} characters`);
  }
  return trimmed;
}

export function requireBoolean(value: unknown, fieldName: string): boolean {
  if (typeof value !== 'boolean') {
    throw new BadRequestError(`${fieldName} must be true or false`);
  }
  return value;
}

export function parseOptionalBooleanQuery(value: unknown, fieldName: string): boolean | undefined {
  if (value === undefined || value === null || String(value).trim() === '' || String(value).toLowerCase() === 'all') {
    return undefined;
  }
  const lower = String(value).trim().toLowerCase();
  if (lower === 'true') return true;
  if (lower === 'false') return false;
  throw new BadRequestError(`${fieldName} query parameter must be true or false`);
}

export function requireMobileNumber(value: unknown, fieldName = 'mobileNumber'): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new BadRequestError(`${fieldName} is required`);
  }
  const cleaned = value.trim();
  if (!/^\d{10}$/.test(cleaned)) {
    throw new BadRequestError(`${fieldName} must be a valid 10-digit mobile number`);
  }
  return cleaned;
}

export function defaultDueDatePlus14Days(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function parseDueDate(value: unknown, fieldName = 'dueDate'): string {
  if (value === undefined || value === null || String(value).trim() === '') {
    return defaultDueDatePlus14Days();
  }
  if (typeof value !== 'string') {
    throw new BadRequestError(`${fieldName} must be a date string in YYYY-MM-DD format`);
  }
  const trimmed = value.trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    throw new BadRequestError(`${fieldName} must be a valid date in YYYY-MM-DD format`);
  }
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== trimmed) {
    throw new BadRequestError(`${fieldName} is not a valid calendar date`);
  }
  return trimmed;
}

export function requireBody(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestError('Request body must be a JSON object');
  }
  return body as Record<string, unknown>;
}
