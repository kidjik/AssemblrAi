import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, Star, ExternalLink, Flame, Eye, MapPin } from "lucide-react";
import { useState, useEffect } from "react";

interface BestSellerProduct {
  id: number;
  name: string;
  brand: string;
  category: string;
  thumbnailUrl: string | null;
  retailerUrl: string | null;
  retailerName: string | null;
  price: string | null;
  currency: string;
  salesRank: number | null;
  monthlyViews: number;
  assemblyDifficulty: string | null;
  isBestSeller: boolean;
  isTopRated: boolean;
}

interface TrendingFurnitureProps {
  onOpenProduct?: (productId: number) => void;
}

// Helper function to format price display with location
const formatPrice = (price: string | null, currency: string, location: string) => {
  if (!price) return "Price TBD";
  const currencySymbol = location === 'CA' ? 'CAD' : 'USD';
  return `${currencySymbol} $${price}`;
};

// Helper function to get retailer-specific search URL
const getRetailerSearchUrl = (product: BestSellerProduct, location: string) => {
  const brand = product.brand.toLowerCase();
  
  // Smart search query - exclude brand name when searching on brand's own website
  const getSmartSearchQuery = (productName: string, brandName: string, isOwnSite: boolean) => {
    if (isOwnSite) {
      // Remove brand name from search when on brand's own site
      return productName.replace(new RegExp(brandName, 'gi'), '').trim();
    }
    return `${brandName} ${productName}`;
  };
  
  // Enhanced product-specific search URLs with smart query logic
  if (brand.includes('ikea')) {
    const domain = location === 'CA' ? 'ikea.com/ca/en' : 'ikea.com/us/en';
    const smartQuery = getSmartSearchQuery(product.name, product.brand, true);
    const encodedQuery = encodeURIComponent(smartQuery);
    return `https://www.${domain}/search/?q=${encodedQuery}`;
  }
  
  if (brand.includes('wayfair') || brand.includes('mercury row')) {
    const domain = location === 'CA' ? 'wayfair.ca' : 'wayfair.com';
    const isWayfairBrand = brand.includes('wayfair');
    const smartQuery = getSmartSearchQuery(product.name, product.brand, isWayfairBrand);
    const encodedQuery = encodeURIComponent(smartQuery);
    return `https://www.${domain}/keyword.php?keyword=${encodedQuery}`;
  }
  
  if (brand.includes('west elm') || brand.includes('cb2')) {
    const domain = location === 'CA' ? 'westelm.ca' : 'westelm.com';
    const isWestElmBrand = brand.includes('west elm');
    const smartQuery = getSmartSearchQuery(product.name, product.brand, isWestElmBrand);
    const encodedQuery = encodeURIComponent(smartQuery);
    return `https://www.${domain}/search/results.html?words=${encodedQuery}`;
  }
  
  if (brand.includes('article')) {
    const smartQuery = getSmartSearchQuery(product.name, product.brand, true);
    const encodedQuery = encodeURIComponent(smartQuery);
    return `https://www.article.com/search?q=${encodedQuery}`;
  }
  
  // Enhanced generic search with full product terms for other sites
  const fullSearchQuery = `${product.brand} ${product.name}`;
  const specificSearch = location === 'CA' ? 
    `https://www.google.ca/search?q="${fullSearchQuery}"+buy+canada+furniture` :
    `https://www.google.com/search?q="${fullSearchQuery}"+buy+furniture+store`;
  
  return specificSearch;
};

// Helper function to get difficulty badge color and descriptive text
const getDifficultyColor = (difficulty: string | null) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return "bg-green-100 text-green-800";
    case 'medium': return "bg-yellow-100 text-yellow-800";
    case 'hard': return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

// Helper function to get difficulty description
const getDifficultyDescription = (difficulty: string | null) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return "Easy Assembly (30-60 min)";
    case 'medium': return "Medium Assembly (1-3 hours)";
    case 'hard': return "Hard Assembly (3+ hours)";
    default: return difficulty || "Assembly Info N/A";
  }
};

// Helper function to format views
const formatViews = (views: number) => {
  if (views >= 10000) return `${Math.round(views / 1000)}k views`;
  return `${views.toLocaleString()} views`;
};

