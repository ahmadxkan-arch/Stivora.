import type { AgeGroup, StoryGenre, StoryMood } from '../types/story';

const BLOCKED_TERMS = [
  'kill yourself',
  'suicide',
  'self-harm',
  'murder',
  'gore',
  'torture',
  'explicit',
  'nsfw',
  'porn',
  'nude',
  'sex',
  'terrorist',
  'bomb making',
  'hate speech',
  'slur',
  'drug deal',
  'meth',
  'cocaine',
  'abuse',
];

const EARLY_CHILDHOOD_SENSITIVE = [
  'blood',
  'ghost',
  'haunted',
  'monster attack',
  'nightmare',
  'demon',
  'zombie',
  'kiss',
  'romance',
  'dating',
  'weapon',
  'gun',
  'knife',
  'sword fight',
  'death',
  'kill',
];

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  adjustedGenre?: StoryGenre;
  adjustedMood?: StoryMood;
  notice?: string;
}

export function moderateStoryInput(params: {
  text: string;
  ageGroup: AgeGroup;
  genre?: StoryGenre;
  mood?: StoryMood;
}): ModerationResult {
  const normalized = params.text.toLowerCase();

  for (const term of BLOCKED_TERMS) {
    if (normalized.includes(term)) {
      return {
        allowed: false,
        reason:
          'This prompt includes unsafe, hateful, explicit, or harmful content that Stivora does not generate. Please rephrase with a safe story idea.',
      };
    }
  }

  if (params.ageGroup === '3-6') {
    for (const term of EARLY_CHILDHOOD_SENSITIVE) {
      if (normalized.includes(term)) {
        return {
          allowed: false,
          reason:
            'For ages 3–6, Stivora avoids scary, violent, or romantic themes. Please choose a gentle idea or select an older age group.',
        };
      }
    }

    if (params.genre === 'horror' || params.mood === 'scary') {
      return {
        allowed: true,
        adjustedGenre: params.genre === 'horror' ? 'mystery' : params.genre,
        adjustedMood: params.mood === 'scary' ? 'calm' : params.mood,
        notice:
          'Adjusted scary/horror tone to a gentle, comforting mystery for ages 3–6.',
      };
    }
  }

  if (params.ageGroup === '7-12' && params.genre === 'horror') {
    return {
      allowed: true,
      adjustedGenre: 'mystery',
      adjustedMood: params.mood === 'scary' ? 'calm' : params.mood,
      notice:
        'For ages 7–12, horror is kept family-safe as a playful mystery.',
    };
  }

  return { allowed: true };
}
