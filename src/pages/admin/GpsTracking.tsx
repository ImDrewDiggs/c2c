import { AdminPageLayout } from '@/components/admin/AdminPageLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmployeeTracker } from '@/components/admin/EmployeeTracker';
import { useEmployeeLocations } from '@/components/admin/dashboard/hooks/useEmployeeLocations';
import { useCurrentLocation } from '@/components/admin/dashboard/hooks/useCurrentLocation';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import Loading from '@/components/ui/Loading';
import { WazeLiveMap } from '@/components/maps/WazeLiveMap';

function GpsTrackingContent() {
  const { employeeLocations, loading, error, refresh } = useEmployeeLocations();
  const currentLocation = useCurrentLocation();
  return (
    <AdminPageLayout title="GPS Tracking" description="Real-Time Employee Location Tracking">
      <div className="space-y-6">
        {error && <p role="alert" className="text-destructive flex items-center gap-2"><AlertTriangle className="h-5 w-5" />{error}</p>}
        {loading ? <Loading fullscreen={false} message="Loading employee locations…" /> : <EmployeeTracker employeeLocations={employeeLocations} currentLocation={currentLocation} onRefresh={refresh} />}
        <Card>
          <CardHeader><CardTitle>Live Traffic (Waze)</CardTitle></CardHeader>
          <CardContent className="p-0"><WazeLiveMap center={currentLocation} /></CardContent>
        </Card>
      </div>
    </AdminPageLayout>
  );
}
export default function AdminGpsTracking() {
  const { user, isAdmin, isSuperAdmin, loading } = useAuth();
  if (loading) return <Loading fullscreen message="Checking access…" />;
  if (!user || (!isAdmin && !isSuperAdmin)) return <Navigate to="/admin/login" replace />;
  return <GpsTrackingContent />;
}
