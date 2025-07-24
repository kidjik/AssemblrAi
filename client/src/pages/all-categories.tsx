import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ROOM_CATEGORIES } from "@shared/schema";

interface AllCategoriesProps {
  onBack: () => void;
  onCategorySelect: (category: string) => void;
}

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

export default function AllCategories({ onBack, onCategorySelect }: AllCategoriesProps) {
  return (
    <div className="pb-nav min-h-screen bg-app-light">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('AllCategories - Back button clicked');
                console.log('AllCategories - onBack function:', typeof onBack);
                onBack();
              }}
              className="bg-white hover:bg-gray-50"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold text-app-dark">All Room Categories</h1>
          </div>
        </div>
      </header>

      {/* All Categories Grid */}
      <main className="max-w-md mx-auto px-4 py-6">
        <div className="grid grid-cols-2 gap-4">
          {ROOM_CATEGORIES.map((category) => (
            <Card
              key={category}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => onCategorySelect(category)}
            >
              <CardContent className="p-4 text-center">
                <img
                  src={CATEGORY_IMAGES[category]}
                  alt={CATEGORY_NAMES[category]}
                  className="w-full h-24 object-cover rounded-lg mb-3"
                />
                <p className="text-sm font-medium text-app-dark">
                  {CATEGORY_NAMES[category]}
                </p>
                <p className="text-xs text-app-medium mt-1">
                  Browse products
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}