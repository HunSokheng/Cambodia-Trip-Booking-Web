import { environment } from '../../../environments/environment';

const SAFE_METADATA_KEYS = new Set([
  'method',
  'path',
  'status',
  'durationMs',
  'role',
  'roles',
  'errorCode',
  'dataShape',
  'count',
]);

function safePath(path: string): string {
  return path
    .split('?')[0]
    .replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, ':id')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, ':email');
}

export function describeDataShape(value: unknown): string {
  if (Array.isArray(value)) {
    const firstRecord = value.find(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null && !Array.isArray(item),
    );
    const fields = firstRecord
      ? Object.keys(firstRecord)
          .filter((key) => !isSensitiveKey(key))
          .slice(0, 20)
      : [];
    return JSON.stringify({ type: 'array', count: value.length, fields });
  }

  if (typeof value === 'object' && value !== null) {
    const fields = Object.keys(value)
      .filter((key) => !isSensitiveKey(key))
      .slice(0, 30);
    return JSON.stringify({ type: 'object', fields });
  }

  return JSON.stringify({ type: value === null ? 'null' : typeof value });
}

function isSensitiveKey(key: string): boolean {
  if (key === 'requires_email_confirmation') {
    return false;
  }

  return /password|token|secret|authorization|cookie|email|phone|address|name|card|payment|amount|account|birth|document|passport|identity/i.test(
    key,
  );
}

/**
 * Development-only diagnostics. Values are allow-listed; request bodies,
 * response values, credentials, tokens and personal data are never logged.
 */
export function debugLog(event: string, metadata: Readonly<Record<string, unknown>> = {}): void {
  if (environment.production || typeof console === 'undefined') {
    return;
  }

  const safeMetadata = Object.fromEntries(
    Object.entries(metadata).map(([key, value]) => {
      if (!SAFE_METADATA_KEYS.has(key)) {
        return [key, '[redacted]'];
      }

      if (key === 'path' && typeof value === 'string') {
        return [key, safePath(value)];
      }

      if (key === 'dataShape' && typeof value === 'string') {
        return [key, value];
      }

      if (
        key === 'roles' &&
        Array.isArray(value) &&
        value.every((role) => typeof role === 'string')
      ) {
        return [key, value];
      }

      if (
        (key === 'method' || key === 'role' || key === 'errorCode') &&
        typeof value === 'string'
      ) {
        return [key, value.slice(0, 80)];
      }

      if (
        (key === 'status' || key === 'durationMs' || key === 'count') &&
        typeof value === 'number' &&
        Number.isFinite(value)
      ) {
        return [key, value];
      }

      return [key, '[redacted]'];
    }),
  );

  console.log('[CambodiaTrip debug]', event, safeMetadata);
}
