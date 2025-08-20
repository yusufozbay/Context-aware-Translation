import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, ChevronDown } from 'lucide-react';
import { LanguagePair, Language } from '../types';

interface LanguageSelectorProps {
  currentLanguages: LanguagePair;
  onLanguageChange: (languages: LanguagePair) => void;
}

const languages: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
];

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
  currentLanguages, 
  onLanguageChange 
}) => {
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.language-dropdown')) {
        setShowFromDropdown(false);
        setShowToDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getLanguage = (code: string) => languages.find(lang => lang.code === code) || languages[0];

  const handleSwapLanguages = () => {
    onLanguageChange({
      from: currentLanguages.to,
      to: currentLanguages.from
    });
  };

  const handleFromLanguageChange = (code: string) => {
    onLanguageChange({
      from: code,
      to: currentLanguages.to
    });
    setShowFromDropdown(false);
    setShowToDropdown(false);
  };

  const handleToLanguageChange = (code: string) => {
    onLanguageChange({
      from: currentLanguages.from,
      to: code
    });
    setShowFromDropdown(false);
    setShowToDropdown(false);
  };

  const handleFromDropdownToggle = () => {
    setShowFromDropdown(!showFromDropdown);
    setShowToDropdown(false);
  };

  const handleToDropdownToggle = () => {
    setShowToDropdown(!showToDropdown);
    setShowFromDropdown(false);
  };

  const fromLanguage = getLanguage(currentLanguages.from);
  const toLanguage = getLanguage(currentLanguages.to);

  return (
    <div className="flex items-center space-x-2">
      {/* From Language */}
      <div className="relative language-dropdown">
        <button
          onClick={handleFromDropdownToggle}
          className="flex items-center space-x-2 px-3 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors duration-200"
        >
          <span className="text-lg">{fromLanguage.flag}</span>
          <span className="text-sm font-medium text-slate-700">{fromLanguage.name}</span>
          <ChevronDown className="w-4 h-4 text-slate-500" />
        </button>

        {showFromDropdown && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => handleFromLanguageChange(language.code)}
                className="w-full flex items-center space-x-2 px-3 py-2 text-left hover:bg-slate-50 first:rounded-t-lg last:rounded-b-lg"
              >
                <span className="text-lg">{language.flag}</span>
                <span className="text-sm text-slate-700">{language.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Swap Button */}
      <button
        onClick={handleSwapLanguages}
        className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
      >
        <ArrowLeftRight className="w-4 h-4 text-slate-600" />
      </button>

      {/* To Language */}
      <div className="relative language-dropdown">
        <button
          onClick={handleToDropdownToggle}
          className="flex items-center space-x-2 px-3 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors duration-200"
        >
          <span className="text-lg">{toLanguage.flag}</span>
          <span className="text-sm font-medium text-slate-700">{toLanguage.name}</span>
          <ChevronDown className="w-4 h-4 text-slate-500" />
        </button>

        {showToDropdown && (
          <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => handleToLanguageChange(language.code)}
                className="w-full flex items-center space-x-2 px-3 py-2 text-left hover:bg-slate-50 first:rounded-t-lg last:rounded-b-lg"
              >
                <span className="text-lg">{language.flag}</span>
                <span className="text-sm text-slate-700">{language.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LanguageSelector;