import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Product, ROOM_CATEGORIES } from "@shared/schema";
import { TrendingUp, Star } from "lucide-react";

interface RoomCategoriesProps {
  onProductSelect: (product: Product) => void;
  onCategorySelect?: (category: string) => void;
  onViewAll?: () => void;
}

// Using Product type directly instead of extending

const CATEGORY_IMAGES = {
  kitchen: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  "living-room": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  bedroom: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  bathroom: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  office: "https://images.unsplash.com/photo-1541558869434-2840d308329a?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  nursery: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  miscellaneous: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
};

const CATEGORY_NAMES = {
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
        className={`w-4 h-4 ${
          i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  return (
    <section className="container-safe pb-8">
      {/* New & Trending Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-app-dark mb-5 tracking-tight">New & Trending</h2>
        <div
          className="card-elevated cursor-pointer bg-gradient-to-r from-app-light/20 to-white p-6 animate-fade-in-up"
          onClick={handleTrendingClick}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-app-primary/10 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-app-primary" />
              </div>
              <span className="font-bold text-lg text-app-dark">Trending Now</span>
            </div>
            <Badge variant="secondary" className="bg-app-primary text-white text-sm px-3 py-1 rounded-full font-semibold">
              Sponsored
            </Badge>
          </div>
            
          {sponsoredProducts.length > 0 && (() => {
            const product = sponsoredProducts[0];
            const rating = getAverageRating(product.id);
            const reviewCount = getProductReviews(product.id).length;
            
            return (
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  {product.thumbnailUrl && (
                    <img
                      src={product.thumbnailUrl}
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded-2xl shadow-sm"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-app-dark text-base mb-2 truncate">
                    {product.name}
                  </h3>
                  <p className="text-sm text-app-medium mb-3">{product.brand}</p>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center">
                      {rating > 0 ? (
                        <>
                          {renderStars(rating)}
                          <span className="text-sm text-app-medium ml-1 font-medium">
                            {rating.toFixed(1)} ({reviewCount} review{reviewCount !== 1 ? 's' : ''})
                          </span>
                        </>
                      ) : (
                        <span className="text-sm text-app-medium">No reviews yet</span>
                      )}
                    </div>
                    <span className="text-sm text-app-medium">•</span>
                    <span className="text-sm text-app-primary font-bold">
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
