import {
  Download,
  FileText,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import { getVoiceById } from '../config/voices';
import type { Story, StoryLine } from '../types/story';

interface AudioPlayerProps {
  story: Story;
  isPlaying: boolean;
  activeLineIndex: number;
  currentTimeSec: number;
  totalDurationSec: number;
  playbackSpeed: number;
  ttsProviderLabel?: string;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onRestart: () => void;
  onSpeedChange: (speed: number) => void;
  onSeekLine: (lineIndex: number) => void;
  onDownloadAudio: () => void;
  onDownloadScript: () => void;
  onShare: () => void;
}

function formatMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export function AudioPlayer({
  story,
  isPlaying,
  activeLineIndex,
  currentTimeSec,
  totalDurationSec,
  playbackSpeed,
  onPlay,
  onPause,
  onStop,
  onRestart,
  onSpeedChange,
  onSeekLine,
  onDownloadAudio,
  onDownloadScript,
  onShare,
}: AudioPlayerProps) {
  const currentLine: StoryLine | undefined = story.lines[activeLineIndex] || story.lines[0];
  const activeVoice = currentLine ? getVoiceById(currentLine.voiceId) : null;
  const remainingSec = Math.max(0, totalDurationSec - currentTimeSec);
  const progressPct =
    totalDurationSec > 0 ? Math.min(100, (currentTimeSec / totalDurationSec) * 100) : 0;

  return (
    <section
      aria-label="Multi-character audio story player"
      className="card"
      style={{
        padding: '18px',
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      {/* Active Speaker & Emotion Indicator */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <span
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-pill)',
              background: 'var(--bg-soft)',
              color: 'var(--color-royal-purple)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Volume2 size={18} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-heading)' }}>
              {currentLine ? `${currentLine.characterName} (${currentLine.type === 'dialogue' ? 'Character' : 'Narrator'})` : 'Ready to listen'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {activeVoice ? activeVoice.label : 'Natural Voice'} • Tone: {currentLine?.emotion || 'calm'}
            </div>
          </div>
        </div>

        <span className="badge badge-neutral">
          Paragraph {activeLineIndex + 1} of {story.lines.length}
        </span>
      </div>

      {/* Progress & Scrubber */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <input
          type="range"
          min={0}
          max={Math.max(0, story.lines.length - 1)}
          value={activeLineIndex}
          onChange={(e) => onSeekLine(Number(e.target.value))}
          aria-label="Jump to story paragraph"
          style={{
            width: '100%',
            accentColor: 'var(--color-royal-purple)',
            cursor: 'pointer',
          }}
        />
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            fontWeight: 600,
          }}
        >
          <span>Elapsed: {formatMMSS(currentTimeSec)}</span>
          <span>Remaining: -{formatMMSS(remainingSec)}</span>
          <span>Total: {formatMMSS(totalDurationSec)}</span>
        </div>
      </div>

      {/* Primary Transport Controls — tap-friendly for one-hand mobile use */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {isPlaying ? (
            <button
              type="button"
              onClick={onPause}
              className="btn btn-play-accent"
              aria-label="Pause audio"
            >
              <Pause size={18} />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlay}
              className="btn btn-play-accent"
              aria-label="Play audio"
            >
              <Play size={18} />
              {currentTimeSec > 0 ? 'Resume' : 'Listen Now'}
            </button>
          )}

          <button
            type="button"
            onClick={onStop}
            className="btn btn-secondary btn-sm"
            aria-label="Stop audio"
          >
            <Square size={15} />
            Stop
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="btn btn-secondary btn-sm"
            aria-label="Restart audio"
          >
            <RotateCcw size={15} />
            Restart
          </button>
        </div>

        {/* Speed Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label
            htmlFor="stivora-speed-select"
            style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}
          >
            Speed
          </label>
          <select
            id="stivora-speed-select"
            className="select-control"
            value={playbackSpeed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            style={{ width: 'auto', padding: '6px 10px', minHeight: '36px', fontSize: '0.85rem' }}
          >
            {SPEEDS.map((spd) => (
              <option key={spd} value={spd}>
                {spd}x
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Download & Share Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          paddingTop: '10px',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <button type="button" onClick={onDownloadAudio} className="btn btn-soft btn-sm">
          <Download size={14} />
          Download Audio (.wav)
        </button>
        <button type="button" onClick={onDownloadScript} className="btn btn-soft btn-sm">
          <FileText size={14} />
          Download Script (.txt)
        </button>
        <button type="button" onClick={onShare} className="btn btn-soft btn-sm">
          <Share2 size={14} />
          Share Story
        </button>
      </div>
    </section>
  );
}
