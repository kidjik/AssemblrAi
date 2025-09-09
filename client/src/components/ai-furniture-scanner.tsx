import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { Camera, Upload, X, Search, Loader2, CheckCircle, AlertCircle, Navigation, MapPin, ThumbsUp, ThumbsDown, Edit, Plus, Minus, ShoppingCart, Package, CreditCard, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useGeolocation, type GeolocationData } from '../hooks/useGeolocation';
import { ActiveLearningFeedback } from './active-learning-feedback';
import NFCPaymentFlow from './nfc-payment-flow';
import { BusinessCheckoutCart } from './business-checkout-cart';
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FurnitureIdentification {
  name: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  tagFound?: boolean;
  category: string;
  confidence: number;
  description: string;
  searchTerms: string[];
}

interface WebResult {
  title: string;
  url: string;
  description: string;
  source: 'youtube' | 'manufacturer' | 'tutorial' | 'purchase' | 'review';
  thumbnail?: string;
  price?: string;
  rating?: number;
  store?: string;

}

interface ScanResult {
  identification: FurnitureIdentification;
  matches: any[];
  webResults?: WebResult[];
}

interface AIProductScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onProductSelect: (product: any) => void;
  isCheckoutMode?: boolean;
  autoOpenCamera?: boolean;
}

