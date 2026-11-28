import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Clock,
  Edit3,
  Flag,
  Heart,
  History,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { DURATION_PRESETS, STORY_MOODS } from '../config/categories';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../config/languages';
import { getVoiceById } from '../config/voices';
import { useStivora } from '../context/StivoraContext';
import { getRecommendedStories } from '../engine/searchEngine';
import { apiEditStory, apiSubmitReport } from '../services/apiClient';
import {
  buildStoryDownloadWav,
  buildStoryTranscriptText,
  speakStoryLine,
} from '../services/audioEngine';
import { saveLocalReport } from '../services/storageService';
import { AudioPlayer } from '../components/AudioPlayer';
import { StoryCard } from '../components/StoryCard';
import { StoryCover } from '../components/StoryCover';
import { StoryTypeBadge } from '../components/StoryTypeBadge';
import type { ContentReport, StoryMood } from '../types/story';

const QUICK_EDIT_ACTIONS = [
  { label: 'Shorter', instruction: 'Make this story tighter and shorter while keeping the heart of the tale.', minutes: 2 },
  { label: 'Longer', instruction: 'Expand the world-building and dialogue scenes for a longer listen.', minutes: 10 },
  { label: 'Funnier', instruction: 'Add playful humor and witty character banter.', mood: 'funny' as StoryMood },
  { label: 'More Emotional', instruction: 'Deepen the emotional warmth and heartfelt character connection.', mood: 'emotional' as StoryMood },
  { label: 'More Adventurous', instruction: 'Raise the stakes with a thrilling obstacle and brave teamwork.', mood: 'motivational' as StoryMood },
  { label: 'Change Ending', instruction: 'Rewrite the ending with an inspiring, unexpected twist.' },
];

