import { GoogleGenerativeAI } from '@google/generative-ai';
import { TranslationData, LanguagePair } from '../types';

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

// Context-aware translation using Gemini 2.5 Pro
export const getContextualTranslation = async (
  text: string,
  context: string,
  languages: LanguagePair
): Promise<TranslationData> => {
  try {
    if (!import.meta.env.VITE_GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
    }

    const prompt = createTranslationPrompt(text, context, languages);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const translationText = response.text();
    
    return parseGeminiResponse(translationText, text);
  } catch (error) {
    console.error('Gemini API error:', error);
    // Fallback to mock service if API fails
    return getMockTranslation(text, context, languages);
  }
};

// Create optimized prompt for Gemini
const createTranslationPrompt = (text: string, context: string, languages: LanguagePair): string => {
  const fromLang = getLanguageName(languages.from);
  const toLang = getLanguageName(languages.to);
  
  return `You are an expert translator specializing in context-aware translation. Analyze the word or phrase "${text}" within this context:

"${context}"

Translate from ${fromLang} to ${toLang}, considering:
1. The specific contextual meaning (business, technical, casual, literary, etc.)
2. Cultural nuances and idiomatic usage
3. Domain-specific terminology
4. Part of speech in this context

Provide your response in this exact JSON format:
{
  "primaryTranslation": "most accurate translation based on context",
  "alternativeTranslations": ["alternative1", "alternative2", "alternative3"],
  "partOfSpeech": "noun/verb/adjective/etc",
  "confidence": 0.95,
  "contextExplanation": "explanation of why this translation fits the context",
  "examples": [
    {
      "original": "example sentence with the word",
      "translated": "translated example sentence"
    }
  ],
  "idiomaticUsage": "explanation of any idiomatic or cultural aspects (optional)"
}

Ensure the JSON is valid and complete.`;
};

// Parse Gemini's JSON response
const parseGeminiResponse = (responseText: string, originalText: string): TranslationData => {
  try {
    // Clean the response to extract JSON
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);
    
    return {
      primaryTranslation: parsed.primaryTranslation || originalText,
      alternativeTranslations: parsed.alternativeTranslations || [],
      partOfSpeech: parsed.partOfSpeech || 'unknown',
      confidence: Math.min(Math.max(parsed.confidence || 0.7, 0), 1),
      examples: parsed.examples || [],
      idiomaticUsage: parsed.idiomaticUsage,
      contextExplanation: parsed.contextExplanation || 'Translation provided by AI analysis'
    };
  } catch (error) {
    console.error('Error parsing Gemini response:', error);
    // Return basic fallback
    return {
      primaryTranslation: originalText,
      alternativeTranslations: [],
      partOfSpeech: 'unknown',
      confidence: 0.5,
      examples: [],
      contextExplanation: 'Error processing translation - please try again'
    };
  }
};

// Get full language name from code
const getLanguageName = (code: string): string => {
  const languageMap: Record<string, string> = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'it': 'Italian',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'zh': 'Chinese',
    'ja': 'Japanese',
    'ko': 'Korean'
  };
  return languageMap[code] || code;
};

// Fallback mock translation for when API fails
const getMockTranslation = (text: string, context: string, languages: LanguagePair): TranslationData => {
  const translations = getTranslationsByContext(text.toLowerCase(), context, languages);
  
  return {
    primaryTranslation: translations.primary,
    alternativeTranslations: translations.alternatives,
    partOfSpeech: getPartOfSpeech(text, context),
    confidence: translations.confidence,
    examples: translations.examples,
    idiomaticUsage: translations.idiomatic,
    contextExplanation: translations.explanation + ' (Fallback: API unavailable)'
  };
};

