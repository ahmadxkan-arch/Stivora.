import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, Heart, History, Shield, Sparkles } from 'lucide-react';
import { AGE_GROUPS } from '../config/categories';
import { useStivora } from '../context/StivoraContext';
import { HistoryCard } from '../components/HistoryCard';
import { StoryCard } from '../components/StoryCard';
import type { AgeGroup } from '../types/story';

type LibraryTab = 'history' | 'favorites' | 'completed' | 'created';

export function LibraryPage() {
  const {
    allStories,
    customStories,
    history,
    favorites,
    removeFromHistory,
    parentalControls,
    setParentalControls,
    showToast,
  } = useStivora();

  const [activeTab, setActiveTab] = useState<LibraryTab>('history');

  const favoriteStories = useMemo(
    () => allStories.filter((s) => favorites.includes(s.id)),
    [allStories, favorites]
  );

  const completedHistory = useMemo(
    () => history.filter((h) => h.reading.completed || h.listening.completed),
    [history]
  );

  const savedAiStories = useMemo(
    () => customStories.filter((s) => s.storyType === 'ai-original' || s.storyType === 'personalized'),
    [customStories]
  );

  return (
    <div className="container section-block">
      <div className="section-header">
        <div>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)' }}>My Library</h1>
          <p className="section-subtitle">
            Your reading &amp; listening history, saved favorites, completed stories, and custom creations.
          </p>
        </div>
        <Link to="/create" className="btn btn-primary btn-sm">
          <Sparkles size={15} />
          Create New Story
        </Link>
      </div>

      {/* Tabs */}
      <div className="chip-group" role="tablist" aria-label="Library sections" style={{ marginBottom: '22px' }}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          className={`chip-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <History size={15} />
          History ({history.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'favorites'}
          className={`chip-btn ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          <Heart size={15} />
          Favorites ({favoriteStories.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'completed'}
          className={`chip-btn ${activeTab === 'completed' ? 'active' : ''}`}
          onClick={() => setActiveTab('completed')}
        >
          <CheckCircle2 size={15} />
          Completed ({completedHistory.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'created'}
          className={`chip-btn ${activeTab === 'created' ? 'active' : ''}`}
          onClick={() => setActiveTab('created')}
        >
          <Bookmark size={15} />
          Saved AI Stories ({savedAiStories.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'history' && (
        history.length > 0 ? (
          <div className="story-grid">
            {history.map((entry) => (
              <HistoryCard
                key={entry.storyId}
                entry={entry}
                onRemove={(id) => {
                  removeFromHistory(id);
                  showToast('Removed from history');
                }}
              />
            ))}
          </div>
        ) : (
          <div className="card" style={{ padding: '28px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '6px' }}>No history yet</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Stories you read or listen to are automatically saved here so you can resume anytime.
            </p>
            <Link to="/explore" className="btn btn-primary btn-sm">
              Explore Stories
            </Link>
          </div>
        )
      )}

      {activeTab === 'favorites' && (
        favoriteStories.length > 0 ? (
          <div className="story-grid">
            {favoriteStories.map((s) => (
              <StoryCard key={s.id} story={s} />
            ))}
          </div>
        ) : (
          <div className="card" style={{ padding: '28px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '6px' }}>No favorite stories saved</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Tap the heart icon on any story card or story page to keep it in Favorites.
            </p>
          </div>
        )
      )}

      {activeTab === 'completed' && (
        completedHistory.length > 0 ? (
          <div className="story-grid">
            {completedHistory.map((entry) => (
              <HistoryCard
                key={entry.storyId}
                entry={entry}
                onRemove={(id) => {
                  removeFromHistory(id);
                  showToast('Removed from history');
                }}
              />
            ))}
          </div>
        ) : (
          <div className="card" style={{ padding: '28px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '6px' }}>No completed stories yet</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Finish reading or listening to a story to earn a Completed badge.
            </p>
          </div>
        )
      )}

      {activeTab === 'created' && (
        savedAiStories.length > 0 ? (
          <div className="story-grid">
            {savedAiStories.map((s) => (
              <StoryCard key={s.id} story={s} />
            ))}
          </div>
        ) : (
          <div className="card" style={{ padding: '28px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '6px' }}>No custom AI stories yet</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Create your own AI Original or Personalized story with multi-character voices.
            </p>
            <Link to="/create" className="btn btn-primary btn-sm">
              Create My Story
            </Link>
          </div>
        )
      )}

      {/* Parental Controls Readiness Panel */}
      <section
        className="soft-panel"
        style={{
          marginTop: '32px',
          padding: '18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
        }}
        aria-label="Safety and parental preferences"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Shield size={22} style={{ color: 'var(--color-royal-purple)', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
              Safety &amp; Age Preference (Guest Mode)
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Data model is structured for multi-device account sync and full parental PIN controls in Phase 2.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={parentalControls.safeModeEnabled}
              onChange={(e) => {
                setParentalControls({
                  ...parentalControls,
                  safeModeEnabled: e.target.checked,
                });
                showToast('Safety preference updated');
              }}
            />
            Safe Mode
          </label>
          <select
            aria-label="Maximum age group"
            className="select-control"
            style={{ width: 'auto', minHeight: '38px', padding: '6px 12px' }}
            value={parentalControls.maxAgeGroup}
            onChange={(e) => {
              setParentalControls({
                ...parentalControls,
                maxAgeGroup: e.target.value as AgeGroup,
              });
              showToast('Age preference updated');
            }}
          >
            {AGE_GROUPS.map((ag) => (
              <option key={ag.id} value={ag.id}>
                Max: {ag.label}
              </option>
            ))}
          </select>
        </div>
      </section>
    </div>
  );
}
