import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, Star, ExternalLink, Flame } from "lucide-react";

interface TrendingProduct {
  name: string;
  category: string;
  trendScore: number;
  description: string;
  whyTrending: string;
  estimatedPrice: string;
  popularRetailers: string[];
  searchTerms: string[];
}

interface TrendingFurnitureProps {
  onSearchProduct?: (searchTerms: string[]) => void;
}

export default function TrendingFurniture({ onSearchProduct }: TrendingFurnitureProps) {
  const { data: trendingProducts = [], isLoading, error } = useQuery<TrendingProduct[]>({
    queryKey: ["/api/trending-furniture"],
    queryFn: async () => {
      const response = await fetch("/api/trending-furniture");
      if (!response.ok) {
        throw new Error("Failed to fetch trending furniture");
      }
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-6 h-6 text-orange-500" />
          <h2 className="text-xl font-bold">What's Hot 🔥</h2>
          <Badge variant="secondary" className="bg-orange-100 text-orange-800">
            Loading...
          </Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <Flame className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Trending Products</h3>
        <p className="text-gray-600">
          We're having trouble getting the latest furniture trends. Please try again later.
        </p>
      </div>
    );
  }

  const getTrendScoreColor = (score: number) => {
    if (score >= 90) return "bg-red-100 text-red-800";
    if (score >= 80) return "bg-orange-100 text-orange-800";
    if (score >= 70) return "bg-yellow-100 text-yellow-800";
    return "bg-blue-100 text-blue-800";
  };

  const getTrendScoreIcon = (score: number) => {
    if (score >= 90) return "🔥";
    if (score >= 80) return "⭐";
    if (score >= 70) return "📈";
    return "👍";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="w-6 h-6 text-orange-500" />
          <h2 className="text-xl font-bold">What's Hot 🔥</h2>
          <Badge variant="secondary" className="bg-orange-100 text-orange-800">
            2025 Trends
          </Badge>
        </div>
        <Badge variant="outline" className="text-sm">
          AI-Powered Insights
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trendingProducts.map((product, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow border-l-4 border-l-orange-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-sm text-gray-600 capitalize">{product.category.replace('-', ' ')}</p>
                </div>
                <Badge className={`${getTrendScoreColor(product.trendScore)} ml-2`}>
                  {getTrendScoreIcon(product.trendScore)} {product.trendScore}
                </Badge>
              </div>

              <p className="text-sm text-gray-700 mb-3 line-clamp-2">{product.description}</p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-orange-500" />
                  <span className="text-xs font-medium text-orange-700">Why it's trending:</span>
                </div>
                <p className="text-xs text-gray-600 pl-6">{product.whyTrending}</p>
              </div>

              <div className="flex justify-between items-center mb-3">
                <div className="text-sm">
                  <span className="font-medium text-green-700">{product.estimatedPrice}</span>
                </div>
                <div className="text-xs text-gray-500">
                  {product.popularRetailers.slice(0, 2).join(', ')}
                  {product.popularRetailers.length > 2 && ` +${product.popularRetailers.length - 2} more`}
                </div>
              </div>

              {onSearchProduct && (
                <Button 
                  size="sm" 
                  className="w-full bg-orange-600 hover:bg-orange-700"
                  onClick={() => onSearchProduct(product.searchTerms)}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Find Similar Items
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center pt-4 border-t">
        <p className="text-xs text-gray-500">
          Trending insights powered by AI analysis of 2025 furniture trends and market data
        </p>
      </div>
    </div>
  );
}