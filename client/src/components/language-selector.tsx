import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Languages } from "lucide-react";

interface LanguageSelectorProps {
  currentLanguage?: string;
  onLanguageChange?: (language: string) => void;
  variant?: "compact" | "full";
}

export default function LanguageSelector({ 
  currentLanguage = "en", 
  onLanguageChange,
  variant = "compact" 
}: LanguageSelectorProps) {
  const [language, setLanguage] = useState(currentLanguage);

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    onLanguageChange?.(newLanguage);
    
    // Store language preference
    localStorage.setItem('assemblrai-language', newLanguage);
    
    // Trigger page reload for now (will be replaced with i18n later)
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  const languages = [
    { code: 'en', label: 'English', nativeLabel: 'English' },
    { code: 'fr', label: 'Français', nativeLabel: 'Français (Canada)' }
  ];

  if (variant === "compact") {
    return (
      <Select value={language} onValueChange={handleLanguageChange}>
        <SelectTrigger className="w-[140px] h-8 text-xs">
          <div className="flex items-center gap-2">
            <Languages className="w-3 h-3" />
            <SelectValue />
          </div>
        </SelectTrigger>
        <SelectContent>
          {languages.map((lang) => (
            <SelectItem key={lang.code} value={lang.code} className="text-xs">
              <div className="flex flex-col">
                <span>{lang.nativeLabel}</span>
                <span className="text-xs text-gray-500">{lang.label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Languages className="w-4 h-4 text-gray-500" />
      <Select value={language} onValueChange={handleLanguageChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {languages.map((lang) => (
            <SelectItem key={lang.code} value={lang.code}>
              <div className="flex flex-col items-start">
                <span className="font-medium">{lang.nativeLabel}</span>
                <span className="text-sm text-gray-500">{lang.label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}