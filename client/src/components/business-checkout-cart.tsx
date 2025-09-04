import { useState } from 'react';
import { X, Plus, Minus, Trash2, Camera, CreditCard, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import NFCPaymentFlow from './nfc-payment-flow';

interface CartItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  unitPrice: number;
  quantity: number;
  availableStock: number;
  imageUrl?: string;
}

interface BusinessCheckoutCartProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (itemId: string, newQuantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onScanMore: () => void;
  onCheckout: (total: number, items: CartItem[]) => void;
  isScanning?: boolean;
}

export function BusinessCheckoutCart({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onScanMore,
  onCheckout,
  isScanning = false
}: BusinessCheckoutCartProps) {
  const { toast } = useToast();
  const [showPayment, setShowPayment] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const tax = subtotal * 0.13; // 13% tax (adjust based on location)
  const total = subtotal + tax;

  const handleQuantityChange = (itemId: string, change: number) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;

    const newQuantity = item.quantity + change;
    
    if (newQuantity <= 0) {
      onRemoveItem(itemId);
      return;
    }

    if (newQuantity > item.availableStock) {
      toast({
        title: "Insufficient Stock",
        description: `Only ${item.availableStock} units available`,
        variant: "destructive"
      });
      return;
    }

    onUpdateQuantity(itemId, newQuantity);
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please scan items before checkout",
        variant: "destructive"
      });
      return;
    }

    setShowPayment(true);
  };

  const handlePaymentComplete = async (paymentData: any) => {
    setIsProcessing(true);
    try {
      await onCheckout(total, items);
      toast({
        title: "Sale Complete!",
        description: `Transaction processed: $${total.toFixed(2)}`,
      });
      setShowPayment(false);
      onClose();
    } catch (error) {
      toast({
        title: "Transaction Failed",
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Checkout Cart</span>
              <Badge variant="secondary" className="ml-2">
                {items.length} item{items.length !== 1 ? 's' : ''}
              </Badge>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Scan More Button */}
            <Button
              onClick={onScanMore}
              disabled={isScanning}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              size="lg"
            >
              <Camera className="w-4 h-4 mr-2" />
              {isScanning ? 'Scanning...' : 'Scan Another Item'}
            </Button>

            {/* Cart Items */}
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No items in cart</p>
                  <p className="text-sm">Scan items to get started</p>
                </div>
              ) : (
                items.map((item) => (
                  <Card key={item.id} className="border">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0 pr-3">
                          <h4 className="font-medium text-sm truncate">{item.name}</h4>
                          <p className="text-xs text-muted-foreground">{item.brand}</p>
                          <p className="text-xs text-muted-foreground">{item.category}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-medium text-sm">${item.unitPrice.toFixed(2)}</span>
                            <Badge variant="outline" className="text-xs">
                              Stock: {item.availableStock}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end space-y-2">
                          {/* Quantity Controls */}
                          <div className="flex items-center space-x-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleQuantityChange(item.id, -1)}
                              className="h-6 w-6 p-0"
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium">
                              {item.quantity}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleQuantityChange(item.id, 1)}
                              className="h-6 w-6 p-0"
                              disabled={item.quantity >= item.availableStock}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          
                          {/* Remove Button */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onRemoveItem(item.id)}
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                          
                          {/* Line Total */}
                          <span className="font-medium text-sm">
                            ${(item.unitPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Order Summary */}
            {items.length > 0 && (
              <Card className="border-2 border-primary/20">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Tax (13%):</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span>${total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleCheckout}
                    className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white"
                    size="lg"
                    disabled={isProcessing}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Checkout - $${total.toFixed(2)}`
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* NFC Payment Flow */}
      <NFCPaymentFlow
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        onPaymentSuccess={handlePaymentComplete}
        itemName={`${items.length} items`}
        itemBrand="Multiple"
        quantity={items.reduce((sum, item) => sum + item.quantity, 0)}
        unitPrice={total / Math.max(1, items.reduce((sum, item) => sum + item.quantity, 0))}
        inventoryItemId={0}
      />
    </>
  );
}