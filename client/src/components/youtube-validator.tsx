import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Loader2, ExternalLink } from "lucide-react";

interface YouTubeValidatorProps {
  videoUrl: string;
  onValidation: (isValid: boolean, details?: any) => void;
}

export default function YouTubeValidator({ videoUrl, onValidation }: YouTubeValidatorProps) {
  const [validationStatus, setValidationStatus] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [validationDetails, setValidationDetails] = useState<any>(null);

  const validateYouTubeVideo = async () => {
    setValidationStatus('checking');
    
    try {
      // Extract video ID from URL
      const videoIdMatch = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/);
      
      if (!videoIdMatch) {
        throw new Error('Invalid YouTube URL format');
      }

      const videoId = videoIdMatch[1];
      
      // Check if video is accessible (basic validation)
      const response = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
      
      if (response.ok) {
        const data = await response.json();
        setValidationDetails({
          title: data.title,
          author: data.author_name,
          embedAllowed: true,
          videoId: videoId
        });
        setValidationStatus('valid');
        onValidation(true, data);
      } else {
        throw new Error('Video may be private, restricted, or removed');
      }
    } catch (error) {
      setValidationStatus('invalid');
      setValidationDetails({ error: error instanceof Error ? error.message : 'Validation failed' });
      onValidation(false, { error });
    }
  };

  const getStatusIcon = () => {
    switch (validationStatus) {
      case 'checking':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'valid':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'invalid':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  if (!videoUrl.includes('youtube') && !videoUrl.includes('youtu.be')) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={validateYouTubeVideo}
          disabled={validationStatus === 'checking'}
          className="text-xs"
        >
          {getStatusIcon()}
          {validationStatus === 'checking' ? 'Checking...' : 'Validate YouTube Video'}
        </Button>
        
        {validationStatus === 'valid' && (
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800"
          >
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {validationStatus === 'valid' && validationDetails && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700 text-sm">
            <strong>Video Validated:</strong> "{validationDetails.title}" by {validationDetails.author}
            <br />
            <span className="text-xs">Video is publicly accessible and embeddable</span>
          </AlertDescription>
        </Alert>
      )}

      {validationStatus === 'invalid' && (
        <Alert className="border-red-200 bg-red-50">
          <XCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700 text-sm">
            <strong>Validation Failed:</strong> {validationDetails?.error}
            <br />
            <span className="text-xs">Please check the URL or try a different video</span>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}