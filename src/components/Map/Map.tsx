import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { House, Location, Assignment, EmployeeLocation } from '@/types/map';
import { gpsMapCenter, validGpsLocation } from '@/lib/gps';

interface MapProps {
  houses: House[];
  assignments: Assignment[];
  currentLocation: Location | null;
  employeeLocations?: EmployeeLocation[];
}

function MapViewport({ points }: { points: Location[] }) {
  const map = useMap();
  const boundsKey = points.map(p => `${p.latitude},${p.longitude}`).join(';');
  useEffect(() => {
    const resize = () => map.invalidateSize();
    const observer = new ResizeObserver(resize);
    observer.observe(map.getContainer());
    resize();
    return () => observer.disconnect();
  }, [map]);
  useEffect(() => {
    const coordinates = boundsKey.split(';').filter(Boolean).map(pair => pair.split(',').map(Number));
    if (coordinates.length) {
      map.fitBounds(L.latLngBounds(coordinates.map(([lat, lng]) => L.latLng(lat, lng))), { padding: [30, 30], maxZoom: 15 });
    }
  }, [map, boundsKey]);
  return null;
}

export default function Map({ houses, assignments, currentLocation, employeeLocations = [] }: MapProps) {
  const employees = employeeLocations.filter(validGpsLocation);
  const validHouses = houses.filter(validGpsLocation);
  const center = gpsMapCenter(employees, currentLocation);
  // Employees determine the viewport; the viewer's permission is not required.
  const points: Location[] = employees.length ? employees : validHouses.length ? validHouses : [center];
  return (
    <MapContainer center={[center.latitude, center.longitude]} zoom={13} className="h-full w-full rounded-lg z-0" aria-label="Live GPS map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {validGpsLocation(currentLocation) && (
        <CircleMarker center={[currentLocation.latitude, currentLocation.longitude]} radius={8} className="gps-viewer-marker">
          <Popup>Your location</Popup>
        </CircleMarker>
      )}
      {employees.map(employee => (
        <CircleMarker key={`${employee.employee_id}-${employee.is_online}`} center={[employee.latitude, employee.longitude]} radius={10} className={employee.is_online ? 'gps-online-marker' : 'gps-offline-marker'}>
          <Popup>
            <p>Employee: {employee.employee_id.slice(0, 8)}</p>
            <p>{employee.is_online ? 'Live location' : 'Last known location'}</p>
            <p>Last seen: {employee.last_seen_at ? new Date(employee.last_seen_at).toLocaleString() : 'Unavailable'}</p>
          </Popup>
        </CircleMarker>
      ))}
      {validHouses.map(house => (
        <CircleMarker key={house.id} center={[house.latitude, house.longitude]} radius={7} className="gps-service-marker">
          <Popup><p>{house.address}</p><p>Status: {assignments.find(a => a.house_id === house.id)?.status ?? 'Unassigned'}</p></Popup>
        </CircleMarker>
      ))}
      <MapViewport points={points} />
    </MapContainer>
  );
}
