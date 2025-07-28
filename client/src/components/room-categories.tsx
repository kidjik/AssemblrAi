import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Product, ROOM_CATEGORIES } from "@shared/schema";
import { TrendingUp, Star } from "lucide-react";

interface RoomCategoriesProps {
  onProductSelect: (product: Product) => void;
  onCategorySelect?: (category: string) => void;
  onViewAll?: () => void;
}

// Using Product type directly instead of extending

const CATEGORY_IMAGES = {
  "whats-hot": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  kitchen: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  "living-room": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  bedroom: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  bathroom: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  office: "https://images.unsplash.com/photo-1541558869434-2840d308329a?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  nursery: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  miscellaneous: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
};

const CATEGORY_NAMES = {
  "whats-hot": "What's Hot 🔥",
  kitchen: "Kitchen",
  "living-room": "Living Room", 
  bedroom: "Bedroom",
  bathroom: "Bathroom",
  office: "Office",
  nursery: "Nursery",
  miscellaneous: "Miscellaneous",
};

export default function RoomCategories({ onProductSelect, onCategorySelect, onViewAll }: RoomCategoriesProps) {
  const { data: products = [] } = useQuery({
    queryKey: ["/api/products"],
    queryFn: async () => {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }
      return response.json() as Promise<Product[]>;
    },
  });

  const { data: sponsoredProducts = [] } = useQuery<Product[]>({
    queryKey: ["/api/sponsored-products"],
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

  const handleCategoryClick = (category: string) => {
    if (onCategorySelect) {
      onCategorySelect(category);
    } else {
      // Fallback: Find a product in this category and select it
      const categoryProducts = products.filter(p => p.category === category);
      if (categoryProducts.length > 0) {
        onProductSelect(categoryProducts[0]);
      }
    }
  };

  const handleTrendingClick = () => {
    // Select first sponsored product
    if (sponsoredProducts.length > 0) {
      onProductSelect(sponsoredProducts[0]);
    }
  };

  // Get actual review data for products
  const getProductReviews = (productId: number) => {
    return reviews.filter((review: any) => review.productId === productId);
  };

  const getAverageRating = (productId: number) => {
    const productReviews = getProductReviews(productId);
    if (productReviews.length === 0) return 0;
    const sum = productReviews.reduce((acc: number, review: any) => acc + review.rating, 0);
    return Math.round(sum / productReviews.length * 10) / 10; // Round to 1 decimal
  };

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${
          i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  return (
    <section className="container-safe pb-8">
      {/* What's Hot Section */}
      <div className="mb-6">
        <Card 
          className="cursor-pointer transition-all duration-200 hover:shadow-lg border-0 bg-gradient-to-r from-orange-50 to-red-50 shadow-sm"
          onClick={() => onCategorySelect ? onCategorySelect('whats-hot') : handleTrendingClick()}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">What's Hot 🔥</h3>
                  <p className="text-sm text-gray-600">2025 Trending Furniture</p>
                </div>
              </div>
              <Badge className="bg-orange-500 text-white">AI-Powered</Badge>
            </div>
            <p className="text-sm text-gray-700">
              Discover trending furniture and design insights powered by AI analysis of current market data
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Featured Products Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-app-dark mb-5 tracking-tight">Featured Products</h2>
        <div
          className="card-elevated cursor-pointer bg-gradient-to-r from-app-light/20 to-white p-3 sm:p-4 animate-fade-in-up"
          onClick={handleTrendingClick}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-app-primary/10 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-app-primary" />
              </div>
              <span className="font-bold text-base text-app-dark">Featured Products</span>
            </div>
            <Badge variant="secondary" className="bg-app-primary text-white text-xs px-2 py-1 rounded-full font-semibold">
              Featured
            </Badge>
          </div>
            
          {sponsoredProducts.length > 0 && (() => {
            const product = sponsoredProducts[0];
            const rating = getAverageRating(product.id);
            const reviewCount = getProductReviews(product.id).length;
            
            return (
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  {product.thumbnailUrl ? (
                    <img
                      src={product.thumbnailUrl}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded-xl shadow-sm"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        // If Unsplash image fails, try YouTube thumbnail for YouTube videos
                        if (product.videoUrl && (product.videoUrl.includes('youtube.com') || product.videoUrl.includes('youtu.be'))) {
                          let videoId = '';
                          if (product.videoUrl.includes('youtube.com/watch')) {
                            videoId = product.videoUrl.split('v=')[1]?.split('&')[0];
                          } else if (product.videoUrl.includes('youtu.be/')) {
                            videoId = product.videoUrl.split('youtu.be/')[1]?.split('?')[0];
                          } else if (product.videoUrl.includes('youtube.com/shorts/')) {
                            videoId = product.videoUrl.split('shorts/')[1]?.split('?')[0];
                          }
                          if (videoId) {
                            target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                          }
                        } else {
                          // Final fallback
                          target.src = "https://via.placeholder.com/64x64?text=No+Image";
                        }
                      }}
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center">
                      <span className="text-xs text-gray-500">No Image</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-app-dark text-sm mb-1 truncate">
                    {product.name}
                  </h3>
                  <p className="text-xs text-app-medium mb-2">{product.brand}</p>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center">
                      {rating > 0 ? (
                        <>
                          <div className="flex">
                            {renderStars(rating).slice(0, 5)}
                          </div>
                          <span className="text-xs text-app-medium ml-1 font-medium">
                            {rating.toFixed(1)} ({reviewCount})
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-app-medium">No reviews yet</span>
                      )}
                    </div>
                    <span className="text-xs text-app-primary font-bold">
                      Watch Assembly Video
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Room Categories Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-app-dark tracking-tight">Browse by Room</h2>
          {onViewAll && (
            <button
              onClick={onViewAll}
              className="text-app-primary text-sm font-semibold hover:text-app-primary/80 transition-colors"
            >
              View All
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-4">
          {ROOM_CATEGORIES.slice(0, 6).map((category, index) => (
            <div
              key={category}
              className="card-elevated cursor-pointer p-4 text-center animate-fade-in-up"
              style={{animationDelay: `${0.1 * index}s`}}
              onClick={() => handleCategoryClick(category)}
            >
              <img
                src={CATEGORY_IMAGES[category]}
                alt={CATEGORY_NAMES[category]}
                className="w-full h-20 object-cover rounded-xl mb-3 shadow-sm"
              />
              <p className="text-sm font-bold text-app-dark">
                {CATEGORY_NAMES[category]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
