import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface StripeSubscriptionFormProps {
  plan: {
    name: string;
    monthlyPrice: string;
    yearlyPrice: string;
  };
  isYearly: boolean;
  onSuccess?: () => void;
}

export function StripeSubscriptionForm({ plan, isYearly, onSuccess }: StripeSubscriptionFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-blue-900">{plan.name}</h3>
          <div className="text-lg font-bold text-blue-800">
            {isYearly ? plan.yearlyPrice : plan.monthlyPrice}
            <span className="text-sm font-normal text-blue-600">
              /{isYearly ? 'year' : 'month'}
            </span>
          </div>
        </div>
        {isYearly && (
          <p className="text-sm text-blue-700">
            Save 20% with annual billing!
          </p>
        )}
        <p className="text-xs text-blue-600 mt-1">
          * Tax will be calculated at checkout based on your location
        </p>
      </div>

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
          `Subscribe to ${plan.name}`
        )}
      </Button>

      <div className="text-xs text-gray-600 text-center space-y-1">
        <p>Your subscription will automatically renew. Cancel anytime from your account settings.</p>
        <p className="text-gray-500">
          Payment processed securely by Stripe. Your card details are never stored on our servers.
        </p>
      </div>
    </form>
  );
}