// Helper function to detect user location
const detectUserLocation = () => {
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const language = navigator.language || 'en-US';
    
    // Check for Canadian indicators
    if (timezone.includes('Toronto') || timezone.includes('Vancouver') || 
        timezone.includes('Montreal') || timezone.includes('Edmonton') ||
        language.includes('CA') || language.includes('ca')) {
      return 'CA';
    }
    
    // Default to US
    return 'US';
  } catch (error) {
    return 'US'; // Fallback to US
  }
};

export default function TrendingFurniture({ onOpenProduct }: TrendingFurnitureProps) {
  const [userLocation, setUserLocation] = useState<string>('US');
  
  useEffect(() => {
    setUserLocation(detectUserLocation());
  }, []);

  const { data: bestsellerProducts = [], isLoading, error } = useQuery<BestSellerProduct[]>({
    queryKey: ["/api/manufacturer-hot-products", userLocation],
    queryFn: async () => {
      const response = await fetch(`/api/manufacturer-hot-products?location=${userLocation}`);
      if (!response.ok) {
        throw new Error("Failed to fetch manufacturer bestsellers");
      }
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes cache
    gcTime: 10 * 60 * 1000, // 10 minutes garbage collection
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-5 h-5 text-orange-500" />
          <h2 className="text-lg font-semibold text-gray-800">Manufacturer Bestsellers</h2>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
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
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-5 h-5 text-orange-500" />
          <h2 className="text-lg font-semibold text-gray-800">Manufacturer Bestsellers</h2>
        </div>
        <div className="text-center py-8 text-gray-500">
          <p>Unable to load bestseller data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Flame className="w-5 h-5 text-orange-500" />
        <h2 className="text-lg font-semibold text-gray-800">Manufacturer Bestsellers</h2>
        <Badge variant="secondary" className="text-xs">
          Real Data
        </Badge>
      </div>

      <div className="grid gap-3">
        {bestsellerProducts.slice(0, 6).map((product) => (
          <Card key={product.id} className="hover:shadow-lg transition-shadow border-l-4 border-l-orange-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-semibold text-sm mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-xs text-gray-600">{product.brand}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {product.isBestSeller && (
                    <Badge className="bg-red-100 text-red-800 text-xs">
                      Bestseller
                    </Badge>
                  )}
                  {product.isTopRated && (
                    <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                      <Star className="w-3 h-3 mr-1" />
                      Top Rated
                    </Badge>
                  )}
                </div>
              </div>

              {product.thumbnailUrl && (
                <div className="mb-3">
                  <img
                    src={product.thumbnailUrl}
                    alt={product.name}
                    className="w-full h-20 object-cover rounded-lg shadow-sm"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&auto=format&fit=crop&q=60`;
                    }}
                  />
                </div>
              )}

              <div className="flex justify-between items-center mb-3">
                <div className="text-sm">
                  <span className="font-medium text-green-700">
                    {formatPrice(product.price, product.currency, userLocation)}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Eye className="w-3 h-3" />
                  {formatViews(product.monthlyViews)}
                  <MapPin className="w-3 h-3 ml-1" />
                  {userLocation}
                </div>
              </div>

              <div className="flex justify-between items-center mb-3">
                <div className="flex gap-1">
                  <Badge variant="outline" className="text-xs">
                    {product.category.replace('-', ' ')}
                  </Badge>
                  {product.assemblyDifficulty && (
                    <Badge 
                      className={`text-xs ${getDifficultyColor(product.assemblyDifficulty)}`}
                      title={`Assembly difficulty based on user reviews`}
                    >
                      {getDifficultyDescription(product.assemblyDifficulty)}
                    </Badge>
                  )}
                </div>
                {product.salesRank && (
                  <div className="text-xs text-gray-500">
                    Rank #{product.salesRank}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-xs"
                  onClick={() => {
                    const searchUrl = getRetailerSearchUrl(product, userLocation);
                    window.open(searchUrl, '_blank');
                  }}
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  {product.retailerName ? `View on ${product.retailerName}` : `Find ${product.brand}`}
                </Button>
                
                {onOpenProduct && (
                  <Button 
                    variant="outline"
                    size="sm" 
                    className="flex-1 text-xs"
                    onClick={() => onOpenProduct(product.id)}
                  >
                    Assembly Video
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {bestsellerProducts.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No bestseller data available</p>
        </div>
      )}

      <div className="text-center pt-4 border-t">
        <p className="text-xs text-gray-500">
          Bestseller data from verified manufacturer partners • Updated daily
        </p>
      </div>
    </div>
  );
}