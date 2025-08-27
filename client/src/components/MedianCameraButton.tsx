import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useMedianBridge } from '@/hooks/useMedianBridge';
import { useLanguage } from '@/hooks/useLanguage';
import { useState } from 'react';

interface MedianCameraButtonProps {
  onImageCapture: (imageUrl: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Camera button that uses native camera in Median app or falls back to web file input
 * Perfect for AI product scanning functionality
 */
export function MedianCameraButton({ onImageCapture, disabled, className }: MedianCameraButtonProps) {
  const { takePicture, hasCamera, isMedianApp } = useMedianBridge();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [isCapturing, setIsCapturing] = useState(false);

  const handleCameraClick = async () => {
    if (disabled || isCapturing) return;

    setIsCapturing(true);
    
    try {
      if (hasCamera) {
        // Use native camera in Median app
        const imageUrl = await takePicture({
          quality: 0.8,
          allowEdit: true
        });
        onImageCapture(imageUrl);
        
        toast({
          title: t('camera.photoCaptured'),
          description: t('scanner.processing')
        });
      } else {
        // Fallback to web file input
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.capture = 'environment'; // Use rear camera on mobile web
        
        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
              const imageUrl = e.target?.result as string;
              onImageCapture(imageUrl);
            };
            reader.readAsDataURL(file);
          }
        };
        
        input.click();
      }
    } catch (error) {
      console.error('Camera capture error:', error);
      toast({
        title: t('camera.error'),
        description: isMedianApp 
          ? t('camera.permissionDenied')
          : t('camera.captureError'),
        variant: "destructive"
      });
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <Button
      onClick={handleCameraClick}
      disabled={disabled || isCapturing}
      className={className}
      size="lg"
    >
      <Camera className="w-5 h-5 mr-2" />
      {isCapturing ? t('scanner.capturing') : (isMedianApp ? t('scanner.scanWithCamera') : t('scanner.uploadPhoto'))}
    </Button>
  );
}