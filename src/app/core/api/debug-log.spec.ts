import { afterEach, describe, expect, it, vi } from 'vitest';
import { debugLog, describeDataShape } from './debug-log';

describe('privacy-safe debug logging', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs only allow-listed request metadata and redacts credentials and personal data', () => {
    const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    debugLog('api.request', {
      method: 'POST',
      path: '/v1/login?email=person@example.com',
      password: 'never-log-this-password',
      email: 'person@example.com',
      authorization: 'Bearer never-log-this-token',
    });

    const serialized = JSON.stringify(output.mock.calls);
    expect(serialized).toContain('POST');
    expect(serialized).toContain('/v1/login');
    expect(serialized).not.toContain('person@example.com');
    expect(serialized).not.toContain('never-log-this-password');
    expect(serialized).not.toContain('never-log-this-token');
  });

  it('keeps the non-sensitive email-confirmation status visible in response shapes', () => {
    const shape = describeDataShape({ requires_email_confirmation: true });

    expect(shape).toContain('requires_email_confirmation');
    expect(shape).not.toContain('true');
  });

  it('describes response structure without exposing sensitive field names or values', () => {
    const shape = describeDataShape([
      {
        id: 'private-user-id',
        display_name: 'Private Person',
        email: 'person@example.com',
        phone: '+85512345678',
        status: 'active',
        destination_id: 'destination-1',
      },
    ]);

    expect(shape).toContain('"type":"array"');
    expect(shape).toContain('"count":1');
    expect(shape).toContain('status');
    expect(shape).toContain('destination_id');
    expect(shape).not.toContain('display_name');
    expect(shape).not.toContain('email');
    expect(shape).not.toContain('phone');
    expect(shape).not.toContain('Private Person');
    expect(shape).not.toContain('person@example.com');
    expect(shape).not.toContain('private-user-id');
  });
});
