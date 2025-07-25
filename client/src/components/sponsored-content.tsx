import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Star, ShoppingCart } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Product } from "@shared/schema";

interface SponsoredContentProps {
  onProductSelect: (product: Product) => void;
}

export function SponsoredContent({ onProductSelect }: SponsoredContentProps) {
  const queryClient = useQueryClient();
  
  const { data: sponsoredProducts = [], isLoading } = useQuery({
    queryKey: ["/api/sponsored-products"],
  });

  const recordClickMutation = useMutation({
    mutationFn: async (adId: number) => {
      await apiRequest(`/api/advertisements/${adId}/click`, {
        method: "POST",
      });
    },
  });

  const recordViewMutation = useMutation({
    mutationFn: async (adId: number) => {
      await apiRequest(`/api/advertisements/${adId}/view`, {
        method: "POST",
      });
    },
  });

  const handlePurchaseClick = (product: Product) => {
    // Record advertisement click for analytics
    recordClickMutation.mutate(1); // Assuming ad ID 1 for demo
    
    // Open purchase URL in new tab
    if (product.purchaseUrl) {
      window.open(product.purchaseUrl, '_blank');
    }
  };

  const handleVideoClick = (product: Product) => {
    // Record view for analytics
    recordViewMutation.mutate(1); // Assuming ad ID 1 for demo
    onProductSelect(product);
  };

  if (isLoading) {
    return (
      <section className="mb-8">
        <h2 className="text-lg font-bold text-app-primary mb-4">Sponsored Content</h2>
        <div className="grid gap-4">
          <div className="animate-pulse bg-gray-200 h-32 rounded-lg"></div>
        </div>
      </section>
    );
  }

  if (!sponsoredProducts.length) {
    return null;
  }

  return (
    <section className="mb-8">
      <h2 className="text-lg font-bold text-app-primary mb-4">Sponsored Content</h2>
      <div className="grid gap-4">
        {sponsoredProducts.map((product: Product) => (
          <Card key={product.id} className="border-app-primary/20 bg-gradient-to-r from-app-light/10 to-white">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-app-primary text-white text-xs">
                    Sponsored
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {product.category}
                  </Badge>
                </div>
                {product.price && (
                  <div className="text-right">
                    <p className="text-lg font-bold text-app-primary">
                      ${product.price} {product.currency}
                    </p>
                    {product.availability === 'in-stock' && (
                      <p className="text-xs text-green-600">In Stock</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  {product.thumbnailUrl && (
                    <img
                      src={product.thumbnailUrl}
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80"
                      onClick={() => handleVideoClick(product)}
                    />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 
                    className="font-semibold text-app-dark mb-1 cursor-pointer hover:text-app-primary"
                    onClick={() => handleVideoClick(product)}
                  >
                    {product.name}
                  </h3>
                  <p className="text-sm text-app-medium mb-2">{product.brand}</p>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-app-medium ml-1">4.5</span>
                    </div>
                    <span className="text-xs text-app-medium">•</span>
                    {product.videoDuration && product.videoDuration > 0 && product.videoDuration < 7200 && (
                      <span className="text-xs text-app-medium">
                        {Math.floor(product.videoDuration / 60)}:{(product.videoDuration % 60).toString().padStart(2, '0')} video
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleVideoClick(product)}
                      className="flex-1 bg-app-primary hover:bg-app-primary/90 text-white text-xs"
                    >
                      Watch Assembly
                    </Button>
                    
                    {product.purchaseUrl && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePurchaseClick(product)}
                        className="flex-1 border-app-primary text-app-primary hover:bg-app-primary hover:text-white text-xs"
                      >
                        <ShoppingCart className="w-3 h-3 mr-1" />
                        Buy Now
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {product.retailerUrl && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <a
                    href={product.retailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-xs text-app-medium hover:text-app-primary"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View on {product.retailerName}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}