# ContextTranslate - AI-Powered Translation App

A sophisticated React TypeScript application that provides context-aware translation using Hugging Face AI models. The app analyzes surrounding text to deliver accurate translations based on contextual meaning, cultural nuances, and domain-specific terminology.

## 🚀 Features

- **AI-Powered Context Analysis**: Uses Hugging Face models for intelligent context understanding
- **Multi-Language Support**: 10 languages with flag icons and easy language pair selection
- **Smart Text Selection**: Interactive text selection with pre-loaded sample texts across different domains
- **Vocabulary Management**: Personal vocabulary collection with context and examples
- **Real-time Translation**: Instant context-aware translations with confidence scores
- **Fallback System**: Graceful degradation to mock service if API is unavailable

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build System**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **AI**: Hugging Face Inference API

## 📋 Prerequisites

- Node.js 16+ and npm
- Hugging Face API token ([Get one here](https://huggingface.co/settings/tokens))

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Context-aware-translation-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Key**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env and add your Hugging Face API token
   VITE_HUGGINGFACE_API_KEY=your_actual_api_key_here
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Navigate to `http://localhost:5173`

## 🎯 Usage

1. **Select Text Domain**: Choose from business, literature, technical, or casual sample texts, or input custom text
2. **Select Text**: Highlight any word or phrase in the text area
3. **Get AI Translation**: View context-aware translation with explanations, alternatives, and examples
4. **Save to Vocabulary**: Add translations to your personal vocabulary collection
5. **Manage Languages**: Switch between 10 supported language pairs

## 🌍 Supported Languages

- English 🇺🇸
- Spanish 🇪🇸
- French 🇫🇷
- German 🇩🇪
- Italian 🇮🇹
- Portuguese 🇵🇹
- Russian 🇷🇺
- Chinese 🇨🇳
- Japanese 🇯🇵
- Korean 🇰🇷

## 🔧 Build for Production

```bash
npm run build
npm run preview
```

## 🚨 Error Handling

The app includes comprehensive error handling:
- API key validation
- Network error recovery
- Fallback to mock translations
- User-friendly error messages

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Header.tsx      # Navigation and language selection
│   ├── TextSelectionArea.tsx  # Text input interface
│   ├── TranslationPopup.tsx   # AI translation display
│   ├── VocabularyPanel.tsx    # Vocabulary management
│   └── LanguageSelector.tsx   # Language pair selection
├── utils/
│   └── translationService.ts  # Hugging Face AI integration
├── types.ts            # TypeScript definitions
└── App.tsx            # Main application

```

## 🔐 Security Notes

- Never commit your `.env` file with real API keys
- API keys are prefixed with `VITE_` for client-side access
- Consider implementing rate limiting for production use

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.
