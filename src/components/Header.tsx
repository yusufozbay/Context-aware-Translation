import React from 'react';
import { Languages, BookOpen } from 'lucide-react';
import { LanguagePair } from '../types';
import LanguageSelector from './LanguageSelector';

interface HeaderProps {
  currentLanguages: LanguagePair;
  onLanguageChange: (languages: LanguagePair) => void;
  onToggleVocabulary: () => void;
  vocabularyCount: number;
}

const Header: React.FC<HeaderProps> = ({ 
  currentLanguages, 
  onLanguageChange, 
  onToggleVocabulary,
  vocabularyCount 
}) => {
  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl">
              <Languages className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">ContextTranslate</h1>
              <p className="text-sm text-slate-600">Gemini AI-Powered Context Translation</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <LanguageSelector
              currentLanguages={currentLanguages}
              onLanguageChange={onLanguageChange}
            />
            
            <button
              onClick={onToggleVocabulary}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-200"
            >
              <BookOpen className="w-4 h-4 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">
                Vocabulary ({vocabularyCount})
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;