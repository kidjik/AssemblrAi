import { useEffect, useState } from 'react';

// Median Bridge Types
interface MedianDevice {
  platform: 'iOS' | 'Android' | 'Web';
  version: string;
  model?: string;
}

interface MedianBridge {
  // Camera functionality
  camera: {
    takePicture: (options?: { quality?: number; allowEdit?: boolean }) => Promise<string>;
  };
  
  // QR/Barcode scanner
  barcode: {
    scan: () => Promise<{ text: string; format: string }>;
  };
  
  // Push notifications
  push: {
    register: () => Promise<string>;
    permission: () => Promise<'granted' | 'denied' | 'default'>;
  };
  
  // File handling
  file: {
    pick: (options?: { type?: string; maxSize?: number }) => Promise<File>;
  };
  
  // Share functionality
  share: {
    open: (data: { text?: string; url?: string; image?: string }) => Promise<void>;
  };
  
  // Biometric authentication
  biometric: {
    isAvailable: () => boolean;
    authenticate: (reason: string) => Promise<void>;
  };
  
  // Device info
  deviceInfo: () => Promise<MedianDevice>;
  
  // Status bar
  statusbar: {
    set: (options: { style: 'light' | 'dark' }) => void;
  };
  
  // In-App Purchase (IAP)
  iap: {
    purchase: (options: { productID: string }) => Promise<any>;
    info: () => Promise<any>;
    restore: () => Promise<any>;
  };
}

declare global {
  interface Window {
    median?: MedianBridge;
    median_library_ready?: () => void;
  }
}

/**
 * Hook for integrating with Median.co native mobile app features
 * Provides access to camera, QR scanning, push notifications, and other native functionality
 */
export function useMedianBridge() {
  const [isMedianApp, setIsMedianApp] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<MedianDevice | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Check if running in Median app
    const checkMedianAvailability = () => {
      if (window.median) {
        setIsMedianApp(true);
        setIsReady(true);
        
        // Get device information
        window.median.deviceInfo().then(info => {
          setDeviceInfo(info);
        }).catch(err => {
          console.log('Device info not available:', err);
          // Fallback for web
          setDeviceInfo({ platform: 'Web', version: 'unknown' });
        });
      } else {
        // Running in web browser
        setIsMedianApp(false);
        setIsReady(true);
        setDeviceInfo({ platform: 'Web', version: 'browser' });
      }
    };

    // Setup Median ready callback
    window.median_library_ready = () => {
      console.log('Median library ready');
      checkMedianAvailability();
    };

    // Check immediately if already available
    if (window.median) {
      checkMedianAvailability();
    } else {
      // Wait a bit for Median to load
      setTimeout(checkMedianAvailability, 1000);
    }
  }, []);

  // Native camera access
  const takePicture = async (options?: { quality?: number; allowEdit?: boolean }) => {
    if (!window.median?.camera) {
      throw new Error('Camera not available - use web fallback');
    }
    return window.median.camera.takePicture(options);
  };

  // Native QR/Barcode scanning
  const scanQRCode = async () => {
    if (!window.median?.barcode) {
      throw new Error('QR scanner not available - use web fallback');
    }
    return window.median.barcode.scan();
  };

  // Push notification registration
  const registerPushNotifications = async () => {
    if (!window.median?.push) {
      console.log('Push notifications not available on web');
      return null;
    }
    
    const permission = await window.median.push.permission();
    if (permission !== 'granted') {
      console.log('Push permission not granted');
      return null;
    }
    
    return window.median.push.register();
  };

  // Native file picker
  const pickFile = async (options?: { type?: string; maxSize?: number }) => {
    if (!window.median?.file) {
      throw new Error('File picker not available - use web fallback');
    }
    return window.median.file.pick(options);
  };

  // Native sharing
  const shareContent = async (data: { text?: string; url?: string; image?: string }) => {
    if (!window.median?.share) {
      // Web fallback with Web Share API
      if (navigator.share) {
        return navigator.share(data);
      }
      throw new Error('Sharing not available');
    }
    return window.median.share.open(data);
  };

  // Biometric authentication
  const authenticateWithBiometrics = async (reason: string = 'Authenticate to continue') => {
    if (!window.median?.biometric?.isAvailable()) {
      throw new Error('Biometric authentication not available');
    }
    return window.median.biometric.authenticate(reason);
  };

  // Check if specific features are available
  const hasFeature = (feature: keyof MedianBridge) => {
    return isMedianApp && !!window.median?.[feature];
  };

  return {
    // State
    isMedianApp,
    deviceInfo,
    isReady,
    
    // Feature availability
    hasFeature,
    hasCamera: hasFeature('camera'),
    hasQRScanner: hasFeature('barcode'),
    hasPushNotifications: hasFeature('push'),
    hasFileAccess: hasFeature('file'),
    hasShare: hasFeature('share'),
    hasBiometric: window.median?.biometric?.isAvailable() || false,
    
    // Actions
    takePicture,
    scanQRCode,
    registerPushNotifications,
    pickFile,
    shareContent,
    authenticateWithBiometrics,
    
    // Direct access to Median bridge for advanced usage
    median: window.median
  };
}