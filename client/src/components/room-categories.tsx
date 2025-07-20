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
  garage: "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  patio: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  miscellaneous: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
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

  return (
    <section className="max-w-md mx-auto px-4 pb-8">
      {/* New & Trending Section */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-app-dark mb-4">New & Trending</h2>
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow border-app-primary/20 bg-gradient-to-r from-app-light/10 to-white"
          onClick={handleTrendingClick}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-app-primary" />
                <span className="font-semibold text-app-dark">Trending Now</span>
              </div>
              <Badge variant="secondary" className="bg-app-primary text-white text-xs">
                Sponsored
              </Badge>
            </div>
            
            {sponsoredProducts.length > 0 && (
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  {sponsoredProducts[0].thumbnailUrl && (
                    <img
                      src={sponsoredProducts[0].thumbnailUrl}
                      alt={sponsoredProducts[0].name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-app-dark text-sm mb-1 truncate">
                    {sponsoredProducts[0].name}
                  </h3>
                  <p className="text-xs text-app-medium mb-2">{sponsoredProducts[0].brand}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-app-medium ml-1">4.5</span>
                    </div>
                    <span className="text-xs text-app-medium">•</span>
                    <span className="text-xs text-app-primary font-medium">
                      Watch Assembly Video
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Room Categories Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-app-dark">Browse by Room</h2>
          {onViewAll && (
            <button
              onClick={onViewAll}
              className="text-app-primary text-sm font-medium hover:text-app-primary/80 transition-colors"
            >
              View All
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {ROOM_CATEGORIES.slice(0, 6).map((category) => (
            <Card
              key={category}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleCategoryClick(category)}
            >
              <CardContent className="p-4 text-center">
                <img
                  src={CATEGORY_IMAGES[category]}
                  alt={CATEGORY_NAMES[category]}
                  className="w-full h-20 object-cover rounded-lg mb-2"
                />
                <p className="text-sm font-medium text-app-dark">
                  {CATEGORY_NAMES[category]}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
