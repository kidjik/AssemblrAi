import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MedianPaymentButton } from '@/components/MedianPaymentButton';
import { useMedianBridge } from '@/hooks/useMedianBridge';
import { useAuth } from '@/hooks/useAuth';
import { Check, Zap, Crown, Star } from 'lucide-react';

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
    monthlyPrice: '$9.99',
    yearlyPrice: '$95.99',
    scans: '50 AI scans/month',
    features: [
      'AI product scanning',
      'QR code scanning',
      'Assembly video access', 
      'Product recommendations',
      'Basic support'
    ]
  },
  {
    id: 'tier2',
    name: 'Tier 2',
    monthlyProductId: 'assemblrai_tier2_monthly',
    yearlyProductId: 'assemblrai_tier2_yearly', 
    monthlyPrice: '$19.99',
    yearlyPrice: '$191.99',
    scans: '100 AI scans/month',
    features: [
      'Everything in Tier 1',
      'Double scan allowance',
      'Priority video processing',
      'Advanced product insights',
      'Email support'
    ],
    popular: true
  },
  {
    id: 'tier3',
    name: 'Tier 3',
    monthlyProductId: 'assemblrai_tier3_monthly',
    yearlyProductId: 'assemblrai_tier3_yearly',
    monthlyPrice: '$39.99',
    yearlyPrice: '$383.99', 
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
    id: 'assemblrai_scan_pack_10',
    title: '10 AI Scans',
    price: '$4.99',
    description: 'Additional scan credits'
  },
  {
    id: 'assemblrai_scan_pack_25',
    title: '25 AI Scans', 
    price: '$9.99',
    description: 'Better value pack'
  },
  {
    id: 'assemblrai_scan_pack_50',
    title: '50 AI Scans',
    price: '$19.99', 
    description: 'Best value pack'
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
  const hasBusinessRole = user?.role && ['manufacturer', 'admin', 'super-admin'].includes(user.role);

  if (hasBusinessRole) {
    return (
      <div className="container-safe py-8">
        <div className="text-center mb-8">
          <Crown className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
          <h1 className="text-2xl font-bold">Business Account</h1>
          <p className="text-gray-600 mt-2">
            Your {user.role} account includes unlimited AI scanning privileges
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-safe py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold mb-2">Choose Your Plan</h1>
        <p className="text-gray-600">
          {isMedianApp 
            ? `Upgrade your AssemblrAI experience on ${deviceInfo?.platform}` 
            : 'Upgrade your AssemblrAI experience'}
        </p>
      </div>

      {/* Billing Toggle */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-md transition-colors ${
              billingCycle === 'monthly'
                ? 'bg-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-4 py-2 rounded-md transition-colors ${
              billingCycle === 'yearly'
                ? 'bg-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Yearly
            <Badge variant="secondary" className="ml-2 text-xs">Save 20%</Badge>
          </button>
        </div>
      </div>

      {/* Subscription Plans */}
      <div className="grid gap-6 mb-12">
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

            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {plan.premium && <Crown className="w-5 h-5 text-purple-500" />}
                    {plan.name}
                  </CardTitle>
                  <CardDescription>{plan.scans}</CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    {billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice}
                  </div>
                  <div className="text-sm text-gray-500">
                    /{billingCycle === 'monthly' ? 'month' : 'year'}
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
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
              />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Scan Add-ons */}
      <div className="border-t pt-8">
        <h2 className="text-xl font-semibold mb-6 text-center">Need Extra Scans?</h2>
        <div className="grid gap-4">
          {scanPacks.map((pack) => (
            <Card key={pack.id}>
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <h3 className="font-semibold">{pack.title}</h3>
                  <p className="text-sm text-gray-600">{pack.description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-lg font-bold">{pack.price}</div>
                  <MedianPaymentButton
                    productId={pack.id}
                    title={pack.title}
                    price={pack.price} 
                    description={pack.description}
                    onPurchaseSuccess={handlePurchaseSuccess}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Platform Info */}
      <div className="text-center mt-8 text-sm text-gray-500">
        {isMedianApp ? (
          <p>Subscriptions managed through {deviceInfo?.platform} App Store</p>
        ) : (
          <p>Secure payments powered by Stripe</p>
        )}
      </div>
    </div>
  );
}