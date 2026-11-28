export type LanguageCode = 'en' | 'ur' | 'hi' | 'ar' | 'pa' | string;

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
  fontClass: string;
  featured: boolean;
}

/**
 * Extensible Language Registry.
 * Urdu, English, Hindi, Arabic, and Punjabi are primary languages;
 * additional languages can be appended without changing UI components.
 */
export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    dir: 'ltr',
    bcp47: 'en-US',
    fontClass: '',
    featured: true,
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    dir: 'rtl',
    bcp47: 'ur-PK',
    fontClass: 'lang-ur',
    featured: true,
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    dir: 'ltr',
    bcp47: 'hi-IN',
    fontClass: 'lang-hi',
    featured: true,
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    dir: 'rtl',
    bcp47: 'ar-SA',
    fontClass: 'lang-ar',
    featured: true,
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ / پنجابی',
    dir: 'ltr',
    bcp47: 'pa-IN',
    fontClass: 'lang-hi',
    featured: true,
  },
  {
    code: 'tr',
    name: 'Turkish',
    nativeName: 'Türkçe',
    dir: 'ltr',
    bcp47: 'tr-TR',
    fontClass: '',
    featured: false,
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    dir: 'ltr',
    bcp47: 'es-ES',
    fontClass: '',
    featured: false,
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    dir: 'ltr',
    bcp47: 'fr-FR',
    fontClass: '',
    featured: false,
  },
];

export function getLanguageMeta(code: LanguageCode): LanguageMeta {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code.toLowerCase() === code.toLowerCase()) || {
      code,
      name: code.toUpperCase(),
      nativeName: code.toUpperCase(),
      dir: 'ltr',
      bcp47: 'en-US',
      fontClass: '',
      featured: false,
    }
  );
}
