import { Clock } from 'lucide-react';
import Map from '@/components/Map/Map';
import type { Location, EmployeeLocation } from '@/types/map';
import { validGpsLocation } from '@/lib/gps';

interface LocationMapProps {
  employeeLocations: EmployeeLocation[];
  currentLocation: Location | null;
  selectedEmployee: EmployeeLocation | null;
}
export function LocationMap({ employeeLocations, currentLocation, selectedEmployee }: LocationMapProps) {
  const locations = employeeLocations.filter(validGpsLocation);
  const latest = locations.map(row => Date.parse(row.last_seen_at ?? row.timestamp ?? '')).filter(Number.isFinite).sort((a, b) => b - a)[0];
  return (
    <>
      <h3 className="text-xl font-semibold mb-4">{selectedEmployee ? `Tracking: ${selectedEmployee.employee_id.slice(0, 8)}` : 'Employee Locations'}</h3>
      <div className="h-[400px]"><Map houses={[]} assignments={[]} currentLocation={currentLocation} employeeLocations={locations} /></div>
      <div className="mt-4 text-sm text-muted-foreground flex items-start gap-2">
        <Clock className="h-4 w-4 shrink-0" />
        <span>{latest ? `Last location received: ${new Date(latest).toLocaleString()}` : 'No employee GPS locations received yet.'}</span>
      </div>
    </>
  );
}
