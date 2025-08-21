import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useMedianBridge } from '@/hooks/useMedianBridge';
import { MedianPaymentButton } from '@/components/MedianPaymentButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, Star, Crown, User, CheckCircle, ArrowLeft } from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  name: string;
  monthlyProductId: string;
  yearlyProductId: string;
  monthlyPrice: string;
  yearlyPrice: string;
  scans: string;
  features: string[];
  popular?: boolean;
  premium?: boolean;
}

const plans: SubscriptionPlan[] = [
  {
    id: 'tier1',
    name: 'Tier 1',
    monthlyProductId: 'assemblrai_tier1_monthly',
    yearlyProductId: 'assemblrai_tier1_yearly',
    monthlyPrice: '$3.99',
    yearlyPrice: '$38.99',
    scans: '50 AI scans/month',
    features: [
      'AI product scanning',
      'QR code scanning',
      'Assembly video access', 
      'Product recommendations',
      'Basic support'
    ],
    popular: true
  },
  {
    id: 'tier2',
    name: 'Tier 2',
    monthlyProductId: 'assemblrai_tier2_monthly',
    yearlyProductId: 'assemblrai_tier2_yearly', 
    monthlyPrice: '$7.99',
    yearlyPrice: '$76.99',
    scans: '100 AI scans/month',
    features: [
      'Everything in Tier 1',
      'Double scan allowance',
      'Priority video processing',
      'Advanced product insights',
      'Email support'
    ]
  },
  {
    id: 'tier3',
    name: 'Tier 3',
    monthlyProductId: 'assemblrai_tier3_monthly',
    yearlyProductId: 'assemblrai_tier3_yearly',
    monthlyPrice: '$15.99',
    yearlyPrice: '$153.99', 
    scans: 'Unlimited AI scans',
    features: [
      'Everything in Tier 2',
      'Unlimited scanning',
      'Exclusive video content',
      'Priority support',
      'Early feature access',
      'API access (coming soon)'
    ],
    premium: true
  }
];

const scanPacks = [
  {
    id: 'assemblrai_scan_pack_25',
    title: '25 AI Scans', 
    price: '$1.75',
    description: 'Additional scan credits - great value'
  }
];

export default function SubscriptionPlans() {
  const { user } = useAuth();
  const { isMedianApp, deviceInfo } = useMedianBridge();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const handlePurchaseSuccess = (purchaseData: any) => {
    console.log('Subscription activated:', purchaseData);
    // Redirect to success page or refresh user data
  };

  // Business roles get unlimited scanning
  const isBusinessRole = user?.role && ['manufacturer', 'admin', 'super-admin'].includes(user.role);

  if (isBusinessRole) {
    return (
      <div className="min-h-screen bg-app-light pb-20">
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-md mx-auto px-4 py-3 flex items-center">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => window.history.back()}
              className="mr-3"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold text-gray-900">Business Account</h1>
          </div>
        </div>
        
        <div className="max-w-md mx-auto px-4 py-6">
          <div className="text-center mb-8">
            <Crown className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
            <h2 className="text-xl font-bold">Business Account</h2>
            <p className="text-gray-600 mt-2">
              Your {user.role} account includes unlimited AI scanning privileges
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-app-light pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => window.history.back()}
            className="mr-3"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-gray-900">Choose Your Plan</h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-3 py-4 space-y-4">
        {/* Current User Status */}
        {user && (
          <div className="bg-white rounded-lg p-3 border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-app-primary/10 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-app-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm truncate">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-gray-600 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Billing Toggle */}
        <div className="flex justify-center mb-4">
          <div className="bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-3 py-2 text-sm rounded-md transition-colors ${
                billingCycle === 'monthly'
                  ? 'bg-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-3 py-2 text-sm rounded-md transition-colors ${
                billingCycle === 'yearly'
                  ? 'bg-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Yearly
              <Badge variant="secondary" className="ml-1 text-xs">Save 20%</Badge>
            </button>
          </div>
        </div>

        {/* Subscription Plans */}
        <div className="space-y-3 mb-6">
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative ${
                plan.popular ? 'border-blue-500 shadow-lg' : ''
              } ${plan.premium ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-blue-50' : ''}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-blue-500">
                  <Star className="w-3 h-3 mr-1" />
                  Most Popular
                </Badge>
              )}
              
              {plan.premium && (
                <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-purple-500">
                  <Crown className="w-3 h-3 mr-1" />
                  Premium
                </Badge>
              )}

              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      {plan.premium && <Crown className="w-4 h-4 text-purple-500" />}
                      {plan.name}
                    </CardTitle>
                    <CardDescription className="text-sm">{plan.scans}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold">
                      {billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice}
                    </div>
                    <div className="text-xs text-gray-500">
                      /{billingCycle === 'monthly' ? 'month' : 'year'}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0 space-y-3">
                <ul className="space-y-1.5">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      <span className="text-xs">{feature}</span>
                    </li>
                  ))}
                </ul>

                <MedianPaymentButton
                  productId={billingCycle === 'monthly' ? plan.monthlyProductId : plan.yearlyProductId}
                  title={`${plan.name} ${billingCycle === 'monthly' ? 'Monthly' : 'Yearly'}`}
                  price={billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice}
                  description={plan.scans}
                  onPurchaseSuccess={handlePurchaseSuccess}
                  className="w-full"
                >
                  Get {plan.name}
                </MedianPaymentButton>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Scan Add-on Packs */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-900 text-center">Need More Scans?</h3>
          {scanPacks.map((pack) => (
            <Card key={pack.id} className="border-dashed border-2 border-gray-300">
              <CardContent className="p-4">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <h4 className="font-medium text-sm">{pack.title}</h4>
                    <p className="text-xs text-gray-600">{pack.description}</p>
                  </div>
                  <div className="text-lg font-bold">{pack.price}</div>
                </div>
                
                <MedianPaymentButton
                  productId={pack.id}
                  title={pack.title}
                  price={pack.price}
                  description={pack.description}
                  onPurchaseSuccess={handlePurchaseSuccess}
                  className="w-full"
                  variant="outline"
                >
                  Buy Scans
                </MedianPaymentButton>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 5 Free Scans Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">
              New users get 5 free AI scans to try AssemblrAI!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}