export function StoryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    allStories,
    getStoryById,
    saveStory,
    history,
    getHistoryForStory,
    recordReadingProgress,
    recordListeningProgress,
    resetStoryProgress,
    isFavorite,
    toggleFavorite,
    showToast,
  } = useStivora();

  const story = id ? getStoryById(id) : undefined;
  const existingHistory = story ? getHistoryForStory(story.id) : undefined;

  // Audio playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIndex, setActiveLineIndex] = useState(0);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showResumePrompt, setShowResumePrompt] = useState(false);

  // Edit story state
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [editInstruction, setEditInstruction] = useState('');
  const [editLanguage, setEditLanguage] = useState('');
  const [editMood, setEditMood] = useState<StoryMood>('happy');
  const [editMinutes, setEditMinutes] = useState(5);
  const [addUserHero, setAddUserHero] = useState(false);
  const [userHeroName, setUserHeroName] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Report modal state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState<ContentReport['reason']>('inappropriate');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const stopSpeakRef = useRef<(() => void) | null>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const readingOpenedRef = useRef<string | null>(null);

  // Initialize story metadata & check resume state
  useEffect(() => {
    if (!story) return;
    setEditLanguage(story.language);
    setEditMood(story.mood);
    setEditMinutes(story.listeningTimeMinutes);
    setIsPlaying(false);
    stopSpeakRef.current?.();

    const hist = getHistoryForStory(story.id);
    if (hist && (hist.reading.readPercentage > 5 || hist.listening.currentTimeSec > 3)) {
      setShowResumePrompt(true);
      setPlaybackSpeed(hist.listening.playbackSpeed || 1);
    } else {
      setShowResumePrompt(false);
      setActiveLineIndex(0);
      setCurrentTimeSec(0);
    }

    if (readingOpenedRef.current !== story.id) {
      readingOpenedRef.current = story.id;
      recordReadingProgress(story, 0, 5);
    }

    return () => {
      stopSpeakRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story?.id]);

  // Compute cumulative time offsets for lines
  const lineOffsets = useMemo(() => {
    if (!story) return [];
    let acc = 0;
    return story.lines.map((l) => {
      const start = acc;
      acc += l.estimatedDurationSec;
      return start;
    });
  }, [story]);

  // Speech & timeline driver
  useEffect(() => {
    if (!story || !isPlaying) return;
    const line = story.lines[activeLineIndex];
    if (!line) {
      setIsPlaying(false);
      return;
    }

    lineRefs.current[activeLineIndex]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });

    const cancelSpeech = speakStoryLine({
      line,
      language: story.language,
      playbackSpeed,
      onEnd: () => {
        if (activeLineIndex < story.lines.length - 1) {
          setActiveLineIndex((prev) => prev + 1);
        } else {
          setIsPlaying(false);
          setCurrentTimeSec(story.totalDurationSec);
          recordListeningProgress(
            story,
            story.totalDurationSec,
            story.totalDurationSec,
            playbackSpeed,
            line.id
          );
          recordReadingProgress(story, story.lines.length - 1, 100);
          showToast('Story completed!', 'success');
        }
      },
    });
    stopSpeakRef.current = cancelSpeech;

    const tick = window.setInterval(() => {
      setCurrentTimeSec((prev) => {
        const next = Math.min(story.totalDurationSec, prev + 0.5 * playbackSpeed);
        return next;
      });
    }, 500);

    return () => {
      cancelSpeech();
      window.clearInterval(tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, activeLineIndex, playbackSpeed, story?.id, story?.lines]);

  // Persist listening progress periodically
  useEffect(() => {
    if (!story || currentTimeSec <= 0) return;
    const line = story.lines[activeLineIndex];
    recordListeningProgress(
      story,
      currentTimeSec,
      story.totalDurationSec,
      playbackSpeed,
      line?.id || null
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Math.floor(currentTimeSec / 3)]);

  // Track reading scroll progress
  useEffect(() => {
    if (!story) return;
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
      const estPara = Math.min(
        story.lines.length - 1,
        Math.floor((pct / 100) * story.lines.length)
      );
      if (pct > 10) {
        recordReadingProgress(story, estPara, pct);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [story, recordReadingProgress]);

  const relatedStories = useMemo(() => {
    if (!story) return [];
    return getRecommendedStories(allStories, story, history, 3);
  }, [allStories, story, history]);

  if (!story) {
    return (
      <div className="container section-block" style={{ textAlign: 'center', padding: '64px 16px' }}>
        <h1>Story Not Found</h1>
        <p style={{ color: 'var(--text-secondary)', margin: '10px 0 20px' }}>
          This story may have been removed or the link is outdated.
        </p>
        <Link to="/search" className="btn btn-primary">
          Search Stories
        </Link>
      </div>
    );
  }

  const lang = getLanguageMeta(story.language);
  const fav = isFavorite(story.id);
  const narratorVoice = getVoiceById(story.narratorVoiceId);

  const handleSeekLine = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(story.lines.length - 1, idx));
    setActiveLineIndex(safeIdx);
    setCurrentTimeSec(lineOffsets[safeIdx] || 0);
    recordReadingProgress(
      story,
      safeIdx,
      Math.round(((safeIdx + 1) / story.lines.length) * 100)
    );
  };

  const handleStop = () => {
    setIsPlaying(false);
    stopSpeakRef.current?.();
    setActiveLineIndex(0);
    setCurrentTimeSec(0);
  };

  const handleRestart = () => {
    stopSpeakRef.current?.();
    setActiveLineIndex(0);
    setCurrentTimeSec(0);
    setIsPlaying(true);
  };

  const handleDownloadAudio = () => {
    const blob = buildStoryDownloadWav(story);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${story.slug || 'stivora-story'}.wav`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded audio file (.wav)', 'success');
  };

  const handleDownloadScript = () => {
    const text = buildStoryTranscriptText(story);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${story.slug || 'stivora-story'}-script.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded multi-voice story script (.txt)', 'success');
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: story.title,
          text: story.description,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Story link copied to clipboard!', 'success');
    } catch {
      showToast('Share URL ready in your browser address bar');
    }
  };

  const handleApplyEdit = async (customInstruction?: string, overrideMood?: StoryMood, overrideMin?: number) => {
    const instr = (customInstruction ?? editInstruction).trim();
    if (!instr) {
      setEditError('Please choose a quick edit button or describe what you want to change.');
      return;
    }

    setEditError(null);
    setIsEditing(true);
    setIsPlaying(false);
    stopSpeakRef.current?.();

    const res = await apiEditStory(story, {
      storyId: story.id,
      instruction: instr,
      targetLanguage: editLanguage || story.language,
      targetMood: overrideMood || editMood,
      targetListeningMinutes: overrideMin || editMinutes,
      addUserAsHero: addUserHero,
      userCharacterName: userHeroName,
    });

    setIsEditing(false);
    if (res.error || !res.story) {
      setEditError(res.error || 'Unable to edit story.');
      return;
    }

    saveStory(res.story);
    setEditInstruction('');
    setActiveLineIndex(0);
    setCurrentTimeSec(0);
    showToast(res.notice || `Updated story (Version ${res.story.activeVersion})`, 'success');
  };

  const handleSwitchVersion = (versionNum: number) => {
    const v = story.versions?.find((item) => item.versionNumber === versionNum);
    if (!v) return;
    setIsPlaying(false);
    stopSpeakRef.current?.();
    const totalDurationSec = v.lines.reduce((s, l) => s + l.estimatedDurationSec, 0);
    saveStory({
      ...story,
      title: v.title,
      description: v.description,
      listeningTimeMinutes: v.listeningTimeMinutes,
      characters: v.characters,
      lines: v.lines,
      totalDurationSec,
      activeVersion: v.versionNumber,
      updatedAt: new Date().toISOString(),
    });
    setActiveLineIndex(0);
    setCurrentTimeSec(0);
    showToast(`Switched to Version ${versionNum}`, 'info');
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiSubmitReport({
      storyId: story.id,
      storyTitle: story.title,
      reason: reportReason,
      details: reportDetails.trim(),
    });
    saveLocalReport({
      id: res.id,
      storyId: story.id,
      storyTitle: story.title,
      reason: reportReason,
      details: reportDetails.trim(),
      createdAt: new Date().toISOString(),
    });
    setReportSent(true);
    showToast('Report submitted. Thank you for keeping Stivora safe.', 'success');
  };

  return (
    <div className="container section-block">
      <div style={{ marginBottom: '16px' }}>
        <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          Back
        </button>
      </div>

      {/* Resume Prompt Banner */}
      {showResumePrompt && existingHistory && (
        <div
          className="soft-panel"
          role="region"
          aria-label="Resume reading or listening"
          style={{
            padding: '16px',
            marginBottom: '20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
              Welcome back! Pick up where you left off
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Saved progress: {existingHistory.reading.readPercentage}% read •{' '}
              {Math.floor(existingHistory.listening.currentTimeSec / 60)}:
              {(existingHistory.listening.currentTimeSec % 60).toString().padStart(2, '0')} listened
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const idx = existingHistory.reading.lastParagraphIndex || 0;
                setActiveLineIndex(idx);
                lineRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setShowResumePrompt(false);
              }}
            >
              <BookOpen size={14} />
              Continue Reading
            </button>
            <button
              type="button"
              className="btn btn-play-accent btn-sm"
              onClick={() => {
                const lineIdx = story.lines.findIndex(
                  (l) => l.id === existingHistory.listening.lastLineId
                );
                const targetIdx = lineIdx >= 0 ? lineIdx : 0;
                setActiveLineIndex(targetIdx);
                setCurrentTimeSec(existingHistory.listening.currentTimeSec || 0);
                setIsPlaying(true);
                setShowResumePrompt(false);
              }}
            >
              <Play size={14} />
              Resume Listening
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                resetStoryProgress(story.id);
                setActiveLineIndex(0);
                setCurrentTimeSec(0);
                setShowResumePrompt(false);
              }}
            >
              <RotateCcw size={14} />
              Start Again
            </button>
          </div>
        </div>
      )}

      {/* Story Header */}
      <div
        className="card"
        style={{
          padding: '20px',
          marginBottom: '22px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '22px',
          alignItems: 'center',
        }}
      >
        <StoryCover cover={story.cover} title={story.title} size="lg" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <StoryTypeBadge type={story.storyType} />
            <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
              {story.genre}
            </span>
            <span className="badge badge-neutral">{lang.name}</span>
            <span className="badge badge-neutral">Ages {story.ageGroup}</span>
            <span className="badge badge-gold">
              <Clock size={12} />
              {story.listeningTimeMinutes} min
            </span>
          </div>

          <h1
            dir={lang.dir}
            className={lang.fontClass}
            style={{ fontSize: 'clamp(1.5rem, 3vw, 2.15rem)' }}
          >
            {story.title}
          </h1>

          <p
            dir={lang.dir}
            className={lang.fontClass}
            style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}
          >
            {story.description}
          </p>

          {story.sourceCredit && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.84rem',
                color: 'var(--badge-verified-text)',
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={16} />
              Source Credit: {story.sourceCredit}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
            <button
              type="button"
              className="btn btn-play-accent"
              onClick={() => setIsPlaying((p) => !p)}
            >
              <Play size={16} />
              {isPlaying ? 'Playing Now...' : 'Listen to Story'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                toggleFavorite(story.id);
                showToast(fav ? 'Removed from Favorites' : 'Saved to Favorites', 'success');
              }}
            >
              <Heart size={16} fill={fav ? 'var(--color-vibrant-pink)' : 'none'} />
              {fav ? 'Saved' : 'Save'}
            </button>

            {story.editable ? (
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => setShowEditPanel((v) => !v)}
              >
                <Edit3 size={16} />
                Edit Story
              </button>
            ) : (
              <span
                className="badge badge-neutral"
                title="Verified stories cannot be edited"
                style={{ padding: '8px 12px' }}
              >
                <Lock size={13} />
                Original Verified Text
              </span>
            )}

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setReportSent(false);
                setShowReportModal(true);
              }}
            >
              <Flag size={14} />
              Report
            </button>
          </div>
        </div>
      </div>

      {/* Edit Story Panel (Only for AI Original & Personalized) */}
      {story.editable && showEditPanel && (
        <section
          aria-label="Edit Story Request"
          className="card"
          style={{
            padding: '20px',
            marginBottom: '24px',
            borderColor: 'var(--color-royal-purple)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem' }}>Edit Story &amp; Regenerate Multi-Voice Audio</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Previous versions are preserved safely so you can switch back anytime.
              </p>
            </div>
            {story.versions && story.versions.length > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <History size={15} style={{ color: 'var(--text-muted)' }} />
                {story.versions.map((v) => (
                  <button
                    key={v.versionNumber}
                    type="button"
                    className={`chip-btn ${story.activeVersion === v.versionNumber ? 'active' : ''}`}
                    style={{ minHeight: '32px', padding: '4px 10px', fontSize: '0.78rem' }}
                    onClick={() => handleSwitchVersion(v.versionNumber)}
                  >
                    v{v.versionNumber}
                  </button>
                ))}
              </div>
            )}
          </div>

          {editError && (
            <div className="alert-banner error" role="alert">
              <AlertTriangle size={16} />
              <span>{editError}</span>
            </div>
          )}

          <div className="chip-group">
            {QUICK_EDIT_ACTIONS.map((qa) => (
              <button
                key={qa.label}
                type="button"
                className="chip-btn"
                disabled={isEditing}
                onClick={() => handleApplyEdit(qa.instruction, qa.mood, qa.minutes)}
              >
                <Sparkles size={13} />
                {qa.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '10px',
            }}
          >
            <select
              aria-label="Edit target language"
              className="select-control"
              value={editLanguage}
              onChange={(e) => setEditLanguage(e.target.value)}
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  Language: {l.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Edit target mood"
              className="select-control"
              value={editMood}
              onChange={(e) => setEditMood(e.target.value as StoryMood)}
            >
              {STORY_MOODS.map((m) => (
                <option key={m.id} value={m.id}>
                  Mood: {m.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Edit target listening minutes"
              className="select-control"
              value={editMinutes}
              onChange={(e) => setEditMinutes(Number(e.target.value))}
            >
              {DURATION_PRESETS.map((min) => (
                <option key={min} value={min}>
                  Duration: {min} min
                </option>
              ))}
            </select>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={addUserHero}
              onChange={(e) => setAddUserHero(e.target.checked)}
            />
            <span>Make me / replace main character as the hero</span>
          </label>

          {addUserHero && (
            <input
              type="text"
              className="input-control"
              placeholder="Enter your hero name..."
              value={userHeroName}
              onChange={(e) => setUserHeroName(e.target.value)}
            />
          )}

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input-control"
              style={{ flex: 1, minWidth: '220px' }}
              placeholder="Or type custom changes (e.g., Add a friendly talking owl and a rainy forest scene)"
              value={editInstruction}
              onChange={(e) => setEditInstruction(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={isEditing}
              onClick={() => handleApplyEdit()}
            >
              {isEditing ? 'Updating...' : 'Apply Edit & New Version'}
            </button>
          </div>
        </section>
      )}

      {/* Main Layout: Audio Player + Reader + Character Cast */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: '24px',
        }}
        className="story-reading-layout"
      >
        <AudioPlayer
          story={story}
          isPlaying={isPlaying}
          activeLineIndex={activeLineIndex}
          currentTimeSec={currentTimeSec}
          totalDurationSec={story.totalDurationSec}
          playbackSpeed={playbackSpeed}
          onPlay={() => setIsPlaying(true)}
          onPause={() => {
            setIsPlaying(false);
            stopSpeakRef.current?.();
          }}
          onStop={handleStop}
          onRestart={handleRestart}
          onSpeedChange={setPlaybackSpeed}
          onSeekLine={handleSeekLine}
          onDownloadAudio={handleDownloadAudio}
          onDownloadScript={handleDownloadScript}
          onShare={handleShare}
        />

        {/* Reading View */}
        <article
          className="card"
          style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '8px' }}
          aria-label="Story text"
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px',
            }}
          >
            <h2 style={{ fontSize: '1.2rem' }}>Story Reader</h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Tap any paragraph to listen from there
            </span>
          </div>

          {story.lines.map((line, index) => {
            const isActive = index === activeLineIndex;
            return (
              <div
                key={line.id}
                ref={(el) => {
                  lineRefs.current[index] = el;
                }}
                dir={lang.dir}
                className={`story-paragraph-block ${lang.fontClass} ${
                  isActive ? 'active-line' : ''
                }`}
                onClick={() => {
                  handleSeekLine(index);
                  setIsPlaying(true);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSeekLine(index);
                    setIsPlaying(true);
                  }
                }}
                aria-current={isActive ? 'true' : undefined}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '4px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color:
                      line.type === 'dialogue'
                        ? 'var(--color-royal-purple)'
                        : 'var(--text-muted)',
                  }}
                >
                  <span>{line.characterName}</span>
                  <span>•</span>
                  <span style={{ textTransform: 'capitalize' }}>{line.emotion}</span>
                </div>
                <p
                  style={{
                    fontSize: lang.code === 'ur' ? '1.24rem' : '1.08rem',
                    color: 'var(--text-primary)',
                  }}
                >
                  {line.text}
                </p>
              </div>
            );
          })}
        </article>

        {/* Character & Voice Cast */}
        <section className="card" style={{ padding: '20px' }} aria-label="Character voice cast">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Users size={18} style={{ color: 'var(--color-royal-purple)' }} />
            <h2 style={{ fontSize: '1.15rem' }}>Voice Cast &amp; Characters</h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
            }}
          >
            <div className="soft-panel" style={{ padding: '12px' }}>
              <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>Narrator</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {narratorVoice.label}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                {narratorVoice.toneSummary}
              </div>
            </div>

            {story.characters.map((char) => (
              <div key={char.id} className="soft-panel" style={{ padding: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{char.name}</span>
                  <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                    {char.ageProfile}
                  </span>
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {char.role} • {char.voiceLabel}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {char.personality}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Related Stories */}
      {relatedStories.length > 0 && (
        <section className="section-block" aria-labelledby="related-heading">
          <h2 id="related-heading" className="section-title" style={{ marginBottom: '16px' }}>
            You may also like
          </h2>
          <div className="story-grid">
            {relatedStories.map((rel) => (
              <StoryCard key={rel.id} story={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Report story issue"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            background: 'var(--bg-overlay)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div className="card" style={{ width: '100%', maxWidth: '460px', padding: '22px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Report Content Issue</h2>
            {reportSent ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Thank you. Your report has been logged for review.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowReportModal(false)}
                >
                  Close
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleReportSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                <div className="form-field">
                  <label htmlFor="report-reason" className="form-label">
                    Reason
                  </label>
                  <select
                    id="report-reason"
                    className="select-control"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value as ContentReport['reason'])}
                  >
                    <option value="inappropriate">Inappropriate or unsafe for age group</option>
                    <option value="inaccurate">Inaccurate facts in Verified Story</option>
                    <option value="copyright">Copyright concern</option>
                    <option value="audio">Audio pronunciation or pacing issue</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="report-details" className="form-label">
                    Details (optional)
                  </label>
                  <textarea
                    id="report-details"
                    rows={3}
                    className="textarea-control"
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Tell us what needs attention..."
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setShowReportModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
