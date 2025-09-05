import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface StripeScanPackFormProps {
  packData: {
    name: string;
    scans: number;
  };
  onSuccess?: () => void;
}

export function StripeScanPackForm({ packData, onSuccess }: StripeScanPackFormProps) {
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
          return_url: `${window.location.origin}/purchase-success`,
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
          title: "Purchase Successful!",
          description: `${packData.scans} AI scans have been added to your account.`,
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
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-green-900">{packData.name}</h3>
          <div className="text-lg font-bold text-green-800">
            $1.75
          </div>
        </div>
        <p className="text-sm text-green-700">
          One-time purchase • {packData.scans} AI scans will be added to your account
        </p>
        <p className="text-xs text-green-600 mt-1">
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
        data-testid="button-buy-scanpack"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          `Purchase ${packData.scans} AI Scans`
        )}
      </Button>

      <div className="text-xs text-gray-600 text-center space-y-1">
        <p>One-time payment. Scans will be added to your account immediately.</p>
        <p className="text-gray-500">
          Payment processed securely by Stripe. Your card details are never stored on our servers.
        </p>
      </div>
    </form>
  );
}