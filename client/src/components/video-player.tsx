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

  const toggleFullscreen = () => {
    const videoElement = document.querySelector('video');
    if (videoElement) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoElement.requestFullscreen();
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
          <video
            key={product.id} // Force remount when product changes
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
                // Try to reload the video with different approach
                const video = e.currentTarget;
                video.load();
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
