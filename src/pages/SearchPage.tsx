import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Sparkles, UserCheck } from 'lucide-react';
import { AGE_GROUPS, STORY_CATEGORIES, STORY_MOODS } from '../config/categories';
import { SUPPORTED_LANGUAGES } from '../config/languages';
import { useStivora } from '../context/StivoraContext';
import { searchStories } from '../engine/searchEngine';
import { SearchBar } from '../components/SearchBar';
import { StoryCard } from '../components/StoryCard';
import type { AgeGroup, SearchFilters, StoryGenre, StoryMood, StoryType } from '../types/story';

export function SearchPage() {
  const { allStories } = useStivora();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get('q') || '';
  const [language, setLanguage] = useState<string>(searchParams.get('lang') || 'all');
  const [ageGroup, setAgeGroup] = useState<AgeGroup | 'all'>('all');
  const [genre, setGenre] = useState<StoryGenre | 'all'>(
    (searchParams.get('genre') as StoryGenre) || 'all'
  );
  const [mood, setMood] = useState<StoryMood | 'all'>('all');
  const [duration, setDuration] = useState<SearchFilters['duration']>('all');
  const [storyType, setStoryType] = useState<StoryType | 'all'>('all');

  const { bestMatch, results } = useMemo(
    () =>
      searchStories(allStories, query, {
        language,
        ageGroup,
        genre,
        mood,
        duration,
        storyType,
      }),
    [allStories, query, language, ageGroup, genre, mood, duration, storyType]
  );

  const cleanTopic = query.trim() || 'a brave explorer';

  const resetFilters = () => {
    setLanguage('all');
    setAgeGroup('all');
    setGenre('all');
    setMood('all');
    setDuration('all');
    setStoryType('all');
  };

  return (
    <div className="container section-block">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', marginBottom: '10px' }}>
          Search Stivora Stories
        </h1>
        <div style={{ maxWidth: '720px' }}>
          <SearchBar
            initialQuery={query}
            onSearchSubmit={(nextQ) => setSearchParams(nextQ ? { q: nextQ } : {})}
          />
        </div>
      </div>

      {/* Create From Search Idea / Become Hero CTAs */}
      <div
        className="soft-panel"
        style={{
          padding: '16px',
          marginBottom: '22px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
            Want something uniquely yours{query ? ` for “${query}”` : ''}?
          </div>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Turn any search into an original multi-character audio story or star in it yourself.
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              navigate('/create', {
                state: {
                  prefill: {
                    storyIdea: query
                      ? `Create an engaging story inspired by "${query}"`
                      : 'A lantern keeper uncovers a hidden library under the desert stars.',
                    makeUserHero: false,
                  },
                },
              })
            }
          >
            <Sparkles size={15} />
            Create a new story from this idea
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              navigate('/create', {
                state: {
                  prefill: {
                    storyIdea: `${cleanTopic} leads an unforgettable adventure filled with courage and wisdom.`,
                    mainCharacterName: query.trim().split(/\s+/)[0] || 'Hero',
                    makeUserHero: true,
                    userRole: 'Hero',
                  },
                },
              })
            }
          >
            <UserCheck size={15} />
            Create a story where I am the main character
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div
        className="card"
        style={{
          padding: '16px',
          marginBottom: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: 'var(--text-heading)' }}>
            <SlidersHorizontal size={16} />
            Filters
          </div>
          <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
            Reset filters
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '10px',
          }}
        >
          <select
            aria-label="Filter by language"
            className="select-control"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="all">All Languages</option>
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by age group"
            className="select-control"
            value={ageGroup}
            onChange={(e) => setAgeGroup(e.target.value as AgeGroup | 'all')}
          >
            <option value="all">All Age Groups</option>
            {AGE_GROUPS.map((ag) => (
              <option key={ag.id} value={ag.id}>
                {ag.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            className="select-control"
            value={genre}
            onChange={(e) => setGenre(e.target.value as StoryGenre | 'all')}
          >
            <option value="all">All Categories</option>
            {STORY_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by mood"
            className="select-control"
            value={mood}
            onChange={(e) => setMood(e.target.value as StoryMood | 'all')}
          >
            <option value="all">All Moods</option>
            {STORY_MOODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by listening duration"
            className="select-control"
            value={duration}
            onChange={(e) => setDuration(e.target.value as SearchFilters['duration'])}
          >
            <option value="all">Any Duration</option>
            <option value="short">Short (1–3 min)</option>
            <option value="medium">Medium (4–10 min)</option>
            <option value="long">Long (10+ min)</option>
          </select>

          <select
            aria-label="Filter by story type"
            className="select-control"
            value={storyType}
            onChange={(e) => setStoryType(e.target.value as StoryType | 'all')}
          >
            <option value="all">All Story Types</option>
            <option value="verified">Verified Stories</option>
            <option value="ai-original">AI Original</option>
            <option value="personalized">Personalized</option>
          </select>
        </div>
      </div>

      {/* Best Match */}
      {bestMatch && (
        <section style={{ marginBottom: '28px' }} aria-label="Best Match">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Best Match</h2>
          <div style={{ maxWidth: '460px' }}>
            <StoryCard story={bestMatch} highlightLabel="Best Match" />
          </div>
        </section>
      )}

      {/* Results / Similar Stories */}
      {results.length > 0 ? (
        <section aria-label="Similar and matching stories">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>
            {bestMatch ? 'Similar Stories' : 'Matching Stories'} ({results.length})
          </h2>
          <div className="story-grid">
            {results.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </section>
      ) : (
        !bestMatch && (
          <div
            className="card"
            style={{
              padding: '32px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <h2>No existing stories matched “{query}”</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '480px' }}>
              No problem—Stivora can compose an original, age-safe, multi-voice audio story from your
              exact idea in seconds.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                navigate('/create', {
                  state: { prefill: { storyIdea: query || 'A magical journey across the clouds' } },
                })
              }
            >
              <Sparkles size={16} />
              Create AI Original Story
            </button>
          </div>
        )
      )}
    </div>
  );
}
