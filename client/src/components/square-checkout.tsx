import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { 
  CreditCard, 
  Smartphone, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  DollarSign,
  Receipt,
  RefreshCw,
  X,
  Clock,
  Wifi,
  WifiOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface SquareCheckoutProps {
  onPaymentSuccess?: (payment: any) => void;
  onPaymentError?: (error: any) => void;
  className?: string;
}

interface PaymentRequest {
  amount: number;
  currency: string;
  description?: string;
  customerEmail?: string;
  locationId: string;
}

interface SquareLocation {
  id: string;
  name: string;
  address: any;
  status: string;
}

export default function SquareCheckout({ 
  onPaymentSuccess, 
  onPaymentError, 
  className = "" 
}: SquareCheckoutProps) {
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [customerEmail, setCustomerEmail] = useState<string>("");
  const [selectedLocationId, setSelectedLocationId] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'nfc' | 'manual' | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [paymentStage, setPaymentStage] = useState<'input' | 'processing' | 'waiting' | 'success' | 'error'>('input');
  const [lastTransaction, setLastTransaction] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  
  const nfcTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Get Square locations
  const { data: locationsData, isLoading: locationsLoading } = useQuery<{ locations: SquareLocation[] }>({
    queryKey: ['/api/square/locations'],
    queryFn: () => apiRequest('/api/square/locations', 'GET'),
    retry: false,
  });

  // Auto-select first active location
  useEffect(() => {
    if (locationsData?.locations && !selectedLocationId) {
      const activeLocation = locationsData.locations.find(loc => loc.status === 'ACTIVE');
      if (activeLocation) {
        setSelectedLocationId(activeLocation.id);
      }
    }
  }, [locationsData, selectedLocationId]);

  // Process payment mutation
  const processPaymentMutation = useMutation({
    mutationFn: async (paymentData: PaymentRequest) => {
      return apiRequest('/api/square/process-payment', 'POST', paymentData);
    },
    onSuccess: (data) => {
      setPaymentStage('success');
      setLastTransaction(data);
      setIsProcessing(false);
      
      toast({
        title: "Payment Successful!",
        description: `Payment of $${(paymentData.amount / 100).toFixed(2)} processed successfully.`,
      });
      
      onPaymentSuccess?.(data);
      
      // Reset form after success
      setTimeout(() => {
        resetForm();
      }, 3000);
    },
    onError: (error: any) => {
      setPaymentStage('error');
      setErrorMessage(error.message || 'Payment processing failed');
      setIsProcessing(false);
      
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to process payment. Please try again.",
        variant: "destructive",
      });
      
      onPaymentError?.(error);
    },
  });

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setCustomerEmail("");
    setPaymentMethod(null);
    setPaymentStage('input');
    setLastTransaction(null);
    setErrorMessage("");
    setIsProcessing(false);
    
    if (nfcTimerRef.current) {
      clearTimeout(nfcTimerRef.current);
      nfcTimerRef.current = null;
    }
  };

  const validateForm = (): boolean => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount.",
        variant: "destructive",
      });
      return false;
    }

    if (!selectedLocationId) {
      toast({
        title: "Location Required",
        description: "Please select a location for processing the payment.",
        variant: "destructive",
      });
      return false;
    }

    if (!isOnline) {
      toast({
        title: "Offline Mode",
        description: "Payment processing requires an internet connection. Please check your connection and try again.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleNFCPayment = () => {
    if (!validateForm()) return;
    
    setPaymentMethod('nfc');
    setPaymentStage('waiting');
    setIsProcessing(true);
    
    // Simulate NFC payment timeout (30 seconds)
    nfcTimerRef.current = setTimeout(() => {
      if (paymentStage === 'waiting') {
        setPaymentStage('error');
        setErrorMessage('NFC payment timed out. Please try again.');
        setIsProcessing(false);
        
        toast({
          title: "Payment Timeout",
          description: "No contactless payment detected. Please try again or use manual entry.",
          variant: "destructive",
        });
      }
    }, 30000);

    // In a real implementation, this would integrate with Square's Web Payments SDK
    // For demo purposes, we'll simulate the payment after a short delay
    setTimeout(() => {
      if (paymentStage === 'waiting') {
        processPayment();
      }
    }, 2000);
  };

  const handleManualPayment = () => {
    if (!validateForm()) return;
    
    setPaymentMethod('manual');
    setPaymentStage('processing');
    setIsProcessing(true);
    
    // Simulate manual card entry
    setTimeout(() => {
      processPayment();
    }, 1500);
  };

  const processPayment = () => {
    if (nfcTimerRef.current) {
      clearTimeout(nfcTimerRef.current);
      nfcTimerRef.current = null;
    }

    setPaymentStage('processing');
    
    const paymentData: PaymentRequest = {
      amount: Math.round(parseFloat(amount) * 100), // Convert to cents
      currency: 'USD',
      description: description || `Payment via ${paymentMethod === 'nfc' ? 'NFC' : 'Manual Entry'}`,
      customerEmail: customerEmail || undefined,
      locationId: selectedLocationId,
    };

    processPaymentMutation.mutate(paymentData);
  };

  const handleCancel = () => {
    if (nfcTimerRef.current) {
      clearTimeout(nfcTimerRef.current);
      nfcTimerRef.current = null;
    }
    
    setIsProcessing(false);
    setPaymentStage('input');
    setPaymentMethod(null);
  };

  if (locationsLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span>Loading payment terminal...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!locationsData?.locations || locationsData.locations.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5" />
            <span>Square Checkout</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              No Square locations found. Please connect your Square account first.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5" />
            <span>Square Checkout</span>
          </div>
          <div className="flex items-center space-x-2">
            {isOnline ? (
              <Badge variant="success" className="text-xs" data-testid="badge-online-status">
                <Wifi className="w-3 h-3 mr-1" />
                Online
              </Badge>
            ) : (
              <Badge variant="destructive" className="text-xs" data-testid="badge-offline-status">
                <WifiOff className="w-3 h-3 mr-1" />
                Offline
              </Badge>
            )}
          </div>
        </CardTitle>
        <CardDescription>
          Accept contactless payments with NFC, Apple Pay, Google Pay, and traditional cards.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {paymentStage === 'input' && (
          <div className="space-y-4">
            {/* Location Selection */}
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
                <SelectTrigger data-testid="select-location">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {locationsData.locations.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{location.name}</span>
                        <Badge 
                          variant={location.status === 'ACTIVE' ? 'default' : 'secondary'}
                          className="ml-2"
                        >
                          {location.status}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Payment Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Payment Amount ($)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10"
                  data-testid="input-amount"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Payment description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                data-testid="input-description"
              />
            </div>

            {/* Customer Email */}
            <div className="space-y-2">
              <Label htmlFor="customerEmail">Customer Email (Optional)</Label>
              <Input
                id="customerEmail"
                type="email"
                placeholder="customer@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                data-testid="input-customer-email"
              />
            </div>

            <Separator />

            {/* Payment Method Buttons */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Payment Method</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button
                  onClick={handleNFCPayment}
                  disabled={isProcessing || !isOnline}
                  className="h-20 flex-col space-y-2"
                  data-testid="button-nfc-payment"
                >
                  <Smartphone className="w-6 h-6" />
                  <div className="text-center">
                    <div className="font-medium">Contactless</div>
                    <div className="text-xs opacity-80">NFC / Tap to Pay</div>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  onClick={handleManualPayment}
                  disabled={isProcessing || !isOnline}
                  className="h-20 flex-col space-y-2"
                  data-testid="button-manual-payment"
                >
                  <CreditCard className="w-6 h-6" />
                  <div className="text-center">
                    <div className="font-medium">Card Entry</div>
                    <div className="text-xs opacity-80">Manual Input</div>
                  </div>
                </Button>
              </div>
            </div>

            {!isOnline && (
              <Alert>
                <WifiOff className="w-4 h-4" />
                <AlertDescription>
                  Payment processing is unavailable while offline. Please check your internet connection.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {paymentStage === 'waiting' && (
          <div className="text-center space-y-4 py-8">
            <div className="flex justify-center">
              <div className="relative">
                <Smartphone className="w-16 h-16 text-blue-600 animate-pulse" />
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                  <Wifi className="w-3 h-3 text-white" />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-lg">Waiting for Payment</h3>
              <p className="text-muted-foreground">
                Please tap your card, phone, or smartwatch on the reader
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Timeout in 30 seconds</span>
              </div>
            </div>
            <div className="flex justify-center space-x-2">
              <Button variant="outline" onClick={handleCancel} data-testid="button-cancel-payment">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}

        {paymentStage === 'processing' && (
          <div className="text-center space-y-4 py-8">
            <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-600" />
            <div className="space-y-2">
              <h3 className="font-medium text-lg">Processing Payment</h3>
              <p className="text-muted-foreground">
                Please wait while we process your ${parseFloat(amount).toFixed(2)} payment...
              </p>
            </div>
          </div>
        )}

        {paymentStage === 'success' && lastTransaction && (
          <div className="text-center space-y-4 py-8">
            <CheckCircle className="w-16 h-16 mx-auto text-green-600" />
            <div className="space-y-2">
              <h3 className="font-medium text-lg text-green-600">Payment Successful!</h3>
              <p className="text-muted-foreground">
                Payment of ${(lastTransaction.amount || parseFloat(amount)).toFixed(2)} processed successfully
              </p>
              {lastTransaction.transactionId && (
                <p className="text-xs text-muted-foreground font-mono">
                  Transaction ID: {lastTransaction.transactionId}
                </p>
              )}
            </div>
            <div className="flex justify-center space-x-2">
              <Button onClick={resetForm} data-testid="button-new-payment">
                <Receipt className="w-4 h-4 mr-2" />
                New Payment
              </Button>
            </div>
          </div>
        )}

        {paymentStage === 'error' && (
          <div className="text-center space-y-4 py-8">
            <AlertCircle className="w-16 h-16 mx-auto text-red-600" />
            <div className="space-y-2">
              <h3 className="font-medium text-lg text-red-600">Payment Failed</h3>
              <p className="text-muted-foreground">
                {errorMessage || 'An error occurred while processing the payment'}
              </p>
            </div>
            <div className="flex justify-center space-x-2">
              <Button variant="outline" onClick={resetForm} data-testid="button-try-again">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}