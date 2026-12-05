import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { EmployeeLocation } from '@/types/map';
import { isGpsFresh, validGpsLocation } from '@/lib/gps';

export function useEmployeeLocations() {
  const [employeeLocations, setEmployeeLocations] = useState<EmployeeLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(false);
  const refresh = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase.from('employee_locations')
        .select('employee_id,latitude,longitude,timestamp,is_online,last_seen_at')
        .order('last_seen_at', { ascending: false });
      if (fetchError) throw fetchError;
      if (!mounted.current) return;
      const locations: EmployeeLocation[] = (data ?? []).map(row => ({ ...row, latitude: Number(row.latitude), longitude: Number(row.longitude) }));
      setEmployeeLocations(locations.filter(validGpsLocation).map(row => ({ ...row, is_online: isGpsFresh(row) })));
      setError(null);
    } catch {
      if (mounted.current) setError('Unable to load employee locations. Please try refreshing.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    void refresh();
    const channel = supabase.channel(`employee-locations-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'employee_locations' }, () => { void refresh(); })
      .subscribe();
    // Reconnect fallback and freshness updates, even when nobody moves.
    const interval = setInterval(() => { void refresh(); }, 30000);
    return () => {
      mounted.current = false;
      clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, [refresh]);
  return { employeeLocations, activeEmployees: employeeLocations.filter(row => row.is_online).length, loading, error, refresh };
}
