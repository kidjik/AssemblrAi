import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Play, Clock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoPlayer from "@/components/video-player";
import { Product } from "@shared/schema";

interface AllProductsProps {
  onBack: () => void;
  onProductSelect: (product: Product) => void;
  initialSearchQuery?: string;
}

export default function AllProducts({ onBack, onProductSelect, initialSearchQuery = "" }: AllProductsProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = products.filter((product: Product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getYouTubeThumbnail = (videoUrl: string) => {
    let videoId = '';
    if (videoUrl.includes('youtube.com/watch')) {
      videoId = videoUrl.split('v=')[1]?.split('&')[0];
    } else if (videoUrl.includes('youtu.be/')) {
      videoId = videoUrl.split('youtu.be/')[1]?.split('?')[0];
    }
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;
  };

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const handleLocalProductSelect = (product: Product) => {
    console.log('AllProducts - Local product selected:', product.name);
    setSelectedProduct(product);
    setShowVideoPlayer(true);
  };

  const handleVideoClose = () => {
    console.log('AllProducts - Closing video player');
    setShowVideoPlayer(false);
    setSelectedProduct(null);
  };

  if (isLoading) {
    return (
      <div className="pb-nav">
        <header className="bg-white shadow-sm sticky top-0 z-40">
          <div className="max-w-md mx-auto px-4 py-3">
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  console.log('AllProducts - Back button clicked');
                  onBack();
                }}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl font-bold text-app-dark">All Products</h1>
            </div>
          </div>
        </header>
        <div className="max-w-md mx-auto px-4 py-6">
          <div className="text-center">Loading products...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-nav">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center space-x-3 mb-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('AllProducts - Back button clicked (main render)');
                console.log('AllProducts - onBack function:', typeof onBack);
                onBack();
              }}
              className="bg-white hover:bg-gray-50"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold text-app-dark">All Products</h1>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-app-primary"
            />
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-4">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-app-medium">No products found</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredProducts.map((product: Product) => (
              <div
                key={product.id}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('All products - product selected:', product.name);
                  handleLocalProductSelect(product);
                }}
                className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="relative">
                  {isYouTubeUrl(product.videoUrl) && getYouTubeThumbnail(product.videoUrl) ? (
                    <div className="relative h-32 bg-gray-900">
                      <img
                        src={getYouTubeThumbnail(product.videoUrl)!}
                        alt={`${product.name} thumbnail`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Better fallback chain for YouTube thumbnails
                          const target = e.target as HTMLImageElement;
                          if (target.src.includes('maxresdefault')) {
                            const videoId = getYouTubeThumbnail(product.videoUrl)?.split('maxresdefault')[0].split('vi/')[1];
                            if (videoId) {
                              target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                            }
                          } else if (target.src.includes('hqdefault')) {
                            const videoId = target.src.split('hqdefault')[0].split('vi/')[1];
                            if (videoId) {
                              target.src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
                            }
                          } else if (target.src.includes('mqdefault')) {
                            const videoId = target.src.split('mqdefault')[0].split('vi/')[1];
                            if (videoId) {
                              target.src = `https://img.youtube.com/vi/${videoId}/default.jpg`;
                            }
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                          <Play className="w-6 h-6 text-white ml-1" />
                        </div>
                      </div>
                      {/* YouTube branding */}
                      <div className="absolute bottom-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded font-semibold">
                        YouTube
                      </div>
                    </div>
                  ) : (
                    <div className="relative h-32 bg-gray-200">
                      {product.thumbnailUrl ? (
                        <img
                          src={product.thumbnailUrl}
                          alt={`${product.name} thumbnail`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // If thumbnail fails, show generic video placeholder
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center shadow-lg">
                          <Play className="w-6 h-6 text-white ml-1" />
                        </div>
                      </div>
                      {/* Video file indicator */}
                      <div className="absolute bottom-2 right-2 bg-gray-600 text-white text-xs px-2 py-1 rounded font-semibold">
                        Video File
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-app-dark text-sm mb-1">{product.name}</h3>
                  <p className="text-app-medium text-xs mb-2">{product.brand}</p>
                  
                  <div className="flex items-center justify-between text-xs text-app-light">
                    <div className="flex items-center space-x-3">
                      {product.videoDuration && (
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{Math.floor(product.videoDuration / 60)}:{String(product.videoDuration % 60).padStart(2, '0')}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span>{(4 + ((product.id * 13) % 2)).toFixed(1)}</span>
                      </div>
                    </div>
                    <span className="text-app-primary font-medium capitalize">{product.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Video Player Modal */}
      <VideoPlayer
        isOpen={showVideoPlayer}
        product={selectedProduct || undefined}
        onClose={handleVideoClose}
      />
    </div>
  );
}