import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Play, Star, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Product } from "@shared/schema";

interface AllProductsProps {
  onBack: () => void;
  onProductSelect: (product: Product) => void;
}

const DIFFICULTY_COLORS = {
  easy: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800", 
  hard: "bg-red-100 text-red-800",
};

export default function AllProducts({ onBack, onProductSelect }: AllProductsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRandomRating = () => Math.floor(Math.random() * 2) + 4; // 4-5 stars
  const getRandomDifficulty = () => {
    const difficulties = ['easy', 'medium', 'hard'];
    return difficulties[Math.floor(Math.random() * difficulties.length)];
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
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
        <Button variant="ghost" size="sm" onClick={onBack} className="mr-3">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold text-app-dark">All Assembly Videos</h1>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-app-medium w-4 h-4" />
        <Input
          type="text"
          placeholder="Search products or brands..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-white border-gray-200 focus:ring-app-primary focus:border-app-primary"
        />
      </div>

      {/* Products List */}
      {filteredProducts.length > 0 ? (
        <div className="space-y-4">
          {filteredProducts.map((product) => {
            const rating = getRandomRating();
            const difficulty = getRandomDifficulty();
            
            return (
              <Card
                key={product.id}
                className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onProductSelect(product)}
              >
                <CardContent className="p-0">
                  <div className="flex">
                    <div className="relative flex-shrink-0 w-32 h-24">
                      <img
                        src={product.thumbnailUrl || ""}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                        <div className="w-8 h-8 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                          <Play className="w-4 h-4 text-app-primary ml-0.5" />
                        </div>
                      </div>
                      {product.videoDuration && (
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
                            {rating}.{Math.floor(Math.random() * 10)} ({Math.floor(Math.random() * 200) + 50})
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
          <p className="text-app-medium mb-4">
            {searchQuery ? `No products found for "${searchQuery}"` : "No products available"}
          </p>
          <Button variant="outline" onClick={onBack}>
            Back to Home
          </Button>
        </div>
      )}
    </div>
  );
}