import type {
  SearchFilters,
  SearchSuggestion,
  Story,
  StoryHistoryEntry,
} from '../types/story';
import { STORY_CATEGORIES } from '../config/categories';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../config/languages';

function scoreStoryMatch(story: Story, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return story.trendingScore;

  let score = 0;
  const title = story.title.toLowerCase();
  const desc = story.description.toLowerCase();
  const tags = story.tags.join(' ').toLowerCase();
  const chars = story.characters.map((c) => c.name.toLowerCase()).join(' ');
  const langName = getLanguageMeta(story.language).name.toLowerCase();

  if (title === q) score += 120;
  else if (title.startsWith(q)) score += 90;
  else if (title.includes(q)) score += 65;

  if (chars.includes(q)) score += 55;
  if (tags.includes(q)) score += 40;
  if (story.genre.toLowerCase().includes(q)) score += 35;
  if (story.mood.toLowerCase().includes(q)) score += 30;
  if (langName.includes(q)) score += 30;
  if (desc.includes(q)) score += 20;

  // Token-level partial matching
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  for (const token of tokens) {
    if (title.includes(token)) score += 18;
    if (chars.includes(token)) score += 14;
    if (tags.includes(token)) score += 10;
    if (desc.includes(token)) score += 6;
  }

  return score;
}

export function getLiveSearchSuggestions(
  stories: Story[],
  rawQuery: string
): SearchSuggestion[] {
  const q = rawQuery.trim();
  const lower = q.toLowerCase();
  const suggestions: SearchSuggestion[] = [];

  if (!q) {
    // Helpful default suggestions
    stories.slice(0, 3).forEach((s) => {
      suggestions.push({
        id: `exact-${s.id}`,
        group: 'exact',
        label: s.title,
        sublabel: `${getLanguageMeta(s.language).name} • ${s.listeningTimeMinutes} min`,
        storyId: s.id,
        storyType: s.storyType,
      });
    });
    return suggestions;
  }

  const ranked = stories
    .map((story) => ({ story, score: scoreStoryMatch(story, q) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  // Exact / Best matching story titles
  ranked.slice(0, 3).forEach((item, idx) => {
    suggestions.push({
      id: `story-${item.story.id}`,
      group: idx === 0 && item.score >= 60 ? 'exact' : 'similar',
      label: item.story.title,
      sublabel: `${getLanguageMeta(item.story.language).name} • ${item.story.listeningTimeMinutes} min`,
      storyId: item.story.id,
      storyType: item.story.storyType,
    });
  });

  // Matching Categories
  STORY_CATEGORIES.filter(
    (c) =>
      c.label.toLowerCase().includes(lower) ||
      c.id.toLowerCase().includes(lower)
  )
    .slice(0, 2)
    .forEach((cat) => {
      suggestions.push({
        id: `cat-${cat.id}`,
        group: 'category',
        label: `${cat.label} Stories`,
        sublabel: 'Category',
        categoryId: cat.id,
        queryValue: cat.id,
      });
    });

  // Matching Languages
  SUPPORTED_LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(lower) ||
      l.nativeName.toLowerCase().includes(lower)
  )
    .slice(0, 2)
    .forEach((lang) => {
      suggestions.push({
        id: `lang-${lang.code}`,
        group: 'language',
        label: `Stories in ${lang.name} (${lang.nativeName})`,
        sublabel: 'Language',
        queryValue: lang.name,
      });
    });

  // Contextual AI Story Ideas (handles examples like "thir" -> crow adventure, "Ali" -> become Ali)
  const cleanTitle = q.charAt(0).toUpperCase() + q.slice(1);
  if (lower.includes('thir') || lower.includes('crow')) {
    suggestions.push({
      id: 'ai-crow-adventure',
      group: 'ai-idea',
      label: 'Create a crow adventure story',
      sublabel: 'AI Original Story',
      createPrefill: {
        storyIdea: 'A clever crow leads forest friends on a skyward adventure to save their summer spring.',
        mainCharacterName: 'Kalu Crow',
        genre: 'adventure',
        mood: 'motivational',
        makeUserHero: false,
      },
    });
  } else if (q.split(/\s+/).length <= 2 && /^[a-zA-Z\u0600-\u06FF\u0900-\u097F]+$/.test(q)) {
    suggestions.push({
      id: `ai-hero-${lower}`,
      group: 'ai-idea',
      label: `Create a story where you are ${cleanTitle}`,
      sublabel: 'Personalized Story',
      createPrefill: {
        storyIdea: `${cleanTitle} discovers a secret starlight compass and embarks on a brave quest.`,
        mainCharacterName: cleanTitle,
        makeUserHero: true,
        userRole: 'Hero',
        genre: 'adventure',
      },
    });
  } else {
    suggestions.push({
      id: 'ai-custom-idea',
      group: 'ai-idea',
      label: `Create an AI Original Story about "${q}"`,
      sublabel: 'Custom Multi-Voice Story',
      createPrefill: {
        storyIdea: q,
        makeUserHero: false,
      },
    });
  }

  return suggestions;
}

export function searchStories(
  stories: Story[],
  query: string,
  filters: SearchFilters = {}
): { bestMatch: Story | null; results: Story[] } {
  const filtered = stories.filter((story) => {
    if (filters.language && filters.language !== 'all' && story.language !== filters.language) {
      return false;
    }
    if (filters.ageGroup && filters.ageGroup !== 'all' && story.ageGroup !== filters.ageGroup) {
      return false;
    }
    if (filters.genre && filters.genre !== 'all' && story.genre !== filters.genre) {
      return false;
    }
    if (filters.mood && filters.mood !== 'all' && story.mood !== filters.mood) {
      return false;
    }
    if (filters.storyType && filters.storyType !== 'all' && story.storyType !== filters.storyType) {
      return false;
    }
    if (filters.duration && filters.duration !== 'all') {
      if (filters.duration === 'short' && story.listeningTimeMinutes > 3) return false;
      if (
        filters.duration === 'medium' &&
        (story.listeningTimeMinutes < 4 || story.listeningTimeMinutes > 10)
      ) {
        return false;
      }
      if (filters.duration === 'long' && story.listeningTimeMinutes <= 10) return false;
    }
    return true;
  });

  if (!query.trim()) {
    const sorted = [...filtered].sort((a, b) => b.trendingScore - a.trendingScore);
    return { bestMatch: null, results: sorted };
  }

  const scored = filtered
    .map((story) => ({ story, score: scoreStoryMatch(story, query) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { bestMatch: null, results: [] };
  }

  return {
    bestMatch: scored[0].story,
    results: scored.slice(1).map((s) => s.story),
  };
}

export function getRecommendedStories(
  allStories: Story[],
  currentStory: Story,
  history: StoryHistoryEntry[],
  limit = 3
): Story[] {
  const historyLangs = new Set(history.map((h) => h.language));
  const historyGenres = new Set(history.map((h) => h.category));

  return allStories
    .filter((s) => s.id !== currentStory.id)
    .map((candidate) => {
      let score = candidate.trendingScore * 0.25;
      if (candidate.genre === currentStory.genre) score += 40;
      if (candidate.language === currentStory.language) score += 35;
      if (candidate.ageGroup === currentStory.ageGroup) score += 20;
      if (candidate.mood === currentStory.mood) score += 15;
      if (historyLangs.has(candidate.language)) score += 10;
      if (historyGenres.has(candidate.genre)) score += 10;

      const sharedTags = candidate.tags.filter((t) => currentStory.tags.includes(t)).length;
      score += sharedTags * 12;

      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.candidate);
}
