import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Tag, CheckCircle, X, Percent, Calendar } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';

interface StripeSubscriptionFormProps {
  plan: {
    name: string;
    monthlyPrice: string;
    yearlyPrice: string;
  };
  isYearly: boolean;
  onSuccess?: () => void;
  onDiscountApplied?: (discount: DiscountCode | null) => void;
}

interface DiscountCode {
  id: number;
  code: string;
  name: string;
  description: string;
  type: string; // 'free_trial' | 'percentage' | 'fixed_amount'
  value: string;
  trialDays?: number;
}

export function StripeSubscriptionForm({ plan, isYearly, onSuccess, onDiscountApplied }: StripeSubscriptionFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  // Discount code state
  const [discountCode, setDiscountCode] = useState('');
  const [isValidatingCode, setIsValidatingCode] = useState(false);
  const [validatedDiscount, setValidatedDiscount] = useState<DiscountCode | null>(null);
  const [discountError, setDiscountError] = useState('');

  // Validate discount code
  const validateDiscountCode = async (code: string) => {
    if (!code.trim()) {
      setValidatedDiscount(null);
      setDiscountError('');
      return;
    }

    setIsValidatingCode(true);
    setDiscountError('');

    try {
      const data = await apiRequest('/api/validate-discount-code', 'POST', {
        code: code.trim()
      });

      if (data.valid) {
        setValidatedDiscount(data.discountCode);
        onDiscountApplied?.(data.discountCode);
        toast({
          title: "Discount Applied!",
          description: `${data.discountCode.name} has been applied to your subscription.`,
        });
      } else {
        setValidatedDiscount(null);
        onDiscountApplied?.(null);
        setDiscountError(data.error || 'Invalid discount code');
      }
    } catch (error: any) {
      console.error('Error validating discount code:', error);
      setValidatedDiscount(null);
      setDiscountError(error.message || 'Unable to validate discount code. Please try again.');
    } finally {
      setIsValidatingCode(false);
    }
  };

  // Handle discount code input changes
  const handleDiscountCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value.toUpperCase();
    setDiscountCode(code);
    
    // Clear validation if user empties the field
    if (!code.trim()) {
      setValidatedDiscount(null);
      setDiscountError('');
    }
  };

  // Apply discount code
  const handleApplyDiscount = () => {
    if (discountCode.trim()) {
      validateDiscountCode(discountCode.trim());
    }
  };

  // Remove applied discount
  const handleRemoveDiscount = () => {
    setDiscountCode('');
    setValidatedDiscount(null);
    setDiscountError('');
    onDiscountApplied?.(null);
  };

  // Calculate discounted price
  const getDiscountedPrice = () => {
    if (!validatedDiscount) return null;

    const currentPrice = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
    const priceValue = parseFloat(currentPrice.replace('$', ''));

    if (validatedDiscount.type === 'free_trial') {
      return { 
        discountedPrice: '$0.00', 
        originalPrice: currentPrice,
        trialDays: validatedDiscount.trialDays 
      };
    } else if (validatedDiscount.type === 'percentage') {
      const discountPercent = parseFloat(validatedDiscount.value);
      const discountedPrice = priceValue * (1 - discountPercent / 100);
      return { 
        discountedPrice: `$${discountedPrice.toFixed(2)}`, 
        originalPrice: currentPrice,
        savings: `${discountPercent}% off`
      };
    } else if (validatedDiscount.type === 'fixed_amount') {
      const discountAmount = parseFloat(validatedDiscount.value);
      const discountedPrice = Math.max(0, priceValue - discountAmount);
      return { 
        discountedPrice: `$${discountedPrice.toFixed(2)}`, 
        originalPrice: currentPrice,
        savings: `$${discountAmount.toFixed(2)} off`
      };
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      toast({
        title: "Payment Error",
        description: "Payment system not ready. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/subscription-success`,
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message || "Payment could not be processed",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Subscription Active!",
          description: `Welcome to ${plan.name}! Your subscription is now active.`,
        });
        onSuccess?.();
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const discountedPrice = getDiscountedPrice();

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Plan Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-blue-900">{plan.name}</h3>
          <div className="text-right">
            {discountedPrice ? (
              <div>
                <div className="text-lg font-bold text-green-800">
                  {discountedPrice.discountedPrice}
                  <span className="text-sm font-normal text-green-600">
                    /{isYearly ? 'year' : 'month'}
                  </span>
                </div>
                <div className="text-sm text-gray-500 line-through">
                  {discountedPrice.originalPrice}
                </div>
                {discountedPrice.savings && (
                  <div className="text-xs text-green-600 font-medium">
                    {discountedPrice.savings}
                  </div>
                )}
                {discountedPrice.trialDays && (
                  <div className="text-xs text-green-600 font-medium">
                    {discountedPrice.trialDays} days free trial
                  </div>
                )}
              </div>
            ) : (
              <div className="text-lg font-bold text-blue-800">
                {isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                <span className="text-sm font-normal text-blue-600">
                  /{isYearly ? 'year' : 'month'}
                </span>
              </div>
            )}
          </div>
        </div>
        {isYearly && !validatedDiscount && (
          <p className="text-sm text-blue-700">
            Save 20% with annual billing!
          </p>
        )}
        {validatedDiscount && (
          <div className="flex items-center gap-2 mt-2 p-2 bg-green-100 rounded-md">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-sm text-green-800 font-medium">
              {validatedDiscount.name} applied
            </span>
            <button
              type="button"
              onClick={handleRemoveDiscount}
              className="ml-auto text-green-600 hover:text-green-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Discount Code Section */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Tag className="h-4 w-4 text-gray-600" />
          <Label htmlFor="discount-code" className="text-sm font-medium text-gray-900">
            Discount Code (Optional)
          </Label>
        </div>
        
        {!validatedDiscount ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input
                id="discount-code"
                type="text"
                placeholder="Enter discount code"
                value={discountCode}
                onChange={handleDiscountCodeChange}
                className={discountError ? "border-red-500" : ""}
                disabled={isValidatingCode}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleApplyDiscount}
                disabled={!discountCode.trim() || isValidatingCode}
                className="px-4"
              >
                {isValidatingCode ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Apply'
                )}
              </Button>
            </div>
            {discountError && (
              <p className="text-sm text-red-600">{discountError}</p>
            )}
            <p className="text-xs text-gray-500">
              Have a promo code? Enter it above to apply your discount.
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-md">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-800">
                  Code "{validatedDiscount.code}" applied
                </p>
                <p className="text-xs text-green-600">
                  {validatedDiscount.description}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemoveDiscount}
              className="text-green-600 hover:text-green-800"
            >
              Remove
            </Button>
          </div>
        )}
      </div>

      {/* Payment Details */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-gray-900">Payment Details</h4>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <span>🔒 Secured by</span>
            <span className="font-semibold text-blue-600">Stripe</span>
          </div>
        </div>
        <PaymentElement 
          options={{
            layout: 'tabs'
          }}
        />
      </div>

      {/* Submit Button */}
      <Button 
        type="submit" 
        disabled={!stripe || isLoading} 
        className="w-full"
        data-testid="button-subscribe"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          `Subscribe to ${plan.name}${discountedPrice ? ` for ${discountedPrice.discountedPrice}` : ''}`
        )}
      </Button>

      {/* Legal Text */}
      <div className="text-xs text-gray-600 text-center space-y-1">
        <p>Your subscription will automatically renew. Cancel anytime from your account settings.</p>
        <p className="text-gray-500">
          Payment processed securely by Stripe. Your card details are never stored on our servers.
        </p>
      </div>
    </form>
  );
}