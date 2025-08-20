import React, { useState, useRef, useCallback } from 'react';
import { FileText, Type } from 'lucide-react';

interface TextSelectionAreaProps {
  onTextSelection: (text: string, context: string, position: { x: number; y: number }) => void;
}

const sampleTexts = {
  business: `The quarterly earnings report shows significant growth in our digital transformation initiatives. The company's weight in the market has increased substantially, allowing us to leverage new opportunities. Our strategic partnerships continue to bear fruit, and we expect to see continued momentum throughout the fiscal year. The board of directors expressed confidence in our ability to scale operations while maintaining operational excellence.`,
  literature: `The old lighthouse keeper had weathered many storms, but this one felt different. As the waves crashed against the rocky shore, he noticed the weight of solitude pressing down on his shoulders. The beam of light cut through the darkness, a beacon of hope for ships lost in the tempest. He remembered his father's words about bearing responsibility for others' safety.`,
  technical: `The algorithm's performance degrades when processing large datasets due to memory constraints. We need to optimize the data structures to reduce the computational weight of each operation. The system should be able to scale horizontally while maintaining low latency. Consider implementing caching mechanisms to improve response times and reduce server load.`,
  casual: `I've been trying to lose weight for months now, but it's really challenging. My friend suggested this new workout routine that's supposed to help you shed pounds quickly. The gym instructor said I should focus on compound movements that work multiple muscle groups. I'm hoping to see results soon because summer is just around the corner.`
};

const TextSelectionArea: React.FC<TextSelectionAreaProps> = ({ onTextSelection }) => {
  const [selectedTextType, setSelectedTextType] = useState<keyof typeof sampleTexts>('business');
  const [customText, setCustomText] = useState('');
  const [useCustomText, setUseCustomText] = useState(false);
  const textAreaRef = useRef<HTMLDivElement>(null);

  const getCurrentText = () => useCustomText ? customText : sampleTexts[selectedTextType];

  const handleMouseUp = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      const selectedText = selection.toString().trim();
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      // Get surrounding context (up to 100 characters before and after)
      const fullText = getCurrentText();
      const startIndex = Math.max(0, fullText.indexOf(selectedText) - 100);
      const endIndex = Math.min(fullText.length, fullText.indexOf(selectedText) + selectedText.length + 100);
      const context = fullText.substring(startIndex, endIndex);

      onTextSelection(selectedText, context, {
        x: rect.left + rect.width / 2,
        y: rect.top - 10
      });
    }
  }, [getCurrentText, onTextSelection]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center space-x-2 mb-4">
        <FileText className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-slate-800">Select Text to Translate</h2>
      </div>

      <div className="space-y-4">
        {/* Text Type Selector */}
        <div className="flex flex-wrap gap-2">
          {Object.keys(sampleTexts).map((type) => (
            <button
              key={type}
              onClick={() => {
                setSelectedTextType(type as keyof typeof sampleTexts);
                setUseCustomText(false);
              }}
              className={`px-3 py-1 text-sm font-medium rounded-full transition-colors duration-200 ${
                !useCustomText && selectedTextType === type
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
          <button
            onClick={() => setUseCustomText(true)}
            className={`px-3 py-1 text-sm font-medium rounded-full transition-colors duration-200 ${
              useCustomText
                ? 'bg-blue-100 text-blue-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Custom Text
          </button>
        </div>

        {/* Text Area */}
        {useCustomText ? (
          <textarea
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Enter your own text here..."
            className="w-full h-64 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-slate-700 leading-relaxed"
            onMouseUp={handleMouseUp}
          />
        ) : (
          <div
            ref={textAreaRef}
            className="w-full h-64 p-4 border border-slate-300 rounded-lg bg-slate-50 overflow-y-auto cursor-text select-text text-slate-700 leading-relaxed"
            onMouseUp={handleMouseUp}
          >
            {getCurrentText()}
          </div>
        )}

        <div className="flex items-center space-x-2 text-sm text-slate-500">
          <Type className="w-4 h-4" />
          <span>Select any word or phrase to see context-aware translation</span>
        </div>
      </div>
    </div>
  );
};

export default TextSelectionArea;