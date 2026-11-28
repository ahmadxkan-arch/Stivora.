import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Globe, Sparkles } from 'lucide-react';
import { EXAMPLE_PROMPTS, STORY_CATEGORIES } from '../config/categories';
import { SUPPORTED_LANGUAGES } from '../config/languages';
import { useStivora } from '../context/StivoraContext';
import { StoryCard } from '../components/StoryCard';

export function ExplorePage() {
  const { allStories } = useStivora();
  const navigate = useNavigate();

  const trending = useMemo(
    () => [...allStories].sort((a, b) => b.trendingScore - a.trendingScore),
    [allStories]
  );

  return (
    <div className="container section-block">
      <div style={{ marginBottom: '26px' }}>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)' }}>Explore Stivora</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '6px' }}>
          Browse categories, multilingual collections, trending classics, and AI story prompts.
        </p>
      </div>

      {/* Categories */}
      <section style={{ marginBottom: '36px' }} aria-label="Story categories">
        <h2 style={{ fontSize: '1.3rem', marginBottom: '14px' }}>Categories</h2>
        <div className="category-grid">
          {STORY_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/search?genre=${cat.id}`}
              className="card card-interactive"
              style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Compass size={18} style={{ color: 'var(--color-royal-purple)' }} />
                <h3 style={{ fontSize: '1rem' }}>{cat.label}</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Languages */}
      <section style={{ marginBottom: '36px' }} aria-label="Languages">
        <h2 style={{ fontSize: '1.3rem', marginBottom: '14px' }}>Listen in Your Language</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <Link
              key={lang.code}
              to={`/search?lang=${lang.code}`}
              className="card card-interactive"
              style={{
                padding: '10px 16px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 600,
              }}
            >
              <Globe size={15} style={{ color: 'var(--color-royal-blue)' }} />
              <span>{lang.name}</span>
              <span style={{ color: 'var(--text-muted)' }}>({lang.nativeName})</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Example Prompts */}
      <section style={{ marginBottom: '36px' }} aria-label="Example prompts">
        <h2 style={{ fontSize: '1.3rem', marginBottom: '14px' }}>Example Prompts</h2>
        <div className="story-grid">
          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt.title}
              type="button"
              className="card card-interactive"
              onClick={() =>
                navigate('/create', {
                  state: {
                    prefill: {
                      storyIdea: prompt.idea,
                      genre: prompt.genre,
                      mood: prompt.mood,
                      ageGroup: prompt.ageGroup,
                      language: prompt.language,
                      listeningTimeMinutes: prompt.duration,
                    },
                  },
                })
              }
              style={{
                padding: '16px',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-ai">
                  <Sparkles size={12} />
                  {prompt.genre}
                </span>
                <span className="badge badge-neutral">{prompt.duration} min</span>
              </div>
              <h3 style={{ fontSize: '1.02rem' }}>{prompt.title}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>“{prompt.idea}”</p>
            </button>
          ))}
        </div>
      </section>

      {/* Trending Stories */}
      <section aria-label="Trending stories">
        <h2 style={{ fontSize: '1.3rem', marginBottom: '14px' }}>Trending Stories</h2>
        <div className="story-grid">
          {trending.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </section>
    </div>
  );
}
