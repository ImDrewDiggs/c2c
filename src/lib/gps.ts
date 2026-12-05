import type { EmployeeLocation, Location } from '@/types/map';

export const GPS_STALE_MS = 5 * 60 * 1000;
export const GPS_DEFAULT_CENTER: Location = { latitude: 39.1031, longitude: -84.512 };

export function validGpsLocation(value: Location | null | undefined): value is Location {
  return Boolean(value && Number.isFinite(value.latitude) && Number.isFinite(value.longitude) &&
    Math.abs(value.latitude) <= 90 && Math.abs(value.longitude) <= 180);
}

export function gpsMapCenter(employees: EmployeeLocation[], current: Location | null): Location {
  return employees.find(validGpsLocation) ?? (validGpsLocation(current) ? current : GPS_DEFAULT_CENTER);
}

export function isGpsFresh(location: EmployeeLocation, now = Date.now()): boolean {
  const timestamp = Date.parse(location.last_seen_at ?? location.timestamp ?? '');
  return location.is_online === true && Number.isFinite(timestamp) && timestamp <= now && now - timestamp < GPS_STALE_MS;
}
