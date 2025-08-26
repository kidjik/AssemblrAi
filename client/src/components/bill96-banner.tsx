import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Globe } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

export default function Bill96Banner() {
  const [isVisible, setIsVisible] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    // Show banner to Quebec users who haven't dismissed it
    const dismissed = localStorage.getItem('bill96-banner-dismissed');
    const isQuebecUser = () => {
      const userLang = navigator.language.toLowerCase();
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return userLang.includes('fr-ca') || timezone.includes('Montreal') || timezone.includes('Quebec');
    };

    if (!dismissed && isQuebecUser() && language === 'en') {
      setIsVisible(true);
    }
  }, [language]);

  const handleSwitchLanguage = () => {
    setLanguage('fr');
    setIsVisible(false);
    localStorage.setItem('bill96-banner-dismissed', 'true');
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('bill96-banner-dismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <div className="bg-blue-600 text-white px-4 py-3 relative">
      <div className="max-w-md mx-auto">
        <div className="flex items-start gap-3">
          <Globe className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <div className="flex-1 text-sm">
            <p className="font-medium mb-1">
              Bonjour ! Cette application respecte la Loi 96 du Québec
            </p>
            <p className="text-blue-100 text-xs mb-2">
              AssemblrAI is available in French to comply with Quebec's language charter (Bill 96).
            </p>
            <div className="flex gap-2">
              <Button 
                onClick={handleSwitchLanguage}
                size="sm" 
                variant="secondary"
                className="text-xs py-1 px-2 h-auto"
              >
                Passer au français
              </Button>
              <Button 
                onClick={handleDismiss}
                size="sm" 
                variant="ghost"
                className="text-xs py-1 px-2 h-auto text-blue-100 hover:text-white hover:bg-blue-700"
              >
                Continue in English
              </Button>
            </div>
          </div>
          <Button 
            onClick={handleDismiss}
            size="sm" 
            variant="ghost"
            className="p-1 h-auto text-blue-100 hover:text-white hover:bg-blue-700"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}