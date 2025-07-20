import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, ShoppingCart, ExternalLink, RefreshCw, Store, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Product } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface Retailer {
  id: string;
  name: string;
  logo: string;
}

interface RetailerBrowserProps {
  onProductImport?: (product: Product) => void;
}

export default function RetailerBrowser({ onProductImport }: RetailerBrowserProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRetailer, setSelectedRetailer] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch available retailers
  const { data: retailers = [] } = useQuery({
    queryKey: ["/api/retailers"],
    queryFn: async () => {
      const response = await fetch("/api/retailers");
      if (!response.ok) throw new Error("Failed to fetch retailers");
      return response.json() as Promise<Retailer[]>;
    },
  });

  // Search products from retailers
  const { data: searchResults = [], isLoading: isSearching, refetch: searchProducts } = useQuery({
    queryKey: ["/api/retailers/search", searchQuery, selectedRetailer],
    queryFn: async () => {
      if (!searchQuery.trim()) return [];
      
      const params = new URLSearchParams({ 
        query: searchQuery.trim() 
      });
      if (selectedRetailer) {
        params.append("retailer", selectedRetailer);
      }
      
      const response = await fetch(`/api/retailers/search?${params}`);
      if (!response.ok) throw new Error("Failed to search products");
      return response.json() as Promise<Product[]>;
    },
    enabled: false, // Only run when explicitly triggered
  });

  // Import product mutation
  const importMutation = useMutation({
    mutationFn: async ({ retailerName, retailerId }: { retailerName: string; retailerId: string }) => {
      await apiRequest("POST", "/api/retailers/import", { retailerName, retailerId });
    },
    onSuccess: (_, variables) => {
      toast({
        title: "Product imported successfully",
        description: `Product from ${variables.retailerName} has been added to your catalog.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      if (onProductImport) {
        // Refresh product list and call callback
      }
    },
    onError: (error) => {
      toast({
        title: "Import failed",
        description: "Failed to import product. Please try again.",
        variant: "destructive",
      });
      console.error("Error importing product:", error);
    },
  });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      searchProducts();
    }
  };

  const handleImportProduct = (product: Product) => {
    if (product.retailerName && product.retailerId) {
      importMutation.mutate({
        retailerName: product.retailerName,
        retailerId: product.retailerId,
      });
    }
  };

  const formatPrice = (price: string | null, currency: string | null) => {
    if (!price) return "Price not available";
    const symbol = currency === "USD" ? "$" : currency || "";
    return `${symbol}${parseFloat(price).toFixed(2)}`;
  };

  const getAvailabilityColor = (availability: string | null) => {
    switch (availability) {
      case "in-stock": return "bg-green-100 text-green-700";
      case "out-of-stock": return "bg-red-100 text-red-700";
      case "limited": return "bg-yellow-100 text-yellow-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-app-dark mb-2">Browse Retailer Catalogs</h2>
        <p className="text-app-medium">Search and import products from major furniture retailers</p>
      </div>

      {/* Search Controls */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex space-x-3">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Search for furniture..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="focus:ring-app-primary focus:border-app-primary"
              />
            </div>
            <Select value={selectedRetailer || "all"} onValueChange={(value) => setSelectedRetailer(value === "all" ? "" : value)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All retailers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All retailers</SelectItem>
                {retailers.map((retailer) => (
                  <SelectItem key={retailer.id} value={retailer.id}>
                    {retailer.logo} {retailer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={handleSearch}
              disabled={!searchQuery.trim() || isSearching}
              className="bg-app-primary text-white hover:bg-blue-600"
            >
              {isSearching ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Retailer Filter Chips */}
          <div className="flex flex-wrap gap-2">
            {retailers.map((retailer) => (
              <Button
                key={retailer.id}
                variant={selectedRetailer === retailer.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedRetailer(selectedRetailer === retailer.id ? "" : retailer.id)}
                className="text-xs"
              >
                {retailer.logo} {retailer.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-app-dark">
            Found {searchResults.length} products
          </h3>
          
          <div className="grid gap-4">
            {searchResults.map((product, index) => (
              <Card key={`${product.retailerName}-${product.retailerId}-${index}`} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex">
                    {/* Product Image */}
                    <div className="w-32 h-32 flex-shrink-0">
                      {product.thumbnailUrl ? (
                        <img
                          src={product.thumbnailUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <Store className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-app-dark">{product.name}</h4>
                          <p className="text-sm text-app-medium">{product.brand}</p>
                        </div>
                        <Badge variant="outline" className="ml-2">
                          {retailers.find(r => r.id === product.retailerName)?.logo} {product.retailerName?.toUpperCase()}
                        </Badge>
                      </div>

                      <div className="flex items-center space-x-4 mb-3">
                        <div className="flex items-center text-app-primary">
                          <DollarSign className="w-4 h-4 mr-1" />
                          <span className="font-medium">
                            {formatPrice(product.price, product.currency)}
                          </span>
                        </div>
                        
                        {product.availability && (
                          <Badge className={getAvailabilityColor(product.availability)}>
                            {product.availability.replace("-", " ")}
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <Button
                          onClick={() => handleImportProduct(product)}
                          disabled={importMutation.isPending}
                          size="sm"
                          className="bg-app-secondary text-white hover:bg-green-600"
                        >
                          <ShoppingCart className="w-4 h-4 mr-1" />
                          {importMutation.isPending ? "Importing..." : "Import"}
                        </Button>
                        
                        {product.retailerUrl && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(product.retailerUrl!, "_blank")}
                          >
                            <ExternalLink className="w-4 h-4 mr-1" />
                            View Original
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {searchQuery && !isSearching && searchResults.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center">
            <Store className="w-12 h-12 text-app-medium mx-auto mb-3" />
            <h3 className="font-medium text-app-dark mb-1">No products found</h3>
            <p className="text-app-medium text-sm">
              Try adjusting your search terms or selecting a different retailer
            </p>
          </CardContent>
        </Card>
      )}

      {/* Getting Started */}
      {!searchQuery && (
        <Card>
          <CardContent className="p-6 text-center">
            <Search className="w-12 h-12 text-app-primary mx-auto mb-3" />
            <h3 className="font-medium text-app-dark mb-2">Discover New Products</h3>
            <p className="text-app-medium text-sm mb-4">
              Search across IKEA, Wayfair, and Home Depot catalogs to find furniture with assembly instructions
            </p>
            <div className="flex justify-center space-x-2 text-2xl">
              🛋️ 🏠 🔨
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}