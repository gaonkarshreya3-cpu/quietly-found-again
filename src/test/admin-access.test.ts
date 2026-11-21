import { describe, expect, it } from 'vitest';
import { isAdministrator } from '@/lib/admin-access';

describe('Administrator access', () => {
  it('allows an authenticated database-confirmed administrator', () => {
    expect(isAdministrator(true)).toBe(true);
  });
  it('denies a regular student', () => {
    expect(isAdministrator(false)).toBe(false);
  });
  it('denies a missing or invalid role result', () => {
    expect(isAdministrator(null)).toBe(false);
    expect(isAdministrator('admin')).toBe(false);
    expect(isAdministrator(undefined)).toBe(false);
  });
});