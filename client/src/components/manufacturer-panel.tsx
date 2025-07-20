import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Upload, BarChart3, Store } from "lucide-react";
import RetailerBrowser from "./retailer-browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { InsertProduct, ROOM_CATEGORIES } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface ManufacturerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "upload" | "browse";
}

const CATEGORY_OPTIONS = ROOM_CATEGORIES.map(category => ({
  value: category,
  label: category.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}));

export default function ManufacturerPanel({ isOpen, onClose, initialTab = "upload" }: ManufacturerPanelProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "browse">(initialTab);
  const [productName, setProductName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const productMutation = useMutation({
    mutationFn: async (product: InsertProduct) => {
      // Actually send to the server now
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(product),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server response:", response.status, errorText);
        throw new Error(`Failed to create product: ${response.status} - ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Video uploaded successfully",
        description: "Your assembly video has been added to the platform.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      resetForm();
    },
    onError: (error) => {
      console.error("Error uploading product:", error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload video. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setProductName("");
    setBrand("");
    setCategory("");
    setVideoUrl("");
  };

  const handleProductImport = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/products"] });
    setActiveTab("upload");
  };

  const handleUpload = () => {
    if (!productName || !brand || !category) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const product: InsertProduct = {
      name: productName,
      brand,
      category,
      qrCode: `${brand.toUpperCase()}-${productName.replace(/\s+/g, '-').toUpperCase()}-${Date.now()}`,
      videoUrl: videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      videoDuration: 600, // Default 10 minutes
      thumbnailUrl: "https://images.unsplash.com/photo-1541558869434-2840d308329a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
    };

    productMutation.mutate(product);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-app-primary text-white p-4 -m-6 mb-6">
          <div className="flex items-center justify-between">
            <DialogTitle>Manufacturer Portal</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-5 h-5 text-white" />
            </Button>
          </div>
        </DialogHeader>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
          <Button
            variant={activeTab === "upload" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("upload")}
            className="flex-1"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Video
          </Button>
          <Button
            variant={activeTab === "browse" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("browse")}
            className="flex-1"
          >
            <Store className="w-4 h-4 mr-2" />
            Browse Retailers
          </Button>
        </div>

        <div className="space-y-6">
          {/* Upload Tab */}
          {activeTab === "upload" && (
            <>
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold text-app-dark mb-4">Upload Assembly Video</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-app-dark mb-2">
                      Product Name *
                    </label>
                    <Input
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="e.g., BEKANT Office Desk"
                      className="focus:ring-app-primary focus:border-app-primary"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-app-dark mb-2">
                      Brand *
                    </label>
                    <Input
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="e.g., IKEA"
                      className="focus:ring-app-primary focus:border-app-primary"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-app-dark mb-2">
                      Room Category *
                    </label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="focus:ring-app-primary focus:border-app-primary">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-app-dark mb-2">
                      Video URL (Optional)
                    </label>
                    <Input
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=... or https://example.com/video.mp4"
                      className="focus:ring-app-primary focus:border-app-primary"
                    />
                    <p className="text-xs text-app-medium mt-1">
                      YouTube, Vimeo, and direct video file URLs are supported
                    </p>
                  </div>
                  


                  <div>
                    <label className="block text-sm font-medium text-app-dark mb-2">
                      Assembly Video
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                      <Upload className="w-8 h-8 text-app-medium mx-auto mb-3" />
                      <p className="text-app-medium">Drop video file here or click to browse</p>
                      <p className="text-xs text-app-medium mt-1">MP4, MOV, AVI up to 100MB</p>
                    </div>
                  </div>
                  
                  <Button
                    onClick={handleUpload}
                    disabled={productMutation.isPending}
                    className="w-full bg-app-primary text-white hover:bg-blue-600 font-medium"
                  >
                    {productMutation.isPending ? "Uploading..." : "Upload Assembly Video"}
                  </Button>
                </CardContent>
              </Card>

              {/* Analytics Overview */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <BarChart3 className="w-5 h-5 text-app-primary" />
                    <h3 className="font-semibold text-app-dark">Analytics Overview</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-app-primary">1,247</div>
                      <div className="text-sm text-app-medium">Total Views</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-app-secondary">4.3</div>
                      <div className="text-sm text-app-medium">Avg Rating</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Browse Retailers Tab */}
          {activeTab === "browse" && (
            <RetailerBrowser onProductImport={handleProductImport} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}