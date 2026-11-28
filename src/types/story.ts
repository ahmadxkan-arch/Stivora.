import type { LanguageCode } from '../config/languages';

export type StoryType = 'verified' | 'ai-original' | 'personalized';

export type AgeGroup = '3-6' | '7-12' | '13-17' | '18+';

export type StoryGenre =
  | 'adventure'
  | 'fantasy'
  | 'funny'
  | 'horror'
  | 'mystery'
  | 'moral'
  | 'islamic'
  | 'sci-fi'
  | 'animals'
  | 'bedtime';

export type StoryMood =
  | 'happy'
  | 'funny'
  | 'scary'
  | 'emotional'
  | 'motivational'
  | 'calm';

export type VoiceEmotion =
  | 'calm'
  | 'warm'
  | 'happy'
  | 'excited'
  | 'sad'
  | 'tense'
  | 'mysterious'
  | 'playful'
  | 'dramatic'
  | 'gentle';

export type CharacterAgeProfile = 'child' | 'teen' | 'adult' | 'elder';
export type CharacterGender = 'female' | 'male' | 'neutral';
export type ReaderTextSize = 'small' | 'medium' | 'large' | 'xlarge';

export interface VoiceProfile {
  id: string;
  label: string;
  roleType: 'narrator' | 'character';
  ageProfile: CharacterAgeProfile;
  gender: CharacterGender;
  toneSummary: string;
  basePitch: number;
  baseRate: number;
  supportedLanguages: LanguageCode[];
  azureVoiceByLang: Partial<Record<LanguageCode, string>>;
  elevenLabsVoiceId: string;
  openaiVoice: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  sampleLineByLang: Partial<Record<LanguageCode, string>>;
}

export interface StoryCharacter {
  id: string;
  name: string;
  role: string;
  ageProfile: CharacterAgeProfile;
  gender: CharacterGender;
  personality: string;
  voiceId: string;
  voiceLabel: string;
  isUserCharacter?: boolean;
}

export interface StoryLine {
  id: string;
  paragraphIndex: number;
  type: 'narration' | 'dialogue';
  characterId: string;
  characterName: string;
  voiceId: string;
  emotion: VoiceEmotion;
  text: string;
  pauseBeforeMs: number;
  pauseAfterMs: number;
  estimatedDurationSec: number;
}

export interface StoryVersion {
  versionNumber: number;
  createdAt: string;
  editInstruction: string;
  title: string;
  description: string;
  listeningTimeMinutes: number;
  characters: StoryCharacter[];
  lines: StoryLine[];
}

export interface StoryCoverTheme {
  palette: 'royal' | 'sunset' | 'emerald' | 'rose' | 'indigo' | 'gold';
  motif: 'feather' | 'star' | 'moon' | 'compass' | 'book' | 'spark';
  imageUrl?: string;
}

export interface Story {
  id: string;
  slug: string;
  title: string;
  description: string;
  storyType: StoryType;
  editable: boolean;
  sourceCredit?: string;
  language: LanguageCode;
  ageGroup: AgeGroup;
  genre: StoryGenre;
  mood: StoryMood;
  listeningTimeMinutes: number;
  totalDurationSec: number;
  tags: string[];
  cover: StoryCoverTheme;
  narratorVoiceId: string;
  characters: StoryCharacter[];
  lines: StoryLine[];
  versions?: StoryVersion[];
  activeVersion?: number;
  trendingScore: number;
  rating: number;
  createdAt: string;
  updatedAt: string;
  isPreviewSample?: boolean;
}

export interface CreateStoryRequest {
  storyIdea: string;
  mainCharacterName: string;
  makeUserHero: boolean;
  userRole: string;
  ageGroup: AgeGroup;
  language: LanguageCode;
  genre: StoryGenre;
  mood: StoryMood;
  listeningTimeMinutes: number;
  narratorVoiceId: string;
  mainCharacterVoiceId: string;
}

export interface EditStoryRequest {
  storyId: string;
  instruction: string;
  quickAction?: string;
  targetLanguage?: LanguageCode;
  targetMood?: StoryMood;
  targetGenre?: StoryGenre;
  targetListeningMinutes?: number;
  addUserAsHero?: boolean;
  userCharacterName?: string;
}

export interface StoryHistoryEntry {
  storyId: string;
  title: string;
  category: StoryGenre;
  language: LanguageCode;
  storyType: StoryType;
  cover: StoryCoverTheme;
  reading: {
    lastParagraphIndex: number;
    scrollPercentage: number;
    readPercentage: number;
    completed: boolean;
  };
  listening: {
    currentTimeSec: number;
    totalDurationSec: number;
    playbackSpeed: number;
    lastLineId: string | null;
    completed: boolean;
  };
  lastOpenedAt: string;
  userId: string | null;
  syncStatus: 'local' | 'synced';
}

export interface UserSettings {
  defaultLanguage: LanguageCode;
  defaultNarratorVoiceId: string;
  defaultPlaybackSpeed: number;
  textSize: ReaderTextSize;
}

export interface SearchSuggestion {
  id: string;
  group: 'exact' | 'similar' | 'category' | 'language' | 'ai-idea';
  label: string;
  sublabel?: string;
  storyId?: string;
  storyType?: StoryType;
  categoryId?: StoryGenre;
  queryValue?: string;
  createPrefill?: Partial<CreateStoryRequest>;
}

export interface SearchFilters {
  language?: LanguageCode | 'all';
  ageGroup?: AgeGroup | 'all';
  genre?: StoryGenre | 'all';
  mood?: StoryMood | 'all';
  duration?: 'all' | 'short' | 'medium' | 'long';
  storyType?: StoryType | 'all';
}

export interface ContentReport {
  id: string;
  storyId: string;
  storyTitle: string;
  reason: 'inappropriate' | 'inaccurate' | 'copyright' | 'audio' | 'other';
  details: string;
  createdAt: string;
}

export interface ParentalControlsConfig {
  safeModeEnabled: boolean;
  maxAgeGroup: AgeGroup;
}
