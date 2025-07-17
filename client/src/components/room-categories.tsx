import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Product, ROOM_CATEGORIES } from "@shared/schema";

interface RoomCategoriesProps {
  onProductSelect: (product: Product) => void;
}

const CATEGORY_IMAGES = {
  kitchen: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  "living-room": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  bedroom: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  bathroom: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  office: "https://images.unsplash.com/photo-1541558869434-2840d308329a?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  nursery: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  garage: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
  patio: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=120",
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

export default function RoomCategories({ onProductSelect }: RoomCategoriesProps) {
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

  const handleCategoryClick = (category: string) => {
    // Find a product in this category and select it
    const categoryProducts = products.filter(p => p.category === category);
    if (categoryProducts.length > 0) {
      onProductSelect(categoryProducts[0]);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 pb-8">
      <h2 className="text-lg font-semibold text-app-dark mb-4">Browse by Room</h2>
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
    </section>
  );
}
