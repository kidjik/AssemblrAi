import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Building2, 
  Upload, 
  QrCode, 
  Video, 
  Youtube, 
  Download,
  Plus,
  Eye,
  Trash2,
  AlertTriangle,
  CheckCircle,
  X,
  CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import QRCodeManager from "@/components/qr-code-manager";
import PaymentSettings from "@/components/payment-settings";
import SquareIntegration from "@/components/square-integration";
import SquareCheckout from "@/components/square-checkout";
import type { User, Product } from "@shared/schema";

interface VideoUploadFormData {
  name: string;
  brand: string;
  category: string;
  videoType: 'upload' | 'youtube';
  videoFile?: File;
  youtubeUrl?: string;
  description?: string;
  assemblyDifficulty: 'easy' | 'medium' | 'hard';
  estimatedTime?: number;
  safetyNotes?: string;
}

const CATEGORIES = [
  'Furniture',
  'Electronics', 
  'Appliances',
  'Lighting',
  'Storage',
  'Kitchen',
  'Bathroom',
  'Outdoor',
  'Office',
  'Decor'
];

const LEGAL_DISCLAIMERS = [
  "Videos are provided for instructional purposes only. Users assume all risk.",
  "Always follow manufacturer's official instructions and safety guidelines.",
  "For electrical or plumbing installations, consult licensed professionals.",
  "AssemblrAI is not liable for damages resulting from assembly attempts.",
  "Some assembly may require specialized tools or professional installation."
];

