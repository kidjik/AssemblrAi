import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, User, Scan, Zap, Crown, Building } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TierSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTierSelect: (tier: 'free' | 'tier1' | 'tier2' | 'tier3') => void;
}

export function TierSelectionModal({ open, onOpenChange, onTierSelect }: TierSelectionModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto p-0" aria-describedby="tier-selection-description">
        <DialogTitle className="sr-only">Choose Your AssemblrAI Plan</DialogTitle>
        <div className="p-6">
          <div id="tier-selection-description" className="sr-only">Choose the perfect AssemblrAI subscription plan</div>
          
          {/* Header */}
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Join AssemblrAI</h2>
            <p className="text-lg text-gray-600 mb-6">Choose your perfect plan</p>
            
            {/* Founder's Offer Banner */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 rounded-xl mb-8 shadow-lg">
              <div className="text-center">
                <h3 className="text-lg font-bold mb-2">🚨 FOUNDER'S PRICING OFFER 🚨</h3>
                <p className="text-sm mb-2">
                  Lock in these prices <span className="font-bold">FOR LIFE</span> as one of our
                </p>
                <p className="text-sm font-bold mb-3">first 500 annual subscribers!</p>
                <p className="text-xs mb-2">
                  Current: $3.99/$7.99/$15.99 → Future: $4.99/$9.99/$19.99
                </p>
                <p className="text-sm font-bold">
                  Your price will NEVER increase as long as you subscribe
                </p>
              </div>
            </div>
          </div>

          {/* Plan Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            
            {/* Free Account */}
            <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-200">
              <CardContent className="p-4">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto">
                    <User className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Free Account</h3>
                    <p className="text-muted-foreground text-sm">
                      Perfect for trying AssemblrAI
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant="secondary" className="text-xs">5 Free AI Scans</Badge>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Product identification</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Assembly video access</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Basic features</span>
                      </div>
                    </div>
                    <div className="text-xl font-bold text-blue-600">
                      Free
                    </div>
                  </div>
                  <Button 
                    className="w-full text-sm"
                    onClick={() => onTierSelect('free')}
                    data-testid="button-select-free"
                  >
                    Get Started Free
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Tier 1 - Most Popular */}
            <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-4 border-purple-300 bg-gradient-to-br from-purple-50 to-purple-100">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-20">
                <Badge className="bg-gradient-to-r from-purple-600 to-purple-700 text-white text-xs font-bold shadow-lg whitespace-nowrap">
                  ✨ MOST POPULAR ✨
                </Badge>
              </div>
              <CardContent className="p-4 pt-8">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center mx-auto">
                    <span className="text-lg">🌟</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1 text-purple-800">Perfect for Most Shoppers</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>50 total scans per month</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Instant AI recognition</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Purchase links to major retailers</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Smart alternatives & dupes</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Assembly videos included</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Exclusive community access</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Start scanning immediately</span>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-purple-600">$3.99<span className="text-sm font-normal">/month</span></div>
                      <p className="text-xs text-gray-600">($38.30/year - 20% savings)</p>
                    </div>
                  </div>
                  <Button 
                    className="w-full text-sm bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold"
                    onClick={() => onTierSelect('tier1')}
                    data-testid="button-select-tier1"
                  >
                    Subscribe Tier 1
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Tier 2 */}
            <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                    <span className="text-lg">⚡</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1 text-blue-800">Power Shopper</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>100 total scans per month</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Everything in Tier 1, plus:</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Enhanced community features</span>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-blue-600">$7.99<span className="text-sm font-normal">/month</span></div>
                      <p className="text-xs text-gray-600">($76.70/year - 20% savings)</p>
                    </div>
                  </div>
                  <Button 
                    className="w-full text-sm bg-blue-600 hover:bg-blue-700 text-white font-bold"
                    onClick={() => onTierSelect('tier2')}
                    data-testid="button-select-tier2"
                  >
                    Subscribe Tier 2
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Tier 3 */}
            <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <span className="text-lg">💼</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1 text-green-800">Professional Designer</h3>
                    <div className="text-xs text-green-700 mb-2 space-y-1">
                      <p>• Perfect for Interior Designers & Decorators</p>
                      <p>• Perfect for Home Stagers & Realtors</p>
                      <p>• Perfect for Set, Event & Retail Design</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Unlimited scans</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Everything in Tier 2, plus:</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Professional portfolio tools</span>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-green-600">$15.99<span className="text-sm font-normal">/month</span></div>
                      <p className="text-xs text-gray-600">($153.50/year - 20% savings)</p>
                    </div>
                  </div>
                  <Button 
                    className="w-full text-sm bg-green-600 hover:bg-green-700 text-white font-bold"
                    onClick={() => onTierSelect('tier3')}
                    data-testid="button-select-tier3"
                  >
                    Subscribe Tier 3
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Business Account (Below the main grid, full width) */}
          <div className="mb-6">
            <Card className="relative overflow-hidden border-2 border-gray-200 bg-gray-50 opacity-60">
              <CardContent className="p-4">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                    <Building className="h-6 w-6 text-gray-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1 text-gray-600">Business Account</h3>
                    <p className="text-muted-foreground text-sm">
                      Full business features
                    </p>
                    <Badge variant="outline" className="text-xs text-orange-600 border-orange-600 mt-2">
                      🚧 Coming Soon
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="flex items-center justify-center space-x-1">
                        <span>• Enterprise tools</span>
                      </div>
                      <div className="flex items-center justify-center space-x-1">
                        <span>• Team management</span>
                      </div>
                      <div className="flex items-center justify-center space-x-1">
                        <span>• Advanced analytics</span>
                      </div>
                    </div>
                    <div className="text-lg font-bold text-gray-500">
                      Contact Us
                    </div>
                  </div>
                  <Button 
                    className="w-full text-sm"
                    disabled
                    variant="outline"
                    data-testid="button-business-coming-soon"
                  >
                    Coming Soon
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Footer */}
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              💡 Save 20% with annual billing on all paid plans
            </p>
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <button className="text-blue-600 hover:underline font-medium" onClick={() => onOpenChange(false)}>
                Sign in
              </button>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}