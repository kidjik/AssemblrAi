import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

interface ForgotPasswordFormProps {
  onBackToLogin?: () => void;
}

export function ForgotPasswordForm({ onBackToLogin }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();
  const { t, language } = useLanguage();

  const forgotPasswordMutation = useMutation<{ message: string }, Error, { email: string; language: 'en' | 'fr' }>({
    mutationFn: async (data: { email: string; language: 'en' | 'fr' }) => {
      const response = await apiRequest("/api/auth/forgot-password", "POST", data);
      return response as { message: string };
    },
    onSuccess: (data) => {
      setSuccess(true);
      toast({
        title: t('auth.resetLinkSentTitle'),
        description: data.message,
      });
    },
    onError: (error: Error) => {
      toast({
        title: language === 'fr' ? 'Erreur' : 'Error',
        description: error.message || (language === 'fr' 
          ? 'Échec de l\'envoi du lien de réinitialisation. Veuillez réessayer.'
          : 'Failed to send reset link. Please try again.'),
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast({
        title: language === 'fr' ? 'Email requis' : 'Email required',
        description: t('auth.emailRequired'),
        variant: "destructive",
      });
      return;
    }
    forgotPasswordMutation.mutate({ email: email.trim(), language });
  };

  if (success) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle className="text-2xl font-bold text-green-700 dark:text-green-300">
            {t('auth.checkEmail')}
          </CardTitle>
          <CardDescription>
            {t('auth.resetLinkSent')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              {language === 'fr' 
                ? "Vous n'avez pas reçu l'email ? Vérifiez votre dossier spam ou réessayez avec une autre adresse email."
                : "Didn't receive the email? Check your spam folder or try again with a different email address."
              }
            </p>
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSuccess(false);
                  setEmail("");
                }}
                className="w-full"
              >
                {language === 'fr' ? 'Réessayer' : 'Try Again'}
              </Button>
              <Button
                variant="ghost"
                onClick={onBackToLogin}
                className="w-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('auth.backToSignIn')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">{language === 'fr' ? 'Réinitialiser le mot de passe' : 'Reset Password'}</CardTitle>
        <CardDescription>
          {t('auth.enterEmail')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reset-email">{t('auth.email')}</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="reset-email"
                type="email"
                placeholder="user@assemblrai.ca"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={forgotPasswordMutation.isPending}
          >
            {forgotPasswordMutation.isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent mr-2" />
                {language === 'fr' ? 'Envoi du lien...' : 'Sending Reset Link...'}
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                {language === 'fr' ? 'Envoyer le lien de réinitialisation' : 'Send Reset Link'}
              </>
            )}
          </Button>

          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              className="text-sm"
              onClick={onBackToLogin}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {language === 'fr' ? 'Retour à la connexion' : 'Back to Sign In'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}