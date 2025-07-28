import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Play, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import VideoPlayer from "@/components/video-player";
import { Product } from "@shared/schema";

interface CategoryProductsProps {
  category: string;
  onBack: () => void;
  onProductSelect: (product: Product) => void;
  onReviewOpen?: (product: Product) => void;
}

const DIFFICULTY_COLORS = {
  easy: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800", 
  hard: "bg-red-100 text-red-800",
};

const CATEGORY_NAMES = {
  kitchen: "Kitchen",
  "living-room": "Living Room", 
  bedroom: "Bedroom",
  bathroom: "Bathroom",
  office: "Office",
  nursery: "Nursery",
  garage: "Garage",
  patio: "Patio",
  miscellaneous: "Miscellaneous",
};

export default function CategoryProducts({ category, onBack, onProductSelect, onReviewOpen }: CategoryProductsProps) {
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const { data: allProducts = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const categoryProducts = allProducts.filter(p => p.category === category);
  
  console.log('CategoryProducts - category:', category);
  console.log('CategoryProducts - allProducts:', allProducts.length);
  console.log('CategoryProducts - categoryProducts:', categoryProducts.length);
  console.log('CategoryProducts - filtered products:', categoryProducts.map(p => ({name: p.name, category: p.category})));

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProductRating = (productId: number) => {
    const seed = productId * 13; // Simple hash
    return Math.floor((seed % 2)) + 4; // 4-5 stars, consistent per product
  };
  
  const getProductDifficulty = (productId: number): 'easy' | 'medium' | 'hard' => {
    const difficulties = ['easy', 'medium', 'hard'];
    const seed = productId * 7; // Different seed for difficulty
    return difficulties[seed % difficulties.length] as 'easy' | 'medium' | 'hard';
  };

  const handleLocalProductSelect = (product: Product) => {
    console.log('CategoryProducts - Local product selected:', product.name);
    console.log('CategoryProducts - Setting modal state to open');
    
    // Reset states first
    setShowVideoPlayer(false);
    setSelectedProduct(null);
    
    // Use requestAnimationFrame to ensure clean state transition
    requestAnimationFrame(() => {
      setSelectedProduct(product);
      setShowVideoPlayer(true);
    });
  };

  const handleVideoClose = () => {
    console.log('CategoryProducts - Closing video player');
    setShowVideoPlayer(false);
    setSelectedProduct(null);
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-gray-200 h-32 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center mb-6">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('CategoryProducts - Back button clicked');
            console.log('CategoryProducts - onBack function:', typeof onBack);
            onBack();
          }} 
          className="mr-3 bg-white hover:bg-gray-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold text-app-dark">
          {CATEGORY_NAMES[category as keyof typeof CATEGORY_NAMES]} Assembly Videos
        </h1>
      </div>

      {/* Products List */}
      {categoryProducts.length > 0 ? (
        <div className="space-y-4">
          {categoryProducts.map((product) => {
            const rating = getProductRating(product.id);
            const difficulty = getProductDifficulty(product.id);
            
            return (
              <Card
                key={product.id}
                className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Category product selected:', product.name);
                  handleLocalProductSelect(product);
                }}
              >
                <CardContent className="p-0">
                  <div className="flex">
                    <div className="relative flex-shrink-0 w-32 h-24">
                      {product.videoUrl.includes('youtube.com') || product.videoUrl.includes('youtu.be') ? (
                        <div className="w-full h-full bg-gray-900">
                          <img
                            src={(() => {
                              let videoId = '';
                              if (product.videoUrl.includes('youtube.com/watch')) {
                                videoId = product.videoUrl.split('v=')[1]?.split('&')[0];
                              } else if (product.videoUrl.includes('youtu.be/')) {
                                videoId = product.videoUrl.split('youtu.be/')[1]?.split('?')[0];
                              } else if (product.videoUrl.includes('youtube.com/shorts/')) {
                                videoId = product.videoUrl.split('shorts/')[1]?.split('?')[0];
                              }
                              return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '';
                            })()}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              if (target.src.includes('hqdefault')) {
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
                          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                            <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                              <Play className="w-4 h-4 text-white ml-0.5" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full relative bg-gray-200">
                          {product.thumbnailUrl ? (
                            <img
                              src={product.thumbnailUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                // If thumbnail fails, hide the image
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                              }}
                            />
                          ) : null}
                          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                            <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                              <Play className="w-4 h-4 text-white ml-0.5" />
                            </div>
                          </div>
                          {/* Video file indicator */}
                          <div className="absolute bottom-1 right-1 bg-gray-600 text-white text-xs px-1 py-0.5 rounded">
                            Video
                          </div>
                        </div>
                      )}
                      {product.videoDuration && product.videoDuration > 0 && product.videoDuration < 7200 && (
                        <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-1 py-0.5 rounded">
                          {formatDuration(product.videoDuration)}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 p-4 min-w-0">
                      <h3 className="font-semibold text-app-dark mb-1 truncate">{product.name}</h3>
                      <p className="text-sm text-app-medium mb-2">{product.brand}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-app-medium">
                            {rating}.{(product.id * 3) % 10} ({((product.id * 7) % 150) + 50})
                          </span>
                        </div>
                        
                        <Badge 
                          variant="secondary" 
                          className={`text-xs ${DIFFICULTY_COLORS[difficulty as keyof typeof DIFFICULTY_COLORS]}`}
                        >
                          {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                        </Badge>
                      </div>
                      
                      {product.isSponsored && (
                        <div className="mt-2">
                          <Badge variant="secondary" className="bg-app-primary text-white text-xs">
                            Sponsored
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-app-medium mb-4">No assembly videos found for this category yet.</p>
          <Button variant="outline" onClick={onBack}>
            Browse Other Categories
          </Button>
        </div>
      )}

      {/* Video Player Modal */}
      <VideoPlayer
        isOpen={showVideoPlayer}
        product={selectedProduct || undefined}
        onClose={handleVideoClose}
        onReviewOpen={onReviewOpen ? () => {
          if (selectedProduct && onReviewOpen) {
            setShowVideoPlayer(false);
            onReviewOpen(selectedProduct);
          }
        } : undefined}
      />
    </div>
  );
}