import React from 'react';
import { BookOpen, Trash2, Calendar } from 'lucide-react';
import { VocabularyItem } from '../types';

interface VocabularyPanelProps {
  vocabulary: VocabularyItem[];
  isVisible: boolean;
  onRemove: (id: string) => void;
}

const VocabularyPanel: React.FC<VocabularyPanelProps> = ({
  vocabulary,
  isVisible,
  onRemove
}) => {
  if (!isVisible) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-semibold text-slate-800">My Vocabulary</h2>
          <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded-full">
            {vocabulary.length}
          </span>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {vocabulary.length === 0 ? (
          <div className="p-6 text-center text-slate-500">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm">No vocabulary items yet</p>
            <p className="text-xs text-slate-400">
              Select and translate words to build your vocabulary
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {vocabulary.map((item) => (
              <div
                key={item.id}
                className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-slate-800">
                        {item.originalText}
                      </span>
                      <span className="text-sm text-slate-500">→</span>
                      <span className="text-blue-600 font-medium">
                        {item.translation}
                      </span>
                    </div>
                    
                    <div className="text-xs text-slate-500 mb-2">
                      "{item.context.substring(0, 80)}..."
                    </div>
                    
                    {item.examples.length > 0 && (
                      <div className="text-xs text-slate-600">
                        <strong>Example:</strong> {item.examples[0].original}
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-2 mt-2">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span className="text-xs text-slate-400">
                        {item.dateAdded.toLocaleDateString()}
                      </span>
                      <span className="text-xs bg-slate-100 text-slate-600 px-1 py-0.5 rounded">
                        {item.languagePair.from} → {item.languagePair.to}
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => onRemove(item.id)}
                    className="p-1 hover:bg-red-100 rounded transition-colors duration-200 ml-2"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VocabularyPanel;