import { useQuery } from "@tanstack/react-query";
import { Play, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Product } from "@shared/schema";

interface FeaturedVideosProps {
  onProductSelect: (product: Product) => void;
  onViewAll?: () => void;
}

const DIFFICULTY_COLORS = {
  easy: "bg-green-50 text-green-600",
  medium: "bg-orange-50 text-orange-600", 
  hard: "bg-red-50 text-red-600",
};

export default function FeaturedVideos({ onProductSelect, onViewAll }: FeaturedVideosProps) {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["/api/products"],
    queryFn: async () => {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }
      return response.json() as Promise<Product[]>;
    },
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["/api/reviews"],
    queryFn: async () => {
      const response = await fetch("/api/reviews");
      if (!response.ok) {
        throw new Error("Failed to fetch reviews");
      }
      return response.json();
    },
  });

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${
          i < rating ? "text-app-accent fill-current" : "text-gray-300"
        }`}
      />
    ));
  };

  // Get actual review data for products
  const getProductReviews = (productId: number) => {
    return reviews.filter((review: any) => review.productId === productId);
  };

  const getAverageRating = (productId: number) => {
    const productReviews = getProductReviews(productId);
    if (productReviews.length === 0) return 0;
    const sum = productReviews.reduce((acc: number, review: any) => acc + review.rating, 0);
    return Math.round(sum / productReviews.length);
  };

  const getMostCommonDifficulty = (productId: number): 'easy' | 'medium' | 'hard' => {
    const productReviews = getProductReviews(productId);
    if (productReviews.length === 0) return 'medium';
    
    const difficultyCount = productReviews.reduce((acc: any, review: any) => {
      acc[review.difficulty] = (acc[review.difficulty] || 0) + 1;
      return acc;
    }, {});
    
    return Object.keys(difficultyCount).reduce((a, b) => 
      difficultyCount[a] > difficultyCount[b] ? a : b
    ) as 'easy' | 'medium' | 'hard';
  };

  if (isLoading) {
    return (
      <section className="max-w-md mx-auto px-4 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-app-dark">Popular Instructions</h2>
        </div>
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm animate-pulse">
              <div className="h-40 bg-gray-200 rounded-t-xl" />
              <div className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="container-safe pb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-app-dark tracking-tight">Popular Instructions</h2>
        <button 
          className="text-app-primary text-sm font-semibold hover:text-app-primary/80 transition-colors"
          onClick={() => {
            if (onViewAll) {
              onViewAll();
            } else {
              // Fallback: Show first product
              if (products.length > 0) {
                onProductSelect(products[0]);
              }
            }
          }}
        >
          View All
        </button>
      </div>
      
      <div className="space-y-5">
        {/* Show test uploads first in Popular Instructions */}
        {products.filter(p => p.name.includes('Test')).slice(0, 2).map((product, index) => {
          const rating = getAverageRating(product.id);
          const difficulty = getMostCommonDifficulty(product.id);
          const reviewCount = getProductReviews(product.id).length;
          
          return (
            <div
              key={product.id}
              className="card-elevated overflow-hidden cursor-pointer animate-fade-in-up"
              style={{animationDelay: `${0.15 * index}s`}}
              onClick={() => onProductSelect(product)}
            >
              <div className="p-0">
                <div className="relative">
                  {product.videoUrl.includes('youtube.com') || product.videoUrl.includes('youtu.be') ? (
                    <div className="w-full h-48 bg-gray-900 rounded-t-xl overflow-hidden">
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
                        className="w-full h-40 object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          if (target.src.includes('hqdefault')) {
                            // Fallback to medium quality if high quality fails
                            const videoId = target.src.split('hqdefault')[0].split('vi/')[1];
                            if (videoId) {
                              target.src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
                            }
                          } else if (target.src.includes('mqdefault')) {
                            // Final fallback to default thumbnail
                            const videoId = target.src.split('mqdefault')[0].split('vi/')[1];
                            if (videoId) {
                              target.src = `https://img.youtube.com/vi/${videoId}/default.jpg`;
                            }
                          } else {
                            // If all else fails, show a generic thumbnail
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              parent.style.backgroundColor = '#f3f4f6';
                              
                              // Create safe DOM elements instead of using innerHTML
                              const containerDiv = document.createElement('div');
                              containerDiv.style.cssText = 'display: flex; align-items: center; justify-content: center; height: 100%;';
                              
                              const centerDiv = document.createElement('div');
                              centerDiv.style.cssText = 'text-align: center; color: #6b7280;';
                              
                              const iconDiv = document.createElement('div');
                              iconDiv.style.cssText = 'font-size: 48px; margin-bottom: 8px;';
                              iconDiv.textContent = '🎥';
                              
                              const nameDiv = document.createElement('div');
                              nameDiv.style.cssText = 'font-size: 14px;';
                              nameDiv.textContent = product.name; // Safe text assignment
                              
                              centerDiv.appendChild(iconDiv);
                              centerDiv.appendChild(nameDiv);
                              containerDiv.appendChild(centerDiv);
                              
                              // Clear parent and append safe content
                              parent.innerHTML = '';
                              parent.appendChild(containerDiv);
                            }
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                          <Play className="w-6 h-6 text-white ml-1" />
                        </div>
                      </div>
                      <div className="absolute top-3 right-3 bg-red-600 text-white text-xs px-2 py-1 rounded font-semibold">
                        YouTube
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-40">
                      <img
                        src={product.thumbnailUrl || ""}
                        alt={product.name}
                        className="w-full h-40 object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "https://via.placeholder.com/300x200?text=No+Image";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                          <Play className="w-5 h-5 text-app-primary ml-1" />
                        </div>
                      </div>
                    </div>
                  )}
                  {product.videoDuration && product.videoDuration > 0 && product.videoDuration < 7200 && (
                    <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                      {formatDuration(product.videoDuration)}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-app-dark mb-1">{product.name}</h3>
                  <p className="text-sm text-app-medium mb-2">{product.brand}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center">
                        {renderStars(rating)}
                      </div>
                      <span className="text-sm text-app-medium">
                        {rating > 0 ? `${rating}.0` : 'No rating'} ({reviewCount} review{reviewCount !== 1 ? 's' : ''})
                      </span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${DIFFICULTY_COLORS[difficulty as keyof typeof DIFFICULTY_COLORS]}`}>
                      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
