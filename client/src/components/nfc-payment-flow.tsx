import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { CreditCard, Smartphone, CheckCircle, Loader2, X, AlertCircle, NfcIcon, DollarSign, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface PaymentFlowProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (paymentData: any) => void;
  itemName: string;
  itemBrand?: string;
  quantity: number;
  unitPrice: number;
  inventoryItemId: number;
}

interface PaymentSettings {
  stripePublicKey: string;
  stripeAccountConnected: boolean;
}

type PaymentStep = 'setup' | 'pricing' | 'processing' | 'nfc-prompt' | 'success' | 'error';

export default function NFCPaymentFlow({ 
  isOpen, 
  onClose, 
  onPaymentSuccess, 
  itemName, 
  itemBrand, 
  quantity, 
  unitPrice: initialUnitPrice, 
  inventoryItemId 
}: PaymentFlowProps) {
  const [currentStep, setCurrentStep] = useState<PaymentStep>('setup');
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings | null>(null);
  const [unitPrice, setUnitPrice] = useState(initialUnitPrice);
  const [customPrice, setCustomPrice] = useState(initialUnitPrice.toString());
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentData, setPaymentData] = useState<any>(null);
  const { toast } = useToast();

  const totalAmount = unitPrice * quantity;

  // Load payment settings when dialog opens
  useEffect(() => {
    if (isOpen) {
      loadPaymentSettings();
    } else {
      // Reset state when dialog closes
      setCurrentStep('setup');
      setError(null);
      setPaymentData(null);
    }
  }, [isOpen]);

  const loadPaymentSettings = async () => {
    try {
      setIsLoadingSettings(true);
      const settings = await apiRequest('/api/user/payment-settings', 'GET');
      setPaymentSettings(settings);
      
      if (settings.stripeAccountConnected) {
        setCurrentStep('pricing');
      } else {
        setCurrentStep('setup');
      }
    } catch (error: any) {
      console.error('Failed to load payment settings:', error);
      setError('Failed to load payment settings. Please configure your Stripe account first.');
      setCurrentStep('error');
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const handlePriceConfirm = () => {
    const price = parseFloat(customPrice);
    if (price <= 0) {
      toast({
        title: "Invalid Price",
        description: "Please enter a valid price greater than $0",
        variant: "destructive"
      });
      return;
    }
    setUnitPrice(price);
    setCurrentStep('processing');
    processPayment(price);
  };

  const processPayment = async (finalUnitPrice: number) => {
    try {
      setIsProcessingPayment(true);
      setError(null);

      const finalAmount = finalUnitPrice * quantity;

      // Create payment intent using business owner's Stripe account
      const paymentResponse = await apiRequest('/api/process-nfc-payment', 'POST', {
        inventoryItemId,
        quantity,
        unitPrice: finalUnitPrice,
        totalAmount: finalAmount,
      });

      if (!paymentResponse.success) {
        throw new Error(paymentResponse.message || 'Payment processing failed');
      }

      // Simulate NFC tap-to-pay process
      setCurrentStep('nfc-prompt');
      
      // Simulate NFC processing delay (2-3 seconds)
      setTimeout(() => {
        const mockPaymentData = {
          paymentId: paymentResponse.paymentId || `pay_${Date.now()}`,
          amount: finalAmount,
          currency: 'USD',
          status: 'succeeded',
          method: 'tap',
          timestamp: new Date().toISOString(),
          itemName,
          itemBrand,
          quantity,
          unitPrice: finalUnitPrice,
          inventoryItemId
        };

        setPaymentData(mockPaymentData);
        setCurrentStep('success');
        
        // Notify parent component of successful payment
        onPaymentSuccess(mockPaymentData);
        
        toast({
          title: "Payment Successful!",
          description: `Received $${finalAmount.toFixed(2)} for ${quantity}x ${itemName}`,
        });
      }, 2500);

    } catch (error: any) {
      console.error('Payment processing error:', error);
      setError(error.message || 'Payment processing failed');
      setCurrentStep('error');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleClose = () => {
    setCurrentStep('setup');
    setError(null);
    setPaymentData(null);
    onClose();
  };

  const renderContent = () => {
    if (isLoadingSettings) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2">Loading payment settings...</span>
        </div>
      );
    }

    switch (currentStep) {
      case 'setup':
        return (
          <div className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Payment processing is not configured. Please set up your Stripe account in the Business Portal first.
              </AlertDescription>
            </Alert>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={() => window.location.href = '/business'}>
                Configure Payments
              </Button>
            </div>
          </div>
        );

      case 'pricing':
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Sale Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>{itemName} {itemBrand && `(${itemBrand})`}</span>
                  <span>{quantity}x</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Unit Price:</span>
                  <span>${unitPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total:</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="customPrice">Adjust Price (Optional)</Label>
              <Input
                id="customPrice"
                type="number"
                step="0.01"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                className="mt-1"
                placeholder="Enter custom price"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Total: ${(parseFloat(customPrice || '0') * quantity).toFixed(2)}
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={handlePriceConfirm} className="flex-1">
                <CreditCard className="w-4 h-4 mr-2" />
                Process Payment
              </Button>
            </div>
          </div>
        );

      case 'processing':
        return (
          <div className="flex flex-col items-center py-8 space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            <h3 className="text-lg font-semibold">Setting up payment...</h3>
            <p className="text-muted-foreground text-center">
              Preparing ${totalAmount.toFixed(2)} transaction
            </p>
          </div>
        );

      case 'nfc-prompt':
        return (
          <div className="flex flex-col items-center py-8 space-y-6">
            <div className="relative">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center animate-pulse">
                <NfcIcon className="w-10 h-10 text-blue-600" />
              </div>
              <div className="absolute -top-1 -right-1">
                <div className="w-6 h-6 bg-blue-500 rounded-full animate-ping"></div>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold">Tap to Pay Ready</h3>
              <p className="text-muted-foreground">
                Ask customer to tap their phone or card
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-4">
                <p className="text-green-800 font-medium">
                  Amount: ${totalAmount.toFixed(2)}
                </p>
                <p className="text-green-600 text-sm">
                  Waiting for customer payment...
                </p>
              </div>
            </div>
          </div>
        );

      case 'success':
        return (
          <div className="flex flex-col items-center py-8 space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold text-green-900">Payment Successful!</h3>
              <p className="text-green-700">
                ${totalAmount.toFixed(2)} received
              </p>
              {paymentData && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                  <div className="text-sm space-y-1">
                    <p><strong>Transaction ID:</strong> {paymentData.paymentId}</p>
                    <p><strong>Item:</strong> {quantity}x {itemName}</p>
                    <p><strong>Method:</strong> NFC Tap</p>
                    <p><strong>Time:</strong> {new Date(paymentData.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
              )}
            </div>
            <Button onClick={handleClose} className="w-full">
              <ShoppingBag className="w-4 h-4 mr-2" />
              Complete Sale
            </Button>
          </div>
        );

      case 'error':
        return (
          <div className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error || 'An error occurred during payment processing'}
              </AlertDescription>
            </Alert>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={() => setCurrentStep('pricing')}>
                Try Again
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <NfcIcon className="w-5 h-5 text-blue-600" />
            NFC Payment
            {currentStep === 'success' && (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Complete
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            {currentStep === 'pricing' && 'Review and confirm the sale details'}
            {currentStep === 'nfc-prompt' && 'Ready to accept customer payment'}
            {currentStep === 'success' && 'Payment processed successfully'}
            {currentStep === 'setup' && 'Payment setup required'}
            {currentStep === 'error' && 'Payment error occurred'}
          </DialogDescription>
        </DialogHeader>
        
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}