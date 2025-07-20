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
      const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1&fs=1&enablejsapi=1`;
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
              <iframe
                className="w-full h-full border-0"
                src={convertToEmbedUrl(product.videoUrl)}
                title={`${product.name} Assembly Instructions`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-presentation allow-forms"
                onLoad={() => console.log('YouTube video loaded for:', product.name)}
                onError={(e) => console.error('YouTube iframe error:', e)}
                style={{ border: 'none' }}
              />
              {/* YouTube Fullscreen Button */}
              <div className="absolute bottom-4 right-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const iframe = document.querySelector('iframe');
                    if (iframe) {
                      if (document.fullscreenElement) {
                        document.exitFullscreen();
                      } else {
                        iframe.requestFullscreen();
                      }
                    }
                  }}
                  className="bg-black/70 text-white hover:bg-black/90 backdrop-blur-sm"
                >
                  <Maximize className="w-4 h-4" />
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
