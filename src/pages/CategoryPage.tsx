import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Compass, SlidersHorizontal, Sparkles } from 'lucide-react';
import { AGE_GROUPS, STORY_CATEGORIES, getCategoryMeta } from '../config/categories';
import { SUPPORTED_LANGUAGES } from '../config/languages';
import { useStivora } from '../context/StivoraContext';
import { searchStories } from '../engine/searchEngine';
import { StoryCard } from '../components/StoryCard';
import type { AgeGroup, SearchFilters, StoryGenre, StoryType } from '../types/story';

export function CategoryPage() {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const { allStories } = useStivora();

  const categoryMeta = getCategoryMeta(name || 'adventure');
  const activeGenre: StoryGenre = categoryMeta?.id || 'adventure';

  const [language, setLanguage] = useState<string>('all');
  const [ageGroup, setAgeGroup] = useState<AgeGroup | 'all'>('all');
  const [duration, setDuration] = useState<SearchFilters['duration']>('all');
  const [storyType, setStoryType] = useState<StoryType | 'all'>('all');

  const { results } = useMemo(
    () =>
      searchStories(allStories, '', {
        genre: activeGenre,
        language,
        ageGroup,
        duration,
        storyType,
      }),
    [allStories, activeGenre, language, ageGroup, duration, storyType]
  );

  const resetFilters = () => {
    setLanguage('all');
    setAgeGroup('all');
    setDuration('all');
    setStoryType('all');
  };

  if (!categoryMeta) {
    return (
      <div className="container section-block" style={{ textAlign: 'center', padding: '56px 16px' }}>
        <h1>Category Not Found</h1>
        <p style={{ color: 'var(--text-secondary)', margin: '10px 0 20px' }}>
          Choose from our 10 curated story categories below.
        </p>
        <div className="chip-group" style={{ justifyContent: 'center', marginBottom: '20px' }}>
          {STORY_CATEGORIES.map((c) => (
            <Link key={c.id} to={`/category/${c.id}`} className="chip-btn">
              {c.label}
            </Link>
          ))}
        </div>
        <Link to="/explore" className="btn btn-primary">
          Back to Explore
        </Link>
      </div>
    );
  }

  return (
    <div className="container section-block">
      <div style={{ marginBottom: '14px' }}>
        <Link to="/explore" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          All Categories
        </Link>
      </div>

      {/* Category Header */}
      <div
        className="soft-panel"
        style={{
          padding: '22px',
          marginBottom: '22px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div>
          <span className="badge badge-ai" style={{ marginBottom: '8px' }}>
            <Compass size={13} />
            Category
          </span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)' }}>
            {categoryMeta.label} Stories
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
            {categoryMeta.description}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            navigate('/create', {
              state: {
                prefill: {
                  genre: categoryMeta.id,
                  storyIdea: categoryMeta.samplePrompt,
                },
              },
            })
          }
        >
          <Sparkles size={16} />
          Create {categoryMeta.label} Story
        </button>
      </div>

      {/* Category Switcher Pills */}
      <div className="chip-group" style={{ marginBottom: '18px' }} aria-label="Switch category">
        {STORY_CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            to={`/category/${cat.id}`}
            className={`chip-btn ${cat.id === activeGenre ? 'active' : ''}`}
          >
            {cat.label}
          </Link>
        ))}
      </div>

      {/* Filters */}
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
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: 'var(--text-heading)' }}>
            <SlidersHorizontal size={16} />
            Filter {categoryMeta.label} ({results.length} stories)
          </div>
          <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
            Reset filters
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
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
                {l.name} ({l.nativeName})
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
            aria-label="Filter by duration"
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

      {/* Stories Grid */}
      {results.length > 0 ? (
        <div className="story-grid">
          {results.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      ) : (
        <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>
            No {categoryMeta.label} stories match those filters
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Try resetting the filters or generate a brand-new {categoryMeta.label} story in your preferred language.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              Show All {categoryMeta.label}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                navigate('/create', {
                  state: {
                    prefill: {
                      genre: categoryMeta.id,
                      language: language === 'all' ? 'en' : language,
                      storyIdea: categoryMeta.samplePrompt,
                    },
                  },
                })
              }
            >
              <Sparkles size={15} />
              Create {categoryMeta.label} Story
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
