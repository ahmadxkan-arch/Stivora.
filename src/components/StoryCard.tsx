import { Link } from 'react-router-dom';
import { Clock, Heart, Headphones, Star } from 'lucide-react';
import { getLanguageMeta } from '../config/languages';
import { useStivora } from '../context/StivoraContext';
import type { Story } from '../types/story';
import { StoryCover } from './StoryCover';
import { StoryTypeBadge } from './StoryTypeBadge';

interface StoryCardProps {
  story: Story;
  highlightLabel?: string;
}

export function StoryCard({ story, highlightLabel }: StoryCardProps) {
  const { isFavorite, toggleFavorite, showToast } = useStivora();
  const fav = isFavorite(story.id);
  const lang = getLanguageMeta(story.language);

  return (
    <article
      className="card card-interactive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: '14px',
        gap: '12px',
        height: '100%',
      }}
    >
      <div style={{ position: 'relative' }}>
        <Link to={`/story/${story.id}`} aria-label={`Open ${story.title}`}>
          <StoryCover cover={story.cover} title={story.title} size="md" />
        </Link>

        <button
          type="button"
          onClick={() => {
            toggleFavorite(story.id);
            showToast(
              fav ? 'Removed from Favorites' : 'Saved to My Library Favorites',
              'success'
            );
          }}
          aria-label={fav ? `Remove ${story.title} from favorites` : `Save ${story.title} to favorites`}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-glass)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: fav ? 'var(--color-vibrant-pink)' : 'var(--text-primary)',
          }}
        >
          <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
        </button>

        {highlightLabel && (
          <span
            className="badge badge-gold"
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
            }}
          >
            <Star size={12} fill="var(--color-golden-yellow)" style={{ color: 'var(--color-sunset-orange)' }} />
            {highlightLabel}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
        <StoryTypeBadge type={story.storyType} />
        <span className="badge badge-neutral">{lang.name}</span>
        <span className="badge badge-neutral">Ages {story.ageGroup}</span>
      </div>

      <div style={{ flex: 1 }}>
        <Link
          to={`/story/${story.id}`}
          dir={lang.dir}
          className={lang.fontClass}
          style={{
            display: 'block',
            fontFamily: lang.dir === 'rtl' ? undefined : 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1.08rem',
            color: 'var(--text-heading)',
            marginBottom: '6px',
          }}
        >
          {story.title}
        </Link>
        <p
          dir={lang.dir}
          className={lang.fontClass}
          style={{
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {story.description}
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          paddingTop: '10px',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            fontWeight: 600,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={14} />
            {story.listeningTimeMinutes} min
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Star size={14} fill="var(--color-golden-yellow)" style={{ color: 'var(--color-golden-yellow)' }} />
            {story.rating.toFixed(1)}
          </span>
        </div>

        <Link
          to={`/story/${story.id}`}
          className="btn btn-soft btn-sm"
          style={{ minHeight: '34px' }}
        >
          <Headphones size={14} />
          Listen & Read
        </Link>
      </div>
    </article>
  );
}
