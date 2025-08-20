import React, { useState } from 'react';
import TextSelectionArea from './components/TextSelectionArea';
import TranslationPopup from './components/TranslationPopup';
import VocabularyPanel from './components/VocabularyPanel';
import Header from './components/Header';
import { TranslationData, VocabularyItem, LanguagePair } from './types';

function App() {
  const [selectedText, setSelectedText] = useState('');
  const [selectionContext, setSelectionContext] = useState('');
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
  const [showPopup, setShowPopup] = useState(false);
  const [currentLanguages, setCurrentLanguages] = useState<LanguagePair>({
    from: 'en',
    to: 'es'
  });
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);
  const [showVocabulary, setShowVocabulary] = useState(false);

  const handleTextSelection = (text: string, context: string, position: { x: number; y: number }) => {
    if (text.trim()) {
      setSelectedText(text);
      setSelectionContext(context);
      setPopupPosition(position);
      setShowPopup(true);
    } else {
      setShowPopup(false);
    }
  };

  const handleAddToVocabulary = (translation: TranslationData) => {
    const vocabularyItem: VocabularyItem = {
      id: Date.now().toString(),
      originalText: selectedText,
      translation: translation.primaryTranslation,
      context: selectionContext,
      languagePair: currentLanguages,
      dateAdded: new Date(),
      examples: translation.examples
    };

    setVocabulary(prev => [vocabularyItem, ...prev]);
  };

  const handleRemoveFromVocabulary = (id: string) => {
    setVocabulary(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Header 
        currentLanguages={currentLanguages}
        onLanguageChange={setCurrentLanguages}
        onToggleVocabulary={() => setShowVocabulary(!showVocabulary)}
        vocabularyCount={vocabulary.length}
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <TextSelectionArea onTextSelection={handleTextSelection} />
          </div>
          
          <div className="lg:col-span-1">
            <VocabularyPanel
              vocabulary={vocabulary}
              isVisible={showVocabulary}
              onRemove={handleRemoveFromVocabulary}
            />
          </div>
        </div>
      </main>

      {showPopup && (
        <TranslationPopup
          selectedText={selectedText}
          context={selectionContext}
          position={popupPosition}
          languages={currentLanguages}
          onClose={() => setShowPopup(false)}
          onAddToVocabulary={handleAddToVocabulary}
        />
      )}
    </div>
  );
}

export default App;