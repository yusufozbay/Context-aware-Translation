export interface LanguagePair {
  from: string;
  to: string;
}

export interface TranslationData {
  primaryTranslation: string;
  alternativeTranslations: string[];
  partOfSpeech: string;
  confidence: number;
  examples: {
    original: string;
    translated: string;
  }[];
  idiomaticUsage?: string;
  contextExplanation: string;
}

export interface VocabularyItem {
  id: string;
  originalText: string;
  translation: string;
  context: string;
  languagePair: LanguagePair;
  dateAdded: Date;
  examples: {
    original: string;
    translated: string;
  }[];
}

export interface Language {
  code: string;
  name: string;
  flag: string;
}