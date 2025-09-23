import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  CreditCard, 
  Smartphone, 
  CheckCircle, 
  ExternalLink, 
  Shield, 
  MapPin, 
  Store,
  Unlink,
  AlertCircle,
  Loader2,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface SquareConnectionStatus {
  connected: boolean;
  merchantId?: string;
  applicationId?: string;
  tokenExpiresAt?: string;
  locationsCount?: number;
  locations?: Array<{
    id: string;
    name: string;
    address: any;
    status: string;
  }>;
  message?: string;
}

export default function SquareIntegration() {
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check for OAuth callback parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const squareSuccess = urlParams.get('square_success');
    const squareError = urlParams.get('square_error');

    if (squareSuccess === 'connected') {
      toast({
        title: "Square Account Connected!",
        description: "Your Square account has been successfully connected. You can now accept NFC payments.",
      });
      // Clean up URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
      // Refresh connection status
      queryClient.invalidateQueries({ queryKey: ['/api/square/connection-status'] });
    }

    if (squareError) {
      const errorMessages: Record<string, string> = {
        'invalid_state': 'Security validation failed. Please try connecting again.',
        'session_expired': 'Your session expired. Please try connecting again.',
        'configuration_error': 'Square integration is not properly configured. Please contact support.',
        'connection_failed': 'Unable to connect to your Square account. Please try again.',
        'callback_failed': 'Connection failed during authorization. Please try again.'
      };

      toast({
        title: "Square Connection Failed",
        description: errorMessages[squareError] || 'An unknown error occurred. Please try again.',
        variant: "destructive",
      });
      // Clean up URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [toast, queryClient]);

  // Fetch Square connection status
  const { data: connectionStatus, isLoading, refetch } = useQuery<SquareConnectionStatus>({
    queryKey: ['/api/square/connection-status'],
    queryFn: () => apiRequest('/api/square/connection-status', 'GET'),
    retry: false,
  });

  // Connect to Square mutation
  const connectMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('/api/square/oauth/authorize', 'POST');
      return response;
    },
    onSuccess: (data) => {
      if (data.authorizationUrl) {
        // Redirect to Square OAuth
        window.location.href = data.authorizationUrl;
      }
    },
    onError: (error: any) => {
      toast({
        title: "Connection Error",
        description: error.message || "Failed to initiate Square connection. Please try again.",
        variant: "destructive",
      });
      setIsConnecting(false);
    },
  });

  // Disconnect from Square mutation
  const disconnectMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('/api/square/disconnect', 'POST');
    },
    onSuccess: () => {
      toast({
        title: "Square Account Disconnected",
        description: "Your Square account has been successfully disconnected.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/square/connection-status'] });
    },
    onError: (error: any) => {
      toast({
        title: "Disconnection Error",
        description: error.message || "Failed to disconnect Square account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleConnect = () => {
    setIsConnecting(true);
    connectMutation.mutate();
  };

  const handleDisconnect = () => {
    disconnectMutation.mutate();
  };

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5" />
            <span>Square NFC Payments</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="ml-2">Checking connection status...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <CreditCard className="w-5 h-5" />
          <span>Square NFC Payments</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            data-testid="button-refresh-square"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </CardTitle>
        <CardDescription>
          Accept in-person payments with Square's contactless payment system. Support for Apple Pay, Google Pay, Samsung Pay, and chip cards.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!connectionStatus?.connected ? (
          <div className="space-y-4">
            <Alert>
              <Smartphone className="w-4 h-4" />
              <AlertDescription>
                Connect your Square account to enable NFC tap-to-pay functionality for your business. Accept contactless payments from customers using their mobile wallets or contactless cards.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <h4 className="font-medium text-sm">Features Include:</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Apple Pay, Google Pay, Samsung Pay support</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Contactless chip and PIN card payments</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Real-time transaction processing</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Transaction history and reporting</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Automatic inventory integration with VILS</span>
                </li>
              </ul>
            </div>

            <Separator />

            <div className="space-y-3">
              <h4 className="font-medium text-sm">Pricing:</h4>
              <p className="text-sm text-muted-foreground">
                2.6% + 15¢ per transaction. No monthly fees or setup costs.
              </p>
            </div>

            <Button 
              onClick={handleConnect}
              disabled={isConnecting || connectMutation.isPending}
              className="w-full"
              data-testid="button-connect-square"
            >
              {isConnecting || connectMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connecting to Square...
                </>
              ) : (
                <>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Connect Square Account
                </>
              )}
            </Button>

            <Alert>
              <Shield className="w-4 h-4" />
              <AlertDescription className="text-xs">
                Your Square credentials are securely encrypted and stored. AssemblrAI never sees your full payment information.
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-600">Connected to Square</span>
              </div>
              <Badge variant="success" data-testid="badge-square-connected">
                Active
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Merchant ID</p>
                <p className="font-mono text-xs break-all" data-testid="text-merchant-id">
                  {connectionStatus.merchantId}
                </p>
              </div>
              {connectionStatus.tokenExpiresAt && (
                <div>
                  <p className="text-muted-foreground">Token Expires</p>
                  <p className="text-xs" data-testid="text-token-expires">
                    {new Date(connectionStatus.tokenExpiresAt).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>

            {connectionStatus.locations && connectionStatus.locations.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm flex items-center space-x-2">
                  <Store className="w-4 h-4" />
                  <span>Connected Locations ({connectionStatus.locationsCount})</span>
                </h4>
                <div className="space-y-2">
                  {connectionStatus.locations.map((location) => (
                    <div key={location.id} className="border rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm" data-testid={`text-location-name-${location.id}`}>
                          {location.name}
                        </p>
                        <Badge 
                          variant={location.status === 'ACTIVE' ? 'default' : 'secondary'}
                          data-testid={`badge-location-status-${location.id}`}
                        >
                          {location.status}
                        </Badge>
                      </div>
                      {location.address && (
                        <div className="flex items-start space-x-2 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          <span data-testid={`text-location-address-${location.id}`}>
                            {[
                              location.address.address_line_1,
                              location.address.locality,
                              location.address.administrative_district_level_1,
                              location.address.postal_code
                            ].filter(Boolean).join(', ')}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            <div className="space-y-3">
              <h4 className="font-medium text-sm">Payment Features</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>NFC Payments</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Digital Wallets</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Chip Cards</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>VILS Integration</span>
                </div>
              </div>
            </div>

            <Button 
              variant="destructive" 
              onClick={handleDisconnect}
              disabled={disconnectMutation.isPending}
              className="w-full"
              data-testid="button-disconnect-square"
            >
              {disconnectMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Disconnecting...
                </>
              ) : (
                <>
                  <Unlink className="w-4 h-4 mr-2" />
                  Disconnect Square Account
                </>
              )}
            </Button>

            <Alert>
              <AlertCircle className="w-4 h-4" />
              <AlertDescription className="text-xs">
                Disconnecting will disable NFC payments and remove access to Square transaction data. This action can be reversed by reconnecting.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
}