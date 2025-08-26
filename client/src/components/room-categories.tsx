import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Product, ROOM_CATEGORIES } from "@shared/schema";
import { TrendingUp, Star } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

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
  const { t } = useLanguage();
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
          i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/50"
        }`}
      />
    ));
  };

  return (
    <section className="container-safe pb-8">
      {/* What's Hot Section */}
      <div className="mb-6">
        <Card 
          className="cursor-pointer transition-all duration-200 hover:shadow-lg border-0 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 shadow-sm"
          onClick={() => onCategorySelect ? onCategorySelect('whats-hot') : handleTrendingClick()}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">{t('home.whatsHot')} 🔥</h3>
                  <p className="text-sm text-muted-foreground">{t('home.trending')}</p>
                </div>
              </div>
              <Badge className="bg-orange-500 text-white">{t('home.aiPowered')}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {t('home.discoverTrending')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Featured Products Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-foreground mb-5 tracking-tight">Featured Products</h2>
        <div className="text-center py-8 bg-gradient-to-br from-muted/30 to-blue-50 dark:to-blue-900/20 rounded-xl border-2 border-dashed border-border">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Star className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-2">Premium Content Coming Soon</h3>
          <p className="text-muted-foreground text-sm max-w-xs mx-auto mb-3">
            This section will showcase curated product highlights and sponsored content from future retail collaborations.
          </p>
          <div className="text-sm text-orange-600 font-semibold bg-orange-50 px-3 py-1 rounded-full inline-block">
            Coming Soon
          </div>
        </div>
      </div>

      {/* Room Categories Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground tracking-tight">Browse by Room</h2>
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
              <p className="text-sm font-bold text-foreground">
                {CATEGORY_NAMES[category]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
