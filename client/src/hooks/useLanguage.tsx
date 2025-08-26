import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Language = 'en' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Basic translations for Bill 96 compliance
const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.categories': 'Categories',
    'nav.scan': 'Scan',
    'nav.community': 'Community',
    'nav.profile': 'Profile',
    
    // Legal pages
    'legal.terms': 'Terms of Service',
    'legal.privacy': 'Privacy Policy',
    'legal.copyright': 'Copyright Policy',
    'legal.backToHome': 'Back to Home',
    
    // Common buttons
    'button.continue': 'Continue',
    'button.cancel': 'Cancel',
    'button.save': 'Save',
    'button.delete': 'Delete',
    'button.edit': 'Edit',
    'button.submit': 'Submit',
    'button.login': 'Login',
    'button.logout': 'Logout',
    'button.signup': 'Sign Up',
    
    // App branding
    'app.name': 'AssemblrAI',
    'app.tagline': 'Scan. Shop. Build.',
    'app.description': 'AI-powered assembly video tutorials',
    
    // Bill 96 compliance notice
    'bill96.notice': 'This app complies with Quebec\'s French Language Charter (Bill 96)',
    'bill96.switchToFrench': 'Passer au français',
    
    // Subscription
    'subscription.tier1': 'Starter Plan',
    'subscription.tier2': 'Professional Plan', 
    'subscription.tier3': 'Enterprise Plan',
  },
  fr: {
    // Navigation  
    'nav.home': 'Accueil',
    'nav.categories': 'Catégories',
    'nav.scan': 'Scanner',
    'nav.community': 'Communauté',
    'nav.profile': 'Profil',
    
    // Legal pages
    'legal.terms': 'Conditions d\'utilisation',
    'legal.privacy': 'Politique de confidentialité',
    'legal.copyright': 'Politique de droits d\'auteur',
    'legal.backToHome': 'Retour à l\'accueil',
    
    // Common buttons
    'button.continue': 'Continuer',
    'button.cancel': 'Annuler',
    'button.save': 'Sauvegarder',
    'button.delete': 'Supprimer',
    'button.edit': 'Modifier',
    'button.submit': 'Soumettre',
    'button.login': 'Connexion',
    'button.logout': 'Déconnexion',
    'button.signup': 'S\'inscrire',
    
    // App branding
    'app.name': 'AssemblrAI',
    'app.tagline': 'Scanner. Acheter. Construire.',
    'app.description': 'Tutoriels vidéo d\'assemblage alimentés par l\'IA',
    
    // Bill 96 compliance notice
    'bill96.notice': 'Cette application respecte la Charte de la langue française du Québec (Loi 96)',
    'bill96.switchToFrench': 'Switch to English',
    
    // Subscription
    'subscription.tier1': 'Plan de démarrage',
    'subscription.tier2': 'Plan professionnel',
    'subscription.tier3': 'Plan entreprise',
  }
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    // Check for stored language preference
    const storedLang = localStorage.getItem('assemblrai-language') as Language;
    
    // Detect Quebec users and default to French for Bill 96 compliance
    const isQuebecUser = () => {
      const userLang = navigator.language.toLowerCase();
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return userLang.includes('fr-ca') || timezone.includes('Montreal') || timezone.includes('Quebec');
    };

    if (storedLang && ['en', 'fr'].includes(storedLang)) {
      setLanguageState(storedLang);
    } else if (isQuebecUser()) {
      setLanguageState('fr');
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('assemblrai-language', lang);
  };

  const t = (key: string): string => {
    const langTranslations = translations[language] || translations.en;
    return langTranslations[key as keyof typeof langTranslations] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}