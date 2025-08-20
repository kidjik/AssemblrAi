import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { QrCode, Download, Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface QRCodeManagerProps {
  isOpen: boolean;
  onClose: () => void;
  productId?: number;
  initialText?: string;
}

interface QRResponse {
  qrCode: string;
  qrCodeImage: string;
  qrCodeSVG: string;
  product?: {
    id: number;
    name: string;
    brand: string;
    videoUrl: string;
  };
}

export default function QRCodeManager({ isOpen, onClose, productId, initialText }: QRCodeManagerProps) {
  const [customText, setCustomText] = useState(initialText || "");
  const [qrData, setQrData] = useState<QRResponse | null>(null);
  const [format, setFormat] = useState<'dataurl' | 'svg'>('dataurl');
  const { toast } = useToast();

  // Generate QR for existing product
  const generateProductQRMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/products/${id}/generate-qr`, "POST");
    },
    onSuccess: (data: QRResponse) => {
      setQrData(data);
      toast({
        title: "QR Code Generated",
        description: `QR code created for ${data.product?.name}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate QR code",
        variant: "destructive"
      });
    }
  });

  // Generate QR for custom text
  const generateCustomQRMutation = useMutation({
    mutationFn: async ({ text, format }: { text: string; format: string }) => {
      return await apiRequest('/api/generate-qr', "POST", { text, format });
    },
    onSuccess: (data: { text: string; qrCode: string; format: string }) => {
      setQrData({
        qrCode: data.text,
        qrCodeImage: format === 'dataurl' ? data.qrCode : '',
        qrCodeSVG: format === 'svg' ? data.qrCode : ''
      });
      toast({
        title: "QR Code Generated",
        description: `Custom QR code created successfully`,
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate QR code",
        variant: "destructive"
      });
    }
  });

  const handleGenerateProductQR = () => {
    if (productId) {
      generateProductQRMutation.mutate(productId);
    }
  };

  const handleGenerateCustomQR = () => {
    if (!customText.trim()) {
      toast({
        title: "Text Required",
        description: "Please enter text to generate QR code",
        variant: "destructive"
      });
      return;
    }
    generateCustomQRMutation.mutate({ text: customText.trim(), format });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    });
  };

  const downloadQRCode = () => {
    if (!qrData) return;
    
    console.log("Download QR Data:", qrData); // Debug log

    const hasImage = qrData.qrCodeImage && qrData.qrCodeImage.length > 0;
    const hasSVG = qrData.qrCodeSVG && qrData.qrCodeSVG.length > 0;
    
    if (hasImage) {
      // Download PNG image
      const filename = `qr-code-${(qrData.qrCode || 'download').replace(/[^a-zA-Z0-9]/g, '-')}.png`;
      const link = document.createElement('a');
      link.download = filename;
      link.href = qrData.qrCodeImage;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "QR Code Downloaded",
        description: `Downloaded as ${filename}`,
      });
    } else if (hasSVG) {
      // Download SVG
      const filename = `qr-code-${(qrData.qrCode || 'download').replace(/[^a-zA-Z0-9]/g, '-')}.svg`;
      const blob = new Blob([qrData.qrCodeSVG], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "QR Code Downloaded",
        description: `Downloaded as ${filename}`,
      });
    } else {
      toast({
        title: "Download Failed",
        description: "No QR code data available for download",
        variant: "destructive"
      });
    }
  };

  const resetQRData = () => {
    setQrData(null);
    setCustomText(initialText || "");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <QrCode className="w-5 h-5" />
            <span>QR Code Manager</span>
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            Generate QR codes for your assembly videos to add to product packaging
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Product QR Generation */}
          {productId && (
            <div className="border rounded-lg p-4">
              <h3 className="font-medium text-sm mb-3">Generate for Product</h3>
              <Button
                onClick={handleGenerateProductQR}
                disabled={generateProductQRMutation.isPending}
                className="w-full"
                size="sm"
              >
                {generateProductQRMutation.isPending ? (
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <QrCode className="w-4 h-4 mr-2" />
                )}
                Generate Product QR Code
              </Button>
            </div>
          )}

          {/* Custom QR Generation */}
          <div className="border rounded-lg p-4">
            <h3 className="font-medium text-sm mb-3">Generate Custom QR Code</h3>
            
            <div className="space-y-3">
              <Input
                placeholder="Enter text or URL for QR code"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                className="text-sm"
              />
              
              <div className="flex space-x-2">
                <Button
                  variant={format === 'dataurl' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFormat('dataurl')}
                  className="flex-1 text-xs"
                >
                  PNG Image
                </Button>
                <Button
                  variant={format === 'svg' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFormat('svg')}
                  className="flex-1 text-xs"
                >
                  SVG Vector
                </Button>
              </div>
              
              <Button
                onClick={handleGenerateCustomQR}
                disabled={generateCustomQRMutation.isPending || !customText.trim()}
                className="w-full"
                size="sm"
              >
                {generateCustomQRMutation.isPending ? (
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <QrCode className="w-4 h-4 mr-2" />
                )}
                Generate QR Code
              </Button>
            </div>
          </div>

          {/* QR Code Display */}
          {qrData && (
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-sm">Generated QR Code</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetQRData}
                  className="text-xs"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  New
                </Button>
              </div>

              {/* Product Info */}
              {qrData.product && (
                <div className="bg-blue-50 rounded p-3 mb-3 text-xs">
                  <p className="font-medium">{qrData.product.name}</p>
                  <p className="text-gray-600">{qrData.product.brand}</p>
                </div>
              )}

              {/* QR Code Display */}
              <div className="flex justify-center mb-4">
                {qrData.qrCodeImage ? (
                  <img
                    src={qrData.qrCodeImage}
                    alt="Generated QR Code"
                    className="w-48 h-48 border rounded"
                  />
                ) : (
                  <div
                    className="w-48 h-48 border rounded bg-white flex items-center justify-center"
                    dangerouslySetInnerHTML={{ __html: qrData.qrCodeSVG }}
                  />
                )}
              </div>

              {/* QR Code Text */}
              <div className="bg-white rounded p-2 mb-3">
                <p className="text-xs text-gray-500 mb-1">QR Code Content:</p>
                <p className="text-sm font-mono break-all">{qrData.qrCode}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(qrData.qrCode, "QR code text")}
                  className="flex-1"
                >
                  <Copy className="w-4 h-4 mr-1" />
                  Copy Text
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadQRCode}
                  className="flex-1"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}