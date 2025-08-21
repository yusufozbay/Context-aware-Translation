import React, { useState, useEffect } from 'react';
import { X, Volume2, BookOpen, Star, Copy, Check, AlertCircle } from 'lucide-react';
import { TranslationData, LanguagePair } from '../types';
import { getContextualTranslation } from '../utils/translationService';

interface TranslationPopupProps {
  selectedText: string;
  context: string;
  position: { x: number; y: number };
  languages: LanguagePair;
  onClose: () => void;
  onAddToVocabulary: (translation: TranslationData) => void;
}

const TranslationPopup: React.FC<TranslationPopupProps> = ({
  selectedText,
  context,
  position,
  languages,
  onClose,
  onAddToVocabulary
}) => {
  const [translation, setTranslation] = useState<TranslationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTranslation = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getContextualTranslation(selectedText, context, languages);
        setTranslation(result);
      } catch (error) {
        console.error('Translation error:', error);
        setError(error instanceof Error ? error.message : 'Translation failed');
      } finally {
        setLoading(false);
      }
    };

    fetchTranslation();
  }, [selectedText, context, languages]);

  const handleCopy = async () => {
    if (translation) {
      await navigator.clipboard.writeText(translation.primaryTranslation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddToVocabulary = () => {
    if (translation) {
      onAddToVocabulary(translation);
      onClose();
    }
  };

  const handleSpeak = async (text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis not supported in this browser');
      return;
    }

    try {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      // Wait for voices to load if needed
      await new Promise<void>((resolve) => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          resolve();
        } else {
          const handleVoicesChanged = () => {
            window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
            resolve();
          };
          window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
          // Fallback timeout
          setTimeout(resolve, 2000);
        }
      });
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Comprehensive language mapping with multiple fallbacks
      const langMap: Record<string, string[]> = {
        'es': ['es-ES', 'es-MX', 'es-US', 'es-AR', 'es'],
        'fr': ['fr-FR', 'fr-CA', 'fr-BE', 'fr'],
        'de': ['de-DE', 'de-AT', 'de-CH', 'de'],
        'it': ['it-IT', 'it-CH', 'it'],
        'pt': ['pt-PT', 'pt-BR', 'pt'],
        'ru': ['ru-RU', 'ru'],
        'zh': ['zh-CN', 'zh-TW', 'zh-HK', 'zh', 'cmn-Hans-CN', 'cmn'],
        'ja': ['ja-JP', 'ja'],
        'ko': ['ko-KR', 'ko'],
        'en': ['en-US', 'en-GB', 'en-AU', 'en-CA', 'en']
      };
      
      const voices = window.speechSynthesis.getVoices();
      const targetLangs = langMap[languages.to] || ['en-US', 'en'];
      
      console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`));
      console.log('Target language codes:', targetLangs);
      
      // Find best matching voice with more flexible matching
      let selectedVoice = null;
      
      // First try exact matches
      for (const lang of targetLangs) {
        selectedVoice = voices.find(voice => 
          voice.lang.toLowerCase() === lang.toLowerCase()
        );
        if (selectedVoice) {
          console.log('Found exact match:', selectedVoice.name, selectedVoice.lang);
          break;
        }
      }
      
      // If no exact match, try prefix matching
      if (!selectedVoice) {
        for (const lang of targetLangs) {
          selectedVoice = voices.find(voice => 
            voice.lang.toLowerCase().startsWith(lang.toLowerCase()) ||
            lang.toLowerCase().startsWith(voice.lang.toLowerCase())
          );
          if (selectedVoice) {
            console.log('Found prefix match:', selectedVoice.name, selectedVoice.lang);
            break;
          }
        }
      }
      
      // If still no match, try language family matching
      if (!selectedVoice) {
        const langFamily = targetLangs[0].split('-')[0];
        selectedVoice = voices.find(voice => 
          voice.lang.toLowerCase().startsWith(langFamily.toLowerCase())
        );
        if (selectedVoice) {
          console.log('Found family match:', selectedVoice.name, selectedVoice.lang);
        }
      }
      
      // Configure utterance
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
        console.log('Using voice:', selectedVoice.name, 'for language:', selectedVoice.lang);
      } else {
        utterance.lang = targetLangs[0];
        console.log('No specific voice found, using language code:', targetLangs[0]);
        console.log('Available voices for debugging:', voices.slice(0, 5).map(v => `${v.name} (${v.lang})`));
      }
      
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      // Add error handling
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        alert(`Speech error: ${event.error}. Voice may not be available for ${languages.to}`);
      };
      
      utterance.onstart = () => {
        console.log('Speech started for:', text, 'in language:', utterance.lang);
      };
      
      // Speak the text
      window.speechSynthesis.speak(utterance);
      
    } catch (error) {
      console.error('Speech synthesis error:', error);
      alert(`Voice synthesis failed. Language ${languages.to} may not be supported on this device.`);
    }
  };

  // Dynamic popup positioning
  const calculatePopupPosition = () => {
    const popupWidth = 384; // w-96 = 24rem = 384px
    const popupHeight = 400; // Estimated max height
    const margin = 16; // Safe margin from screen edges
    
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    let left = position.x - (popupWidth / 2); // Center horizontally on selection
    let top = position.y;
    let transform = '';
    
    // Check if popup fits below the selection
    const spaceBelow = viewportHeight - position.y;
    const spaceAbove = position.y;
    
    if (spaceBelow >= popupHeight + margin) {
      // Position below selection with proper spacing
      top = position.y + 25;
      transform = '';
    } else if (spaceAbove >= popupHeight + margin) {
      // Position above selection with proper spacing
      top = position.y - 25;
      transform = 'translateY(-100%)';
    } else {
      // Not enough space above or below, position with maximum available spacing
      if (spaceBelow > spaceAbove) {
        top = position.y + 25;
        transform = '';
      } else {
        top = position.y - 25;
        transform = 'translateY(-100%)';
      }
    }
    
    // Ensure popup doesn't go off screen horizontally
    if (left < margin) {
      left = margin;
    } else if (left + popupWidth > viewportWidth - margin) {
      left = viewportWidth - popupWidth - margin;
    }
    
    // Ensure popup doesn't go off screen vertically
    if (transform === '' && top + popupHeight > viewportHeight - margin) {
      top = viewportHeight - popupHeight - margin;
    } else if (transform === 'translateY(-100%)' && top - popupHeight < margin) {
      top = popupHeight + margin;
    }
    
    return {
      left,
      top,
      transform,
      zIndex: 9999,
    };
  };
  
  const popupStyle = calculatePopupPosition();

  if (loading) {
    return (
      <div
        className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 p-4 w-80"
        style={popupStyle}
      >
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-slate-600">Translating...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 p-4 w-80"
        style={popupStyle}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-amber-700">Translation Notice</span>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded transition-colors duration-200"
          >
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-amber-500 mr-2" />
            <span className="text-amber-700 text-sm">Using offline translation - AI service temporarily unavailable</span>
          </div>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm transition-colors duration-200"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!translation) {
    return (
      <div
        className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 p-4 w-80"
        style={popupStyle}
      >
        <div className="text-center text-sm text-slate-600">
          Translation not available
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Backdrop to close popup */}
      <div 
        className="fixed inset-0 z-40 bg-black bg-opacity-10"
        onClick={onClose}
      />
      <div
        className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 w-96 max-h-96 overflow-y-auto"
        style={popupStyle}
        onClick={(e) => e.stopPropagation()}
      >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <div className="flex items-center space-x-2">
          <span className="font-medium text-slate-800">{selectedText}</span>
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
            {translation.partOfSpeech}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-100 rounded transition-colors duration-200"
        >
          <X className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      {/* Primary Translation */}
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-slate-800">AI Context Translation</h3>
          <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i < Math.floor(translation.confidence * 5)
                    ? 'text-yellow-400 fill-current'
                    : 'text-slate-300'
                }`}
              />
            ))}
            <span className="text-xs text-slate-500">
              {Math.round(translation.confidence * 100)}%
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 mb-2">
          <span className="text-lg font-medium text-blue-600">
            {translation.primaryTranslation}
          </span>
          <button
            onClick={handleCopy}
            className="p-1 hover:bg-slate-100 rounded transition-colors duration-200"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : (
              <Copy className="w-4 h-4 text-slate-500" />
            )}
          </button>
          <button 
            onClick={() => handleSpeak(translation.primaryTranslation)}
            className="p-1 hover:bg-slate-100 rounded transition-colors duration-200"
            title={`Listen to pronunciation in ${languages.to.toUpperCase()}`}
          >
            <Volume2 className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        
        <p className="text-sm text-slate-600">
          {translation.contextExplanation}
        </p>
        {translation.contextExplanation.includes('Fallback') && (
          <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-700">
            ⚠️ Using fallback translation - API may be unavailable
          </div>
        )}
      </div>

      {/* Alternative Translations */}
      {translation.alternativeTranslations.length > 0 && (
        <div className="p-4 border-b border-slate-200">
          <h4 className="font-medium text-slate-700 mb-2">Other Meanings</h4>
          <div className="space-y-1">
            {translation.alternativeTranslations.map((alt, index) => (
              <div key={index} className="text-sm text-slate-600 bg-slate-50 px-2 py-1 rounded">
                {alt}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Examples */}
      <div className="p-4 border-b border-slate-200">
        <h4 className="font-medium text-slate-700 mb-2">Usage Examples</h4>
        <div className="space-y-2">
          {translation.examples.map((example, index) => (
            <div key={index} className="text-sm">
              <div className="text-slate-700 mb-1">"{example.original}"</div>
              <div className="text-blue-600 italic">"{example.translated}"</div>
            </div>
          ))}
        </div>
      </div>

      {/* Idiomatic Usage */}
      {translation.idiomaticUsage && (
        <div className="p-4 border-b border-slate-200">
          <h4 className="font-medium text-slate-700 mb-2">Idiomatic Usage</h4>
          <p className="text-sm text-slate-600">{translation.idiomaticUsage}</p>
        </div>
      )}

      {/* Actions */}
      <div className="p-4">
        <button
          onClick={handleAddToVocabulary}
          className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
        >
          <BookOpen className="w-4 h-4" />
          <span>Add to Vocabulary</span>
        </button>
      </div>
    </div>
    </>
  );
};

export default TranslationPopup;