import { Link } from 'react-router-dom';
import { CheckCircle2, Play, Trash2 } from 'lucide-react';
import { getLanguageMeta } from '../config/languages';
import type { StoryHistoryEntry } from '../types/story';
import { StoryCover } from './StoryCover';

function formatTimeShort(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatRelativeTime(iso: string): string {
  const diffMin = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

interface HistoryCardProps {
  entry: StoryHistoryEntry;
  onRemove: (storyId: string) => void;
}

export function HistoryCard({ entry, onRemove }: HistoryCardProps) {
  const lang = getLanguageMeta(entry.language);
  const isCompleted = entry.reading.completed || entry.listening.completed;
  const listenPct =
    entry.listening.totalDurationSec > 0
      ? Math.min(
          100,
          Math.round((entry.listening.currentTimeSec / entry.listening.totalDurationSec) * 100)
        )
      : 0;
  const displayPct = Math.max(entry.reading.readPercentage, listenPct);

  return (
    <article
      className="card"
      style={{
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <StoryCover cover={entry.cover} title={entry.title} size="sm" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
              {entry.category}
            </span>
            <span className="badge badge-neutral">{lang.name}</span>
            {isCompleted && (
              <span className="badge badge-completed">
                <CheckCircle2 size={12} />
                Completed
              </span>
            )}
          </div>
          <Link
            to={`/story/${entry.storyId}`}
            dir={lang.dir}
            className={lang.fontClass}
            style={{
              display: 'block',
              fontWeight: 700,
              fontSize: '0.98rem',
              color: 'var(--text-heading)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {entry.title}
          </Link>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Last opened {formatRelativeTime(entry.lastOpenedAt)}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
            fontWeight: 600,
          }}
        >
          <span>Read: {entry.reading.readPercentage}%</span>
          <span>
            Listened: {formatTimeShort(entry.listening.currentTimeSec)} /{' '}
            {formatTimeShort(entry.listening.totalDurationSec)}
          </span>
        </div>
        <div className="progress-track">
          <div
            className={`progress-fill ${isCompleted ? 'completed' : ''}`}
            style={{ width: `${isCompleted ? 100 : displayPct}%` }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <Link to={`/story/${entry.storyId}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
          <Play size={14} />
          Continue
        </Link>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onRemove(entry.storyId)}
          aria-label={`Remove ${entry.title} from history`}
        >
          <Trash2 size={15} />
          Remove
        </button>
      </div>
    </article>
  );
}
