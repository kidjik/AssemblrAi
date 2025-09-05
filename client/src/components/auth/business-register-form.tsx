import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { User, Mail, Lock, Eye, EyeOff, Building, MapPin, Phone, Globe, Users, Crown, Star, ArrowRight, ArrowLeft } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { RegisterData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface BusinessRegisterFormProps {
  onSuccess?: (data: { user: any; token: string }) => void;
  onSwitchToLogin?: () => void;
}

export function BusinessRegisterForm({ onSuccess, onSwitchToLogin }: BusinessRegisterFormProps) {
  // Check URL parameters for pre-selected plan
  const urlParams = new URLSearchParams(window.location.search);
  const preSelectedPlan = urlParams.get('plan');
  
  // Determine account type and subscription tier from URL parameter
  const isBusinessPlan = preSelectedPlan === 'business-lite' || preSelectedPlan === 'business-tier1';
  // Default to personal account unless explicitly a business plan
  const initialAccountType = isBusinessPlan ? 'business' : 'personal';
  const initialSubscriptionTier = preSelectedPlan === 'business-lite' ? 'business-lite' as const :
                                 preSelectedPlan === 'business-tier1' ? 'business-tier1' as const :
                                 undefined;
  
  const [formData, setFormData] = useState<RegisterData>({
    email: "",
    username: "",
    firstName: "",
    lastName: "",
    password: "",
    accountType: initialAccountType,
    companyName: "",
    businessType: "",
    address: {
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "United States",
    },
    phoneNumber: "",
    website: "",
    industryType: undefined,
    subscriptionTier: initialSubscriptionTier,
    employeeCount: undefined,
    termsAccepted: false,
    marketingEmailConsent: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const { toast } = useToast();

  const registerMutation = useMutation<{ user: any; token: string }, Error, RegisterData>({
    mutationFn: async (data: RegisterData) => {
      const response = await apiRequest("/api/auth/register", "POST", data);
      return response as { user: any; token: string };
    },
    onSuccess: (data: { user: any; token: string }) => {
      toast({
        title: "Business account created successfully!",
        description: "Welcome to AssemblrAI! Your business account is now active.",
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
    if (currentStep < getTotalSteps()) {
      setCurrentStep(currentStep + 1);
    } else {
      // Create clean form data based on account type
      const cleanFormData = {
        ...formData,
        // Only include business fields for business accounts
        ...(formData.accountType === 'personal' && {
          companyName: undefined,
          businessType: undefined,
          address: undefined,
          phoneNumber: undefined,
          website: undefined,
          industryType: undefined,
          employeeCount: undefined,
          subscriptionTier: undefined
        })
      };
      registerMutation.mutate(cleanFormData);
    }
  };

  const handleInputChange = (field: keyof RegisterData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleAddressChange = (field: string) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      address: { ...prev.address, [field]: e.target.value }
    }));
  };

  const handleSelectChange = (field: keyof RegisterData) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 1:
        return formData.accountType === "personal" || formData.accountType === "business";
      case 2:
        if (formData.accountType === "personal") {
          return !!(formData.email && formData.firstName && formData.lastName && formData.username && formData.password);
        } else {
          return !!(formData.email && formData.firstName && formData.lastName && formData.username && formData.password && formData.companyName && formData.businessType);
        }
      case 3:
        if (formData.accountType === "business") {
          return !!(formData.address?.street && formData.address?.city && formData.address?.state && formData.address?.zipCode && formData.phoneNumber && formData.industryType);
        }
        return true;
      case 4:
        if (formData.accountType === "business") {
          return !!(formData.subscriptionTier && formData.employeeCount && formData.termsAccepted);
        } else {
          return formData.termsAccepted;
        }
      default:
        return false;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return "Choose Account Type";
      case 2: return formData.accountType === "business" ? "Account & Business Info" : "Account Information";
      case 3: return formData.accountType === "business" ? "Business Details" : "Terms & Conditions";
      case 4: return formData.accountType === "business" ? "Subscription & Terms" : "";
      default: return "";
    }
  };

  const getTotalSteps = () => {
    return formData.accountType === "business" ? 4 : 3;
  };

  const getProgressValue = () => {
    return (currentStep / getTotalSteps()) * 100;
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Welcome to AssemblrAI</h3>
        <p className="text-muted-foreground text-sm">Choose the type of account you'd like to create</p>
      </div>
      
      <RadioGroup
        value={formData.accountType}
        onValueChange={(value) => {
          const accountType = value as 'personal' | 'business';
          setFormData(prev => ({
            ...prev,
            accountType,
            // Clear business-specific fields when switching to personal
            ...(accountType === 'personal' && {
              companyName: '',
              businessType: '',
              address: {
                street: '',
                city: '',
                state: '',
                zipCode: '',
                country: 'United States'
              },
              phoneNumber: '',
              website: '',
              industryType: undefined,
              employeeCount: undefined,
              subscriptionTier: undefined
            })
          }));
          // Reset to step 1 when changing account type
          setCurrentStep(1);
        }}
        className="space-y-4"
      >
        <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
          <RadioGroupItem value="personal" id="personal" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              <Label htmlFor="personal" className="font-medium cursor-pointer">Personal Account</Label>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Perfect for individual users who want to scan products and access assembly videos
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">5 Free AI Scans</Badge>
              <Badge variant="secondary" className="text-xs">Basic Features</Badge>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 border rounded-lg p-4 bg-gray-100 dark:bg-gray-900 opacity-60 cursor-not-allowed">
          <RadioGroupItem value="business" id="business" disabled />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-gray-500" />
              <Label htmlFor="business" className="font-medium cursor-not-allowed text-gray-600 dark:text-gray-400">Business Account</Label>
              <Badge className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs">
                <Crown className="h-3 w-3 mr-1" />
                Coming Soon
              </Badge>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Business features are currently under development. Invitation-only beta testing available.
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="text-xs text-gray-500 border-gray-300">Unlimited AI Scans</Badge>
              <Badge variant="outline" className="text-xs text-gray-500 border-gray-300">VILS Dashboard</Badge>
              <Badge variant="outline" className="text-xs text-gray-500 border-gray-300">Business Tools</Badge>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Interested in business features? Email <span className="font-medium">hello@assemblrai.ca</span> to request testing access.
            </p>
          </div>
        </div>
      </RadioGroup>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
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
              data-testid="input-firstName"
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
              data-testid="input-lastName"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="email"
            type="email"
            placeholder="john.doe@example.com"
            value={formData.email}
            onChange={handleInputChange("email")}
            className="pl-10"
            required
            data-testid="input-email"
          />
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
            data-testid="input-username"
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
            placeholder="Enter a strong password"
            value={formData.password}
            onChange={handleInputChange("password")}
            className="pl-10 pr-10"
            required
            data-testid="input-password"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
            onClick={() => setShowPassword(!showPassword)}
            data-testid="button-toggle-password"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Eye className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>
      </div>

      {formData.accountType === "business" && (
        <>
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <div className="relative">
              <Building className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="companyName"
                type="text"
                placeholder="Your Company Name"
                value={formData.companyName}
                onChange={handleInputChange("companyName")}
                className="pl-10"
                required
                data-testid="input-companyName"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessType">Business Type</Label>
            <Input
              id="businessType"
              type="text"
              placeholder="e.g., Retail Store, Manufacturing, etc."
              value={formData.businessType}
              onChange={handleInputChange("businessType")}
              required
              data-testid="input-businessType"
            />
          </div>
        </>
      )}
    </div>
  );

  const renderStep3 = () => {
    if (formData.accountType === "personal") {
      return (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Terms & Privacy</h4>
            <p className="text-sm text-blue-700 dark:text-blue-200">
              By creating an account, you agree to our terms of service and privacy policy.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-start space-x-2">
              <Checkbox
                id="termsAccepted"
                checked={formData.termsAccepted}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, termsAccepted: checked as boolean }))
                }
                data-testid="checkbox-terms"
              />
              <Label htmlFor="termsAccepted" className="text-sm leading-relaxed cursor-pointer">
                I agree to the <a href="/terms" className="text-blue-600 hover:underline">Terms of Service</a> and{" "}
                <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a>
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
              />
              <Label htmlFor="marketingConsent" className="text-sm leading-relaxed cursor-pointer">
                I'd like to receive updates about new features and assembly tips via email (optional)
              </Label>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="phoneNumber">Business Phone</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="phoneNumber"
              type="tel"
              placeholder="+1 (555) 123-4567"
              value={formData.phoneNumber}
              onChange={handleInputChange("phoneNumber")}
              className="pl-10"
              required
              data-testid="input-phoneNumber"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="website">Website (Optional)</Label>
          <div className="relative">
            <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="website"
              type="url"
              placeholder="https://yourcompany.com"
              value={formData.website}
              onChange={handleInputChange("website")}
              className="pl-10"
              data-testid="input-website"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="industryType">Industry</Label>
          <Select value={formData.industryType} onValueChange={handleSelectChange("industryType")}>
            <SelectTrigger data-testid="select-industryType">
              <SelectValue placeholder="Select your industry" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="retail">Retail</SelectItem>
              <SelectItem value="manufacturing">Manufacturing</SelectItem>
              <SelectItem value="construction">Construction</SelectItem>
              <SelectItem value="furniture">Furniture</SelectItem>
              <SelectItem value="home-improvement">Home Improvement</SelectItem>
              <SelectItem value="electronics">Electronics</SelectItem>
              <SelectItem value="automotive">Automotive</SelectItem>
              <SelectItem value="healthcare">Healthcare</SelectItem>
              <SelectItem value="education">Education</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="street">Street Address</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="street"
                type="text"
                placeholder="123 Main St"
                value={formData.address?.street}
                onChange={handleAddressChange("street")}
                className="pl-10"
                required
                data-testid="input-street"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              type="text"
              placeholder="New York"
              value={formData.address?.city}
              onChange={handleAddressChange("city")}
              required
              data-testid="input-city"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="state">State/Province</Label>
            <Input
              id="state"
              type="text"
              placeholder="NY"
              value={formData.address?.state}
              onChange={handleAddressChange("state")}
              required
              data-testid="input-state"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="zipCode">ZIP/Postal Code</Label>
            <Input
              id="zipCode"
              type="text"
              placeholder="10001"
              value={formData.address?.zipCode}
              onChange={handleAddressChange("zipCode")}
              required
              data-testid="input-zipCode"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Select 
            value={formData.address?.country} 
            onValueChange={(value) => setFormData(prev => ({ 
              ...prev, 
              address: { ...prev.address, country: value } 
            }))}
          >
            <SelectTrigger data-testid="select-country">
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="United States">United States</SelectItem>
              <SelectItem value="Canada">Canada</SelectItem>
              <SelectItem value="Mexico">Mexico</SelectItem>
              <SelectItem value="United Kingdom">United Kingdom</SelectItem>
              <SelectItem value="France">France</SelectItem>
              <SelectItem value="Germany">Germany</SelectItem>
              <SelectItem value="Australia">Australia</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    );
  };

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Choose Your Business Plan</h3>
        <p className="text-muted-foreground text-sm">Select the plan that best fits your business needs</p>
      </div>

      <div className="space-y-4">
        {/* Tier 1 Lite Business Plan */}
        <div className="border rounded-lg p-4 bg-gradient-to-br from-blue-50 to-green-50 dark:from-blue-950 dark:to-green-950 border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-blue-600" />
              <h4 className="font-semibold text-blue-900 dark:text-blue-100">Tier 1 Lite Business</h4>
              <Badge className="bg-gradient-to-r from-blue-500 to-green-500 text-white">
                Most Popular
              </Badge>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">$10.99</div>
              <div className="text-sm text-blue-600 dark:text-blue-300">/month</div>
            </div>
          </div>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Up to 5 employees with unlimited scans</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Up to 100 inventory items in VILS</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Full VILS inventory management</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>NFC payment processing</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Sales tracking & analytics</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Business dashboard</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Email support</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>QR code generation</span>
            </li>
          </ul>
          <Button
            type="button"
            className="w-full mt-4 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
            onClick={() => setFormData(prev => ({ ...prev, subscriptionTier: 'business-lite' }))}
            variant={formData.subscriptionTier === 'business-lite' ? 'default' : 'outline'}
            data-testid="button-select-business-lite"
          >
            {formData.subscriptionTier === 'business-lite' ? 'Selected' : 'Select This Plan'}
          </Button>
        </div>

        {/* Tier 1 Small Business Plan */}
        <div className="border rounded-lg p-4 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 border-purple-200 dark:border-purple-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-purple-600" />
              <h4 className="font-semibold text-purple-900 dark:text-purple-100">Tier 1 - Small Business</h4>
              <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                Advanced
              </Badge>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">$19.99</div>
              <div className="text-sm text-purple-600 dark:text-purple-300">/month</div>
            </div>
          </div>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Unlimited AI Product Scanning</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>VILS Inventory Management Dashboard</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Mobile & AI PC System Integration</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Sales Analytics & Reporting</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Employee Management (Up to 10)</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Priority Customer Support</span>
            </li>
          </ul>
          <Button
            type="button"
            className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            onClick={() => setFormData(prev => ({ ...prev, subscriptionTier: 'business-tier1' }))}
            variant={formData.subscriptionTier === 'business-tier1' ? 'default' : 'outline'}
            data-testid="button-select-business-tier1"
          >
            {formData.subscriptionTier === 'business-tier1' ? 'Selected' : 'Select This Plan'}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="employeeCount">Business Size</Label>
        <Select value={formData.employeeCount} onValueChange={handleSelectChange("employeeCount")}>
          <SelectTrigger data-testid="select-employeeCount">
            <SelectValue placeholder="How many employees do you have?" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1-10">1-10 employees (Small Business)</SelectItem>
            <SelectItem value="11-50">11-50 employees (Growing Business)</SelectItem>
            <SelectItem value="51-200">51-200 employees (Medium Business)</SelectItem>
            <SelectItem value="201-500">201-500 employees (Large Business)</SelectItem>
            <SelectItem value="500+">500+ employees (Enterprise)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <div className="flex items-start space-x-2">
          <Checkbox
            id="termsAccepted"
            checked={formData.termsAccepted}
            onCheckedChange={(checked) => 
              setFormData(prev => ({ ...prev, termsAccepted: checked as boolean }))
            }
            data-testid="checkbox-terms"
          />
          <Label htmlFor="termsAccepted" className="text-sm leading-relaxed cursor-pointer">
            I agree to the <a href="/terms" className="text-blue-600 hover:underline">Terms of Service</a> and{" "}
            <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a>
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
          />
          <Label htmlFor="marketingConsent" className="text-sm leading-relaxed cursor-pointer">
            I'd like to receive business updates and product announcements via email (optional)
          </Label>
        </div>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: 
        // Only show step 4 for business accounts
        return formData.accountType === "business" ? renderStep4() : null;
      default: return null;
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
            <CardDescription className="mt-1">
              {getStepTitle()}
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs">
            Step {currentStep} of {getTotalSteps()}
          </Badge>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${getProgressValue()}%` }}
          />
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {renderCurrentStep()}

          <div className="flex items-center justify-between pt-4">
            {currentStep > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(currentStep - 1)}
                data-testid="button-previous"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                onClick={onSwitchToLogin}
                data-testid="button-switch-to-login"
              >
                Already have an account? Sign in
              </Button>
            )}

            <Button
              type={currentStep === getTotalSteps() ? "submit" : "button"}
              onClick={currentStep < getTotalSteps() ? () => setCurrentStep(currentStep + 1) : undefined}
              disabled={!validateCurrentStep() || registerMutation.isPending}
              data-testid="button-continue"
            >
              {registerMutation.isPending ? (
                "Creating Account..."
              ) : currentStep === getTotalSteps() ? (
                "Create Account"
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}