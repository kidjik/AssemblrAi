import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Eye, EyeOff, User, Mail, Lock, UserPlus, Building, Crown, ArrowRight, Star, Scan, Zap } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import type { RegisterData } from "@shared/schema";
import { useLanguage } from "@/hooks/useLanguage";
import { BusinessRegisterForm } from "./business-register-form";

interface RegisterFormProps {
  onSuccess?: (data: { user: any; token: string }) => void;
  onSwitchToLogin?: () => void;
  selectedTier?: string;
  billingFrequency?: 'monthly' | 'annual';
}

export function RegisterForm({ onSuccess, onSwitchToLogin, selectedTier, billingFrequency }: RegisterFormProps) {
  // Check URL parameters for pre-selected plan
  const urlParams = new URLSearchParams(window.location.search);
  const preSelectedPlan = urlParams.get('plan');
  
  const [accountTypeSelected, setAccountTypeSelected] = useState<'personal' | 'tier1' | 'tier2' | 'tier3' | 'business-lite' | 'business' | null>(
    preSelectedPlan === 'business-lite' ? 'business-lite' : 
    preSelectedPlan === 'business-tier1' ? 'business' :
    preSelectedPlan === 'tier1' ? 'tier1' :
    preSelectedPlan === 'tier2' ? 'tier2' :
    preSelectedPlan === 'tier3' ? 'tier3' :
    null
  );
  const [formData, setFormData] = useState<RegisterData>({
    email: "",
    username: "",
    firstName: "",
    lastName: "",
    password: "",
    accountType: "personal",
    termsAccepted: false,
    marketingEmailConsent: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const registerMutation = useMutation<{ user: any; token: string }, Error, RegisterData>({
    mutationFn: async (data: RegisterData) => {
      const response = await apiRequest("/api/auth/register", "POST", data);
      return response as { user: any; token: string };
    },
    onSuccess: (data: { user: any; token: string }) => {
      toast({
        title: "Account created successfully!",
        description: "Welcome to IBuildIt. You can now access all features.",
      });
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message || "Failed to create account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create the registration data with proper account type and tier info
    const registrationData = {
      ...formData,
      // For tier plans, store the tier info in a way the backend can process
      selectedTier: accountTypeSelected === 'personal' ? null : accountTypeSelected
    };
    
    registerMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof RegisterData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  // Show unified BusinessRegisterForm for business account types
  if (accountTypeSelected === 'business-lite' || accountTypeSelected === 'business') {
    return <BusinessRegisterForm onSuccess={onSuccess} onSwitchToLogin={onSwitchToLogin} />;
  }

  // Show subscription selection forms for tier plans
  if (accountTypeSelected === 'tier1' || accountTypeSelected === 'tier2' || accountTypeSelected === 'tier3') {
    // For tier plans, we keep accountType as 'personal' but track the selected tier separately
    const tierNames = {
      tier1: 'Starter Plan ($3.99/mo)',
      tier2: 'Pro Plan ($7.99/mo)', 
      tier3: 'Premium Plan ($15.99/mo)'
    };
    
    // Ensure account type is set to personal for tier plans
    if (formData.accountType !== 'personal') {
      setFormData(prev => ({ ...prev, accountType: 'personal' }));
    }
  }

  // Show account type selection if no type is selected
  if (!accountTypeSelected) {
    return (
      <div className="min-h-screen w-full px-4 py-6 overflow-y-auto">
        <div className="w-full max-w-4xl mx-auto">
          <Card className="w-full">
            <CardHeader className="space-y-1 text-center pb-4">
              <CardTitle className="text-2xl md:text-3xl font-bold">Join AssemblrAI</CardTitle>
              <CardDescription className="text-base md:text-lg">
                Choose the account type that's right for you
              </CardDescription>
            </CardHeader>
            <CardContent className="pb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {/* Free Personal Account */}
                <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-200">
                  <CardContent className="p-4">
                    <div className="text-center space-y-3">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-1">Free Account</h3>
                        <p className="text-muted-foreground text-sm">
                          Perfect for trying out AssemblrAI
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Badge variant="secondary" className="text-xs">5 Free AI Scans</Badge>
                        <div className="text-xs text-muted-foreground">
                          • Product identification<br/>
                          • Assembly video access<br/>
                          • Basic features
                        </div>
                        <div className="text-xl font-bold text-blue-600">
                          Free
                        </div>
                      </div>
                      <Button 
                        className="w-full text-sm"
                        onClick={() => setAccountTypeSelected('personal')}
                        data-testid="button-select-personal"
                      >
                        Get Started Free
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Tier 1 - Most Popular */}
                <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 border-green-300 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs">
                      <Star className="h-3 w-3 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <div className="text-center space-y-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 rounded-full flex items-center justify-center mx-auto">
                        <Scan className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-1">Starter Plan</h3>
                        <p className="text-muted-foreground text-sm">
                          Great for regular users
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Badge variant="secondary" className="text-xs">50 AI Scans/month</Badge>
                        <div className="text-xs text-muted-foreground">
                          • All app features<br/>
                          • Priority support<br/>
                          • Advanced scanning
                        </div>
                        <div className="text-xl font-bold text-green-600">
                          $3.99<span className="text-sm font-normal text-muted-foreground">/mo</span>
                        </div>
                      </div>
                      <Button 
                        className="w-full text-sm bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                        onClick={() => setAccountTypeSelected('tier1')}
                        data-testid="button-select-tier1"
                      >
                        Choose Starter
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Tier 2 */}
                <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-200">
                  <CardContent className="p-4">
                    <div className="text-center space-y-3">
                      <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto">
                        <Zap className="h-6 w-6 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-1">Pro Plan</h3>
                        <p className="text-muted-foreground text-sm">
                          For power users
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Badge variant="secondary" className="text-xs">100 AI Scans/month</Badge>
                        <div className="text-xs text-muted-foreground">
                          • Enhanced features<br/>
                          • Priority support<br/>
                          • Advanced tools
                        </div>
                        <div className="text-xl font-bold text-orange-600">
                          $7.99<span className="text-sm font-normal text-muted-foreground">/mo</span>
                        </div>
                      </div>
                      <Button 
                        className="w-full text-sm"
                        onClick={() => setAccountTypeSelected('tier2')}
                        data-testid="button-select-tier2"
                      >
                        Choose Pro
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Tier 3 */}
                <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-indigo-200">
                  <CardContent className="p-4">
                    <div className="text-center space-y-3">
                      <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center mx-auto">
                        <Crown className="h-6 w-6 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-1">Premium Plan</h3>
                        <p className="text-muted-foreground text-sm">
                          Unlimited everything
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Badge variant="secondary" className="text-xs">Unlimited Scans</Badge>
                        <div className="text-xs text-muted-foreground">
                          • Exclusive features<br/>
                          • VIP support<br/>
                          • Early access
                        </div>
                        <div className="text-xl font-bold text-indigo-600">
                          $15.99<span className="text-sm font-normal text-muted-foreground">/mo</span>
                        </div>
                      </div>
                      <Button 
                        className="w-full text-sm"
                        onClick={() => setAccountTypeSelected('tier3')}
                        data-testid="button-select-tier3"
                      >
                        Choose Premium
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Business Lite Account */}
                <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950 dark:to-cyan-950">
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-xs">
                      <Building className="h-3 w-3 mr-1" />
                      Small Biz
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <div className="text-center space-y-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900 dark:to-cyan-900 rounded-full flex items-center justify-center mx-auto">
                        <Building className="h-6 w-6 text-teal-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-1">Business Lite</h3>
                        <p className="text-muted-foreground text-sm">
                          Perfect for small businesses
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Badge variant="secondary" className="text-xs">Up to 5 employees</Badge>
                        <div className="text-xs text-muted-foreground">
                          • Unlimited AI scans<br/>
                          • VILS dashboard (100 items)<br/>
                          • NFC payments & analytics
                        </div>
                        <div className="text-xl font-bold text-teal-600">
                          $10.99<span className="text-sm font-normal text-muted-foreground">/mo</span>
                        </div>
                      </div>
                      <Button 
                        className="w-full text-sm bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                        onClick={() => setAccountTypeSelected('business-lite')}
                        data-testid="button-select-business-lite"
                      >
                        Start Small Business
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Business Tier 1 */}
                <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs">
                      <Building className="h-3 w-3 mr-1" />
                      Business
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <div className="text-center space-y-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-full flex items-center justify-center mx-auto">
                        <Building className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-1">Business Tier 1</h3>
                        <p className="text-muted-foreground text-sm">
                          Full business features
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Badge variant="secondary" className="text-xs">Up to 10 employees</Badge>
                        <div className="text-xs text-muted-foreground">
                          • Unlimited AI scans<br/>
                          • Full VILS dashboard<br/>
                          • Advanced business tools
                        </div>
                        <div className="text-xl font-bold text-purple-600">
                          $19.99<span className="text-sm font-normal text-muted-foreground">/mo</span>
                        </div>
                      </div>
                      <Button 
                        className="w-full text-sm bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                        onClick={() => setAccountTypeSelected('business')}
                        data-testid="button-select-business"
                      >
                        Start Business Trial
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="mt-4 text-center">
                <p className="text-xs text-muted-foreground mb-2">
                  💡 Save 20% with annual billing on all paid plans
                </p>
                <p className="text-xs text-muted-foreground">
                  Need more scans? Add 25 scans for just $1.75
                </p>
              </div>

              <div className="text-center mt-6">
                <p className="text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Button
                    type="button"
                    variant="link"
                    className="p-0 h-auto font-normal"
                    onClick={onSwitchToLogin}
                    data-testid="button-switch-to-login"
                  >
                    Sign in
                  </Button>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Show personal account registration form
  const getTierTitle = () => {
    const tierTitles = {
      personal: 'Create Free Account',
      tier1: 'Create Starter Account',
      tier2: 'Create Pro Account', 
      tier3: 'Create Premium Account'
    };
    return tierTitles[accountTypeSelected as keyof typeof tierTitles] || 'Create Account';
  };

  const getTierDescription = () => {
    const descriptions = {
      personal: 'Join AssemblrAI with 5 free scans',
      tier1: 'Start your subscription with 50 scans/month for $3.99',
      tier2: 'Upgrade to Pro with 100 scans/month for $7.99',
      tier3: 'Go Premium with unlimited scans for $15.99'
    };
    return descriptions[accountTypeSelected as keyof typeof descriptions] || 'Join AssemblrAI';
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">{getTierTitle()}</CardTitle>
            <CardDescription>
              {getTierDescription()}
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setAccountTypeSelected(null)}
            data-testid="button-back"
          >
            ← Back
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="firstName"
                  type="text"
                  placeholder="John"
                  value={formData.firstName}
                  onChange={handleInputChange("firstName")}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="lastName"
                  type="text"
                  placeholder="Doe"
                  value={formData.lastName}
                  onChange={handleInputChange("lastName")}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="username"
                type="text"
                placeholder="johndoe"
                value={formData.username}
                onChange={handleInputChange("username")}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="user@assemblrai.ca"
                value={formData.email}
                onChange={handleInputChange("email")}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange("password")}
                className="pl-10 pr-10"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Must be at least 6 characters long
            </p>
          </div>

          {/* Billing Frequency Selection - For tier plans */}\n          {(accountTypeSelected === 'tier1' || accountTypeSelected === 'tier2' || accountTypeSelected === 'tier3') && (\n            <div className=\"space-y-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg border\">\n              <h3 className=\"font-semibold text-lg flex items-center\">\n                <Crown className=\"w-5 h-5 mr-2 text-blue-600\" />\n                Selected Plan: {getTierTitle()}\n              </h3>\n              \n              <div className=\"space-y-3\">\n                <Label className=\"text-sm font-medium\">Choose your billing frequency:</Label>\n                <RadioGroup \n                  value={billingFrequency || 'monthly'}\n                  className=\"grid grid-cols-1 sm:grid-cols-2 gap-3\"\n                >\n                  <div className=\"flex items-center space-x-2 p-3 border rounded-lg bg-white dark:bg-gray-900\">\n                    <RadioGroupItem value=\"monthly\" id=\"monthly\" />\n                    <Label htmlFor=\"monthly\" className=\"flex-1 cursor-pointer\">\n                      <div className=\"flex items-center justify-between\">\n                        <span>Monthly</span>\n                        <div className=\"text-right\">\n                          <div className=\"font-bold text-lg\">\n                            {accountTypeSelected === 'tier1' ? '$3.99' : \n                             accountTypeSelected === 'tier2' ? '$7.99' : '$15.99'}\n                          </div>\n                          <div className=\"text-xs text-muted-foreground\">per month</div>\n                        </div>\n                      </div>\n                    </Label>\n                  </div>\n                  <div className=\"flex items-center space-x-2 p-3 border rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950\">\n                    <RadioGroupItem value=\"annual\" id=\"annual\" />\n                    <Label htmlFor=\"annual\" className=\"flex-1 cursor-pointer\">\n                      <div className=\"flex items-center justify-between\">\n                        <div>\n                          <span>Annual</span>\n                          <Badge className=\"ml-2 bg-green-500 text-white text-xs\">Save 20%</Badge>\n                        </div>\n                        <div className=\"text-right\">\n                          <div className=\"font-bold text-lg\">\n                            {accountTypeSelected === 'tier1' ? '$38.30' : \n                             accountTypeSelected === 'tier2' ? '$76.70' : '$153.50'}\n                          </div>\n                          <div className=\"text-xs text-muted-foreground\">per year</div>\n                          <div className=\"text-xs text-green-600 font-medium\">\n                            Save ${accountTypeSelected === 'tier1' ? '9.58' : \n                                   accountTypeSelected === 'tier2' ? '19.18' : '$38.38'}\n                          </div>\n                        </div>\n                      </div>\n                    </Label>\n                  </div>\n                </RadioGroup>\n              </div>\n              \n              <div className=\"text-xs text-muted-foreground bg-white/50 dark:bg-gray-900/50 p-3 rounded border\">\n                <div className=\"flex items-center space-x-2\">\n                  <Crown className=\"w-4 h-4 text-yellow-500\" />\n                  <span className=\"font-medium text-yellow-700 dark:text-yellow-400\">Founder's Offer:</span>\n                </div>\n                <p className=\"mt-1\">\n                  Lock in this pricing for life as one of our first 500 annual subscribers!\n                  Future pricing will be higher for new subscribers.\n                </p>\n              </div>\n            </div>\n          )}\n\n          {/* Terms Acceptance - Required for ALL users */}
          <div className="space-y-4">
            <div className="flex items-start space-x-2">
              <Checkbox
                id="termsAccepted"
                checked={formData.termsAccepted}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, termsAccepted: checked as boolean }))
                }
                data-testid="checkbox-terms"
                className="mt-1"
              />
              <Label htmlFor="termsAccepted" className="text-sm leading-relaxed cursor-pointer">
                I agree to the{" "}
                <a href="/terms-of-service" target="_blank" className="text-app-primary hover:underline font-medium">
                  Terms of Service
                </a>
                {" "}and{" "}
                <a href="/privacy-policy" target="_blank" className="text-app-primary hover:underline font-medium">
                  Privacy Policy
                </a>
                {" "}(required)
              </Label>
            </div>
            
            <div className="flex items-start space-x-2">
              <Checkbox
                id="marketingConsent"
                checked={formData.marketingEmailConsent}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, marketingEmailConsent: checked as boolean }))
                }
                data-testid="checkbox-marketing"
                className="mt-1"
              />
              <Label htmlFor="marketingConsent" className="text-sm leading-relaxed cursor-pointer text-muted-foreground">
                I would like to receive promotional emails about new features and updates (optional)
              </Label>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={registerMutation.isPending || !formData.termsAccepted}
          >
            {registerMutation.isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent mr-2" />
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                {formData.termsAccepted ? 'Create Account' : 'Accept Terms to Continue'}
              </>
            )}
          </Button>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Button
                type="button"
                variant="link"
                className="p-0 h-auto font-normal"
                onClick={onSwitchToLogin}
              >
                Sign in
              </Button>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}