import { useState } from "react";
import { X, Maximize, Star, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Product } from "@shared/schema";

interface VideoPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onReviewOpen: () => void;
}

export default function VideoPlayer({ isOpen, onClose, product, onReviewOpen }: VideoPlayerProps) {
  const [rating, setRating] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeError, setIframeError] = useState(false);

  const handleRating = (value: number) => {
    setRating(value);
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
    const videoElement = document.querySelector('video');
    const iframeElement = document.querySelector('iframe');
    const element = videoElement || iframeElement;
    
    if (element) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        element.requestFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  if (!product.videoUrl) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto p-0 overflow-hidden sm:max-w-lg" aria-describedby="video-player-description">
        <DialogHeader className="p-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-app-dark">{product.name}</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div id="video-player-description" className="sr-only">
            Assembly instruction video for {product.name} by {product.brand}
          </div>
        </DialogHeader>

        {/* Video Player */}
        <div className="bg-black relative">
          {isYouTubeUrl(product.videoUrl) ? (
            <div className="w-full h-64 relative">
              {!iframeError ? (
                <iframe
                  className="w-full h-full border-0"
                  src={convertToEmbedUrl(product.videoUrl)}
                  title={`${product.name} Assembly Instructions`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  allowFullScreen
                  loading="lazy"
                  onLoad={() => {
                    console.log('YouTube video loaded for:', product.name);
                    setIframeError(false);
                  }}
                  onError={(e) => {
                    console.error('YouTube iframe error:', e);
                    setIframeError(true);
                  }}
                  style={{ border: 'none' }}
                />
              ) : (
                <div className="w-full h-full bg-gray-900 flex flex-col items-center justify-center text-white p-4">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold mb-2">Video Player Issue</h3>
                    <p className="text-sm text-gray-300 mb-4">
                      The embedded player couldn't load. You can still watch the video directly on YouTube.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => window.open(product.videoUrl, '_blank')}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      Watch on YouTube
                    </Button>
                    <Button
                      onClick={() => setIframeError(false)}
                      variant="outline"
                      className="border-gray-600 text-gray-300 hover:bg-gray-800"
                    >
                      Retry
                    </Button>
                  </div>
                </div>
              )}
              {/* Direct YouTube link always available */}
              <div className="absolute top-4 right-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => window.open(product.videoUrl, '_blank')}
                  className="bg-black/70 text-white hover:bg-black/90 backdrop-blur-sm"
                  title="Open video in new tab"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
                  </svg>
                </Button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <video
                key={product.id}
                className="w-full h-64"
                controls
                preload="metadata"
                poster={product.thumbnailUrl || undefined}
                onError={(e) => {
                  const error = e.currentTarget.error;
                  console.error('Video loading error:', error);
                  if (error) {
                    console.error('Error code:', error.code);
                    console.error('Error message:', error.message);
                  }
                  console.error('Video URL:', product.videoUrl);
                }}
                onLoadStart={() => console.log('Video loading started for:', product.name)}
                onCanPlay={() => console.log('Video can play for:', product.name)}
                onLoadedData={() => console.log('Video loaded successfully for:', product.name)}
              >
                <source src={product.videoUrl} type="video/mp4" />
                <p className="text-white p-4">
                  Your browser does not support the video tag. 
                  <a href={product.videoUrl} target="_blank" rel="noopener noreferrer" className="underline ml-2">
                    View video directly
                  </a>
                </p>
              </video>
              <div className="absolute bottom-4 right-4">
                <Button
                  onClick={toggleFullscreen}
                  className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
                  size="sm"
                >
                  <Maximize className="w-4 h-4 mr-1" />
                  Fullscreen
                </Button>
              </div>
            </div>
          )}
          {product.videoDuration && (
            <div className="absolute top-3 right-3 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
              {formatDuration(product.videoDuration)}
            </div>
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
            onClick={onReviewOpen}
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
