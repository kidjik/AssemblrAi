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
import { Eye, EyeOff, User, Mail, Lock, UserPlus, Building, Crown, ArrowRight } from "lucide-react";
import type { RegisterData } from "@shared/schema";
import { useLanguage } from "@/hooks/useLanguage";
import { BusinessRegisterForm } from "./business-register-form";

interface RegisterFormProps {
  onSuccess?: (data: { user: any; token: string }) => void;
  onSwitchToLogin?: () => void;
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const [accountTypeSelected, setAccountTypeSelected] = useState<'personal' | 'business' | null>(null);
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
    registerMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof RegisterData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  // Show business registration form if business account is selected
  if (accountTypeSelected === 'business') {
    return <BusinessRegisterForm onSuccess={onSuccess} onSwitchToLogin={onSwitchToLogin} />;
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
              <div className="flex flex-col md:grid md:grid-cols-2 gap-6">
                {/* Personal Account Option */}
                <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-200">
                  <CardContent className="p-6">
                    <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto">
                    <User className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Personal Account</h3>
                    <p className="text-muted-foreground text-sm">
                      Perfect for individuals who want to scan products and access assembly videos
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant="secondary" className="mr-2">5 Free AI Scans</Badge>
                    <Badge variant="secondary">Assembly Videos</Badge>
                    <div className="text-sm text-muted-foreground mt-2">
                      • Product identification
                      • Assembly video access
                      • Basic features
                    </div>
                  </div>
                  <Button 
                    className="w-full"
                    onClick={() => setAccountTypeSelected('personal')}
                    data-testid="button-select-personal"
                  >
                    Get Started Free
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

              {/* Business Account Option */}
              <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
              <div className="absolute top-4 right-4">
                <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                  <Crown className="h-3 w-3 mr-1" />
                  Pro
                </Badge>
              </div>
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-full flex items-center justify-center mx-auto">
                    <Building className="h-8 w-8 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Business Account</h3>
                    <p className="text-muted-foreground text-sm">
                      Advanced inventory management and unlimited AI scanning for businesses
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant="secondary" className="mr-2">Unlimited AI Scans</Badge>
                    <Badge variant="secondary">VILS Dashboard</Badge>
                    <div className="text-sm text-muted-foreground mt-2">
                      • Inventory management
                      • Sales analytics
                      • Employee management
                      • Priority support
                    </div>
                    <div className="text-lg font-bold text-purple-600">
                      Starting at $39.99/month
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    onClick={() => setAccountTypeSelected('business')}
                    data-testid="button-select-business"
                  >
                    Start Business Trial
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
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
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Create Personal Account</CardTitle>
            <CardDescription>
              Join AssemblrAI to scan products and access assembly guides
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

          <Button
            type="submit"
            className="w-full"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent mr-2" />
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                Create Account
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