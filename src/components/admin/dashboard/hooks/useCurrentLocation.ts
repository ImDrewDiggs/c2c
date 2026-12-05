import { useState, useEffect } from 'react';
import type { Location } from '@/types/map';

/** A missing permission never becomes a fabricated viewer location. */
export function useCurrentLocation() {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  useEffect(() => {
    if (!navigator.geolocation) return;
    let active = true;
    navigator.geolocation.getCurrentPosition(
      position => { if (active) setCurrentLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }); },
      () => { if (active) setCurrentLocation(null); },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 10000 },
    );
    return () => { active = false; };
  }, []);
  return currentLocation;
}
