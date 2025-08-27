import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/useLanguage";

export default function ResetPasswordPage() {
  const [, setLocation] = useLocation();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();
  const { t, language } = useLanguage();

  useEffect(() => {
    // Extract token from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('token');
    if (urlToken) {
      setToken(urlToken);
    } else {
      // No token provided, redirect to forgot password
      setLocation('/profile?tab=forgot-password');
    }
  }, [setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      toast({
        title: language === 'fr' ? "Erreur" : "Error",
        description: language === 'fr' 
          ? "Lien de réinitialisation invalide" 
          : "Invalid reset link",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: language === 'fr' ? "Erreur" : "Error", 
        description: language === 'fr'
          ? "Les mots de passe ne correspondent pas"
          : "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: language === 'fr' ? "Erreur" : "Error",
        description: language === 'fr'
          ? "Le mot de passe doit contenir au moins 6 caractères"
          : "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true);
        toast({
          title: language === 'fr' ? "Succès" : "Success",
          description: language === 'fr'
            ? "Votre mot de passe a été réinitialisé avec succès"
            : "Your password has been reset successfully",
        });
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          setLocation('/profile?tab=login');
        }, 3000);
      } else {
        toast({
          title: language === 'fr' ? "Erreur" : "Error",
          description: data.message || (language === 'fr' 
            ? "Échec de la réinitialisation du mot de passe"
            : "Failed to reset password"),
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: language === 'fr' ? "Erreur" : "Error",
        description: language === 'fr'
          ? "Une erreur est survenue. Veuillez réessayer."
          : "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-app-light flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-green-800">
              {language === 'fr' ? 'Mot de passe réinitialisé' : 'Password Reset'}
            </CardTitle>
            <CardDescription>
              {language === 'fr' 
                ? 'Votre mot de passe a été mis à jour avec succès. Vous allez être redirigé vers la page de connexion.'
                : 'Your password has been updated successfully. You will be redirected to the login page.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button 
              onClick={() => setLocation('/profile?tab=login')}
              className="w-full bg-app-primary hover:bg-app-primary/90"
            >
              {language === 'fr' ? 'Aller à la connexion' : 'Go to Login'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-app-light flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-app-dark">
            {language === 'fr' ? 'Réinitialiser le mot de passe' : 'Reset Password'}
          </CardTitle>
          <CardDescription className="text-center">
            {language === 'fr' 
              ? 'Entrez votre nouveau mot de passe ci-dessous.'
              : 'Enter your new password below.'}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-app-dark mb-1">
                {language === 'fr' ? 'Nouveau mot de passe' : 'New Password'}
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={language === 'fr' ? 'Entrez le nouveau mot de passe' : 'Enter new password'}
                  required
                  minLength={6}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-app-dark mb-1">
                {language === 'fr' ? 'Confirmer le mot de passe' : 'Confirm Password'}
              </label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={language === 'fr' ? 'Confirmez le nouveau mot de passe' : 'Confirm new password'}
                  required
                  minLength={6}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {newPassword && confirmPassword && newPassword !== confirmPassword && (
              <div className="flex items-center gap-2 text-red-600 text-sm">
                <AlertCircle className="h-4 w-4" />
                {language === 'fr' ? 'Les mots de passe ne correspondent pas' : 'Passwords do not match'}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || !newPassword || !confirmPassword || newPassword !== confirmPassword}
              className="w-full bg-app-primary hover:bg-app-primary/90 disabled:opacity-50"
            >
              {isLoading 
                ? (language === 'fr' ? 'Réinitialisation...' : 'Resetting...')
                : (language === 'fr' ? 'Réinitialiser le mot de passe' : 'Reset Password')
              }
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Button
              variant="ghost"
              onClick={() => setLocation('/profile?tab=login')}
              className="text-app-primary hover:text-app-primary/80"
            >
              {language === 'fr' ? 'Retour à la connexion' : 'Back to Login'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}