import { describe, expect, it } from 'vitest';
import { gpsMapCenter, validGpsLocation, isGpsFresh, GPS_STALE_MS } from './gps';

describe('live GPS rules', () => {
  it('centers on the employee even when viewer GPS permission is denied', () => {
    expect(gpsMapCenter([{ employee_id: 'employee', latitude: 39.2, longitude: -84.6 }], null)).toMatchObject({ latitude: 39.2, longitude: -84.6 });
  });
  it('uses Cincinnati without inventing a viewer position', () => {
    expect(gpsMapCenter([], null)).toEqual({ latitude: 39.1031, longitude: -84.512 });
  });
  it('rejects invalid coordinates before rendering', () => {
    expect(validGpsLocation({ latitude: NaN, longitude: -84 })).toBe(false);
    expect(validGpsLocation({ latitude: 100, longitude: -84 })).toBe(false);
  });
  it('marks a GPS ping offline after five minutes', () => {
    const now = Date.parse('2026-12-05T05:00:00Z');
    const row = { employee_id: 'employee', latitude: 39.2, longitude: -84.6, is_online: true, last_seen_at: new Date(now - GPS_STALE_MS).toISOString() };
    expect(isGpsFresh(row, now)).toBe(false);
    expect(isGpsFresh({ ...row, last_seen_at: new Date(now - 30000).toISOString() }, now)).toBe(true);
  });
});