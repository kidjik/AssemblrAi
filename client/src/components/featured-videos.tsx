import { useQuery } from "@tanstack/react-query";
import { Play, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Product } from "@shared/schema";
import { useLanguage } from "@/hooks/useLanguage";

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
  const { t } = useLanguage();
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

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${
          i < rating ? "text-app-accent fill-current" : "text-muted-foreground"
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
      <section className="container-safe pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground tracking-tight">{t('home.popularInstructions')}</h2>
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
        <h2 className="text-xl font-bold text-foreground tracking-tight">{t('home.popularInstructions')}</h2>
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
{t('button.viewAll')}
        </button>
      </div>
      
      <div className="space-y-5">
        {/* Show uploaded videos in Popular Instructions */}
        {products.slice(0, 3).map((product, index) => {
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
                              parent.appendChild(containerDiv);
                            }
                          }
                        }}
                      />
                      
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center">
                          <Play className="w-6 h-6 text-white ml-1" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-40 bg-gray-900 rounded-t-xl flex items-center justify-center">
                      <Play className="w-12 h-12 text-white" />
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-foreground text-sm leading-tight">
                      {product.name}
                    </h3>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${DIFFICULTY_COLORS[difficulty]}`}>
                      {difficulty}
                    </span>
                  </div>
                  
                  <p className="text-xs text-app-medium mb-3">{product.brand}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {rating > 0 ? (
                        <>
                          <div className="flex">
                            {renderStars(rating).slice(0, 5)}
                          </div>
                          <span className="text-xs text-app-medium ml-1 font-medium">
                            {rating}.0 ({reviewCount})
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-app-medium">No reviews yet</span>
                      )}
                    </div>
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