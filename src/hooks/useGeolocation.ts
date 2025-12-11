import { useState, useCallback } from 'react';
import { Location } from '@/types/attendance';

interface GeolocationState {
  location: Location | null;
  error: string | null;
  isLoading: boolean;
  accuracy: number | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    error: null,
    isLoading: false,
    accuracy: null,
  });

  const getCurrentLocation = useCallback((): Promise<Location> => {
    return new Promise((resolve, reject) => {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      if (!navigator.geolocation) {
        const error = 'Geolocation is not supported by your browser';
        setState(prev => ({ ...prev, isLoading: false, error }));
        reject(new Error(error));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const accuracyMeters = Math.round(position.coords.accuracy);
          const location: Location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: accuracyMeters,
          };

          // Try to get address from coordinates (reverse geocoding)
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.latitude}&lon=${location.longitude}&addressdetails=1`
            );
            const data = await response.json();
            if (data.address) {
              // Build address from structured data for better accuracy
              const addr = data.address;
              const parts = [
                addr.road || addr.pedestrian || addr.footway,
                addr.neighbourhood || addr.suburb || addr.quarter,
                addr.city || addr.town || addr.village,
                addr.postcode
              ].filter(Boolean);
              location.address = parts.length > 0 ? parts.join(', ') : data.display_name?.split(',').slice(0, 4).join(',');
            } else if (data.display_name) {
              location.address = data.display_name.split(',').slice(0, 4).join(',');
            }
          } catch {
            // Address lookup failed, but we still have coordinates
            location.address = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
          }

          setState({ location, error: null, isLoading: false, accuracy: accuracyMeters });

          resolve(location);
        },
        (error) => {
          let errorMessage = 'Unable to retrieve location';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location permission denied. Please enable location access.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information unavailable.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out.';
              break;
          }
          setState(prev => ({ ...prev, isLoading: false, error: errorMessage }));
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  }, []);

  return {
    ...state,
    getCurrentLocation,
  };
}