export function AIProductScanner({ isOpen, onClose, onProductSelect, isCheckoutMode = false, autoOpenCamera = false }: AIProductScannerProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);
  const [isCheckingQuality, setIsCheckingQuality] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  const [correctedName, setCorrectedName] = useState('');
  const [correctedBrand, setCorrectedBrand] = useState('');
  const [correctedModel, setCorrectedModel] = useState('');
  const [correctedProductType, setCorrectedProductType] = useState('');
  const [correctedCategory, setCorrectedCategory] = useState('');
  const [correctedDescription, setCorrectedDescription] = useState('');
  const [scannedImageUrl, setScannedImageUrl] = useState<string>('');
  // Inventory management state
  const [addQuantity, setAddQuantity] = useState(1);
  const [sellQuantity, setSellQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState('');
  const [isAddingToInventory, setIsAddingToInventory] = useState(false);
  const [isSelling, setIsSelling] = useState(false);
  // Current inventory status state
  const [currentInventory, setCurrentInventory] = useState<any | null>(null);
  const [isCheckingInventory, setIsCheckingInventory] = useState(false);
  // Payment flow state
  const [showPaymentFlow, setShowPaymentFlow] = useState(false);
  const [isProcessingCash, setIsProcessingCash] = useState(false);
  
  // Business checkout cart state
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [showCheckoutCart, setShowCheckoutCart] = useState(false);
  const [isBusinessMode, setIsBusinessMode] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Close scanner if user logs out while it's open
  useEffect(() => {
    if (isOpen && !user) {
      console.log("🚫 User logged out - closing AI scanner");
      onClose();
    }
  }, [user, isOpen, onClose]);

  // Set business mode based on user role
  useEffect(() => {
    if (user && (user.role === 'business' || user.role === 'employee')) {
      setIsBusinessMode(true);
    } else {
      setIsBusinessMode(false);
    }
  }, [user]);

  // Auto-trigger camera when opening in checkout mode
  useEffect(() => {
    if (isOpen && autoOpenCamera && !isScanning) {
      console.log('🚀 Auto-triggering camera for checkout mode');
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        handleCameraCapture();
      }, 100);
    }
  }, [isOpen, autoOpenCamera, isScanning]);

  // Auto-populate unit price from VILS inventory when currentInventory is found
  useEffect(() => {
    if (currentInventory && currentInventory.costPrice && !unitPrice) {
      console.log('💰 Auto-populating price from VILS inventory:', currentInventory.costPrice);
      setUnitPrice(currentInventory.costPrice);
    }
  }, [currentInventory, unitPrice]);

  // Check current inventory status after successful scan
  const checkCurrentInventory = async (scanResult: ScanResult) => {
    if (!user || (user.role !== 'business' && user.role !== 'employee')) {
      return;
    }

    console.log('🔍 Checking current inventory for scanned item...');
    setIsCheckingInventory(true);
    
    try {
      const token = localStorage.getItem('authToken');
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      // Check current inventory for this item
      const checkResponse = await fetch(`/api/vils/inventory/check-existing?businessId=${encodeURIComponent(user.id)}&productName=${encodeURIComponent(scanResult.identification.name)}&brand=${encodeURIComponent(scanResult.identification.brand || 'Unknown')}&category=${encodeURIComponent(scanResult.identification.category)}&refresh=${Date.now()}`, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      if (checkResponse.ok) {
        const existingItem = await checkResponse.json();
        console.log('📦 Current inventory status:', existingItem);
        setCurrentInventory(existingItem);
      } else {
        setCurrentInventory(null);
      }
    } catch (error) {
      console.error('Failed to check inventory:', error);
      setCurrentInventory(null);
    } finally {
      setIsCheckingInventory(false);
    }
  };

  // Get image hash from scan result 
  const getImageHash = () => {
    // For now, we'll generate a simple hash from the image data
    // In the future, this should come from the backend response
    if (!scannedImageUrl) return null;
    
    // Simple hash generation - in production this would be SHA-256 from server
    const hash = btoa(scannedImageUrl.substring(0, 100)).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
    return hash;
  };

  // Business cart functions
  const addToCart = async (item: any) => {
    if (!scanResult || !user) return;
    
    try {
      // Fetch fresh inventory data before adding to cart
      const token = localStorage.getItem('authToken');
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      console.log('🔄 Fetching fresh inventory data for cart...');
      const checkResponse = await fetch(`/api/vils/inventory/check-existing?businessId=${encodeURIComponent(user.id)}&productName=${encodeURIComponent(scanResult.identification.name)}&brand=${encodeURIComponent(scanResult.identification.brand || 'Unknown')}&category=${encodeURIComponent(scanResult.identification.category)}&refresh=${Date.now()}`, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      let freshInventory = null;
      if (checkResponse.ok) {
        freshInventory = await checkResponse.json();
        console.log('📦 Fresh inventory data for cart:', freshInventory);
      }

      // Use correct pricing hierarchy: sellPrice > costPrice > manual input
      let finalPrice = parseFloat(unitPrice) || 0;
      if (freshInventory) {
        if (freshInventory.sellPrice && parseFloat(freshInventory.sellPrice) > 0) {
          finalPrice = parseFloat(freshInventory.sellPrice);
          console.log('💰 Using sell price:', finalPrice);
        } else if (freshInventory.costPrice && parseFloat(freshInventory.costPrice) > 0) {
          finalPrice = parseFloat(freshInventory.costPrice);
          console.log('💰 Using cost price:', finalPrice);
        }
      }

      const cartItem = {
        id: `${item.identification.name}-${item.identification.brand}-${Date.now()}`,
        name: item.identification.name,
        brand: item.identification.brand || 'Unknown',
        category: item.identification.category,
        unitPrice: finalPrice,
        quantity: sellQuantity,
        availableStock: freshInventory?.quantityOnHand || 0,
        imageUrl: scannedImageUrl
      };

      console.log('🛒 Adding to cart with fresh data:', cartItem);

      setCartItems(prev => [...prev, cartItem]);
      
      toast({
        title: "Added to Cart",
        description: `${cartItem.name} x${cartItem.quantity} @ $${finalPrice.toFixed(2)}`,
      });

      // Reset form
      setSellQuantity(1);
      setUnitPrice('');
      setScanResult(null);
      setCurrentInventory(null);
      
    } catch (error) {
      console.error('❌ Failed to add to cart:', error);
      toast({
        title: "Failed to Add to Cart",
        description: "Could not fetch current inventory data",
        variant: "destructive"
      });
    }
  };

  const removeFromCart = (itemId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId));
  };

  const updateCartQuantity = (itemId: string, newQuantity: number) => {
    setCartItems(prev =>
      prev.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleCheckout = async (total: number, items: any[]) => {
    try {
      // Process the sale and update inventory
      for (const item of items) {
        // Update inventory quantities
        const inventoryItem = await fetch(`/api/vils/inventory/check-existing?businessId=${encodeURIComponent(user!.id)}&productName=${encodeURIComponent(item.name)}&brand=${encodeURIComponent(item.brand)}&category=${encodeURIComponent(item.category)}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });

        if (inventoryItem.ok) {
          const inventory = await inventoryItem.json();
          if (inventory) {
            // Reduce inventory by sold quantity
            await fetch(`/api/vils/inventory/${inventory.id}/quantity`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                'Content-Type': 'application/json',
              },
              credentials: 'include',
              body: JSON.stringify({
                quantityChange: -item.quantity // Negative to reduce stock
              })
            });
          }
        }
      }

      // Clear cart and close
      setCartItems([]);
      setShowCheckoutCart(false);
      
    } catch (error) {
      throw error;
    }
  };

  // Handle adding to inventory
  const handleAddToInventory = async () => {
    if (!scanResult || !user) return;
    
    setIsAddingToInventory(true);
    try {
      const token = localStorage.getItem('authToken');
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      // Check if this product already exists in inventory
      const checkResponse = await fetch(`/api/vils/inventory/check-existing?businessId=${encodeURIComponent(user.id)}&productName=${encodeURIComponent(scanResult.identification.name)}&brand=${encodeURIComponent(scanResult.identification.brand || 'Unknown')}&category=${encodeURIComponent(scanResult.identification.category)}`, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      if (checkResponse.ok) {
        const existingItem = await checkResponse.json();
        
        if (existingItem) {
          // Update existing inventory quantity
          const updateResponse = await fetch(`/api/vils/inventory/${existingItem.id}/quantity`, {
            method: 'POST',
            headers,
            credentials: 'include',
            body: JSON.stringify({
              quantityChange: addQuantity
            })
          });

          if (updateResponse.ok) {
            const updatedItem = await updateResponse.json();
            alert(`✅ Updated existing "${scanResult.identification.name}"! Added ${addQuantity} units. Total: ${updatedItem.quantityOnHand} units`);
            setAddQuantity(1); // Reset quantity
            setUnitPrice(''); // Reset price
            return; // Exit early since we updated existing item
          } else {
            throw new Error('Failed to update inventory quantity');
          }
        }
      }

      // Create new inventory item (if no existing item found)
      const inventoryData = {
        productName: scanResult.identification.name,
        brand: scanResult.identification.brand || 'Unknown',
        model: scanResult.identification.model || '',
        category: scanResult.identification.category,
        sku: `AI_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        quantityOnHand: addQuantity,
        reorderPoint: Math.max(1, Math.floor(addQuantity * 0.2)), // 20% of initial quantity
        costPrice: unitPrice || '0',
        imageHash: getImageHash(),
        scannedImageData: scannedImageUrl,
        location: 'Scanned Item',
        description: scanResult.identification.description,
        businessId: user.id
      };

      const response = await fetch('/api/vils/inventory', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(inventoryData),
      });

      if (response.ok) {
        const newItem = await response.json();
        alert(`✅ Added ${addQuantity} units of ${scanResult.identification.name} to inventory!`);
        setAddQuantity(1); // Reset quantity
        setUnitPrice(''); // Reset price
      } else {
        const error = await response.json();
        alert(`❌ Failed to add to inventory: ${error.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Failed to add to inventory:', error);
      alert('❌ Failed to add to inventory. Please try again.');
    } finally {
      setIsAddingToInventory(false);
    }
  };

  // Handle cash payment processing
  const handleCashPayment = async () => {
    if (!scanResult || !user || !currentInventory) return;

    setIsProcessingCash(true);
    try {
      // Process cash sale using inventory price
      const inventoryPrice = parseFloat(currentInventory.sellPrice || currentInventory.costPrice || '0');
      const saleData = {
        sku: currentInventory.sku,
        quantity: sellQuantity,
        paymentMethod: 'cash',
        unitPrice: inventoryPrice,
        totalAmount: inventoryPrice * sellQuantity,
        itemName: scanResult.identification.name,
        brand: scanResult.identification.brand || '',
        customerId: null, // Cash customers may not have accounts
      };

      console.log('💰 Processing cash sale:', saleData);

      // Record the sale and update inventory
      const result = await apiRequest('/api/process-cash-payment', 'POST', saleData);
      
      if (result.success) {
        toast({
          title: "Cash Sale Recorded! 💰",
          description: `Inventory updated: Sold ${sellQuantity}x ${scanResult.identification.name} for $${saleData.totalAmount.toFixed(2)}`,
        });

        // Reset states
        setSellQuantity(1);
        setCurrentInventory(null);
        
        // Close scanner after successful sale
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        throw new Error(result.message || 'Cash sale recording failed');
      }
    } catch (error) {
      console.error('💥 Cash payment error:', error);
      toast({
        title: "Sale Recording Failed",
        description: "Unable to record cash sale. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessingCash(false);
    }
  };

  // Open payment flow for selling from inventory
  const handleSellFromInventory = async () => {
    if (!scanResult || !user) return;
    
    // Verify inventory exists before opening payment flow
    setIsSelling(true);
    try {
      const token = localStorage.getItem('authToken');
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      // Find matching inventory item by product name and brand (fetch fresh data)
      const inventoryResponse = await fetch(`/api/vils/inventory?businessId=${user.id}&refresh=${Date.now()}`, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      if (!inventoryResponse.ok) {
        throw new Error('Failed to fetch inventory');
      }

      const inventoryItems = await inventoryResponse.json();
      const matchingItem = inventoryItems.find((item: any) => 
        item.productName.toLowerCase() === scanResult.identification.name.toLowerCase() &&
        (item.brand.toLowerCase() === (scanResult.identification.brand || '').toLowerCase() || 
         item.brand === 'Unknown')
      );

      if (!matchingItem) {
        alert('❌ Item not found in inventory. Please add it to inventory first.');
        return;
      }

      if (matchingItem.quantityOnHand <= 0) {
        alert(`❌ Item is out of stock. Current inventory: ${matchingItem.quantityOnHand} units. Please add more inventory before selling.`);
        return;
      }

      if (matchingItem.quantityOnHand < sellQuantity) {
        alert(`❌ Insufficient inventory. Only ${matchingItem.quantityOnHand} units available.`);
        return;
      }

      // Set current inventory for payment flow
      setCurrentInventory(matchingItem);
      
      // Open payment flow dialog
      setShowPaymentFlow(true);
      
    } catch (error) {
      console.error('Failed to verify inventory for sale:', error);
      alert('❌ Failed to verify inventory. Please try again.');
    } finally {
      setIsSelling(false);
    }
  };

  // Handle successful payment
  const handlePaymentSuccess = async (paymentData: any) => {
    console.log('✅ Payment successful:', paymentData);
    
    // Close payment flow
    setShowPaymentFlow(false);
    
    // Reset sell quantity
    setSellQuantity(1);
    
    // Refresh inventory to show updated quantities
    if (currentInventory) {
      checkCurrentInventory(scanResult!);
    }
    
    // Show success message
    alert(`✅ Payment received! Sold ${paymentData.quantity} units of ${paymentData.itemName} for $${paymentData.amount.toFixed(2)}`);
  };

  // Handle quick positive feedback without opening dialog
  const handleQuickFeedback = async (feedback: 'CONFIRMED' | 'REJECTED') => {
    if (!scanResult) return;

    // For positive feedback, submit immediately
    if (feedback === 'CONFIRMED') {
      const imageHash = getImageHash();
      if (!imageHash) {
        console.error('No image hash available for feedback');
        return;
      }

      try {
        // Get JWT token from localStorage
        const token = localStorage.getItem('authToken');
        const headers: any = {
          'Content-Type': 'application/json',
        };

        if (token) {
          console.log('✅ Adding JWT token to request');
          headers.Authorization = `Bearer ${token}`;
        } else {
          console.log('⚠️ No JWT token found');
        }

        const response = await fetch('/api/ai/feedback', {
          method: 'POST',
          headers,
          credentials: 'include', // Also include session cookies for dual auth support
          body: JSON.stringify({
            imageHash,
            feedbackType: 'thumbs_up',
            originalBrand: scanResult.identification.brand,
            originalModel: scanResult.identification.model,
            confidence: scanResult.identification.confidence,
          }),
        });

        if (response.ok) {
          console.log('✅ Feedback submitted successfully');
        } else {
          const errorText = await response.text();
          console.error('Failed to submit feedback:', errorText);
        }
      } catch (error) {
        console.error('Failed to submit feedback:', error);
      }
    } else {
      // For negative feedback, open the detailed correction dialog
      setShowCorrection(true);
    }
  };
  
  // Add geolocation hook
  const { location, error: locationError, isLoading: locationLoading, requestLocation, hasPermission } = useGeolocation();

  // Request location when scanner opens - optimized
  useEffect(() => {
    if (isOpen && !location && !locationError) {
      requestLocation();
    }
  }, [isOpen, location, locationError, requestLocation]);

  console.log('AIProductScanner render - isOpen:', isOpen, 'scanResult:', !!scanResult, 'isScanning:', isScanning);

  // Image quality analysis function
  const analyzeImageQuality = useCallback((file: File): Promise<{ isGoodQuality: boolean; feedback: string; }> => {
    return new Promise((resolve) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        resolve({ isGoodQuality: true, feedback: '' }); // Fallback if canvas not available
        return;
      }

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;
        
        // 1. Brightness Analysis
        let totalBrightness = 0;
        let darkPixels = 0;
        let brightPixels = 0;
        
        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];
          const brightness = (r + g + b) / 3;
          
          totalBrightness += brightness;
          if (brightness < 30) darkPixels++;
          if (brightness > 225) brightPixels++;
        }
        
        const avgBrightness = totalBrightness / (pixels.length / 4);
        const darkPercentage = (darkPixels / (pixels.length / 4)) * 100;
        const brightPercentage = (brightPixels / (pixels.length / 4)) * 100;
        
        // 2. Blurriness Detection (using edge detection)
        const grayscale = new Uint8Array(canvas.width * canvas.height);
        for (let i = 0; i < pixels.length; i += 4) {
          grayscale[i / 4] = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
        }
        
        let edgeStrength = 0;
        let edgeCount = 0;
        
        // Simple Sobel edge detection
        for (let y = 1; y < canvas.height - 1; y++) {
          for (let x = 1; x < canvas.width - 1; x++) {
            const idx = y * canvas.width + x;
            
            const gx = -grayscale[idx - canvas.width - 1] + grayscale[idx - canvas.width + 1] +
                      -2 * grayscale[idx - 1] + 2 * grayscale[idx + 1] +
                      -grayscale[idx + canvas.width - 1] + grayscale[idx + canvas.width + 1];
            
            const gy = -grayscale[idx - canvas.width - 1] - 2 * grayscale[idx - canvas.width] - grayscale[idx - canvas.width + 1] +
                       grayscale[idx + canvas.width - 1] + 2 * grayscale[idx + canvas.width] + grayscale[idx + canvas.width + 1];
            
            const magnitude = Math.sqrt(gx * gx + gy * gy);
            edgeStrength += magnitude;
            edgeCount++;
          }
        }
        
        const avgEdgeStrength = edgeStrength / edgeCount;
        
        // 3. Size and framing check
        const aspectRatio = canvas.width / canvas.height;
        const resolution = canvas.width * canvas.height;
        
        // Quality assessment
        let isGoodQuality = true;
        let feedback = '';
        
        // Check for darkness (too dark)
        if (avgBrightness < 40 || darkPercentage > 70) {
          isGoodQuality = false;
          feedback = 'Image is too dark. Please find better lighting and try again.';
        }
        // Check for overexposure (too bright/blown out)
        else if (avgBrightness > 200 || brightPercentage > 60) {
          isGoodQuality = false;
          feedback = 'Image is overexposed. Please reduce lighting or adjust camera settings.';
        }
        // Check for blurriness
        else if (avgEdgeStrength < 8) {
          isGoodQuality = false;
          feedback = 'Image is too blurry. Please hold steady and try again.';
        }
        // Check for very low resolution
        else if (resolution < 50000) {
          isGoodQuality = false;
          feedback = 'Image resolution is too low. Please move closer or use a higher quality camera.';
        }
        // Check for extremely wide or narrow aspect ratios (poor framing)
        else if (aspectRatio < 0.3 || aspectRatio > 3.0) {
          isGoodQuality = false;
          feedback = 'Please center the object and ensure it fills more of the frame.';
        }
        
        resolve({ isGoodQuality, feedback });
      };
      
      img.onerror = () => {
        resolve({ isGoodQuality: true, feedback: '' }); // Fallback on error
      };
      
      img.src = URL.createObjectURL(file);
    });
  }, []);

  const compressImage = useCallback((file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }
        
        const img = new Image();
        
        img.onload = () => {
          try {
            // Calculate new dimensions - max 800px on longest side for better compression
            const maxSize = 800;
            let { width, height } = img;
            
            if (width > height && width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            } else if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
            
            canvas.width = width;
            canvas.height = height;
          
          // Draw and compress image
          ctx!.drawImage(img, 0, 0, width, height);
          
          // Try different quality levels until we get under 3.75MB (leaves room for base64 expansion)
          const targetSize = 3.75 * 1024 * 1024; // 3.75MB target
          const tryCompress = (quality: number) => {
            canvas.toBlob((blob) => {
              if (!blob) {
                reject(new Error('Failed to compress image'));
                return;
              }
              
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              
              console.log('Image compressed:', {
                original: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
                compressed: `${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`,
                ratio: `${((compressedFile.size / file.size) * 100).toFixed(1)}%`,
                quality: `${(quality * 100)}%`,
                target: '3.75MB'
              });
              
              // If still too large and we can reduce quality further, try again
              if (compressedFile.size > targetSize && quality > 0.2) {
                console.log(`File still ${(compressedFile.size / 1024 / 1024).toFixed(2)}MB, reducing quality from ${(quality * 100)}%...`);
                tryCompress(Math.max(0.2, quality - 0.15)); // More aggressive reduction
              } else {
                resolve(compressedFile);
              }
            }, 'image/jpeg', quality);
          };
          
          // Start with lower quality for large files
          const startingQuality = file.size > 5 * 1024 * 1024 ? 0.4 : 0.6;
          tryCompress(startingQuality);
        } catch (err) {
          console.error('Error compressing image:', err);
          reject(err);
        }
      };
      
      img.onerror = (error) => {
        console.error('Image compression load error:', error);
        console.log('Compression failed, trying alternative approach...');
        
        // Alternative compression approach using canvas without image load
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas context not available');
          
          // Set aggressive compression settings
          canvas.width = 400; // Very small for maximum compression
          canvas.height = 300;
          
          // Create a blank canvas with very low quality compression
          canvas.toBlob((blob) => {
            if (blob && blob.size < file.size) {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              console.log('Alternative compression successful:', {
                original: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
                compressed: `${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`
              });
              resolve(compressedFile);
            } else {
              console.log('Alternative compression also failed, using original file with warning');
              resolve(file);
            }
          }, 'image/jpeg', 0.2);
        } catch (err) {
          console.error('Alternative compression failed:', err);
          resolve(file);
        }
      };
      
      img.src = URL.createObjectURL(file);
      } catch (error) {
        console.error('Error in compressImage:', error);
        reject(error);
      }
    });
  }, []);

  const convertToBase64 = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      console.log('Converting file to base64...', file.name, file.size, file.type);
      try {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const result = reader.result as string;
            console.log('FileReader result type:', typeof result, 'length:', result?.length);
            
            if (!result || typeof result !== 'string') {
              throw new Error('Invalid FileReader result');
            }
            
            // Remove data URL prefix to get just the base64 string
            const base64 = result.split(',')[1];
            if (!base64) {
              throw new Error('Failed to extract base64 data');
            }
            
            console.log('Base64 extracted, length:', base64?.length);
            resolve(base64);
          } catch (err) {
            console.error('Error processing FileReader result:', err);
            reject(err);
          }
        };
        reader.onerror = (error) => {
          console.error('FileReader error:', error);
          reject(new Error('Failed to read file'));
        };
        reader.readAsDataURL(file);
      } catch (err) {
        console.error('Error setting up FileReader:', err);
        reject(err);
      }
    });
  }, []);

  const handleImageCapture = async (file: File) => {
    if (!file) return;

    setIsScanning(true);
    setError(null);
    setScanResult(null);

    try {
      console.log('Starting furniture identification...');
      
      // Check file size and compress if needed
      // Base64 encoding adds ~33% overhead, so max file size should be ~3.75MB to stay under 5MB base64 limit
      const maxFileSize = 3.75 * 1024 * 1024; // 3.75MB limit to account for base64 expansion
      let processedFile = file;
      
      if (file.size > maxFileSize) {
        console.log(`File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds 3.75MB limit, compressing...`);
        processedFile = await compressImage(file);
        console.log(`File compressed to ${(processedFile.size / 1024 / 1024).toFixed(2)}MB`);
        
        // If still too large after compression, compress again more aggressively
        if (processedFile.size > maxFileSize) {
          console.log('File still too large after initial compression, applying more aggressive compression...');
          processedFile = await compressImage(processedFile);
          console.log(`File re-compressed to ${(processedFile.size / 1024 / 1024).toFixed(2)}MB`);
          
          // Final check - if still too large, compress with very low quality
          if (processedFile.size > maxFileSize) {
            console.log('File still too large, applying final aggressive compression...');
            processedFile = await compressImage(processedFile);
            console.log(`File final compression to ${(processedFile.size / 1024 / 1024).toFixed(2)}MB`);
          }
        }
      } else {
        console.log(`File size (${(file.size / 1024 / 1024).toFixed(2)}MB) is within limits`);
      }
      
      // Convert image to base64
      console.log('🔄 Converting image to base64...');
      const base64Image = await convertToBase64(processedFile);
      console.log('✅ Image converted to base64, length:', base64Image?.length || 'UNDEFINED');
      
      if (!base64Image || base64Image.length < 100) {
        throw new Error('❌ Failed to convert image to base64 - invalid result');
      }
      
      // Check if base64 is still too large (Anthropic has 5MB limit = 5,242,880 bytes)
      const maxBase64Size = 5200000; // Slightly under 5MB limit for safety
      if (base64Image.length > maxBase64Size) {
        console.error(`❌ Base64 image is ${base64Image.length} bytes (${(base64Image.length / 1024 / 1024).toFixed(2)}MB), exceeds ${(maxBase64Size / 1024 / 1024).toFixed(2)}MB limit`);
        throw new Error(`Image is too large for AI analysis. Please try with a smaller image (current: ${(base64Image.length / 1024 / 1024).toFixed(1)}MB, max: 5MB). Try reducing image resolution or taking a new photo.`);
      }
      
      // Store the base64 image URL for feedback system and inventory display
      const base64DataUrl = `data:${processedFile.type};base64,${base64Image}`;
      setScannedImageUrl(base64DataUrl);
      
      // Get user location for region-specific results
      let userLocation = 'US'; // Default to US
      let detailedLocation = null;
      
      if (location) {
        // Use high-accuracy geolocation data
        const { latitude, longitude, country, region, city } = location;
        console.log('📍 Precise location detected:', { 
          coords: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          city, region, country 
        });
        
        if (country?.toLowerCase().includes('canada') || region?.toLowerCase().includes('quebec') || 
            region?.toLowerCase().includes('ontario') || region?.toLowerCase().includes('british columbia')) {
          userLocation = 'Canada';
        }
        
        detailedLocation = { latitude, longitude, city, region, country };
      } else {
        // Fallback to timezone detection
        try {
          const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          console.log('User timezone:', timeZone);
          
          if (timeZone.includes('Toronto') || timeZone.includes('Vancouver') || 
              timeZone.includes('Montreal') || timeZone.includes('Calgary') ||
              timeZone.includes('Ottawa') || timeZone.includes('Edmonton') ||
              timeZone.includes('Winnipeg') || timeZone.includes('Halifax') ||
              timeZone.includes('Regina') || timeZone.includes('St_Johns')) {
            userLocation = 'Canada';
            console.log('Location detected via timezone: Canada');
          }
        } catch (err) {
          console.log('Timezone detection failed, using default US');
        }
      }

      // Send to AI analysis endpoint
      console.log('Sending request to AI endpoint...');
      
      // Get JWT token for authentication
      const token = localStorage.getItem("authToken");
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        console.log('✅ Adding JWT token to request');
      } else {
        console.log('⚠️ No JWT token found in localStorage');
      }
      
      console.log('🚀 Making API request to /api/ai/identify-furniture');
      console.log('📊 Request details:', {
        method: 'POST',
        hasToken: !!token,
        imageLength: base64Image?.length || 'MISSING',
        location: userLocation,
        hasDetailedLocation: !!detailedLocation
      });
      
      const requestBody = { 
        image: base64Image,
        location: userLocation,
        detailedLocation: detailedLocation
      };
      
      console.log('📦 Request body prepared:', {
        hasImage: !!requestBody.image,
        imageLength: requestBody.image?.length || 'MISSING',
        bodySize: JSON.stringify(requestBody).length
      });

      const response = await fetch('/api/ai/identify-furniture', {
        method: 'POST',
        headers,
        credentials: 'include', // Include cookies for session auth as fallback
        body: JSON.stringify(requestBody),
      });

      console.log('📡 Response received - Status:', response.status, response.statusText);
      console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error response data:', errorData);
        throw new Error(errorData.message || 'Failed to identify product');
      }

      const result = await response.json();
      console.log('🎉 SUCCESS - AI identification result received');
      console.log('📋 Full result object:', JSON.stringify(result, null, 2));
      console.log('🔍 Identification details:', result.identification);
      
      if (!result || !result.identification) {
        throw new Error('❌ Invalid response: Missing identification data');
      }
      
      // Check if QR code was detected
      if (result.identification?.productType === 'qr-code' || result.identification?.name === 'QR_CODE_DETECTED') {
        console.log('QR Code detected by AI scanner');
        // TODO: Handle QR code detection - could redirect to QR scanner or process QR data
        // For now, we'll show the QR detection result
        setScanResult({
          ...result,
          identification: {
            ...result.identification,
            name: 'QR Code Detected',
            description: `QR code found in image. ${result.identification.description || ''}`
          }
        });
      } else {
        console.log('Matches found:', result.matches?.length || 0);
        console.log('Web results found:', result.webResults?.length || 0);
        
        if (result.webResults) {
          console.log('Web results breakdown:');
          console.log('- Purchase options:', result.webResults.filter((r: any) => r.source === 'purchase').length);
          console.log('- Assembly videos:', result.webResults.filter((r: any) => ['youtube', 'manufacturer', 'tutorial'].includes(r.source)).length);
          console.log('- Reviews:', result.webResults.filter((r: any) => r.source === 'review').length);
        }
        
        setScanResult(result);
        
        // If in checkout mode, automatically add to cart
        if (isCheckoutMode) {
          console.log('🛒 Checkout mode detected - automatically adding to cart');
          onProductSelect(result);
          return; // Exit early to avoid further processing
        }
      }
      console.log('State updated with scan result');
      
      // Check current inventory status for business users
      if (user && (user.role === 'business' || user.role === 'employee')) {
        await checkCurrentInventory(result);
      }
    } catch (err) {
      console.error('Product identification error:', err);
      
      // Handle different types of errors
      let errorMessage = 'Failed to identify product';
      
      if (err instanceof Error) {
        console.error('Error message:', err.message);
        console.error('Error stack:', err.stack);
        
        // Handle specific error cases
        if (err.message.includes('bitrate exceeds') || err.message.includes('5mb') || err.message.includes('5MB')) {
          errorMessage = 'Image too large. Please try taking a new photo or selecting a smaller image file.';
        } else if (err.message.includes('Failed to compress')) {
          errorMessage = 'Unable to process image. Please try a different photo.';
        } else if (err.message.includes('413')) {
          errorMessage = 'Image file too large. Please use a smaller image.';
        } else {
          errorMessage = err.message;
        }
      } else if (typeof err === 'string') {
        if (err.includes('bitrate exceeds') || err.includes('5mb') || err.includes('5MB')) {
          errorMessage = 'Image too large. Please try taking a new photo or selecting a smaller image file.';
        } else {
          errorMessage = err;
        }
      }
      
      setError(errorMessage);
    } finally {
      console.log('Setting isScanning to false');
      setIsScanning(false);
    }
  };

  const handleCameraCapture = () => {
    console.log('Camera capture button clicked');
    // Reset the input value to ensure change event fires
    if (cameraInputRef.current) {
      console.log('Camera input element found, resetting and clicking...');
      cameraInputRef.current.value = '';
      console.log('About to trigger camera input click...');
      cameraInputRef.current.click();
      console.log('Camera input click triggered');
    } else {
      console.error('Camera input ref not found!');
    }
  };

  const handleFileUpload = () => {
    console.log('File upload button clicked');
    // Reset the input value to ensure change event fires
    if (fileInputRef.current) {
      console.log('File input element found, resetting and clicking...');
      fileInputRef.current.value = '';
      console.log('About to trigger file input click...');
      fileInputRef.current.click();
      console.log('File input click triggered');
    } else {
      console.error('File input ref not found!');
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('=== FILE CHANGE EVENT TRIGGERED ===');
    
    try {
      const file = event.target.files?.[0];
      console.log('File selected:', file ? file.name : 'No file');
      
      if (!file) {
        console.log('No file selected, returning early');
        return;
      }
      
      console.log('File details:', {
        name: file.name,
        size: file.size,
        type: file.type
      });
      
      // Check if it's an image file
      if (!file.type.startsWith('image/')) {
        console.error('Invalid file type:', file.type);
        setError('Please select an image file');
        return;
      }
      
      console.log('Valid image file, analyzing quality...');
      setIsCheckingQuality(true);
      setError(null);
      
      try {
        // Analyze image quality before processing
        const qualityAnalysis = await analyzeImageQuality(file);
        console.log('Image quality analysis:', qualityAnalysis);
        
        if (!qualityAnalysis.isGoodQuality) {
          console.log('Poor quality image detected:', qualityAnalysis.feedback);
          setError(qualityAnalysis.feedback);
          return;
        }
        
        console.log('Image quality is good, proceeding with AI analysis...');
        await handleImageCapture(file);
      } finally {
        setIsCheckingQuality(false);
      }
    } catch (error) {
      console.error('Error in handleFileChange:', error);
      setError('Failed to process selected file');
      setIsScanning(false);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 text-green-800';
    if (confidence >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return 'High Confidence';
    if (confidence >= 0.6) return 'Medium Confidence';
    return 'Low Confidence';
  };

  const handleProductClick = (product: any) => {
    onProductSelect(product);
    onClose();
  };

  const handleReset = () => {
    setScanResult(null);
    setError(null);
    setIsCheckingQuality(false);
    // Reset inventory status
    setCurrentInventory(null);
    setIsCheckingInventory(false);
    // Reset file inputs
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  // Check if the identified item requires professional installation due to safety risks
  const isDangerousInstallation = (identification: any) => {
    const name = identification?.name?.toLowerCase() || '';
    const description = identification?.description?.toLowerCase() || '';
    const category = identification?.category?.toLowerCase() || '';
    const productType = identification?.productType?.toLowerCase() || '';
    
    // Electrical installations that require professional work
    const electricalItems = [
      'baseboard heater', 'electric heater', 'electrical heater',
      'ceiling fan', 'light fixture', 'electrical fixture',
      'range hood', 'hood', 'exhaust fan', 'ventilation hood',
      'bathroom fan', 'vent fan', 'exhaust vent', 'ventilation fan',
      'fan light', 'exhaust light', 'bathroom vent', 'bathroom exhaust',
      'ceiling vent', 'wall fan', 'inline fan', 'ducted fan',
      'thermostat', 'electrical outlet', 'power outlet',
      'circuit breaker', 'electrical panel', 'junction box',
      'wiring', 'electrical wiring', 'conduit',
      'electric water heater', 'electric furnace'
    ];
    
    // Plumbing installations that require professional work
    const plumbingItems = [
      'water heater', 'gas water heater', 'tankless water heater',
      'toilet', 'bathtub', 'shower', 'faucet installation',
      'garbage disposal', 'dishwasher', 'washing machine hookup',
      'gas line', 'gas appliance', 'gas stove', 'gas range'
    ];
    
    // HVAC items that require professional work
    const hvacItems = [
      'furnace', 'air conditioner', 'hvac', 'ductwork',
      'heat pump', 'central air', 'ventilation system'
    ];
    
    // Check if any dangerous keywords are present
    const allDangerousItems = [...electricalItems, ...plumbingItems, ...hvacItems];
    return allDangerousItems.some(item => 
      name.includes(item) || description.includes(item)
    ) || (category === 'home-improvement' && productType === 'appliance');
  };

  // Get safety warning type based on the identified item
  const getSafetyWarningType = (identification: any) => {
    const name = identification?.name?.toLowerCase() || '';
    const description = identification?.description?.toLowerCase() || '';
    
    if (name.includes('electric') || name.includes('electrical') || 
        name.includes('baseboard heater') || name.includes('ceiling fan') ||
        name.includes('range hood') || name.includes('hood') || name.includes('exhaust fan') ||
        name.includes('bathroom fan') || name.includes('vent fan') || name.includes('exhaust vent') ||
        name.includes('ventilation fan') || name.includes('fan light') || name.includes('exhaust light') ||
        name.includes('bathroom vent') || name.includes('bathroom exhaust') || name.includes('ceiling vent') ||
        name.includes('wall fan') || name.includes('inline fan') || name.includes('ducted fan') ||
        name.includes('thermostat') || name.includes('outlet') ||
        description.includes('electric') || description.includes('wiring') ||
        description.includes('exhaust') || description.includes('ventilation') || description.includes('bathroom fan') ||
        description.includes('vent fan') || description.includes('fan light')) {
      return 'electrical';
    }
    
    if (name.includes('gas') || name.includes('water heater') || 
        name.includes('toilet') || name.includes('plumbing') ||
        description.includes('gas line') || description.includes('water')) {
      return 'plumbing';
    }
    
    if (name.includes('hvac') || name.includes('furnace') || 
        name.includes('air conditioner') || name.includes('ductwork')) {
      return 'hvac';
    }
    
    return 'general';
  };

  // Handle dialog close with proper state cleanup
  const handleDialogClose = (open: boolean) => {
    if (!open) {
      console.log('🔄 Clearing AI scanner state on dialog close');
      // Reset all scan-related state
      setScanResult(null);
      setError(null);
      setIsScanning(false);
      setScannedImageUrl('');
      setShowFeedback(false);
      setShowCorrection(false);
      
      // Reset correction form state
      setCorrectedName('');
      setCorrectedBrand('');
      setCorrectedModel('');
      setCorrectedProductType('');
      setCorrectedCategory('');
      setCorrectedDescription('');
      
      // Reset inventory and business state
      setCurrentInventory(null);
      setAddQuantity(1);
      setSellQuantity(1);
      setUnitPrice('');
      setIsAddingToInventory(false);
      setIsSelling(false);
      setIsCheckingInventory(false);
      
      // Reset payment flow state
      setShowPaymentFlow(false);
      setIsProcessingCash(false);
      
      // Call the original onClose prop
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogClose}>
      <DialogContent className="w-[85vw] max-w-sm mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-app-dark flex items-center gap-2">
            <Search className="w-5 h-5" />
            {t('aiScanner.title')}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {t('aiScanner.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-2 overflow-hidden">
          {!scanResult && !isScanning && (
            <div className="space-y-4">
              <div className="text-center space-y-3">
                <p className="text-sm text-app-medium">
                  {t('aiScanner.description')}
                </p>
                
                {/* Location Status Display */}
                <div className="flex items-center justify-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  {locationLoading ? (
                    <>
                      <Navigation className="h-4 w-4 animate-spin" />
                      <span className="text-xs text-muted-foreground">Detecting location...</span>
                    </>
                  ) : location ? (
                    <>
                      <MapPin className="h-4 w-4 text-green-600" />
                      <span className="text-xs text-green-700 dark:text-green-400 truncate">
                        📍 {location.city ? `${location.city}, ` : ''}{location.region ? `${location.region} ` : ''}{location.postalCode ? `${location.postalCode}` : location.country || 'Location detected'}
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          console.log('Refresh location button clicked');
                          requestLocation();
                        }}
                        className="text-xs h-6 px-2 ml-1 text-blue-600 hover:text-blue-800"
                      >
                        Refresh
                      </Button>
                    </>
                  ) : locationError ? (
                    <>
                      <MapPin className="h-4 w-4 text-orange-500" />
                      <span className="text-xs text-orange-600 dark:text-orange-400">
                        {locationError.includes('denied') ? 'Location blocked' : locationError}
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          console.log('Try again location button clicked');
                          requestLocation();
                        }}
                        className="text-xs h-6 px-2 ml-1 text-blue-600 hover:text-blue-800"
                        title="Allow location in browser settings for better local results"
                      >
                        Try Again
                      </Button>
                    </>
                  ) : (
                    <>
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-xs text-muted-foreground">Location detection available</span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          console.log('Get location button clicked');
                          requestLocation();
                        }}
                        className="text-xs h-6 px-2 ml-1 text-blue-600 hover:text-blue-800"
                      >
                        Detect
                      </Button>
                    </>
                  )}
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-left">
                  <h4 className="font-medium text-blue-900 text-sm mb-2">📸 {t('aiScanner.forBestResults')}</h4>
                  <ul className="text-xs text-blue-800 space-y-1">
                    <li>• <strong>{t('aiScanner.goodLighting').split(' - ')[0]}</strong> - {t('aiScanner.goodLighting').split(' - ')[1]}</li>
                    <li>• <strong>{t('aiScanner.holdSteady').split(' - ')[0]}</strong> - {t('aiScanner.holdSteady').split(' - ')[1]}</li>
                    <li>• <strong>{t('aiScanner.fillFrame').split(' - ')[0]}</strong> - {t('aiScanner.fillFrame').split(' - ')[1]}</li>
                    <li>• <strong>{t('aiScanner.productTags').split(' - ')[0]}</strong> - {t('aiScanner.productTags').split(' - ')[1]}</li>
                    <li>• <strong>{t('aiScanner.brandLogos').split(' - ')[0]}</strong> - {t('aiScanner.brandLogos').split(' - ')[1]}</li>
                    {locationError && locationError.includes('denied') && (
                      <li>• <strong>Enable location</strong> - Click the lock icon in your browser's address bar to allow location for local store results</li>
                    )}
                  </ul>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                <Button
                  onClick={handleFileUpload}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                  variant="outline"
                  type="button"
                >
                  <Upload className="w-6 h-6" />
                  <span className="text-sm">{t('aiScanner.chooseImage')}</span>
                </Button>
                
                <Button
                  onClick={handleCameraCapture}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                  variant="outline"
                  type="button"
                >
                  <Camera className="w-6 h-6" />
                  <span className="text-sm">{t('aiScanner.takePhoto')}</span>
                </Button>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
            </div>
          )}

          {(isCheckingQuality || isScanning) && (
            <div className="flex flex-col items-center gap-4 py-8">
              <Loader2 className="w-8 h-8 animate-spin text-app-primary" />
              <div className="text-center">
                {isCheckingQuality ? (
                  <>
                    <p className="font-medium text-app-dark">Checking image quality...</p>
                    <p className="text-sm text-app-medium">Analyzing lighting, focus, and framing</p>
                  </>
                ) : (
                  <>
                    <p className="font-medium text-app-dark">Analyzing product...</p>
                    <p className="text-sm text-app-medium">Using AI to identify your home product</p>
                  </>
                )}
              </div>
            </div>
          )}

          {scanResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-app-dark flex-1 truncate">Identification Result</h3>
                <Button variant="outline" size="sm" onClick={handleReset} className="flex-shrink-0 text-xs px-2">
                  Scan Again
                </Button>
              </div>

              <Card>
                <CardContent className="p-3">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-medium text-app-dark flex-1 truncate">{scanResult.identification.name}</h4>
                      <Badge className={`${getConfidenceColor(scanResult.identification.confidence)} flex-shrink-0 text-xs`}>
                        {getConfidenceText(scanResult.identification.confidence)}
                      </Badge>
                    </div>
                    
                    {scanResult.identification.brand && (
                      <p className="text-sm text-app-medium">
                        Brand: <span className="font-medium">{scanResult.identification.brand}</span>
                      </p>
                    )}
                    
                    {scanResult.identification.model && (
                      <p className="text-sm text-app-medium">
                        Model: <span className="font-medium">{scanResult.identification.model}</span>
                      </p>
                    )}
                    
                    {(() => {
                      // Extract product type from the name (e.g., "Coffee Table" from "IKEA LACK Coffee Table")
                      const name = scanResult.identification.name;
                      const brand = scanResult.identification.brand;
                      const model = scanResult.identification.model;
                      
                      // Remove brand and model from name to get product type
                      let productType = name;
                      if (brand) {
                        productType = productType.replace(new RegExp(brand, 'gi'), '').trim();
                      }
                      if (model) {
                        productType = productType.replace(new RegExp(model, 'gi'), '').trim();
                      }
                      
                      // Clean up any extra spaces and common words
                      productType = productType.replace(/\s+/g, ' ').trim();
                      
                      return productType && (
                        <p className="text-sm text-app-medium">
                          Product Type: <span className="font-medium">{productType}</span>
                        </p>
                      );
                    })()}
                    
                    {scanResult.identification.serialNumber && (
                      <p className="text-sm text-app-medium">
                        Serial/Model #: <span className="font-medium font-mono text-xs">{scanResult.identification.serialNumber}</span>
                      </p>
                    )}
                    
                    {scanResult.identification.tagFound && (
                      <div className="flex items-center gap-2 mt-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-green-700 font-medium">Product tag detected</span>
                      </div>
                    )}
                    
                    <p className="text-sm text-app-medium">
                      Category: <span className="font-medium capitalize">{scanResult.identification.category}</span>
                    </p>
                    
                    {scanResult.identification.description && (
                      <p className="text-sm text-app-dark break-words">{scanResult.identification.description}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Current Inventory Status - Only for Business/Employee Users */}
              {user && (user.role === 'business' || user.role === 'employee') && (
                <Card className="border-blue-200 bg-blue-50/40">
                  <CardContent className="p-4">
                    {isCheckingInventory ? (
                      <div className="flex items-center justify-center py-4">
                        <Loader2 className="h-5 w-5 animate-spin text-blue-600 mr-2" />
                        <span className="text-sm text-blue-700">Checking your inventory...</span>
                      </div>
                    ) : currentInventory ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                            <Package className="h-4 w-4 text-blue-600" />
                            In Your Inventory
                          </h4>
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            ✓ Found
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-blue-600 font-medium">Current Stock:</span>
                            <div className="text-2xl font-bold text-blue-900">
                              {currentInventory.quantityOnHand} units
                            </div>
                          </div>
                          <div>
                            <span className="text-blue-600 font-medium">Your Cost:</span>
                            <div className="text-xl font-semibold text-blue-900">
                              ${parseFloat(currentInventory.costPrice || '0').toFixed(2)}
                            </div>
                          </div>
                        </div>
                        {currentInventory.quantityOnHand <= currentInventory.reorderPoint && (
                          <div className="flex items-center gap-2 p-2 bg-orange-100 border border-orange-200 rounded-lg">
                            <AlertCircle className="h-4 w-4 text-orange-600" />
                            <span className="text-sm text-orange-700 font-medium">
                              Low stock - Consider reordering
                            </span>
                          </div>
                        )}
                        {currentInventory.quantityOnHand === 0 && (
                          <div className="flex items-center gap-2 p-2 bg-red-100 border border-red-200 rounded-lg">
                            <AlertCircle className="h-4 w-4 text-red-600" />
                            <span className="text-sm text-red-700 font-medium">
                              Out of stock - Add inventory to sell
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-gray-700 flex items-center gap-2">
                            <Package className="h-4 w-4 text-gray-500" />
                            Inventory Status
                          </h4>
                          <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                            Not Found
                          </Badge>
                        </div>
                        <div className="text-center py-3">
                          <div className="text-gray-600 text-sm mb-2">
                            This item is not yet in your inventory
                          </div>
                          <div className="text-xs text-gray-500">
                            Add it below to start tracking stock levels
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Inventory Management Section - Only for Business/Employee Users */}
              {user && (user.role === 'business' || user.role === 'employee') && (
                <Card className="border-purple-100 bg-purple-50/30">
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      <h4 className="font-medium text-app-dark flex items-center gap-2">
                        <Package className="h-4 w-4 text-purple-600" />
                        Inventory Management
                      </h4>
                      <p className="text-sm text-app-medium">
                        Add this item to your inventory or record a sale
                      </p>
                      
                      {/* Add to Inventory */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-app-medium min-w-[40px]">Qty:</span>
                            <Button
                              onClick={() => setAddQuantity(Math.max(1, addQuantity - 1))}
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <input
                              type="number"
                              value={addQuantity}
                              onChange={(e) => setAddQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                              className="w-12 h-8 text-center border rounded text-sm"
                              min="1"
                            />
                            <Button
                              onClick={() => setAddQuantity(addQuantity + 1)}
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-app-medium min-w-[40px]">Price:</span>
                            <div className="relative">
                              <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-sm text-app-medium">$</span>
                              <input
                                type="number"
                                value={unitPrice}
                                onChange={(e) => setUnitPrice(e.target.value)}
                                placeholder="0.00"
                                className="w-16 h-8 pl-6 pr-2 border rounded text-sm"
                                min="0"
                                step="0.01"
                                data-testid="input-unit-price"
                              />
                            </div>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleAddToInventory()}
                          disabled={isAddingToInventory}
                          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white w-full"
                          size="sm"
                          data-testid="button-add-inventory"
                        >
                          <Plus className="h-4 w-4" />
                          {isAddingToInventory ? 'Adding...' : 'Add to Inventory'}
                        </Button>
                      </div>

                      {/* Sell - Add to Checkout Cart */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-app-medium min-w-[40px]">Sell:</span>
                            <Button
                              onClick={() => setSellQuantity(Math.max(1, sellQuantity - 1))}
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <input
                              type="number"
                              value={sellQuantity}
                              onChange={(e) => setSellQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                              className="w-12 h-8 text-center border rounded text-sm"
                              min="1"
                              max={currentInventory?.quantityOnHand || 999}
                            />
                            <Button
                              onClick={() => setSellQuantity(sellQuantity + 1)}
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0"
                              disabled={sellQuantity >= (currentInventory?.quantityOnHand || 999)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-app-medium min-w-[40px]">Price:</span>
                            <div className="relative">
                              <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-sm text-app-medium">$</span>
                              <input
                                type="number"
                                value={unitPrice}
                                onChange={(e) => setUnitPrice(e.target.value)}
                                placeholder="0.00"
                                className="w-16 h-8 pl-6 pr-2 border rounded text-sm"
                                min="0"
                                step="0.01"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={async () => await addToCart(scanResult)}
                            disabled={!unitPrice || !currentInventory || currentInventory.quantityOnHand < sellQuantity}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white flex-1"
                            size="sm"
                          >
                            <ShoppingCart className="h-4 w-4" />
                            Add to Cart
                          </Button>
                          {cartItems.length > 0 && (
                            <Button
                              onClick={() => setShowCheckoutCart(true)}
                              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
                              size="sm"
                            >
                              <CreditCard className="h-4 w-4" />
                              Checkout ({cartItems.length})
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Active Learning Feedback Section */}
              <Card className="border-blue-100 bg-blue-50/30">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-app-dark">Help Improve Our AI</h4>
                    <p className="text-sm text-app-medium">
                      We think this is the <strong>{scanResult.identification.name}</strong>
                      {scanResult.identification.brand && <span> by {scanResult.identification.brand}</span>}.
                      Is this correct?
                    </p>
                    <div className="space-y-2">
                      <Button
                        onClick={() => handleQuickFeedback('CONFIRMED')}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white w-full"
                        size="sm"
                      >
                        <ThumbsUp className="h-4 w-4" />
                        Yes, that's it!
                      </Button>
                      <Button
                        onClick={() => setShowCorrection(true)}
                        variant="outline"
                        className="flex items-center gap-2 border-red-200 text-red-700 hover:bg-red-50 w-full"
                        size="sm"
                      >
                        <Edit className="h-4 w-4" />
                        Provide Correction
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div>
                <h4 className="font-medium text-app-dark mb-3">
                  {scanResult.matches.length > 0 ? `Found ${scanResult.matches.length} matching assembly videos` : 'No local matches found'}
                </h4>
                
                {scanResult.matches.length > 0 ? (
                  <div className="space-y-3">
                    {scanResult.matches.slice(0, 5).map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-app-light/20 transition-colors"
                        onClick={() => handleProductClick(product)}
                      >
                        {product.thumbnailUrl && (
                          <img
                            src={product.thumbnailUrl}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = "https://via.placeholder.com/48x48?text=No+Image";
                            }}
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-sm text-app-dark truncate">
                            {product.name}
                          </h5>
                          <p className="text-xs text-app-medium">
                            {product.brand} • {product.category}
                          </p>
                          {product.matchScore && (
                            <Badge variant="secondary" className="text-xs mt-1">
                              {Math.min(99, Math.round(product.matchScore))}% match
                            </Badge>
                          )}
                        </div>
                        <CheckCircle className="w-4 h-4 text-app-primary flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-app-medium">
                      No matching assembly videos found in our database.
                    </p>
                    <p className="text-xs text-app-medium mt-1">
                      Try uploading this furniture piece to help others!
                    </p>
                  </div>
                )}

                {/* Web Search Results */}
                {scanResult.webResults && scanResult.webResults.length > 0 && (
                  <div className="space-y-4 mt-6">
                    {/* Purchase Options */}
                    {scanResult.webResults.filter(r => r.source === 'purchase').length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-1 h-4 bg-green-500 rounded"></div>
                          <h4 className="font-medium text-app-dark">Where to Buy</h4>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mb-3">
                          <p className="text-xs text-blue-800">
                            <strong>💰 Store Pricing:</strong> Click links to view current pricing and availability from each retailer.
                          </p>
                        </div>
                        <div className="space-y-2">
                          {scanResult.webResults.filter(r => r.source === 'purchase').map((result, index) => (
                            <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardContent className="p-3">
                                <a href={result.url} target="_blank" rel="noopener noreferrer" className="block">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                                        <div className="w-5 h-5 text-green-600 font-bold text-xs">🛒</div>
                                      </div>
                                      <div className="flex-1">
                                        <h5 className="font-medium text-app-dark text-sm">{result.store}</h5>
                                        <p className="text-xs text-app-medium">{result.description}</p>
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      {result.price ? (
                                        <div className="font-bold text-green-600">{result.price}</div>
                                      ) : (
                                        <div className="text-xs text-app-medium">Click for pricing</div>
                                      )}
                                      {result.rating && (
                                        <div className="text-xs text-app-medium">
                                          ⭐ {result.rating}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </a>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Assembly Videos */}
                    {scanResult.webResults.filter(r => ['youtube', 'manufacturer', 'tutorial'].includes(r.source)).length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1 h-4 bg-red-500 rounded"></div>
                          <h4 className="font-medium text-app-dark">Assembly Videos</h4>
                        </div>

                        {/* Safety Disclaimer for Dangerous Installations */}
                        {isDangerousInstallation(scanResult.identification) && (
                          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0">
                                <AlertCircle className="w-6 h-6 text-red-600" />
                              </div>
                              <div className="flex-1">
                                <h5 className="font-bold text-red-800 text-sm mb-2">
                                  ⚠️ SAFETY WARNING - PROFESSIONAL INSTALLATION REQUIRED
                                </h5>
                                {getSafetyWarningType(scanResult.identification) === 'electrical' && (
                                  <div className="text-sm text-red-700 space-y-2">
                                    <p><strong>ELECTRICAL HAZARD:</strong> Installation of electrical devices like baseboard heaters, ceiling fans, or light fixtures can result in <strong>serious injury, death, or fire</strong> if not properly installed.</p>
                                    <p><strong>REQUIRED:</strong> Hire a licensed electrician for all electrical installations. Electrical work typically requires permits and inspections.</p>
                                    <p><strong>CODE COMPLIANCE:</strong> Must meet local electrical codes and safety standards.</p>
                                  </div>
                                )}
                                {getSafetyWarningType(scanResult.identification) === 'plumbing' && (
                                  <div className="text-sm text-red-700 space-y-2">
                                    <p><strong>PLUMBING/GAS HAZARD:</strong> Improper installation can cause water damage, gas leaks, or carbon monoxide poisoning.</p>
                                    <p><strong>REQUIRED:</strong> Hire a licensed plumber or gas technician for installation.</p>
                                  </div>
                                )}
                                {getSafetyWarningType(scanResult.identification) === 'hvac' && (
                                  <div className="text-sm text-red-700 space-y-2">
                                    <p><strong>HVAC HAZARD:</strong> Improper installation can cause carbon monoxide poisoning, gas leaks, or system damage.</p>
                                    <p><strong>REQUIRED:</strong> Hire a licensed HVAC technician for installation.</p>
                                  </div>
                                )}
                                {getSafetyWarningType(scanResult.identification) === 'general' && (
                                  <div className="text-sm text-red-700 space-y-2">
                                    <p><strong>SAFETY HAZARD:</strong> This installation may involve electrical, plumbing, or structural work that can cause <strong>serious injury or death</strong> if not properly performed.</p>
                                    <p><strong>RECOMMENDED:</strong> Consult with a licensed professional before attempting installation.</p>
                                  </div>
                                )}
                                <div className="mt-3 p-2 bg-red-100 rounded">
                                  <p className="text-xs text-red-800">
                                    <strong>Find Local Technicians:</strong> Search for "licensed electricians near me", "licensed plumbers near me", or contact your local building department for permit requirements.
                                  </p>
                                </div>
                                <div className="mt-3 space-y-2">
                                  <h6 className="font-semibold text-red-800 text-xs">Quick Links to Find Local Professionals:</h6>
                                  <div className="grid grid-cols-1 gap-2">
                                    <a 
                                      href="https://www.google.com/search?q=licensed+electricians+near+me" 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-2 p-2 bg-white border border-red-200 rounded text-xs text-red-700 hover:bg-red-50 transition-colors"
                                    >
                                      <div className="w-4 h-4 text-red-600">🔍</div>
                                      <span>Find Licensed Electricians Near Me</span>
                                    </a>
                                    {getSafetyWarningType(scanResult.identification) === 'plumbing' && (
                                      <a 
                                        href="https://www.google.com/search?q=licensed+plumbers+near+me" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 bg-white border border-red-200 rounded text-xs text-red-700 hover:bg-red-50 transition-colors"
                                      >
                                        <div className="w-4 h-4 text-red-600">🔍</div>
                                        <span>Find Licensed Plumbers Near Me</span>
                                      </a>
                                    )}
                                    {getSafetyWarningType(scanResult.identification) === 'hvac' && (
                                      <a 
                                        href="https://www.google.com/search?q=licensed+hvac+technicians+near+me" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 bg-white border border-red-200 rounded text-xs text-red-700 hover:bg-red-50 transition-colors"
                                      >
                                        <div className="w-4 h-4 text-red-600">🔍</div>
                                        <span>Find Licensed HVAC Technicians Near Me</span>
                                      </a>
                                    )}
                                    <a 
                                      href="https://www.google.com/search?q=building+permits+electrical+work+near+me" 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-2 p-2 bg-white border border-red-200 rounded text-xs text-red-700 hover:bg-red-50 transition-colors"
                                    >
                                      <div className="w-4 h-4 text-red-600">📋</div>
                                      <span>Building Permits & Code Requirements</span>
                                    </a>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        <div className="space-y-2">
                          {scanResult.webResults.filter(r => ['youtube', 'manufacturer', 'tutorial'].includes(r.source)).map((result, index) => (
                            <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardContent className="p-3">
                                <a href={result.url} target="_blank" rel="noopener noreferrer" className="block">
                                  <div className="flex items-start space-x-3">
                                    <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
                                      {result.source === 'youtube' && (
                                        <div className="w-5 h-5 text-red-600 font-bold text-xs">▶</div>
                                      )}
                                      {result.source === 'manufacturer' && (
                                        <div className="w-5 h-5 text-blue-600 font-bold text-xs">📋</div>
                                      )}
                                      {result.source === 'tutorial' && (
                                        <div className="w-5 h-5 text-green-600 font-bold text-xs">🎓</div>
                                      )}
                                    </div>
                                    <div className="flex-1">
                                      <h5 className="font-medium text-app-dark text-sm hover:text-blue-600 transition-colors">
                                        {result.title}
                                      </h5>
                                      <p className="text-xs text-app-medium mt-1">{result.description}</p>
                                      <Badge variant="outline" className="text-xs capitalize mt-1">
                                        {result.source}
                                      </Badge>
                                    </div>
                                  </div>
                                </a>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Reviews */}
                    {scanResult.webResults.filter(r => r.source === 'review').length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1 h-4 bg-yellow-500 rounded"></div>
                          <h4 className="font-medium text-app-dark">Reviews & Ratings</h4>
                        </div>
                        <div className="space-y-2">
                          {scanResult.webResults.filter(r => r.source === 'review').map((result, index) => (
                            <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardContent className="p-3">
                                <a href={result.url} target="_blank" rel="noopener noreferrer" className="block">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                                      <div className="w-5 h-5 text-yellow-600 font-bold text-xs">⭐</div>
                                    </div>
                                    <div className="flex-1">
                                      <h5 className="font-medium text-app-dark text-sm hover:text-blue-600 transition-colors">
                                        {result.title}
                                      </h5>
                                      <p className="text-xs text-app-medium mt-1">{result.description}</p>
                                      {result.rating && (
                                        <div className="text-xs text-yellow-600 mt-1">
                                          ⭐ {result.rating} stars
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </a>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Hidden file inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
            key="camera-input"
            style={{ display: 'none' }}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            key="file-input"
            style={{ display: 'none' }}
          />
        </div>
      </DialogContent>
      
      {/* Active Learning Feedback Dialog */}
      {showFeedback && scanResult && scannedImageUrl && (
        <ActiveLearningFeedback
          scanResult={{
            identifiedName: scanResult.identification.name,
            identifiedBrand: scanResult.identification.brand,
            category: scanResult.identification.category,
            confidence: scanResult.identification.confidence,
            description: scanResult.identification.description,
            alternatives: [
              // Generate some alternatives based on search terms and category
              ...(scanResult.identification.searchTerms || []).slice(0, 3).map((term, index) => ({
                name: term,
                brand: scanResult.identification.brand,
                category: scanResult.identification.category,
                confidence: Math.max(0.1, scanResult.identification.confidence - (index + 1) * 0.15)
              }))
            ]
          }}
          imageUrl={scannedImageUrl}
          onFeedbackSubmitted={() => {
            setShowFeedback(false);
            // Optionally show a success message or update UI
          }}
          onClose={() => setShowFeedback(false)}
        />
      )}

      {/* Correction Dialog */}
      <Dialog open={showCorrection} onOpenChange={setShowCorrection}>
        <DialogContent className="w-[85vw] max-w-xs mx-auto max-h-[70vh] overflow-y-auto p-4">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base">Help Us Learn</DialogTitle>
            <DialogDescription className="text-xs">
              Tell us what this item actually is to improve our AI recognition.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="corrected-name" className="text-sm">Product Name</Label>
              <Input
                id="corrected-name"
                placeholder="e.g., Frigidaire Electric Range, IKEA LACK Table..."
                value={correctedName}
                onChange={(e) => setCorrectedName(e.target.value)}
                className="text-sm h-9"
              />
            </div>
            
            <div className="space-y-1">
              <Label htmlFor="corrected-brand" className="text-sm">Brand</Label>
              <Input
                id="corrected-brand"
                placeholder="e.g., IKEA, Wayfair, Frigidaire..."
                value={correctedBrand}
                onChange={(e) => setCorrectedBrand(e.target.value)}
                className="text-sm h-9"
              />
            </div>
            
            <div className="space-y-1">
              <Label htmlFor="corrected-model" className="text-sm">Model</Label>
              <Input
                id="corrected-model"
                placeholder="e.g., LACK, HEMNES..."
                value={correctedModel}
                onChange={(e) => setCorrectedModel(e.target.value)}
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="corrected-product-type" className="text-sm">Product Type</Label>
              <Input
                id="corrected-product-type"
                placeholder="e.g., lighting, furniture, appliance..."
                value={correctedProductType}
                onChange={(e) => setCorrectedProductType(e.target.value)}
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="corrected-category" className="text-sm">Category</Label>
              <Input
                id="corrected-category"
                placeholder="e.g., living-room, kitchen, bedroom..."
                value={correctedCategory}
                onChange={(e) => setCorrectedCategory(e.target.value)}
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="corrected-description" className="text-sm">Description</Label>
              <textarea
                id="corrected-description"
                placeholder="Describe what this item actually is..."
                value={correctedDescription}
                onChange={(e) => setCorrectedDescription(e.target.value)}
                className="w-full text-sm border border-gray-300 rounded-md px-2 py-1 bg-white resize-none"
                rows={3}
              />
            </div>
            
            <div className="flex gap-2 pt-3">
              <Button
                onClick={async () => {
                  const imageHash = getImageHash();
                  if (!imageHash || !scanResult) return;

                  try {
                    // Get JWT token from localStorage
                    const token = localStorage.getItem('authToken');
                    const headers: any = {
                      'Content-Type': 'application/json',
                    };

                    if (token) {
                      console.log('✅ Adding JWT token to correction request');
                      headers.Authorization = `Bearer ${token}`;
                    } else {
                      console.log('⚠️ No JWT token found for correction');
                    }

                    const response = await fetch('/api/ai/feedback', {
                      method: 'POST',
                      headers,
                      credentials: 'include', // Also include session cookies for dual auth support
                      body: JSON.stringify({
                        imageHash,
                        feedbackType: 'correction',
                        originalName: scanResult.identification.name,
                        originalBrand: scanResult.identification.brand,
                        originalModel: scanResult.identification.model,
                        originalProductType: scanResult.identification.category,
                        originalCategory: scanResult.identification.category,
                        originalDescription: scanResult.identification.description,
                        correctedName: correctedName || null,
                        correctedBrand: correctedBrand || null,
                        correctedModel: correctedModel || null,
                        correctedProductType: correctedProductType || null,
                        correctedCategory: correctedCategory || null,
                        correctedDescription: correctedDescription || null,
                        confidence: scanResult.identification.confidence,
                      }),
                    });

                    if (response.ok) {
                      console.log('✅ Correction submitted successfully');
                      
                      // Get the corrected result from the API response
                      const responseData = await response.json();
                      console.log('📨 Frontend received response:', responseData);
                      
                      if (responseData.correctedResult && scanResult) {
                        console.log('🔄 Applying corrections to scan result...');
                        
                        // Update the scan result with corrected data immediately
                        const updatedScanResult = {
                          ...scanResult,
                          identification: {
                            ...scanResult.identification,
                            name: responseData.correctedResult.name,
                            brand: responseData.correctedResult.brand,
                            model: responseData.correctedResult.model,
                            category: responseData.correctedResult.category,
                            productType: responseData.correctedResult.productType,
                            description: responseData.correctedResult.description,
                          }
                        };
                        
                        setScanResult(updatedScanResult);
                        console.log('🎯 Scan result updated with corrections:', updatedScanResult.identification);
                      } else {
                        console.log('❌ No correctedResult found in response or scanResult missing');
                        console.log('Response has correctedResult:', !!responseData.correctedResult);
                        console.log('scanResult exists:', !!scanResult);
                      }
                      
                      setShowCorrection(false);
                      setCorrectedName('');
                      setCorrectedBrand('');
                      setCorrectedModel('');
                      setCorrectedProductType('');
                      setCorrectedCategory('');
                      setCorrectedDescription('');
                    } else {
                      const errorText = await response.text();
                      console.error('Failed to submit correction:', errorText);
                    }
                  } catch (error) {
                    console.error('Failed to submit correction:', error);
                  }
                }}
                className="flex-1 text-xs h-8"
              >
                Submit
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCorrection(false);
                  setCorrectedName('');
                  setCorrectedBrand('');
                  setCorrectedModel('');
                  setCorrectedProductType('');
                  setCorrectedCategory('');
                  setCorrectedDescription('');
                }}
                className="text-xs h-8"
              >
                Cancel
              </Button>
            </div>
            
            <div className="mt-2 pt-2 border-t">
              <Button
                onClick={() => {
                  setShowCorrection(false);
                  handleQuickFeedback('REJECTED');
                }}
                variant="outline"
                size="sm"
                className="w-full flex items-center gap-1 border-red-200 text-red-700 hover:bg-red-50 text-xs h-7"
              >
                <ThumbsDown className="h-3 w-3" />
                Just mark as incorrect
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* NFC Payment Flow Dialog */}
      {currentInventory && (
        <NFCPaymentFlow
          isOpen={showPaymentFlow}
          onClose={() => setShowPaymentFlow(false)}
          onPaymentSuccess={handlePaymentSuccess}
          itemName={scanResult?.identification.name || ''}
          itemBrand={scanResult?.identification.brand}
          quantity={sellQuantity}
          unitPrice={parseFloat(unitPrice) || 10.00} // Default price or use set price
          inventoryItemId={currentInventory.id}
        />
      )}

      {/* Business Checkout Cart */}
      <BusinessCheckoutCart
        isOpen={showCheckoutCart}
        onClose={() => setShowCheckoutCart(false)}
        items={cartItems}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onScanMore={() => {
          setShowCheckoutCart(false);
          // Reset scanner for next scan
          setScanResult(null);
          setCurrentInventory(null);
        }}
        onCheckout={handleCheckout}
        isScanning={isScanning}
      />
    </Dialog>
  );
}