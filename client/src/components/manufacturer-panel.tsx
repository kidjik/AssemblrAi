import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Upload, BarChart3, Store, User, QrCode, Monitor, CreditCard } from "lucide-react";
import RetailerBrowser from "./retailer-browser";
import CopyrightNotice from "./copyright-notice";
import YouTubeValidator from "./youtube-validator";
import QRCodeManager from "./qr-code-manager";
import PaymentSettings from "./payment-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { InsertProduct, ROOM_CATEGORIES } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface ManufacturerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "upload" | "browse" | "payments";
}

const CATEGORY_OPTIONS = ROOM_CATEGORIES.map(category => ({
  value: category,
  label: category.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}));

export default function ManufacturerPanel({ isOpen, onClose, initialTab = "upload" }: ManufacturerPanelProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"upload" | "browse" | "payments">(initialTab);
  const [productName, setProductName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUploadMode, setVideoUploadMode] = useState<"url" | "file">("url");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showQRManager, setShowQRManager] = useState(false);
  const [lastCreatedProductId, setLastCreatedProductId] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();

  const productMutation = useMutation({
    mutationFn: async (product: InsertProduct) => {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(product),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to create product: ${response.status} - ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setUploadProgress(100);
      setLastCreatedProductId(data.id);
      toast({
        title: "Video uploaded successfully",
        description: "Your assembly video has been added to the platform and is now live!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setTimeout(() => {
        resetForm();
      }, 2000);
    },
    onError: (error) => {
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
    setQrCode("");
    setVideoUrl("");
    setVideoFile(null);
    setUploadProgress(0);
    setVideoUploadMode("url");
    setLastCreatedProductId(null);
  };

  const handleProductImport = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/products"] });
    setActiveTab("upload");
  };

  const uploadVideoFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('video', file);
    
    const response = await fetch('/api/upload-video', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to upload video file: ${response.status} - ${errorText}`);
    }
    
    const result = await response.json();
    return result.videoUrl;
  };

  const handleUpload = async () => {
    if (!productName || !brand || !category) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (!videoUrl && !videoFile) {
      toast({
        title: "Missing video",
        description: "Please provide a video URL or upload a video file.",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploadProgress(25);
      let finalVideoUrl = videoUrl;

      if (videoFile) {
        setUploadProgress(50);
        finalVideoUrl = await uploadVideoFile(videoFile);
      }

      const product: InsertProduct = {
        name: productName,
        brand,
        category,
        qrCode: `${brand.toUpperCase()}-${productName.replace(/\s+/g, '-').toUpperCase()}-${Date.now()}`,
        videoUrl: finalVideoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        videoDuration: 600,
        thumbnailUrl: "https://images.unsplash.com/photo-1541558869434-2840d308329a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      };

      setUploadProgress(75);
      productMutation.mutate(product);
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload video file. Please try again.",
        variant: "destructive",
      });
      setUploadProgress(0);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Video files must be under 100MB.",
          variant: "destructive",
        });
        return;
      }
      
      if (!file.type.startsWith('video/')) {
        toast({
          title: "Invalid file type",
          description: "Please select a video file.",
          variant: "destructive",
        });
        return;
      }
      
      setVideoFile(file);
      e.target.value = '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[98vw] max-w-lg sm:max-w-5xl h-[85vh] sm:max-h-[95vh] flex flex-col p-2 sm:p-6">
        <DialogHeader className="pb-2 flex-shrink-0">
          <DialogTitle className="text-base sm:text-xl flex items-center gap-2">
            <Store className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="truncate">{t('business.title')}</span>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            {t('business.description')}
          </DialogDescription>
        </DialogHeader>

        {/* VILS Dashboard Link - For business users */}
        {isAuthenticated && user?.role && ['business', 'admin', 'super_admin'].includes(user.role) && (
          <div className="mb-2 sm:mb-4">
            <Button
              onClick={() => {
                onClose();
                window.location.href = '/vils';
              }}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              size="sm"
            >
              <Monitor className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
              <span className="text-xs sm:text-sm">VILS Dashboard - AI PC & Inventory Management</span>
            </Button>
          </div>
        )}

        {/* Tab Navigation - Always show NFC Payments for business users */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-md mb-2 sm:mb-4 flex-shrink-0">
          <Button
            variant={activeTab === "upload" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("upload")}
            className="flex-1 text-xs sm:text-sm h-7 sm:h-9 px-2 sm:px-3"
          >
            <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            <span className="hidden sm:inline">{t('business.shareVideo')}</span>
            <span className="sm:hidden">Upload</span>
          </Button>
          <Button
            variant={activeTab === "browse" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("browse")}
            className="flex-1 text-xs sm:text-sm h-7 sm:h-9 px-2 sm:px-3"
          >
            <Store className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            <span className="hidden sm:inline">{t('retailer.browseRetailers')}</span>
            <span className="sm:hidden">Browse</span>
          </Button>
          <Button
            variant={activeTab === "payments" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("payments")}
            className="flex-1 text-xs sm:text-sm h-7 sm:h-9 px-2 sm:px-3"
          >
            <CreditCard className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            <span className="hidden sm:inline">NFC Payments</span>
            <span className="sm:hidden">NFC</span>
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="space-y-2 sm:space-y-4 pb-4">
            {/* Upload Tab */}
          {activeTab === "upload" && (
            <div>
              {!isAuthenticated ? (
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <User className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-app-dark mb-2">
                      Sign In to Share Videos
                    </h3>
                    <p className="text-app-medium mb-4 text-sm">
                      Create an account to upload your assembly videos and help the community
                    </p>
                    <div className="space-y-2">
                      <Button 
                        onClick={() => window.location.href = "/profile"}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                      >
                        Sign In with Email
                      </Button>
                      <Button 
                        onClick={() => window.location.href = "/api/login"}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Sign In with Replit
                      </Button>

                    </div>
                    <p className="text-xs text-gray-500 mt-3">
                      Browse as guest • Sign in to share content
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  <Card>
                    <CardContent className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                      <h3 className="font-semibold text-app-dark mb-2 text-sm sm:text-base">{t('business.shareVideo')}</h3>
                      
                      <CopyrightNotice context="upload" />
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-app-dark mb-1">
                            {t('business.productName')} *
                          </label>
                          <Input
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            placeholder="e.g., BEKANT Office Desk"
                            className="focus:ring-app-primary focus:border-app-primary text-xs sm:text-sm h-8 sm:h-10"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-app-dark mb-1">
                            {t('business.brand')} *
                          </label>
                          <Input
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder="e.g., IKEA"
                            className="focus:ring-app-primary focus:border-app-primary text-xs sm:text-sm h-8 sm:h-10"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-app-dark mb-1">
                          {t('business.roomCategory')} *
                        </label>
                        <Select value={category} onValueChange={setCategory}>
                          <SelectTrigger className="focus:ring-app-primary focus:border-app-primary h-8 sm:h-10 text-xs sm:text-sm">
                            <SelectValue placeholder={t('business.selectCategory')} />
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
                        <label className="block text-xs font-medium text-app-dark mb-2">
                          {t('business.assemblyVideo')} *
                        </label>
                        
                        <div className="flex space-x-1 mb-2">
                          <Button
                            type="button"
                            variant={videoUploadMode === "url" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setVideoUploadMode("url")}
                            className="flex-1 text-xs h-6"
                          >
{t('business.youtubeUrl')}
                          </Button>
                          <Button
                            type="button"
                            variant={videoUploadMode === "file" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setVideoUploadMode("file")}
                            className="flex-1 text-xs h-6"
                          >
{t('business.uploadFile')}
                          </Button>
                        </div>

                        {videoUploadMode === "url" && (
                          <div>
                            <Input
                              value={videoUrl}
                              onChange={(e) => setVideoUrl(e.target.value)}
                              placeholder="https://youtube.com/watch?v=..."
                              className="focus:ring-app-primary focus:border-app-primary text-xs h-8"
                            />
                            <p className="text-xs text-app-medium mt-1">
                              YouTube, Vimeo, and direct video file URLs are supported
                            </p>
                            
                            <YouTubeValidator
                              videoUrl={videoUrl}
                              onValidation={(isValid, details) => {
                                if (isValid) {
                                  console.log('YouTube video validated:', details);
                                } else {
                                  console.warn('YouTube video validation failed:', details);
                                }
                              }}
                            />
                          </div>
                        )}

                        {videoUploadMode === "file" && (
                          <div className="space-y-4">
                            <div className="flex space-x-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => document.getElementById('video-file-gallery')?.click()}
                                className="flex-1"
                              >
                                📱 From Gallery
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => document.getElementById('video-file-camera')?.click()}
                                className="flex-1"
                              >
                                📷 Camera
                              </Button>
                            </div>

                            <label 
                              htmlFor="video-file-gallery"
                              className="block border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-app-primary transition-colors"
                            >
                              <Upload className="w-8 h-8 text-app-medium mx-auto mb-3" />
                              {videoFile ? (
                                <div>
                                  <p className="text-app-dark font-medium">{videoFile.name}</p>
                                  <p className="text-xs text-app-medium mt-1">
                                    {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                                  </p>
                                </div>
                              ) : (
                                <div>
                                  <p className="text-app-medium">Drop video file here or use buttons above</p>
                                  <p className="text-xs text-app-medium mt-1">MP4, MOV, AVI up to 100MB</p>
                                </div>
                              )}
                            </label>

                            <input
                              id="video-file-gallery"
                              type="file"
                              accept="video/*"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                            <input
                              id="video-file-camera"
                              type="file"
                              accept="video/*"
                              capture="environment"
                              onChange={handleFileChange}
                              className="hidden"
                            />

                            {videoFile && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setVideoFile(null)}
                                className="mt-2 text-xs"
                              >
                                Remove file
                              </Button>
                            )}
                          </div>
                        )}

                        {uploadProgress > 0 && uploadProgress < 100 && (
                          <div className="mt-4">
                            <div className="flex justify-between text-sm mb-1">
                              <span>Uploading...</span>
                              <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-app-primary h-2 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          onClick={handleUpload}
                          disabled={productMutation.isPending}
                          className={`${user?.role && ['business', 'admin', 'super_admin'].includes(user.role) ? 'flex-1' : 'w-full'} bg-app-primary text-white hover:bg-blue-600 font-medium text-xs h-8`}
                        >
                          {productMutation.isPending ? "Sharing..." : "Share Video"}
                        </Button>
                        {user?.role && ['business', 'admin', 'super_admin'].includes(user.role) && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setShowQRManager(true)}
                            className="px-2 h-8"
                            title="Generate QR Code"
                          >
                            <QrCode className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Analytics Overview */}
                  <Card>
                    <CardContent className="p-2">
                      <div className="flex items-center space-x-1 mb-2">
                        <BarChart3 className="w-3 h-3 text-app-primary" />
                        <h3 className="font-semibold text-app-dark text-xs">Analytics</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="text-center">
                          <div className="text-lg font-bold text-app-primary">1,247</div>
                          <div className="text-xs text-app-medium">Views</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-app-secondary">4.3</div>
                          <div className="text-xs text-app-medium">Rating</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}

          {/* Browse Retailers Tab */}
          {activeTab === "browse" && (
            <RetailerBrowser />
          )}

          {/* NFC Payments Tab */}
          {activeTab === "payments" && (
            <PaymentSettings />
          )}
          </div>
        </div>
      </DialogContent>

      {/* QR Code Manager - Only for manufacturers, admins, and super admins */}
      {user?.role && ['business', 'admin', 'super_admin'].includes(user.role) && (
        <QRCodeManager
          isOpen={showQRManager}
          onClose={() => setShowQRManager(false)}
          productId={lastCreatedProductId || undefined}
          initialText={lastCreatedProductId ? "" : `${brand || "BRAND"}-${productName.replace(/\s+/g, '-').toUpperCase() || "PRODUCT"}-${Date.now()}`}
        />
      )}
    </Dialog>
  );
}