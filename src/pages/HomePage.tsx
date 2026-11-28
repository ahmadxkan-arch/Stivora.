import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Feather,
  Headphones,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { EXAMPLE_PROMPTS, STORY_CATEGORIES } from '../config/categories';
import { BRAND_CONFIG } from '../config/brand';
import { SUPPORTED_LANGUAGES } from '../config/languages';
import { useStivora } from '../context/StivoraContext';
import { FlowingDivider } from '../components/FlowingDivider';
import { HistoryCard } from '../components/HistoryCard';
import { SearchBar } from '../components/SearchBar';
import { StoryCard } from '../components/StoryCard';

export function HomePage() {
  const { allStories, history, removeFromHistory, showToast } = useStivora();
  const navigate = useNavigate();

  const trendingStories = useMemo(
    () => [...allStories].sort((a, b) => b.trendingScore - a.trendingScore).slice(0, 6),
    [allStories]
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-tagline-pill">
              <Feather size={15} style={{ color: 'var(--color-royal-purple)' }} />
              <span>{BRAND_CONFIG.name} • {BRAND_CONFIG.tagline}</span>
            </div>

            <h1 className="hero-title">
              Discover Verified Classics &amp;{' '}
              <span className="hero-gradient-accent">Bring Your Own Stories Alive</span>
            </h1>

            <p className="hero-subtitle">
              Search timeless tales or craft original multi-voice audio stories in Urdu, English,
              Hindi, Arabic, and Punjabi—with natural character voices and expressive pacing.
            </p>

            <FlowingDivider variant="hero" />

            <div style={{ width: '100%', maxWidth: '680px' }}>
              <SearchBar placeholder='Try "Thirsty Crow", "Ali", "Urdu", or any story idea...' />
            </div>

            <div className="hero-cta-row">
              <Link to="/create" className="btn btn-primary btn-lg">
                <Wand2 size={18} />
                Create My Story
              </Link>
              <Link to="/search" className="btn btn-secondary btn-lg">
                <Search size={18} />
                Search Stories
              </Link>
            </div>

            {/* Language Quick Pills */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '4px',
              }}
            >
              {SUPPORTED_LANGUAGES.filter((l) => l.featured).map((lang) => (
                <Link
                  key={lang.code}
                  to={`/search?lang=${lang.code}`}
                  className="badge badge-neutral"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  {lang.name} ({lang.nativeName})
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Continue Reading & Listening */}
      <section className="section-block" aria-labelledby="continue-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="continue-heading" className="section-title">
                Continue Reading &amp; Listening
              </h2>
              <p className="section-subtitle">
                Pick up right where you left off—your reading position and audio timestamp stay saved.
              </p>
            </div>
            {history.length > 0 && (
              <Link to="/library" className="btn btn-ghost btn-sm">
                View All History <ArrowRight size={15} />
              </Link>
            )}
          </div>

          {history.length > 0 ? (
            <div className="story-grid">
              {history.slice(0, 3).map((entry) => (
                <HistoryCard
                  key={entry.storyId}
                  entry={entry}
                  onRemove={(id) => {
                    removeFromHistory(id);
                    showToast('Removed from reading & listening history');
                  }}
                />
              ))}
            </div>
          ) : (
            <div
              className="soft-panel"
              style={{
                padding: '20px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Headphones size={22} style={{ color: 'var(--color-royal-purple)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
                    Your story journey starts here
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Open or listen to any story below and your progress will appear here automatically.
                  </div>
                </div>
              </div>
              <Link to="/story/verified-thirsty-crow" className="btn btn-soft btn-sm">
                Try “Thirsty Crow”
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Trending Stories */}
      <section className="section-block" aria-labelledby="trending-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="trending-heading" className="section-title">
                Trending Stories
              </h2>
              <p className="section-subtitle">
                Authentic verified classics and community favorites across languages.
              </p>
            </div>
            <Link to="/explore" className="btn btn-ghost btn-sm">
              Explore All <ArrowRight size={15} />
            </Link>
          </div>

          <div className="story-grid">
            {trendingStories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </div>
      </section>

      <div className="container">
        <FlowingDivider />
      </div>

      {/* Story Categories */}
      <section className="section-block" aria-labelledby="categories-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="categories-heading" className="section-title">
                Story Categories
              </h2>
              <p className="section-subtitle">
                Explore age-appropriate adventures, moral fables, heritage tales, and cozy mysteries.
              </p>
            </div>
          </div>

          <div className="category-grid">
            {STORY_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/search?genre=${cat.id}`}
                className="card card-interactive"
                style={{
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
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
        </div>
      </section>

      {/* Example Story Prompts */}
      <section className="section-block" aria-labelledby="prompts-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="prompts-heading" className="section-title">
                Example Story Prompts
              </h2>
              <p className="section-subtitle">
                Tap any spark below to pre-fill your own custom multi-voice audio story.
              </p>
            </div>
          </div>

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
                  padding: '18px',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <span className="badge badge-ai">
                    <Sparkles size={12} />
                    {prompt.genre}
                  </span>
                  <span className="badge badge-neutral">{prompt.duration} min</span>
                </div>
                <h3 style={{ fontSize: '1.02rem' }}>{prompt.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  “{prompt.idea}”
                </p>
                <span
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: 'var(--text-link)',
                    marginTop: 'auto',
                  }}
                >
                  Use this prompt →
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
