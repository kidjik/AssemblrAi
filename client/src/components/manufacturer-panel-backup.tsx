import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Upload, BarChart3, Store, User } from "lucide-react";
import RetailerBrowser from "./retailer-browser";
import CopyrightNotice from "./copyright-notice";
import YouTubeValidator from "./youtube-validator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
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
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUploadMode, setVideoUploadMode] = useState<"url" | "file">("url");
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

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
    onSuccess: (data) => {
      console.log('Product creation successful:', data);
      setUploadProgress(100);
      toast({
        title: "Video uploaded successfully",
        description: "Your assembly video has been added to the platform and is now live!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setTimeout(() => {
        console.log('Resetting form after successful upload');
        resetForm();
      }, 2000); // Increased from 1 to 2 seconds so user can see success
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
    setVideoFile(null);
    setUploadProgress(0);
    setVideoUploadMode("url");
  };

  const handleProductImport = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/products"] });
    setActiveTab("upload");
  };

  const uploadVideoFile = async (file: File): Promise<string> => {
    console.log('Starting video upload:', file.name, file.size, file.type);
    
    const formData = new FormData();
    formData.append('video', file);
    
    console.log('Sending request to /api/upload-video');
    const response = await fetch('/api/upload-video', {
      method: 'POST',
      body: formData,
    });
    
    console.log('Upload response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Upload failed:', response.status, errorText);
      throw new Error(`Failed to upload video file: ${response.status} - ${errorText}`);
    }
    
    const result = await response.json();
    console.log('Upload successful:', result);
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

    if (videoUploadMode === "url" && !videoUrl) {
      toast({
        title: "Missing video",
        description: "Please provide a video URL or upload a video file.",
        variant: "destructive",
      });
      return;
    }

    if (videoUploadMode === "file" && !videoFile) {
      toast({
        title: "Missing video",
        description: "Please select a video file to upload.",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('Upload started - mode:', videoUploadMode, 'videoUrl:', videoUrl, 'hasFile:', !!videoFile);
      
      let finalVideoUrl = videoUrl;
      
      if (videoUploadMode === "file" && videoFile) {
        console.log('Starting file upload mode with file:', videoFile.name);
        setUploadProgress(25);
        finalVideoUrl = await uploadVideoFile(videoFile);
        setUploadProgress(50);
        console.log('File uploaded successfully, URL:', finalVideoUrl);
      } else if (videoUploadMode === "url") {
        console.log('Using URL mode with videoUrl:', videoUrl);
        finalVideoUrl = videoUrl;
      }

      console.log('Final video URL before product creation:', finalVideoUrl);

      const product: InsertProduct = {
        name: productName,
        brand,
        category,
        qrCode: `${brand.toUpperCase()}-${productName.replace(/\s+/g, '-').toUpperCase()}-${Date.now()}`,
        videoUrl: finalVideoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        videoDuration: 600, // Default 10 minutes
        thumbnailUrl: "https://images.unsplash.com/photo-1541558869434-2840d308329a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      };

      console.log('Product object to be saved:', product);
      setUploadProgress(75);
      productMutation.mutate(product);
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: "Failed to upload video file. Please try again.",
        variant: "destructive",
      });
      setUploadProgress(0);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File input changed, files:', e.target.files?.length);
    const file = e.target.files?.[0];
    if (file) {
      console.log('File selected:', {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified
      });
      
      // Check file size (max 100MB)
      if (file.size > 100 * 1024 * 1024) {
        console.error('File too large:', file.size, 'bytes');
        toast({
          title: "File too large",
          description: "Video files must be under 100MB.",
          variant: "destructive",
        });
        return;
      }
      
      // Check file type
      if (!file.type.startsWith('video/')) {
        console.error('Invalid file type:', file.type);
        toast({
          title: "Invalid file type",
          description: "Please select a video file.",
          variant: "destructive",
        });
        return;
      }
      
      console.log('File validation passed, setting video file');
      setVideoFile(file);
      
      // Clear the input value to allow selecting the same file again
      e.target.value = '';
    } else {
      console.log('No file selected');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] max-w-sm mx-auto max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader className="bg-app-primary text-white p-2 -m-4 mb-3 rounded-t-lg">
          <DialogTitle className="text-base">User Portal</DialogTitle>
        </DialogHeader>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-md mb-3">
          <Button
            variant={activeTab === "upload" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("upload")}
            className="flex-1 text-xs h-7 px-2"
          >
            <Upload className="w-3 h-3 mr-1" />
            Share
          </Button>
          <Button
            variant={activeTab === "browse" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("browse")}
            className="flex-1 text-xs h-7 px-2"
          >
            <Store className="w-3 h-3 mr-1" />
            Explore
          </Button>
        </div>

        <div className="space-y-3">
          {/* Upload Tab */}
          {activeTab === "upload" && (
            <>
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
                        onClick={() => window.location.href = "/api/login"}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Sign In with Replit
                      </Button>
                      <Button 
                        onClick={() => window.location.href = "/api/auth/google"}
                        className="w-full bg-red-600 hover:bg-red-700 text-white"
                      >
                        Sign In with Google
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-3">
                      Browse as guest • Sign in to share content
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-2 space-y-2">
                    <h3 className="font-semibold text-app-dark mb-2 text-xs">Share Assembly Video</h3>
                    
                    {/* Copyright Notice */}
                    <CopyrightNotice context="upload" />
                  
                  <div>
                    <label className="block text-xs font-medium text-app-dark mb-1">
                      Product Name *
                    </label>
                    <Input
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="e.g., BEKANT Office Desk"
                      className="focus:ring-app-primary focus:border-app-primary text-xs h-8"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-app-dark mb-1">
                      Brand *
                    </label>
                    <Input
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="e.g., IKEA"
                      className="focus:ring-app-primary focus:border-app-primary text-xs h-8"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-app-dark mb-1">
                      Room Category *
                    </label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="focus:ring-app-primary focus:border-app-primary h-8 text-xs">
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
                    <label className="block text-xs font-medium text-app-dark mb-2">
                      Assembly Video *
                    </label>
                    
                    {/* Video Upload Mode Toggle */}
                    <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-3">
                      <Button
                        type="button"
                        variant={videoUploadMode === "url" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setVideoUploadMode("url")}
                        className="flex-1 text-xs h-8"
                      >
                        Video URL
                      </Button>
                      <Button
                        type="button"
                        variant={videoUploadMode === "file" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setVideoUploadMode("file")}
                        className="flex-1 text-xs h-8"
                      >
                        Upload File
                      </Button>
                    </div>

                    {/* Deployment Guidance */}
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-2 mb-2">
                      <div className="flex items-start space-x-1">
                        <svg className="w-3 h-3 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        <div className="text-xs">
                          <p className="font-medium text-blue-800 mb-1">Best for Deployment:</p>
                          <p className="text-blue-700">
                            <strong>YouTube URLs</strong> work reliably. File uploads may not persist when deployed.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* URL Input */}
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
                        
                        {/* YouTube Validation */}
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

                    {/* File Upload */}
                    {videoUploadMode === "file" && (
                      <div className="space-y-4">
                        {/* Upload Options */}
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

                        {/* File Display Area */}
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

                        {/* Hidden File Inputs */}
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

                    {/* Upload Progress */}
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
                  
                    <Button
                      onClick={handleUpload}
                      disabled={productMutation.isPending}
                      className="w-full bg-app-primary text-white hover:bg-blue-600 font-medium text-xs h-8"
                    >
                      {productMutation.isPending ? "Sharing..." : "Share Video"}
                    </Button>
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
              </>
            )}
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