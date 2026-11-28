import type { AgeGroup, StoryGenre, StoryMood } from '../types/story';

export interface CategoryMeta {
  id: StoryGenre;
  label: string;
  description: string;
  iconName: string;
  samplePrompt: string;
}

export const STORY_CATEGORIES: CategoryMeta[] = [
  {
    id: 'adventure',
    label: 'Adventure',
    description: 'Quests, journeys, clever teamwork, and courageous discoveries.',
    iconName: 'Compass',
    samplePrompt: 'A young mapmaker discovers a floating lantern guiding ships through misty mountains.',
  },
  {
    id: 'fantasy',
    label: 'Fantasy',
    description: 'Enchanted libraries, gentle dragons, starlight magic, and wonder.',
    iconName: 'Sparkles',
    samplePrompt: 'A hidden bookshop where every story opens a doorway into a peaceful sky kingdom.',
  },
  {
    id: 'funny',
    label: 'Funny',
    description: 'Playful mishaps, witty sidekicks, and joyful family laughs.',
    iconName: 'Smile',
    samplePrompt: 'A clumsy baker accidentally invents flying naan bread before the royal festival.',
  },
  {
    id: 'horror',
    label: 'Horror & Suspense',
    description: 'Atmospheric, age-calibrated chills and eerie mystery nights.',
    iconName: 'CloudMoon',
    samplePrompt: 'Footsteps echo in an old lighthouse whose beam switches on by itself.',
  },
  {
    id: 'mystery',
    label: 'Mystery',
    description: 'Clever riddles, missing heirlooms, and curious detective clues.',
    iconName: 'Search',
    samplePrompt: 'The town clock stops at 7:15 every evening, leaving golden feathers near the bell.',
  },
  {
    id: 'moral',
    label: 'Moral',
    description: 'Timeless wisdom, kindness, honesty, and classic fables.',
    iconName: 'Award',
    samplePrompt: 'Two village friends learn how sharing one small seed feeds an entire orchard.',
  },
  {
    id: 'islamic',
    label: 'Islamic',
    description: 'Values of patience, gratitude, mercy, and inspiring heritage tales.',
    iconName: 'Moon',
    samplePrompt: 'A traveler in old Cordoba returns a lost satchel and earns a lifelong lesson in amanah.',
  },
  {
    id: 'sci-fi',
    label: 'Sci-Fi',
    description: 'Starships, gentle robots, future cities, and cosmic curiosity.',
    iconName: 'Rocket',
    samplePrompt: 'A solar-powered pocket robot learns why humans keep handwritten diaries in space.',
  },
  {
    id: 'animals',
    label: 'Animals',
    description: 'Clever birds, woodland companions, and heartwarming animal tales.',
    iconName: 'Feather',
    samplePrompt: 'A sparrow and a tortoise build a bridge of reeds to help forest neighbors cross.',
  },
  {
    id: 'bedtime',
    label: 'Bedtime',
    description: 'Soft, soothing twilight stories crafted for peaceful sleep.',
    iconName: 'Stars',
    samplePrompt: 'A little crescent moon tucks sleepy clouds beneath a silver blanket.',
  },
];

export function getCategoryMeta(id: string): CategoryMeta | undefined {
  return STORY_CATEGORIES.find(
    (c) => c.id.toLowerCase() === id.toLowerCase() || c.label.toLowerCase() === id.toLowerCase()
  );
}

export const AGE_GROUPS: { id: AgeGroup; label: string; guidance: string }[] = [
  { id: '3-6', label: 'Ages 3–6', guidance: 'Gentle, comforting, zero violence or scary themes' },
  { id: '7-12', label: 'Ages 7–12', guidance: 'Family-safe mild adventure, magic, and wonder' },
  { id: '13-17', label: 'Ages 13–17', guidance: 'Mystery, suspense, sci-fi, and deeper emotion' },
  { id: '18+', label: 'Ages 18+', guidance: 'Rich literary depth and mature themes (safe & respectful)' },
];

export const STORY_MOODS: { id: StoryMood; label: string }[] = [
  { id: 'calm', label: 'Calm' },
  { id: 'happy', label: 'Happy' },
  { id: 'funny', label: 'Funny' },
  { id: 'motivational', label: 'Motivational' },
  { id: 'emotional', label: 'Emotional' },
  { id: 'scary', label: 'Suspenseful' },
];

export const DURATION_PRESETS = [2, 3, 5, 10, 15, 20];

export const EXAMPLE_PROMPTS: {
  title: string;
  idea: string;
  genre: StoryGenre;
  mood: StoryMood;
  ageGroup: AgeGroup;
  language: string;
  duration: number;
}[] = [
  {
    title: 'Crow & the Hidden Oasis',
    idea: 'Create a crow adventure story where a clever crow helps desert travelers find fresh water.',
    genre: 'adventure',
    mood: 'motivational',
    ageGroup: '7-12',
    language: 'en',
    duration: 5,
  },
  {
    title: 'ستاروں کا مسافر (Starlight Traveler)',
    idea: 'ایک بچہ رات کو چھت پر بیٹھ کر گرتے ہوئے ستارے سے دوستی کرتا ہے اور سچائی کا سبق سیکھتا ہے۔',
    genre: 'bedtime',
    mood: 'calm',
    ageGroup: '7-12',
    language: 'ur',
    duration: 5,
  },
  {
    title: 'Clocktower Detective',
    idea: 'Someone is leaving origami stars inside the school library before every exam.',
    genre: 'mystery',
    mood: 'happy',
    ageGroup: '13-17',
    language: 'en',
    duration: 10,
  },
  {
    title: 'رحمة في القرية (Mercy in the Village)',
    idea: 'قصة قصيرة عن طفل يساعد جارته المسنة في سقي حديقة الزيتون ويتعلم قيمة الكرم.',
    genre: 'islamic',
    mood: 'emotional',
    ageGroup: '7-12',
    language: 'ar',
    duration: 3,
  },
];
