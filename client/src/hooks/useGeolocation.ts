import { useState, useEffect } from 'react';

export interface GeolocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  city?: string;
  region?: string;
  country?: string;
  postalCode?: string;
}

export interface UseGeolocationResult {
  location: GeolocationData | null;
  error: string | null;
  isLoading: boolean;
  requestLocation: () => void;
  hasPermission: boolean;
}

export function useGeolocation(): UseGeolocationResult {
  const [location, setLocation] = useState<GeolocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  const reverseGeocode = async (lat: number, lon: number): Promise<Partial<GeolocationData>> => {
    try {
      // Use a free geocoding service to get location details
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
      );
      
      if (!response.ok) {
        throw new Error('Geocoding failed');
      }
      
      const data = await response.json();
      
      return {
        city: data.city || data.locality,
        region: data.principalSubdivision,
        country: data.countryName,
        postalCode: data.postcode
      };
    } catch (err) {
      console.error('Reverse geocoding failed:', err);
      return {};
    }
  };

  const requestLocation = () => {
    console.log('🌍 requestLocation called');
    
    if (!navigator.geolocation) {
      console.log('❌ Geolocation not supported');
      setError('Geolocation is not supported by this browser');
      return;
    }

    console.log('🔄 Starting geolocation request...');
    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude, accuracy } = position.coords;
          
          // Get detailed location information
          const locationDetails = await reverseGeocode(latitude, longitude);
          
          const fullLocation: GeolocationData = {
            latitude,
            longitude,
            accuracy,
            ...locationDetails
          };
          
          setLocation(fullLocation);
          setHasPermission(true);
          setIsLoading(false);
          
          console.log('📍 Location detected:', {
            coords: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
            city: fullLocation.city,
            region: fullLocation.region,
            country: fullLocation.country
          });
        } catch (err) {
          setError('Failed to get location details');
          setIsLoading(false);
        }
      },
      (err) => {
        console.log('❌ Geolocation error:', err.code, err.message);
        
        let errorMessage = 'Unable to retrieve location';
        
        switch (err.code) {
          case err.PERMISSION_DENIED:
            console.log('🔒 Location permission denied - trying timezone fallback');
            // Try timezone-based detection as fallback
            const timezoneLocation = getLocationFromTimezone();
            if (timezoneLocation.country) {
              console.log('✅ Timezone fallback successful:', timezoneLocation);
              setLocation(timezoneLocation);
              setIsLoading(false);
              return;
            }
            errorMessage = 'Location access denied';
            break;
          case err.POSITION_UNAVAILABLE:
            errorMessage = 'Location unavailable';
            break;
          case err.TIMEOUT:
            errorMessage = 'Location timeout';
            break;
        }
        
        setError(errorMessage);
        setIsLoading(false);
        setHasPermission(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  // Check permission status on mount
  useEffect(() => {
    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        setHasPermission(result.state === 'granted');
      });
    }
  }, []);

  return {
    location,
    error,
    isLoading,
    requestLocation,
    hasPermission
  };
}