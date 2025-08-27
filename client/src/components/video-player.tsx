import { useState, useRef } from "react";
import * as React from "react";
import { X, Maximize, Star, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Product } from "@shared/schema";
import { useLanguage } from "@/hooks/useLanguage";

interface VideoPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | undefined;
  onReviewOpen?: () => void;
}

export default function VideoPlayer({ isOpen, onClose, product, onReviewOpen }: VideoPlayerProps) {
  console.log('VideoPlayer component props:', { isOpen, productName: product?.name, productUrl: product?.videoUrl });
  const { t } = useLanguage();
  const [rating, setRating] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Reset state when dialog opens/closes or product changes
  React.useEffect(() => {
    console.log('Video player effect - isOpen:', isOpen, 'product:', product?.name);
    if (isOpen && product?.id) {
      console.log('Video player dialog is now OPEN for:', product.name);
      setIframeError(false);
      setRating(0);
      setIsFullscreen(false);
      setVideoDuration(null);
      setCurrentTime(0);
      setIsPlaying(false);
    } else if (!isOpen) {
      console.log('Video player dialog is CLOSED');
      setVideoDuration(null);
      setCurrentTime(0);
      setIsPlaying(false);
    }
  }, [isOpen, product?.id, product?.name]);

  // Handle ESC key to close modal
  React.useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        console.log('ESC key pressed - closing modal');
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      return () => document.removeEventListener('keydown', handleEsc);
    }
  }, [isOpen, onClose]);

  // Handle fullscreen change events
  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    if (isOpen) {
      document.addEventListener('fullscreenchange', handleFullscreenChange);
      document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.addEventListener('mozfullscreenchange', handleFullscreenChange);
      document.addEventListener('MSFullscreenChange', handleFullscreenChange);
      
      return () => {
        document.removeEventListener('fullscreenchange', handleFullscreenChange);
        document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
        document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
      };
    }
  }, [isOpen]);

  const handleRating = (value: number) => {
    setRating(value);
  };

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (video && typeof video.paused !== 'undefined') {
      try {
        if (video.paused) {
          video.play().catch((e) => console.warn('Video play failed:', e));
          setIsPlaying(true);
        } else {
          video.pause();
          setIsPlaying(false);
        }
      } catch (error) {
        console.warn('Video control error:', error);
      }
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const convertToEmbedUrl = (url: string) => {
    console.log("Converting URL:", url);
    let videoId = '';
    
    if (url.includes('youtube.com/watch')) {
      videoId = url.split('v=')[1]?.split('&')[0];
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0]?.split('&')[0];
    }
    
    if (videoId) {
      // Try nocookie domain for better embedding compatibility
      const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1&fs=1&controls=1&showinfo=0`;
      console.log("Generated embed URL:", embedUrl);
      return embedUrl;
    }
    
    console.log("Could not extract video ID, returning original URL:", url);
    return url;
  };

  const toggleFullscreen = () => {
    // For now, provide user feedback that fullscreen is not available in this context
    // This is due to cross-origin security restrictions in the embedded environment
    alert('Fullscreen mode is not available in this environment due to browser security restrictions. The video player is already optimized for viewing in the modal window.');
  };

  console.log('Video player: Rendering with isOpen:', isOpen, 'product:', product?.name, 'videoUrl:', product?.videoUrl);
  
  if (!isOpen || !product) {
    console.log('Video player: Not rendering - isOpen:', isOpen, 'hasProduct:', !!product);
    return null;
  }
  
  if (!product.videoUrl || product.videoUrl.includes('placeholder-video-removed-for-copyright')) {
    console.log('Video player: No video available or video removed for copyright protection');
    return (
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-md mx-auto p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-app-dark">{product.name}</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8 space-y-4">
            <div className="text-gray-500">
              <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">{t('video.comingSoon')}</h3>
              <p className="text-gray-600 text-sm">
                {t('video.comingSoonMessage')}
                <br />{t('video.exampleNote')}
              </p>
            </div>
            <Button onClick={onClose} className="mt-4">Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      console.log('Dialog onOpenChange called with open:', open);
      // Only allow closing, never opening via this callback
      if (!open && isOpen) {
        console.log('Dialog attempting to close via onOpenChange');
        onClose();
      }
    }}>
      <DialogContent 
        className="max-w-md mx-auto p-0 overflow-hidden sm:max-w-lg !z-50" 
        onPointerDownOutside={(e) => {
          console.log('Click outside modal detected');
          // Don't prevent default, allow normal close behavior
        }} 
        onEscapeKeyDown={(e) => {
          console.log('ESC key detected in DialogContent');
          onClose();
        }}
        aria-describedby="video-player-description"
      >
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="text-app-dark">{product.name}</DialogTitle>
          <div id="video-player-description" className="sr-only">
            Assembly instruction video for {product.name} by {product.brand}
          </div>
        </DialogHeader>

        {/* Video Player */}
        <div className="bg-gray-900 relative">
          {isYouTubeUrl(product.videoUrl) ? (
            <div className="w-full h-64 flex flex-col items-center justify-center text-white p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">Assembly Video Available</h3>
                <p className="text-gray-300 mb-1">Watch the complete assembly guide</p>
                <p className="text-sm text-gray-400">Click below to watch on YouTube</p>
              </div>
              
              <div className="flex flex-col gap-3 w-full max-w-xs">
                <Button
                  onClick={() => product.videoUrl && window.open(product.videoUrl, '_blank')}
                  className="bg-red-600 hover:bg-red-700 text-white py-3 text-lg font-medium"
                  size="lg"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a2.99 2.99 0 0 0-2.11-2.11C19.505 3.546 12 3.546 12 3.546s-7.505 0-9.39.539a2.99 2.99 0 0 0-2.109 2.11A31.37 31.37 0 0 0 0 12.004a31.37 31.37 0 0 0 .501 5.818 2.99 2.99 0 0 0 2.11 2.11C4.495 20.454 12 20.454 12 20.454s7.505 0 9.388-.539a2.99 2.99 0 0 0 2.11-2.11A31.37 31.37 0 0 0 24 12.004a31.37 31.37 0 0 0-.502-5.818zM9.545 15.568V8.44l6.273 3.564-6.273 3.564z"/>
                  </svg>
                  Watch on YouTube
                </Button>
                
                <div className="text-center">
                  <p className="text-xs text-gray-500">Opens in new tab with full YouTube features</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative">
              <video
                ref={videoRef}
                key={product.id}
                className="w-full h-64 cursor-pointer"
                preload="auto"
                playsInline
                crossOrigin="anonymous"
                poster={product.thumbnailUrl || undefined}
                onClick={togglePlayPause}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={(e) => {
                  const error = e.currentTarget.error;
                  console.error('Video loading error:', error);
                  if (error) {
                    console.error('Error code:', error.code);
                    console.error('Error message:', error.message);
                  }
                  console.error('Video URL:', product.videoUrl);
                  setIframeError(true);
                }}
                onLoadStart={() => console.log('Video loading started for:', product.name)}
                onCanPlay={() => console.log('Video can play for:', product.name)}
                onLoadedData={() => console.log('Video loaded successfully for:', product.name)}
                onWaiting={() => console.log('Video buffering for:', product.name)}
                onCanPlayThrough={() => console.log('Video ready to play through for:', product.name)}
                onLoadedMetadata={(e) => {
                  try {
                    const duration = e.currentTarget.duration;
                    if (duration && !isNaN(duration) && duration > 0) {
                      setVideoDuration(Math.floor(duration));
                      console.log(`Video duration detected: ${Math.floor(duration)}s for ${product.name}`);
                    }
                  } catch (error) {
                    console.warn('Video metadata loading error:', error);
                  }
                }}
                onTimeUpdate={(e) => {
                  try {
                    const currentTime = e.currentTarget.currentTime;
                    if (currentTime && !isNaN(currentTime)) {
                      setCurrentTime(Math.floor(currentTime));
                    }
                  } catch (error) {
                    console.warn('Video time update error:', error);
                  }
                }}
                onProgress={(e) => {
                  try {
                    const buffered = e.currentTarget.buffered;
                    if (buffered && buffered.length > 0) {
                      const bufferedEnd = buffered.end(0);
                      const duration = e.currentTarget.duration;
                      if (duration && duration > 0 && !isNaN(duration)) {
                        const percentBuffered = (bufferedEnd / duration) * 100;
                        console.log(`Video buffered: ${percentBuffered.toFixed(1)}% for ${product.name}`);
                      }
                    }
                  } catch (error) {
                    console.warn('Video progress tracking error:', error);
                  }
                }}
              >
                <source src={product.videoUrl} type="video/mp4" />
                <source src={product.videoUrl} type="video/webm" />
                <source src={product.videoUrl} type="video/ogg" />
                <p className="text-white p-4">
                  Your browser does not support the video tag. 
                  <a href={product.videoUrl} target="_blank" rel="noopener noreferrer" className="underline ml-2">
                    View video directly
                  </a>
                </p>
              </video>
              
              {iframeError && (
                <div className="absolute inset-0 bg-gray-800 flex flex-col items-center justify-center text-white p-6">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Video Temporarily Unavailable</h3>
                  <p className="text-gray-300 mb-4 text-center">The video file may not be available in the deployed environment.</p>
                  <Button
                    onClick={() => product.videoUrl && window.open(product.videoUrl, '_blank')}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    size="lg"
                  >
                    Try Direct Link
                  </Button>
                </div>
              )}
              <div className="absolute bottom-4 right-4 z-20">
                <Button
                  onClick={(e) => {
                    console.log('Fullscreen button clicked!');
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('About to call toggleFullscreen...');
                    toggleFullscreen();
                    console.log('toggleFullscreen called');
                  }}
                  className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
                  size="sm"
                >
                  <Maximize className="w-4 h-4 mr-1" />
                  Fullscreen
                </Button>
              </div>
            </div>
          )}
          {/* Custom video controls and timestamp for local videos */}
          {!isYouTubeUrl(product.videoUrl) && (
            <>
              {/* Play/Pause button overlay */}
              <div 
                className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer z-5"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlayPause();
                }}
                style={{ pointerEvents: 'none' }} // Allow clicks to pass through when not hovered
                onMouseEnter={(e) => { e.currentTarget.style.pointerEvents = 'auto'; }}
                onMouseLeave={(e) => { e.currentTarget.style.pointerEvents = 'none'; }}
              >
                <div className="w-16 h-16 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                  {isPlaying ? (
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  )}
                </div>
              </div>
              
              {/* Live timestamp */}
              {videoDuration && (
                <div className="absolute bottom-3 left-3 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                  {formatDuration(currentTime)} / {formatDuration(videoDuration)}
                </div>
              )}
            </>
          )}
        </div>

        {/* Rating and Review Section */}
        <div className="p-4 border-t">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-app-medium">Rate this instruction:</span>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => handleRating(value)}
                  className={`transition-colors ${
                    value <= rating ? "text-app-accent" : "text-gray-300 hover:text-app-accent"
                  }`}
                >
                  <Star className="w-5 h-5 fill-current" />
                </button>
              ))}
            </div>
          </div>
          <Button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Leave a Review button clicked!');
              if (onReviewOpen) {
                console.log('Calling onReviewOpen function');
                onReviewOpen();
              } else {
                console.log('onReviewOpen function is not available');
              }
            }}
            className="w-full bg-app-primary text-white hover:bg-blue-600 font-medium"
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            Leave a Review
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