const getTranslationsByContext = (text: string, context: string, languages: LanguagePair) => {
  // Enhanced context-aware translation examples
  const contextualTranslations: Record<string, any> = {
    'maintaining': {
      business: {
        primary: languages.to === 'es' ? 'mantener/preservar' : 'maintenir/préserver',
        alternatives: languages.to === 'es' ? ['conservar', 'sostener', 'preservar'] : ['conserver', 'soutenir', 'préserver'],
        confidence: 0.94,
        explanation: `In business context, "maintaining" refers to preserving standards, relationships, or performance levels.`,
        examples: [
          {
            original: "Maintaining operational excellence is crucial",
            translated: languages.to === 'es' ? 
              "Mantener la excelencia operacional es crucial" : 
              "Maintenir l'excellence opérationnelle est crucial"
          },
          {
            original: "We focus on maintaining customer satisfaction",
            translated: languages.to === 'es' ? 
              "Nos enfocamos en mantener la satisfacción del cliente" : 
              "Nous nous concentrons sur le maintien de la satisfaction client"
          }
        ]
      },
      technical: {
        primary: languages.to === 'es' ? 'mantener/conservar' : 'maintenir/conserver',
        alternatives: languages.to === 'es' ? ['preservar', 'sostener', 'conservar'] : ['préserver', 'soutenir', 'conserver'],
        confidence: 0.91,
        explanation: `In technical context, "maintaining" refers to keeping systems, code, or infrastructure in working order.`,
        examples: [
          {
            original: "Maintaining code quality requires regular reviews",
            translated: languages.to === 'es' ? 
              "Mantener la calidad del código requiere revisiones regulares" : 
              "Maintenir la qualité du code nécessite des révisions régulières"
          }
        ]
      },
      health: {
        primary: languages.to === 'es' ? 'mantener' : 'maintenir',
        alternatives: languages.to === 'es' ? ['conservar', 'preservar'] : ['conserver', 'préserver'],
        confidence: 0.96,
        explanation: `In health context, "maintaining" refers to keeping a healthy state or routine.`,
        examples: [
          {
            original: "Maintaining a healthy diet is important",
            translated: languages.to === 'es' ? 
              "Mantener una dieta saludable es importante" : 
              "Maintenir une alimentation saine est important"
          }
        ]
      }
    },
    'weight': {
      business: {
        primary: languages.to === 'es' ? 'peso/influencia' : 'poids/influence',
        alternatives: languages.to === 'es' ? ['importancia', 'relevancia', 'influencia'] : ['importance', 'relevance', 'influence'],
        confidence: 0.92,
        explanation: `In business context, "weight" refers to importance, influence, or market power.`,
        examples: [
          {
            original: "The company's weight in the market is significant",
            translated: languages.to === 'es' ? 
              "El peso de la empresa en el mercado es significativo" : 
              "Le poids de l'entreprise sur le marché est significatif"
          }
        ],
        idiomatic: languages.to === 'es' ? 
          'En contextos empresariales, "weight" implica influencia o poder de mercado' :
          'Dans un contexte commercial, "weight" implique influence ou pouvoir de marché'
      },
      fitness: {
        primary: languages.to === 'es' ? 'peso' : 'poids',
        alternatives: languages.to === 'es' ? ['masa corporal', 'kilos'] : ['masse corporelle', 'kilos'],
        confidence: 0.96,
        explanation: `In fitness context, "weight" refers to body mass or exercise weights.`,
        examples: [
          {
            original: "I need to lose weight before summer",
            translated: languages.to === 'es' ? 
              "Necesito perder peso antes del verano" : 
              "Je dois perdre du poids avant l'été"
          }
        ]
      },
      technical: {
        primary: languages.to === 'es' ? 'peso computacional' : 'poids computationnel',
        alternatives: languages.to === 'es' ? ['carga', 'coste computacional'] : ['charge', 'coût computationnel'],
        confidence: 0.89,
        explanation: `In technical context, "weight" refers to computational load or algorithmic complexity.`,
        examples: [
          {
            original: "The computational weight of the algorithm",
            translated: languages.to === 'es' ? 
              "El peso computacional del algoritmo" : 
              "Le poids computationnel de l'algorithme"
          }
        ]
      }
    },
    'bear': {
      responsibility: {
        primary: languages.to === 'es' ? 'soportar/asumir' : 'supporter/assumer',
        alternatives: languages.to === 'es' ? ['cargar con', 'llevar', 'asumir'] : ['porter', 'endosser', 'assumer'],
        confidence: 0.94,
        explanation: `"Bear" in this context means to carry or accept responsibility.`,
        examples: [
          {
            original: "She bears the responsibility for the team",
            translated: languages.to === 'es' ? 
              "Ella asume la responsabilidad del equipo" : 
              "Elle porte la responsabilité de l'équipe"
          }
        ]
      },
      fruit: {
        primary: languages.to === 'es' ? 'dar frutos' : 'porter ses fruits',
        alternatives: languages.to === 'es' ? ['producir resultados', 'rendir'] : ['produire des résultats', 'rapporter'],
        confidence: 0.91,
        explanation: `"Bear fruit" is an idiomatic expression meaning to produce positive results.`,
        examples: [
          {
            original: "Our efforts will bear fruit soon",
            translated: languages.to === 'es' ? 
              "Nuestros esfuerzos darán fruto pronto" : 
              "Nos efforts porteront bientôt leurs fruits"
          }
        ],
        idiomatic: 'This is an idiomatic expression meaning to yield positive results or outcomes.'
      }
    },
    'scale': {
      business: {
        primary: languages.to === 'es' ? 'escalar/expandir' : 'faire évoluer/étendre',
        alternatives: languages.to === 'es' ? ['crecer', 'ampliar', 'expandir'] : ['développer', 'agrandir', 'étendre'],
        confidence: 0.93,
        explanation: `In business, "scale" means to grow or expand operations systematically.`,
        examples: [
          {
            original: "We need to scale our operations globally",
            translated: languages.to === 'es' ? 
              "Necesitamos escalar nuestras operaciones globalmente" : 
              "Nous devons faire évoluer nos opérations à l'échelle mondiale"
          }
        ]
      },
      measurement: {
        primary: languages.to === 'es' ? 'escala' : 'échelle',
        alternatives: languages.to === 'es' ? ['medida', 'proporción'] : ['mesure', 'proportion'],
        confidence: 0.97,
        explanation: `"Scale" as a measurement tool or system of measurement.`,
        examples: [
          {
            original: "The map is drawn to scale",
            translated: languages.to === 'es' ? 
              "El mapa está dibujado a escala" : 
              "La carte est dessinée à l'échelle"
          }
        ]
      }
    },
    'exercise': {
      fitness: {
        primary: languages.to === 'es' ? 'hacer ejercicio' : 'faire de l\'exercice',
        alternatives: languages.to === 'es' ? ['entrenar', 'hacer deporte'] : ['s\'entraîner', 'faire du sport'],
        confidence: 0.95,
        explanation: `In fitness context, "exercise" refers to physical activity for health and fitness.`,
        examples: [
          {
            original: "I exercise every morning",
            translated: languages.to === 'es' ? 
              "Hago ejercicio todas las mañanas" : 
              "Je fais de l'exercice tous les matins"
          }
        ]
      },
      rights: {
        primary: languages.to === 'es' ? 'ejercer' : 'exercer',
        alternatives: languages.to === 'es' ? ['usar', 'aplicar'] : ['utiliser', 'appliquer'],
        confidence: 0.93,
        explanation: `"Exercise" in legal context means to use or apply rights, powers, or authority.`,
        examples: [
          {
            original: "Exercise your right to vote",
            translated: languages.to === 'es' ? 
              "Ejerce tu derecho al voto" : 
              "Exercez votre droit de vote"
          }
        ]
      },
      practice: {
        primary: languages.to === 'es' ? 'ejercicio/práctica' : 'exercice/pratique',
        alternatives: languages.to === 'es' ? ['práctica', 'actividad'] : ['pratique', 'activité'],
        confidence: 0.88,
        explanation: `"Exercise" as a practice activity or training drill.`,
        examples: [
          {
            original: "Complete the grammar exercise",
            translated: languages.to === 'es' ? 
              "Completa el ejercicio de gramática" : 
              "Complétez l'exercice de grammaire"
          }
        ]
      }
    },
    'run': {
      fitness: {
        primary: languages.to === 'es' ? 'correr' : 'courir',
        alternatives: languages.to === 'es' ? ['trotar', 'hacer running'] : ['faire du jogging', 'faire de la course'],
        confidence: 0.97,
        explanation: `Physical activity of running for exercise or sport.`,
        examples: [
          {
            original: "I run 5 kilometers every day",
            translated: languages.to === 'es' ? 
              "Corro 5 kilómetros todos los días" : 
              "Je cours 5 kilomètres tous les jours"
          }
        ]
      },
      business: {
        primary: languages.to === 'es' ? 'dirigir/gestionar' : 'diriger/gérer',
        alternatives: languages.to === 'es' ? ['administrar', 'manejar'] : ['administrer', 'manager'],
        confidence: 0.94,
        explanation: `In business context, "run" means to manage or operate a business or organization.`,
        examples: [
          {
            original: "She runs a successful startup",
            translated: languages.to === 'es' ? 
              "Ella dirige una startup exitosa" : 
              "Elle dirige une startup prospère"
          }
        ]
      },
      technical: {
        primary: languages.to === 'es' ? 'ejecutar' : 'exécuter',
        alternatives: languages.to === 'es' ? ['correr', 'funcionar'] : ['faire tourner', 'fonctionner'],
        confidence: 0.96,
        explanation: `In technical context, "run" means to execute or operate software/systems.`,
        examples: [
          {
            original: "Run the application on the server",
            translated: languages.to === 'es' ? 
              "Ejecuta la aplicación en el servidor" : 
              "Exécutez l'application sur le serveur"
          }
        ]
      }
    },
    'break': {
      rest: {
        primary: languages.to === 'es' ? 'descanso' : 'pause',
        alternatives: languages.to === 'es' ? ['pausa', 'recreo'] : ['repos', 'récréation'],
        confidence: 0.95,
        explanation: `A period of rest or interruption from work or activity.`,
        examples: [
          {
            original: "Let's take a break from work",
            translated: languages.to === 'es' ? 
              "Tomemos un descanso del trabajo" : 
              "Prenons une pause du travail"
          }
        ]
      },
      damage: {
        primary: languages.to === 'es' ? 'romper' : 'casser',
        alternatives: languages.to === 'es' ? ['quebrar', 'fracturar'] : ['briser', 'fracturer'],
        confidence: 0.97,
        explanation: `To cause something to separate into pieces or stop functioning.`,
        examples: [
          {
            original: "Don't break the glass",
            translated: languages.to === 'es' ? 
              "No rompas el vidrio" : 
              "Ne cassez pas le verre"
          }
        ]
      }
    },
    'development': {
      business: {
        primary: languages.to === 'es' ? 'desarrollo' : 'développement',
        alternatives: languages.to === 'es' ? ['crecimiento', 'evolución'] : ['croissance', 'évolution'],
        confidence: 0.93,
        explanation: `Business growth, expansion, or advancement of projects and initiatives.`,
        examples: [
          {
            original: "Product development is our priority",
            translated: languages.to === 'es' ? 
              "El desarrollo de productos es nuestra prioridad" : 
              "Le développement de produits est notre priorité"
          }
        ]
      },
      software: {
        primary: languages.to === 'es' ? 'desarrollo' : 'développement',
        alternatives: languages.to === 'es' ? ['programación', 'creación'] : ['programmation', 'création'],
        confidence: 0.96,
        explanation: `The process of creating, building, and maintaining software applications.`,
        examples: [
          {
            original: "Software development requires careful planning",
            translated: languages.to === 'es' ? 
              "El desarrollo de software requiere planificación cuidadosa" : 
              "Le développement logiciel nécessite une planification minutieuse"
          }
        ]
      }
    },
    'performance': {
      business: {
        primary: languages.to === 'es' ? 'rendimiento' : 'performance',
        alternatives: languages.to === 'es' ? ['desempeño', 'resultados'] : ['rendement', 'résultats'],
        confidence: 0.94,
        explanation: `Business results, efficiency, or how well someone/something is doing.`,
        examples: [
          {
            original: "The team's performance exceeded expectations",
            translated: languages.to === 'es' ? 
              "El rendimiento del equipo superó las expectativas" : 
              "La performance de l'équipe a dépassé les attentes"
          }
        ]
      },
      technical: {
        primary: languages.to === 'es' ? 'rendimiento' : 'performance',
        alternatives: languages.to === 'es' ? ['desempeño', 'velocidad'] : ['rendement', 'vitesse'],
        confidence: 0.95,
        explanation: `System speed, efficiency, or computational capability.`,
        examples: [
          {
            original: "The application's performance is excellent",
            translated: languages.to === 'es' ? 
              "El rendimiento de la aplicación es excelente" : 
              "Les performances de l'application sont excellentes"
          }
        ]
      },
      entertainment: {
        primary: languages.to === 'es' ? 'actuación' : 'représentation',
        alternatives: languages.to === 'es' ? ['espectáculo', 'presentación'] : ['spectacle', 'présentation'],
        confidence: 0.97,
        explanation: `A show, concert, or artistic presentation.`,
        examples: [
          {
            original: "The actor's performance was outstanding",
            translated: languages.to === 'es' ? 
              "La actuación del actor fue excepcional" : 
              "La performance de l'acteur était exceptionnelle"
          }
        ]
      }
    },
    'operations': {
      business: {
        primary: languages.to === 'es' ? 'operaciones' : 'opérations',
        alternatives: languages.to === 'es' ? ['funcionamiento', 'actividades'] : ['fonctionnement', 'activités'],
        confidence: 0.95,
        explanation: `Business activities, processes, or day-to-day functioning of an organization.`,
        examples: [
          {
            original: "Daily operations run smoothly",
            translated: languages.to === 'es' ? 
              "Las operaciones diarias funcionan sin problemas" : 
              "Les opérations quotidiennes se déroulent sans problème"
          }
        ]
      },
      medical: {
        primary: languages.to === 'es' ? 'operaciones/cirugías' : 'opérations/chirurgies',
        alternatives: languages.to === 'es' ? ['cirugías', 'intervenciones'] : ['chirurgies', 'interventions'],
        confidence: 0.98,
        explanation: `Medical surgical procedures.`,
        examples: [
          {
            original: "The surgeon performed three operations today",
            translated: languages.to === 'es' ? 
              "El cirujano realizó tres operaciones hoy" : 
              "Le chirurgien a effectué trois opérations aujourd'hui"
          }
        ]
      }
    },
    'leverage': {
      business: {
        primary: languages.to === 'es' ? 'aprovechar' : 'tirer parti de',
        alternatives: languages.to === 'es' ? ['utilizar', 'explotar'] : ['utiliser', 'exploiter'],
        confidence: 0.92,
        explanation: `To use something to maximum advantage, especially resources or opportunities.`,
        examples: [
          {
            original: "We can leverage our expertise",
            translated: languages.to === 'es' ? 
              "Podemos aprovechar nuestra experiencia" : 
              "Nous pouvons tirer parti de notre expertise"
          }
        ]
      },
      finance: {
        primary: languages.to === 'es' ? 'apalancamiento' : 'effet de levier',
        alternatives: languages.to === 'es' ? ['endeudamiento', 'financiación'] : ['endettement', 'financement'],
        confidence: 0.89,
        explanation: `Using borrowed capital to increase potential returns on investment.`,
        examples: [
          {
            original: "The company uses financial leverage",
            translated: languages.to === 'es' ? 
              "La empresa usa apalancamiento financiero" : 
              "L'entreprise utilise l'effet de levier financier"
          }
        ]
      }
    }
  };

  // Determine context type based on surrounding text
  let contextType = 'general';
  const lowerContext = context.toLowerCase();
  
  // Business context detection
  if (lowerContext.includes('business') || lowerContext.includes('market') || 
      lowerContext.includes('company') || lowerContext.includes('earnings') ||
      lowerContext.includes('quarterly') || lowerContext.includes('operations') ||
      lowerContext.includes('strategic') || lowerContext.includes('board')) {
    contextType = 'business';
  }
  // Fitness/Health context detection
  else if (lowerContext.includes('lose weight') || lowerContext.includes('fitness') || 
           lowerContext.includes('workout') || lowerContext.includes('gym') ||
           lowerContext.includes('diet') || lowerContext.includes('health') ||
           lowerContext.includes('exercise more')) {
    contextType = 'fitness';
  }
  // Technical context detection
  else if (lowerContext.includes('algorithm') || lowerContext.includes('computational') || 
           lowerContext.includes('technical') || lowerContext.includes('system') ||
           lowerContext.includes('software') || lowerContext.includes('code') ||
           lowerContext.includes('application') || lowerContext.includes('server')) {
    contextType = 'technical';
  }
  // Medical context detection
  else if (lowerContext.includes('surgeon') || lowerContext.includes('medical') ||
           lowerContext.includes('hospital') || lowerContext.includes('patient')) {
    contextType = 'medical';
  }
  // Rights/Legal context detection
  else if (lowerContext.includes('rights') || lowerContext.includes('legal') ||
           lowerContext.includes('authority') || lowerContext.includes('power')) {
    contextType = 'rights';
  }
  // Responsibility context detection
  else if (lowerContext.includes('responsibility') || lowerContext.includes('burden') ||
           lowerContext.includes('duty') || lowerContext.includes('obligation')) {
    contextType = 'responsibility';
  }
  // Results/Success context detection
  else if (lowerContext.includes('bear fruit') || lowerContext.includes('results') ||
           lowerContext.includes('success') || lowerContext.includes('outcome')) {
    contextType = 'fruit';
  }
  // Entertainment context detection
  else if (lowerContext.includes('actor') || lowerContext.includes('show') ||
           lowerContext.includes('concert') || lowerContext.includes('stage')) {
    contextType = 'entertainment';
  }
  // Finance context detection
  else if (lowerContext.includes('financial') || lowerContext.includes('investment') ||
           lowerContext.includes('capital') || lowerContext.includes('returns')) {
    contextType = 'finance';
  }
  // Practice/Education context detection
  else if (lowerContext.includes('grammar') || lowerContext.includes('homework') ||
           lowerContext.includes('study') || lowerContext.includes('practice')) {
    contextType = 'practice';
  }
  // Rest/Break context detection
  else if (lowerContext.includes('tired') || lowerContext.includes('rest') ||
           lowerContext.includes('pause') || lowerContext.includes('break from')) {
    contextType = 'rest';
  }
  // Damage context detection
  else if (lowerContext.includes('broken') || lowerContext.includes('damage') ||
           lowerContext.includes('shatter') || lowerContext.includes('fragile')) {
    contextType = 'damage';
  }
  // Measurement context detection
  else if (lowerContext.includes('map') || lowerContext.includes('drawing') ||
           lowerContext.includes('measurement') || lowerContext.includes('proportion')) {
    contextType = 'measurement';
  }
  // Health context for maintaining
  else if (lowerContext.includes('healthy') || lowerContext.includes('diet') ||
           lowerContext.includes('wellness') || lowerContext.includes('lifestyle')) {
    contextType = 'health';
  }

  // Get context-specific translation
  const wordTranslations = contextualTranslations[text];
  if (wordTranslations && wordTranslations[contextType]) {
    return wordTranslations[contextType];
  }

  // Fallback to general translations with expanded vocabulary
  const generalTranslations: Record<string, any> = {
    'the': {
      primary: languages.to === 'es' ? 'el/la/los/las' : 'le/la/les',
      alternatives: [],
      confidence: 0.99,
      explanation: 'Definite article used to specify a particular noun',
      examples: [
        {
          original: "The cat is sleeping",
          translated: languages.to === 'es' ? "El gato está durmiendo" : "Le chat dort"
        }
      ]
    },
    'growth': {
      primary: languages.to === 'es' ? 'crecimiento' : 'croissance',
      alternatives: languages.to === 'es' ? ['desarrollo', 'expansión'] : ['développement', 'expansion'],
      confidence: 0.95,
      explanation: 'Development or increase in size, quantity, or degree',
      examples: [
        {
          original: "Economic growth is important",
          translated: languages.to === 'es' ? "El crecimiento económico es importante" : "La croissance économique est importante"
        }
      ]
    },
    'significant': {
      primary: languages.to === 'es' ? 'significativo' : 'significatif',
      alternatives: languages.to === 'es' ? ['importante', 'considerable'] : ['important', 'considérable'],
      confidence: 0.93,
      explanation: 'Large enough to be important or noticeable',
      examples: [
        {
          original: "A significant improvement",
          translated: languages.to === 'es' ? "Una mejora significativa" : "Une amélioration significative"
        }
      ]
    },
    'continue': {
      primary: languages.to === 'es' ? 'continuar' : 'continuer',
      alternatives: languages.to === 'es' ? ['seguir', 'proseguir'] : ['poursuivre', 'persévérer'],
      confidence: 0.96,
      explanation: 'To persist in an activity or process without stopping',
      examples: [
        {
          original: "We will continue our efforts",
          translated: languages.to === 'es' ? "Continuaremos nuestros esfuerzos" : "Nous continuerons nos efforts"
        }
      ]
    },
    'momentum': {
      primary: languages.to === 'es' ? 'impulso' : 'élan',
      alternatives: languages.to === 'es' ? ['inercia', 'fuerza'] : ['momentum', 'force'],
      confidence: 0.91,
      explanation: 'The force or speed of movement; impetus gained by a moving object',
      examples: [
        {
          original: "The project gained momentum",
          translated: languages.to === 'es' ? "El proyecto ganó impulso" : "Le projet a pris de l'élan"
        }
      ]
    },
    'confidence': {
      primary: languages.to === 'es' ? 'confianza' : 'confiance',
      alternatives: languages.to === 'es' ? ['seguridad', 'fe'] : ['assurance', 'foi'],
      confidence: 0.94,
      explanation: 'A feeling of self-assurance or trust in someone or something',
      examples: [
        {
          original: "I have confidence in the team",
          translated: languages.to === 'es' ? "Tengo confianza en el equipo" : "J'ai confiance en l'équipe"
        }
      ]
    },
    'ability': {
      primary: languages.to === 'es' ? 'capacidad' : 'capacité',
      alternatives: languages.to === 'es' ? ['habilidad', 'destreza'] : ['habileté', 'aptitude'],
      confidence: 0.95,
      explanation: 'The capacity or skill to do something',
      examples: [
        {
          original: "Her ability to solve problems",
          translated: languages.to === 'es' ? "Su capacidad para resolver problemas" : "Sa capacité à résoudre les problèmes"
        }
      ]
    }
  };

  return generalTranslations[text] || {
    primary: getBasicTranslation(text, languages),
    alternatives: getAlternativeTranslations(text, languages),
    confidence: 0.7,
    explanation: 'Basic translation - context analysis may improve accuracy',
    examples: [
      {
        original: `Example with "${text}"`,
        translated: `Ejemplo con "${getBasicTranslation(text, languages)}"`
      }
    ]
  };
};

