import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useMedianBridge } from '@/hooks/useMedianBridge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, Star, Crown, User, CheckCircle, ArrowLeft } from 'lucide-react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { StripeSubscriptionForm } from '@/components/stripe-subscription-form';
import { StripeScanPackForm } from '@/components/stripe-scanpack-form';
import { apiRequest } from '@/lib/queryClient';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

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
  business?: boolean;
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
      'Early feature access'
    ],
    premium: true
  }
];

const businessPlans: SubscriptionPlan[] = [
  {
    id: 'business_lite',
    name: 'Tier 1 Lite Business',
    monthlyProductId: 'assemblrai_business_lite_monthly',
    yearlyProductId: 'assemblrai_business_lite_yearly',
    monthlyPrice: '$10.99',
    yearlyPrice: '$105.48',
    scans: 'Unlimited AI scans',
    features: [
      'Up to 5 employees with unlimited scans',
      'Up to 100 inventory items in VILS',
      'Full VILS inventory management',
      'NFC payment processing',
      'Sales tracking & analytics',
      'AI analytics (1 per week)',
      'Business dashboard',
      'Email support',
      'QR code generation'
    ],
    popular: true,
    business: true
  },
  {
    id: 'business_tier1',
    name: 'Tier 1 - Small Business',
    monthlyProductId: 'assemblrai_business_tier1_monthly',
    yearlyProductId: 'assemblrai_business_tier1_yearly',
    monthlyPrice: '$19.99',
    yearlyPrice: '$191.99',
    scans: 'Unlimited AI scans',
    features: [
      'Unlimited AI Product Scanning',
      'VILS Inventory Management Dashboard',
      'Mobile & AI PC System Integration',
      'Sales Analytics & Reporting',
      'AI analytics (7 per week)',
      'Employee Management (Up to 10)',
      'Priority Customer Support'
    ],
    business: true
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
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [creatingPlanId, setCreatingPlanId] = useState<string | null>(null);
  // Scan pack purchase states
  const [purchasingPackId, setPurchasingPackId] = useState<string | null>(null);
  const [scanPackSecret, setScanPackSecret] = useState<string | null>(null);
  const [scanPackData, setScanPackData] = useState<{ name: string; scans: number } | null>(null);
  // Discount code state
  const [appliedDiscount, setAppliedDiscount] = useState<any>(null);

  const handlePurchaseSuccess = (purchaseData: any) => {
    console.log('Subscription activated:', purchaseData);
    // Redirect to success page or refresh user data
  };

  const handleScanPackPurchase = async (pack: { id: string; title: string; price: string; description: string }) => {
    if (!user) {
      window.location.href = '/register';
      return;
    }

    setPurchasingPackId(pack.id);

    try {
      const response = await apiRequest('/api/purchase-scan-pack', 'POST', {
        packId: pack.id
      });

      if (response.clientSecret) {
        setScanPackSecret(response.clientSecret);
        setScanPackData({ name: response.packName, scans: response.scans });
      } else {
        throw new Error('No client secret received');
      }
    } catch (error) {
      console.error('Failed to create scan pack purchase:', error);
      setPurchasingPackId(null);
    }
  };

  const handleScanPackSuccess = () => {
    setScanPackSecret(null);
    setScanPackData(null);
    setPurchasingPackId(null);
    // Optionally refresh user data or show success message
  };

  const handleStripeSubscribe = async (plan: SubscriptionPlan) => {
    console.log('handleStripeSubscribe called with plan:', plan);
    console.log('User authenticated:', !!user);
    
    if (!user) {
      // Redirect non-authenticated users to registration with plan pre-selected
      if (plan.business) {
        const planType = plan.id === 'business_lite' ? 'business-lite' : 'business-tier1';
        const redirectUrl = `/register?plan=${planType}`;
        console.log('Redirecting to:', redirectUrl);
        window.location.href = redirectUrl;
      } else {
        // For regular plans, redirect to general registration
        const redirectUrl = `/register?plan=${plan.id}`;
        console.log('Redirecting to:', redirectUrl);
        window.location.href = redirectUrl;
      }
      return;
    }

    setSelectedPlan(plan);
    setCreatingPlanId(plan.id);

    try {
      const response = await apiRequest('/api/get-or-create-subscription', 'POST', {
        planId: plan.id,
        billing: billingCycle
      });
      
      setClientSecret(response.clientSecret);
    } catch (error) {
      console.error('Failed to create subscription:', error);
      
      // Check if this is an authentication error
      if (error instanceof Error && (error.message.includes('401') || error.message.includes('Authentication required'))) {
        // Redirect to login for authentication errors
        const redirectUrl = `/register?plan=${plan.id}`;
        console.log('Authentication required - redirecting to:', redirectUrl);
        window.location.href = redirectUrl;
        return;
      }
      
      // Show error message for other errors
      alert('Failed to start subscription process. Please try again or contact support.');
      setSelectedPlan(null);
    } finally {
      setCreatingPlanId(null);
    }
  };

  const handleSubscriptionSuccess = () => {
    setSelectedPlan(null);
    setClientSecret(null);
    // Refresh user data or redirect to success page
    window.location.reload();
  };

  const handleBackToPlans = () => {
    setSelectedPlan(null);
    setClientSecret(null);
    setAppliedDiscount(null);
  };

  const handleDiscountApplied = (discount: any) => {
    setAppliedDiscount(discount);
    
    // If a discount is applied/removed after the payment intent is created, 
    // we need to recreate the payment intent with the new discount
    if (selectedPlan && (discount || appliedDiscount)) {
      recreatePaymentIntentWithDiscount(selectedPlan, discount);
    }
  };

  const recreatePaymentIntentWithDiscount = async (plan: SubscriptionPlan, discount: any) => {
    try {
      setCreatingPlanId(plan.id);
      
      const requestData: any = {
        planId: plan.id,
        billing: billingCycle
      };
      
      if (discount) {
        requestData.discountCode = discount.code;
      }
      
      const response = await apiRequest('/api/get-or-create-subscription', 'POST', requestData);
      setClientSecret(response.clientSecret);
    } catch (error) {
      console.error('Failed to recreate subscription with discount:', error);
      
      // Check if this is an authentication error
      if (error instanceof Error && (error.message.includes('401') || error.message.includes('Authentication required'))) {
        // Redirect to login for authentication errors
        const redirectUrl = `/register?plan=${plan.id}`;
        console.log('Authentication required - redirecting to:', redirectUrl);
        window.location.href = redirectUrl;
        return;
      }
      
      // Show error message for other errors
      alert('Failed to apply discount. Please try again or contact support.');
    } finally {
      setCreatingPlanId(null);
    }
  };

  // Business roles get access to business plans
  const isBusinessRole = user?.role && ['business', 'manufacturer', 'admin', 'super_admin'].includes(user.role);
  
  // Choose which plans to show based on user role
  const plansToShow = isBusinessRole ? businessPlans : plans;

  // Show Stripe checkout form if we have a selected plan and client secret
  if (selectedPlan && clientSecret && stripePromise) {
    return (
      <div className="min-h-screen bg-app-light pb-20">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-md mx-auto px-4 py-3 flex items-center">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleBackToPlans}
              className="mr-3"
              data-testid="button-back-to-plans"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold text-gray-900">Complete Subscription</h1>
          </div>
        </div>

        <div className="max-w-md mx-auto px-4 py-6">
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <StripeSubscriptionForm
              plan={selectedPlan}
              isYearly={billingCycle === 'yearly'}
              onSuccess={handleSubscriptionSuccess}
              onDiscountApplied={handleDiscountApplied}
            />
          </Elements>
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
          <h1 className="text-lg font-semibold text-gray-900">
            {isBusinessRole ? 'Business Plans' : 'Choose Your Plan'}
          </h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-3 py-4 space-y-4">
        {/* Current User Status */}
        {user && (
          <div className="bg-white rounded-lg p-3 border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-app-primary/10 rounded-full flex items-center justify-center">
                {isBusinessRole ? <Crown className="w-4 h-4 text-yellow-500" /> : <User className="w-4 h-4 text-app-primary" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm truncate">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-gray-600 truncate">{user.email}</p>
                {isBusinessRole && (
                  <p className="text-xs text-yellow-600 font-medium">Business Account</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Business Account Info */}
        {isBusinessRole && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Crown className="w-5 h-5 text-yellow-600" />
              <h3 className="font-semibold text-yellow-800">Exclusive Business Plans</h3>
            </div>
            <p className="text-sm text-yellow-700">
              As a business account, you have access to specialized plans designed for inventory management, 
              employee collaboration, and unlimited AI scanning.
            </p>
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

        {/* Subtle Currency Disclaimer */}
        <div className="text-center mb-3">
          <p className="text-xs text-gray-500">
            All prices shown in USD • International payment processing fees may apply
          </p>
        </div>

        {/* Subscription Plans */}
        <div className="space-y-3 mb-6">
          {plansToShow.map((plan) => (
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

                <Button
                  onClick={() => handleStripeSubscribe(plan)}
                  disabled={creatingPlanId === plan.id}
                  className="w-full"
                  data-testid={`button-subscribe-${plan.id}`}
                >
                  {creatingPlanId === plan.id ? 'Setting up...' : `Subscribe to ${plan.name}`}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Scan Add-on Packs - Only for consumer users */}
        {!isBusinessRole && (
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
                  
                  <Button
                    onClick={() => handleScanPackPurchase(pack)}
                    className="w-full"
                    disabled={!!purchasingPackId}
                    data-testid={`button-buy-${pack.id}`}
                  >
                    {purchasingPackId === pack.id ? 'Setting up...' : `Buy ${pack.title} - ${pack.price}`}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Free Scans Notice - Different for business and regular users */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">
              {isBusinessRole 
                ? "Business plans include unlimited AI scanning for your team!"
                : "New users get 5 free AI scans to try AssemblrAI!"
              }
            </span>
          </div>
        </div>

        {/* Payment Security Information */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6">
          <div className="text-center space-y-3">
            <h4 className="text-sm font-semibold text-gray-900">🔒 Secure Payment Processing</h4>
            <div className="space-y-2">
              <p className="text-xs text-gray-600">
                All payments are securely processed by <strong>Stripe</strong>, a leading payment processor trusted by millions of businesses worldwide.
              </p>
              <div className="flex justify-center items-center gap-4 text-xs text-gray-500">
                <span>🔐 256-bit SSL Encryption</span>
                <span>•</span>
                <span>💳 PCI DSS Compliant</span>
                <span>•</span>
                <span>🛡️ Fraud Protection</span>
              </div>
              <p className="text-xs text-gray-500">
                Your payment information is never stored on our servers.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Stripe scan pack payment */}
      {scanPackSecret && scanPackData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Complete Purchase</h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setScanPackSecret(null);
                    setScanPackData(null);
                    setPurchasingPackId(null);
                  }}
                  data-testid="button-close-scanpack"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </div>
              
              <Elements stripe={stripePromise} options={{ clientSecret: scanPackSecret }}>
                <StripeScanPackForm 
                  packData={scanPackData}
                  onSuccess={handleScanPackSuccess}
                />
              </Elements>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}