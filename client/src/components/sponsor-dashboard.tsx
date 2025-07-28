import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, DollarSign, Eye, MousePointer, Plus, Calendar, Shield, Lock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAdvertisementSchema, type Product, type Advertisement, type Sponsor } from "@shared/schema";
import { z } from "zod";

interface SponsorDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

type AdvertisementFormData = z.infer<typeof insertAdvertisementSchema>;

export function SponsorDashboard({ isOpen, onClose }: SponsorDashboardProps) {
  const [showCreateAd, setShowCreateAd] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();

  // Check if user has proper role access
  const hasAccess = user && (user.role === 'admin' || user.role === 'sponsor');

  const { data: advertisements = [], isLoading: adsLoading } = useQuery<Advertisement[]>({
    queryKey: ["/api/advertisements"],
    enabled: isOpen && hasAccess,
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: isOpen,
  });

  const { data: sponsors = [], isLoading: sponsorsLoading } = useQuery<Sponsor[]>({
    queryKey: ["/api/sponsors"],
    enabled: isOpen && hasAccess,
  });

  const createAdMutation = useMutation({
    mutationFn: async (data: AdvertisementFormData) => {
      return await apiRequest("/api/advertisements", "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/advertisements"] });
      setShowCreateAd(false);
      toast({
        title: "Advertisement Created",
        description: "Your campaign has been successfully created.",
      });
      reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create advertisement campaign.",
        variant: "destructive",
      });
    },
  });

  const form = useForm<AdvertisementFormData>({
    resolver: zodResolver(insertAdvertisementSchema),
    defaultValues: {
      sponsorId: 1, // Default to first sponsor
      productId: 0,
      campaignName: "",
      budget: "0.00",
      clickRate: "0.0250",
      isActive: true,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    },
  });

  const { register, handleSubmit, reset, setValue, watch } = form;

  const onSubmit = (data: AdvertisementFormData) => {
    createAdMutation.mutate(data);
  };

  const calculateMetrics = () => {
    const totalBudget = advertisements.reduce((sum: number, ad: Advertisement) => 
      sum + parseFloat(ad.budget || "0"), 0
    );
    const totalViews = advertisements.reduce((sum: number, ad: Advertisement) => 
      sum + (ad.viewCount || 0), 0
    );
    const totalClicks = advertisements.reduce((sum: number, ad: Advertisement) => 
      sum + (ad.clickCount || 0), 0
    );
    const ctr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(2) : "0.00";

    return { totalBudget, totalViews, totalClicks, ctr };
  };

  const metrics = calculateMetrics();

  if (!isOpen) return null;

  // Role-based access control - only admins and sponsors can access
  if (!hasAccess) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-500" />
              Access Restricted
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-4">
            <Lock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              The Sponsor Dashboard is only available to administrators and approved sponsors.
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Current role: {user?.role || 'guest'}
            </p>
            <Button onClick={onClose} className="bg-app-primary text-white hover:bg-blue-600">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold text-app-primary">Sponsor Dashboard</h2>
          <Button variant="ghost" onClick={onClose}>×</Button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          <Tabs defaultValue="analytics" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
            </TabsList>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-xs text-gray-600">Total Budget</p>
                        <p className="text-lg font-bold">${metrics.totalBudget.toFixed(2)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Eye className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-600">Total Views</p>
                        <p className="text-lg font-bold">{metrics.totalViews.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <MousePointer className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="text-xs text-gray-600">Total Clicks</p>
                        <p className="text-lg font-bold">{metrics.totalClicks}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-orange-600" />
                      <div>
                        <p className="text-xs text-gray-600">Click Rate</p>
                        <p className="text-lg font-bold">{metrics.ctr}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Campaign Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {advertisements.map((ad: Advertisement) => {
                      const product = products.find((p: Product) => p.id === ad.productId);
                      const ctr = ad.viewCount ? ((ad.clickCount || 0) / ad.viewCount * 100).toFixed(2) : "0.00";
                      
                      return (
                        <div key={ad.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium">{ad.campaignName}</h4>
                            <p className="text-sm text-gray-600">{product?.name}</p>
                          </div>
                          <div className="text-right space-y-1">
                            <p className="text-sm font-medium">{ad.viewCount} views • {ad.clickCount} clicks</p>
                            <p className="text-xs text-gray-600">{ctr}% CTR</p>
                          </div>
                          <Badge variant={ad.isActive ? "default" : "secondary"} className="ml-3">
                            {ad.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="campaigns" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Advertisement Campaigns</h3>
                <Dialog open={showCreateAd} onOpenChange={setShowCreateAd}>
                  <DialogTrigger asChild>
                    <Button className="bg-app-primary hover:bg-app-primary/90">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Campaign
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Create Advertisement Campaign</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      <div>
                        <Label htmlFor="campaignName">Campaign Name</Label>
                        <Input
                          id="campaignName"
                          {...register("campaignName")}
                          placeholder="Summer Furniture Sale"
                        />
                      </div>

                      <div>
                        <Label htmlFor="productId">Product</Label>
                        <Select onValueChange={(value) => setValue("productId", parseInt(value))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a product" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((product: Product) => (
                              <SelectItem key={product.id} value={product.id.toString()}>
                                {product.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="budget">Budget ($)</Label>
                        <Input
                          id="budget"
                          type="number"
                          step="0.01"
                          {...register("budget")}
                          placeholder="500.00"
                        />
                      </div>

                      <div>
                        <Label htmlFor="clickRate">Cost Per Click ($)</Label>
                        <Input
                          id="clickRate"
                          type="number"
                          step="0.0001"
                          {...register("clickRate")}
                          placeholder="0.0250"
                        />
                      </div>

                      <div className="flex justify-end space-x-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowCreateAd(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={createAdMutation.isPending}
                          className="bg-app-primary hover:bg-app-primary/90"
                        >
                          {createAdMutation.isPending ? "Creating..." : "Create Campaign"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid gap-4">
                {advertisements.map((ad: Advertisement) => {
                  const product = products.find((p: Product) => p.id === ad.productId);
                  
                  return (
                    <Card key={ad.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">{ad.campaignName}</h4>
                              <Badge variant={ad.isActive ? "default" : "secondary"}>
                                {ad.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">Product: {product?.name}</p>
                            <p className="text-sm text-gray-600">
                              Budget: ${ad.budget} • Cost per click: ${ad.clickRate}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{ad.viewCount} views</p>
                            <p className="font-medium">{ad.clickCount} clicks</p>
                            <p className="text-sm text-gray-600">
                              {ad.viewCount ? ((ad.clickCount || 0) / ad.viewCount * 100).toFixed(2) : "0.00"}% CTR
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="products" className="space-y-4">
              <h3 className="text-lg font-semibold">Sponsored Products</h3>
              <div className="grid gap-4">
                {products.filter((p: Product) => p.isSponsored).map((product: Product) => (
                  <Card key={product.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {product.thumbnailUrl && (
                          <img
                            src={product.thumbnailUrl}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        )}
                        <div className="flex-1">
                          <h4 className="font-semibold">{product.name}</h4>
                          <p className="text-sm text-gray-600">{product.brand}</p>
                          <p className="text-sm text-gray-600">{product.category}</p>
                          {product.price && (
                            <p className="text-sm font-medium text-app-primary">
                              ${product.price} {product.currency}
                            </p>
                          )}
                        </div>
                        <Badge className="bg-app-primary text-white">
                          Sponsored
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}