const getBasicTranslation = (text: string, languages: LanguagePair): string => {
  const basicTranslations: Record<string, Record<string, string>> = {
    'maintaining': {
      'es': 'manteniendo',
      'fr': 'maintenant',
      'de': 'aufrechterhaltend',
      'it': 'mantenendo',
      'pt': 'mantendo'
    },
    'operational': {
      'es': 'operacional',
      'fr': 'opérationnel',
      'de': 'betrieblich',
      'it': 'operativo',
      'pt': 'operacional'
    },
    'excellence': {
      'es': 'excelencia',
      'fr': 'excellence',
      'de': 'Exzellenz',
      'it': 'eccellenza',
      'pt': 'excelência'
    }
  };

  return basicTranslations[text.toLowerCase()]?.[languages.to] || `[${text}]`;
};

const getAlternativeTranslations = (text: string, languages: LanguagePair): string[] => {
  const alternatives: Record<string, Record<string, string[]>> = {
    'maintaining': {
      'es': ['conservando', 'preservando', 'sosteniendo'],
      'fr': ['conservant', 'préservant', 'soutenant'],
      'de': ['bewahrend', 'erhaltend', 'unterstützend'],
      'it': ['conservando', 'preservando', 'sostenendo'],
      'pt': ['conservando', 'preservando', 'sustentando']
    }
  };

  return alternatives[text.toLowerCase()]?.[languages.to] || [];
};

const getPartOfSpeech = (text: string, context: string): string => {
  const articles = ['the', 'a', 'an'];
  const commonNouns = ['weight', 'growth', 'company', 'market', 'system', 'performance', 'operations', 'development', 'momentum', 'confidence', 'ability'];
  const commonVerbs = ['bear', 'scale', 'shows', 'continue', 'maintaining', 'run', 'break', 'exercise', 'leverage'];
  const commonAdjectives = ['significant', 'digital', 'strategic', 'operational'];
  const gerunds = ['maintaining', 'running', 'breaking', 'exercising'];

  const lowerText = text.toLowerCase();
  
  if (articles.includes(lowerText)) return 'article';
  if (gerunds.includes(lowerText)) return 'gerund';
  if (commonNouns.includes(lowerText)) return 'noun';
  if (commonVerbs.includes(lowerText)) return 'verb';
  if (commonAdjectives.includes(lowerText)) return 'adjective';
  
  // Context-based POS detection
  if (context.includes(text + 'ing') || context.includes(text + 'ed')) return 'verb';
  if (context.includes('the ' + text) || context.includes('a ' + text)) return 'noun';
  
  return 'unknown';
};