export default function BusinessPortal() {
  const [selectedTab, setSelectedTab] = useState("upload");
  const [showQRManager, setShowQRManager] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showLegalDialog, setShowLegalDialog] = useState(false);
  const [uploadForm, setUploadForm] = useState<VideoUploadFormData>({
    name: "",
    brand: "",
    category: "",
    videoType: "upload",
    assemblyDifficulty: "medium"
  });

  const { toast } = useToast();

  // Get current user
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Get business products
  const { data: products = [], refetch: refetchProducts } = useQuery<Product[]>({
    queryKey: ["/api/manufacturer/products"],
    enabled: !!user,
  });

  // Check if user has business access
  useEffect(() => {
    if (user && user.role !== "business" && user.role !== "super-admin" && user.role !== "admin") {
      window.location.href = "/";
    }
  }, [user]);

  const uploadVideoMutation = useMutation({
    mutationFn: async (data: VideoUploadFormData) => {
      console.log("🚀 Starting upload with:", { 
        videoType: data.videoType, 
        hasFile: !!data.videoFile, 
        hasUrl: !!data.youtubeUrl 
      });
      
      const formData = new FormData();
      
      // Basic product info
      formData.append("name", data.name);
      formData.append("brand", data.brand);
      formData.append("category", data.category);
      formData.append("assemblyDifficulty", data.assemblyDifficulty);
      formData.append("videoType", data.videoType);
      
      if (data.description) formData.append("description", data.description);
      if (data.estimatedTime) formData.append("estimatedTime", data.estimatedTime.toString());
      if (data.safetyNotes) formData.append("safetyNotes", data.safetyNotes);

      // Video content
      if (data.videoType === "upload" && data.videoFile) {
        formData.append("video", data.videoFile);
      } else if (data.videoType === "youtube" && data.youtubeUrl) {
        formData.append("youtubeUrl", data.youtubeUrl);
      }

      // Use apiRequest for consistent authentication and FormData handling
      return await apiRequest("/api/manufacturer/upload-video", "POST", formData);
    },
    onSuccess: () => {
      toast({
        title: "Video uploaded successfully",
        description: "Your assembly video has been processed and is ready for QR code generation.",
      });
      setUploadForm({
        name: "",
        brand: "",
        category: "",
        videoType: "upload",
        assemblyDifficulty: "medium"
      });
      refetchProducts();
      setSelectedTab("manage");
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload video. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: number) => {
      return apiRequest(`/api/manufacturer/products/${productId}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Product deleted",
        description: "Assembly video and associated QR codes have been removed.",
      });
      refetchProducts();
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete product.",
        variant: "destructive",
      });
    },
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!uploadForm.name || !uploadForm.brand || !uploadForm.category) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (uploadForm.videoType === "upload" && !uploadForm.videoFile) {
      toast({
        title: "No video file",
        description: "Please select a video file to upload.",
        variant: "destructive",
      });
      return;
    }

    if (uploadForm.videoType === "youtube" && !uploadForm.youtubeUrl) {
      toast({
        title: "No YouTube URL",
        description: "Please enter a valid YouTube URL.",
        variant: "destructive",
      });
      return;
    }

    uploadVideoMutation.mutate(uploadForm);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader className="text-center">
            <Building2 className="w-12 h-12 mx-auto text-blue-600 mb-2" />
            <CardTitle>Business Portal Access Required</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600 mb-4">Please sign in with a business account to access this portal.</p>
            <Button onClick={() => window.location.href = "/"}>
              Return to Main App
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-4 sm:h-16 space-y-3 sm:space-y-0">
            <div className="flex items-center space-x-3">
              <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">Business Portal</h1>
                <p className="text-xs sm:text-sm text-gray-500">AssemblrAI Business Hub</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Badge variant="secondary" className="text-xs">{user.role}</Badge>
                <span className="text-xs sm:text-sm text-gray-600 truncate max-w-[150px] sm:max-w-none">{user.email}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.href = "/"}
                className="text-xs sm:text-sm"
              >
                User Portal
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Legal Notice */}
        <Alert className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            By uploading assembly videos, you confirm you own the rights to this content and agree to our manufacturer terms.
            <Button 
              variant="link" 
              className="p-0 h-auto text-blue-600"
              onClick={() => setShowLegalDialog(true)}
            >
              View legal disclaimers
            </Button>
          </AlertDescription>
        </Alert>

        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 gap-1">
            <TabsTrigger value="upload" className="text-xs sm:text-sm px-1 sm:px-3">
              <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              <span className="hidden sm:inline">Upload</span>
              <span className="sm:hidden">Upload</span>
            </TabsTrigger>
            <TabsTrigger value="manage" className="text-xs sm:text-sm px-1 sm:px-3">
              <Building2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              <span className="hidden sm:inline">Products</span>
              <span className="sm:hidden">Products</span>
            </TabsTrigger>
            <TabsTrigger value="qr-codes" className="text-xs sm:text-sm px-1 sm:px-3">
              <QrCode className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              <span className="hidden sm:inline">QR Codes</span>
              <span className="sm:hidden">QR</span>
            </TabsTrigger>
            <TabsTrigger value="payments" className="text-xs sm:text-sm px-1 sm:px-3">
              <CreditCard className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              <span className="hidden sm:inline">Payments</span>
              <span className="sm:hidden">Pay</span>
            </TabsTrigger>
            <TabsTrigger value="checkout" className="text-xs sm:text-sm px-1 sm:px-3">
              <Smartphone className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              <span className="hidden sm:inline">Checkout</span>
              <span className="sm:hidden">NFC</span>
            </TabsTrigger>
          </TabsList>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Upload className="w-5 h-5" />
                  <span>Upload Assembly Video</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Product Name *</Label>
                      <Input
                        id="name"
                        value={uploadForm.name}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="IKEA HEMNES Daybed"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="brand">Brand *</Label>
                      <Input
                        id="brand"
                        value={uploadForm.brand}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, brand: e.target.value }))}
                        placeholder="IKEA"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={uploadForm.category}
                        onValueChange={(value) => setUploadForm(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map(category => (
                            <SelectItem key={category} value={category}>{category}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="difficulty">Assembly Difficulty</Label>
                      <Select
                        value={uploadForm.assemblyDifficulty}
                        onValueChange={(value: 'easy' | 'medium' | 'hard') => setUploadForm(prev => ({ ...prev, assemblyDifficulty: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy (30 min or less)</SelectItem>
                          <SelectItem value="medium">Medium (30-60 min)</SelectItem>
                          <SelectItem value="hard">Hard (60+ min)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Video Source</Label>
                    <div className="flex space-x-4 mt-2">
                      <Button
                        type="button"
                        variant={uploadForm.videoType === "upload" ? "default" : "outline"}
                        onClick={() => setUploadForm(prev => ({ ...prev, videoType: "upload" }))}
                        className="flex items-center space-x-2"
                      >
                        <Video className="w-4 h-4" />
                        <span>Upload File</span>
                      </Button>
                      <Button
                        type="button"
                        variant={uploadForm.videoType === "youtube" ? "default" : "outline"}
                        onClick={() => setUploadForm(prev => ({ ...prev, videoType: "youtube" }))}
                        className="flex items-center space-x-2"
                      >
                        <Youtube className="w-4 h-4" />
                        <span>YouTube URL</span>
                      </Button>
                    </div>
                  </div>

                  {uploadForm.videoType === "upload" && (
                    <div>
                      <Label htmlFor="videoFile">Video File (Max 1080p) *</Label>
                      <Input
                        id="videoFile"
                        type="file"
                        accept="video/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setUploadForm(prev => ({ ...prev, videoFile: file }));
                          }
                        }}
                        required={uploadForm.videoType === "upload"}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Recommended: MP4 format, 1080p max resolution to optimize storage
                      </p>
                    </div>
                  )}

                  {uploadForm.videoType === "youtube" && (
                    <div>
                      <Label htmlFor="youtubeUrl">YouTube URL *</Label>
                      <Input
                        id="youtubeUrl"
                        type="url"
                        value={uploadForm.youtubeUrl || ""}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, youtubeUrl: e.target.value }))}
                        placeholder="https://www.youtube.com/watch?v=..."
                        required={uploadForm.videoType === "youtube"}
                      />
                    </div>
                  )}

                  <div>
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      value={uploadForm.description || ""}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Brief description of the assembly process..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="safetyNotes">Safety Notes (Optional)</Label>
                    <Textarea
                      id="safetyNotes"
                      value={uploadForm.safetyNotes || ""}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, safetyNotes: e.target.value }))}
                      placeholder="Important safety considerations, required tools, etc..."
                      rows={2}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={uploadVideoMutation.isPending}
                    className="w-full"
                  >
                    {uploadVideoMutation.isPending ? "Uploading..." : "Upload & Create Product"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Manage Tab */}
          <TabsContent value="manage" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Products ({products.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {products.length === 0 ? (
                  <div className="text-center py-8">
                    <Video className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">No products uploaded yet.</p>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedTab("upload")}
                      className="mt-4"
                    >
                      Upload Your First Video
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map((product) => (
                      <Card key={product.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <Badge variant="secondary">{product.category}</Badge>
                            <Badge variant={product.assemblyDifficulty === 'easy' ? 'default' : 
                                           product.assemblyDifficulty === 'medium' ? 'secondary' : 'destructive'}>
                              {product.assemblyDifficulty}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-sm mb-1">{product.name}</h3>
                          <p className="text-gray-600 text-xs mb-3">{product.brand}</p>
                          
                          {product.qrCode && (
                            <div className="flex items-center space-x-1 mb-3">
                              <CheckCircle className="w-3 h-3 text-green-500" />
                              <span className="text-xs text-green-600">QR Code Ready</span>
                            </div>
                          )}

                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedProduct(product);
                                setShowQRManager(true);
                              }}
                              className="flex-1"
                            >
                              <QrCode className="w-3 h-3 mr-1" />
                              QR
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(product.videoUrl, "_blank")}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteProductMutation.mutate(product.id)}
                              disabled={deleteProductMutation.isPending}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* QR Codes Tab */}
          <TabsContent value="qr-codes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <QrCode className="w-5 h-5" />
                  <span>QR Code Management</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Generate and download QR codes for your products to add to packaging. 
                  When customers scan these codes with the AssemblrAI app, they'll instantly access your assembly videos.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.filter(p => p.qrCode).map((product) => (
                    <Card key={product.id} className="border border-gray-200">
                      <CardContent className="p-4">
                        <h4 className="font-medium mb-2">{product.name}</h4>
                        <p className="text-sm text-gray-600 mb-3">{product.brand}</p>
                        <Button
                          onClick={() => {
                            setSelectedProduct(product);
                            setShowQRManager(true);
                          }}
                          className="w-full"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download QR Code
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {products.filter(p => p.qrCode).length === 0 && (
                  <div className="text-center py-8">
                    <QrCode className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">No QR codes available yet.</p>
                    <p className="text-sm text-gray-400">Upload products to generate QR codes.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Integrations Tab */}
          <TabsContent value="payments" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Stripe Integration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CreditCard className="w-5 h-5" />
                    <span>Stripe Integration</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <PaymentSettings />
                </CardContent>
              </Card>

              {/* Square Integration */}
              <SquareIntegration />
            </div>
          </TabsContent>

          {/* NFC Checkout Tab */}
          <TabsContent value="checkout" className="space-y-6">
            <SquareCheckout 
              onPaymentSuccess={(payment) => {
                toast({
                  title: "Payment Processed!",
                  description: `Payment of $${payment.amount} completed successfully.`,
                });
              }}
              onPaymentError={(error) => {
                toast({
                  title: "Payment Failed",
                  description: error.message || "Payment processing failed.",
                  variant: "destructive",
                });
              }}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* QR Code Manager Dialog */}
      {showQRManager && selectedProduct && (
        <QRCodeManager
          isOpen={showQRManager}
          onClose={() => {
            setShowQRManager(false);
            setSelectedProduct(null);
          }}
          productId={selectedProduct.id}
          initialText={selectedProduct.qrCode || undefined}
        />
      )}

      {/* Legal Disclaimers Dialog */}
      <Dialog open={showLegalDialog} onOpenChange={setShowLegalDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span>Legal Disclaimers & Safety Notices</span>
            </DialogTitle>
            <DialogDescription>
              Important legal information for manufacturers and end users
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div>
              <h4 className="font-semibold mb-2">Content Liability Disclaimers:</h4>
              <ul className="space-y-2">
                {LEGAL_DISCLAIMERS.map((disclaimer, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start space-x-2">
                    <span className="text-amber-500 mt-1">•</span>
                    <span>{disclaimer}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="pt-4 border-t">
              <h4 className="font-semibold mb-2">Manufacturer Responsibilities:</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Ensure all uploaded content is owned or properly licensed</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Provide accurate, safe assembly instructions</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Include appropriate safety warnings for dangerous procedures</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Keep content updated with current product versions</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <Button onClick={() => setShowLegalDialog(false)}>
              I Understand
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}