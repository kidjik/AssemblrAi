import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Eye, EyeOff, Save, CheckCircle, ExternalLink, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function PaymentSettings() {
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [publicKey, setPublicKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current payment settings
  const { data: paymentSettings, isLoading } = useQuery({
    queryKey: ["/api/user/payment-settings"],
    queryFn: () => apiRequest("/api/user/payment-settings", "GET"),
  });

  // Initialize form with existing data
  React.useEffect(() => {
    if (paymentSettings) {
      setPublicKey(paymentSettings.stripePublicKey || "");
      setSecretKey(paymentSettings.stripeSecretKey || "");
    }
  }, [paymentSettings]);

  // Save payment settings mutation
  const saveSettingsMutation = useMutation({
    mutationFn: async (data: { publicKey: string; secretKey: string }) => {
      return apiRequest("/api/user/payment-settings", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Payment Settings Saved",
        description: "Your Stripe API keys have been securely saved. You can now accept NFC payments!",
      });
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ["/api/user/payment-settings"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error Saving Settings",
        description: error.message || "Failed to save payment settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!publicKey || !secretKey) {
      toast({
        title: "Missing Information",
        description: "Please enter both your Stripe publishable and secret keys.",
        variant: "destructive",
      });
      return;
    }

    if (!publicKey.startsWith("pk_")) {
      toast({
        title: "Invalid Publishable Key",
        description: "Stripe publishable keys must start with 'pk_'",
        variant: "destructive",
      });
      return;
    }

    if (!secretKey.startsWith("sk_")) {
      toast({
        title: "Invalid Secret Key",
        description: "Stripe secret keys must start with 'sk_'",
        variant: "destructive",
      });
      return;
    }

    saveSettingsMutation.mutate({ publicKey, secretKey });
  };

  const isConnected = paymentSettings?.stripeAccountConnected;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          NFC Payment Settings
          {isConnected && (
            <CheckCircle className="w-5 h-5 text-green-500 ml-2" />
          )}
        </CardTitle>
        <CardDescription>
          Connect your Stripe account to enable NFC tap-to-pay functionality for your business
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isConnected && !isEditing ? (
          <Alert>
            <CheckCircle className="h-4 w-4 text-green-500" />
            <AlertDescription>
              <strong>Payment processing is connected!</strong> Your customers can now tap their phones to pay.
              NFC payments will be processed through your Stripe account.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              <strong>Secure Setup:</strong> Your API keys are encrypted and stored securely. 
              Payments go directly to your bank account through Stripe.
            </AlertDescription>
          </Alert>
        )}

        {(!isConnected || isEditing) && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Get Your Stripe API Keys:</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
                <li>Create a Stripe account at <a href="https://dashboard.stripe.com" target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center gap-1">dashboard.stripe.com <ExternalLink className="w-3 h-3" /></a></li>
                <li>Go to <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center gap-1">API Keys <ExternalLink className="w-3 h-3" /></a></li>
                <li>Copy your <strong>Publishable key</strong> (starts with pk_)</li>
                <li>Reveal and copy your <strong>Secret key</strong> (starts with sk_)</li>
              </ol>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="publicKey">Stripe Publishable Key</Label>
                <Input
                  id="publicKey"
                  type="text"
                  placeholder="pk_test_... or pk_live_..."
                  value={publicKey}
                  onChange={(e) => setPublicKey(e.target.value)}
                  className="mt-1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  This key is safe to be public (starts with pk_)
                </p>
              </div>

              <div>
                <Label htmlFor="secretKey">Stripe Secret Key</Label>
                <div className="relative mt-1">
                  <Input
                    id="secretKey"
                    type={showSecretKey ? "text" : "password"}
                    placeholder="sk_test_... or sk_live_..."
                    value={secretKey}
                    onChange={(e) => setSecretKey(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecretKey(!showSecretKey)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showSecretKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Keep this key secret and secure (starts with sk_)
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={handleSave} 
                disabled={saveSettingsMutation.isPending}
                className="flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saveSettingsMutation.isPending ? "Saving..." : "Save API Keys"}
              </Button>
              {isEditing && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsEditing(false);
                    setPublicKey(paymentSettings?.stripePublicKey || "");
                    setSecretKey(paymentSettings?.stripeSecretKey || "");
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        )}

        {isConnected && !isEditing && (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">✅ Ready for NFC Payments</h3>
              <p className="text-sm text-green-800">
                Your store can now accept contactless payments. When you scan items in the AI scanner, 
                you'll see a "Sell Item" button to process NFC payments directly.
              </p>
            </div>
            
            <div className="flex justify-between items-center p-3 border rounded-lg">
              <div>
                <p className="font-medium">Stripe Account Connected</p>
                <p className="text-sm text-muted-foreground">
                  Publishable Key: {paymentSettings?.stripePublicKey?.substring(0, 12)}...
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                Update Keys
              </Button>
            </div>
          </div>
        )}

        <div className="text-xs text-muted-foreground space-y-1">
          <p>• Transaction fees: 2.7% + $0.05 per NFC payment</p>
          <p>• Funds deposited directly to your bank account via Stripe</p>
          <p>• Your API keys are encrypted and never shared</p>
        </div>
      </CardContent>
    </Card>
  );
}