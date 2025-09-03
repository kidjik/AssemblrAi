import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useMedianBridge } from '@/hooks/useMedianBridge';
import { CreditCard, Loader2 } from 'lucide-react';
import { useLocation } from 'wouter';

interface MedianPaymentButtonProps {
  productId: string;
  title: string;
  price: string;
  description: string;
  onPurchaseSuccess?: (purchaseData: any) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Payment button that uses native IAP in mobile apps or redirects to web payment
 * Handles the hybrid payment approach for AssemblrAI subscriptions
 */
export function MedianPaymentButton({
  productId,
  title,
  price,
  description,
  onPurchaseSuccess,
  disabled,
  className
}: MedianPaymentButtonProps) {
  const { isMedianApp, median } = useMedianBridge();
  const { toast } = useToast();
  const [isPurchasing, setIsPurchasing] = useState(false);

  const handlePurchase = async () => {
    if (disabled || isPurchasing) return;

    setIsPurchasing(true);

    try {
      if (isMedianApp && median?.iap) {
        // Native mobile app - use IAP
        const purchaseData = await median.iap.purchase({
          productID: productId
        });
        
        // Handle successful purchase
        onPurchaseSuccess?.(purchaseData);
        
        toast({
          title: "Purchase Successful!",
          description: `${title} activated successfully.`
        });
        
      } else {
        // Web browser - handle business plans and regular plans differently
        const isBusinessPlan = productId.includes('business');
        
        if (isBusinessPlan) {
          // Redirect to business registration with plan pre-selected
          const planType = productId.includes('business_lite') ? 'business-lite' : 'business-tier1';
          window.location.href = `/register?plan=${planType}`;
        } else {
          // Regular plan - show upgrade message
          toast({
            title: "Upgrade Available",
            description: "Please visit our website to manage your subscription.",
          });
          
          // In a real implementation, you'd redirect to Stripe checkout
          console.log('Redirect to web payment for:', productId);
        }
      }
    } catch (error) {
      console.error('Purchase error:', error);
      
      toast({
        title: "Purchase Failed",
        description: isMedianApp 
          ? "Unable to complete purchase. Please try again or check your payment method."
          : "Please try again or contact support.",
        variant: "destructive"
      });
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <Button
      onClick={handlePurchase}
      disabled={disabled || isPurchasing}
      className={className}
      size="lg"
    >
      {isPurchasing ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <CreditCard className="w-4 h-4 mr-2" />
      )}
      
      {isPurchasing ? 'Processing...' : `${title} - ${price}`}
    </Button>
  );
}

/**
 * Global function to handle IAP purchase data
 * This will be called by Median when purchases complete
 */
declare global {
  interface Window {
    median_iap_purchases?: (purchaseData: any) => void;
  }
}

// Set up global IAP callback
if (typeof window !== 'undefined') {
  window.median_iap_purchases = (purchaseData) => {
    console.log('IAP Purchase completed:', purchaseData);
    
    // Here you would typically:
    // 1. Validate the purchase with your backend
    // 2. Update user subscription status
    // 3. Refresh UI to reflect new entitlements
    
    // Example backend call:
    fetch('/api/subscriptions/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(purchaseData)
    }).then(response => {
      if (response.ok) {
        console.log('Purchase validated successfully');
        // Refresh user data or redirect to success page
      }
    }).catch(error => {
      console.error('Purchase validation failed:', error);
    });
  };
}