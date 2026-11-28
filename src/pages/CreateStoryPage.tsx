import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  AGE_GROUPS,
  DURATION_PRESETS,
  EXAMPLE_PROMPTS,
  STORY_CATEGORIES,
  STORY_MOODS,
} from '../config/categories';
import { SUPPORTED_LANGUAGES } from '../config/languages';
import { getCharacterVoices, getNarratorVoices } from '../config/voices';
import { useStivora } from '../context/StivoraContext';
import { apiCreateStory } from '../services/apiClient';
import { previewVoiceProfile } from '../services/audioEngine';
import type {
  AgeGroup,
  CreateStoryRequest,
  StoryGenre,
  StoryMood,
} from '../types/story';

const HERO_ROLES = ['Hero', 'Detective', 'Magician', 'Explorer', 'Princess', 'Superhero', 'Sidekick'];

export function CreateStoryPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { saveStory, showToast } = useStivora();
  const prefill = (location.state as { prefill?: Partial<CreateStoryRequest> } | null)?.prefill;

  const narratorVoices = getNarratorVoices();
  const characterVoices = getCharacterVoices();

  const [storyIdea, setStoryIdea] = useState(prefill?.storyIdea || '');
  const [mainCharacterName, setMainCharacterName] = useState(prefill?.mainCharacterName || '');
  const [makeUserHero, setMakeUserHero] = useState(Boolean(prefill?.makeUserHero));
  const [userRole, setUserRole] = useState(prefill?.userRole || 'Hero');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(prefill?.ageGroup || '7-12');
  const [language, setLanguage] = useState(prefill?.language || 'en');
  const [genre, setGenre] = useState<StoryGenre>(prefill?.genre || 'adventure');
  const [mood, setMood] = useState<StoryMood>(prefill?.mood || 'happy');
  const [durationPreset, setDurationPreset] = useState<number | 'custom'>(
    prefill?.listeningTimeMinutes && DURATION_PRESETS.includes(prefill.listeningTimeMinutes)
      ? prefill.listeningTimeMinutes
      : 5
  );
  const [customMinutes, setCustomMinutes] = useState<number>(
    prefill?.listeningTimeMinutes || 7
  );
  const [narratorVoiceId, setNarratorVoiceId] = useState(
    prefill?.narratorVoiceId || narratorVoices[0].id
  );
  const [mainCharacterVoiceId, setMainCharacterVoiceId] = useState(
    prefill?.mainCharacterVoiceId || characterVoices[0].id
  );

  const [validationError, setValidationError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (prefill) {
      if (prefill.storyIdea !== undefined) setStoryIdea(prefill.storyIdea);
      if (prefill.mainCharacterName !== undefined) setMainCharacterName(prefill.mainCharacterName);
      if (prefill.makeUserHero !== undefined) setMakeUserHero(prefill.makeUserHero);
      if (prefill.userRole !== undefined) setUserRole(prefill.userRole);
      if (prefill.ageGroup) setAgeGroup(prefill.ageGroup);
      if (prefill.language) setLanguage(prefill.language);
      if (prefill.genre) setGenre(prefill.genre);
      if (prefill.mood) setMood(prefill.mood);
      if (prefill.listeningTimeMinutes) {
        if (DURATION_PRESETS.includes(prefill.listeningTimeMinutes)) {
          setDurationPreset(prefill.listeningTimeMinutes);
        } else {
          setDurationPreset('custom');
          setCustomMinutes(prefill.listeningTimeMinutes);
        }
      }
    }
  }, [prefill]);

  const effectiveMinutes = durationPreset === 'custom' ? customMinutes : durationPreset;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setServerError(null);

    if (storyIdea.trim().length < 6) {
      setValidationError('Please describe your story idea in at least 6 characters.');
      return;
    }
    if (mainCharacterName.trim().length < 2) {
      setValidationError('Please enter a main character name (at least 2 characters).');
      return;
    }
    if (effectiveMinutes < 1 || effectiveMinutes > 45) {
      setValidationError('Listening duration must be between 1 and 45 minutes.');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await apiCreateStory({
        storyIdea: storyIdea.trim(),
        mainCharacterName: mainCharacterName.trim(),
        makeUserHero,
        userRole,
        ageGroup,
        language,
        genre,
        mood,
        listeningTimeMinutes: effectiveMinutes,
        narratorVoiceId,
        mainCharacterVoiceId,
      });

      if (result.error || !result.story) {
        setServerError(result.error || 'Could not generate story. Please adjust your prompt.');
        setIsGenerating(false);
        return;
      }

      saveStory(result.story);
      showToast(
        result.notice || 'Your multi-voice AI story is ready!',
        'success'
      );
      navigate(`/story/${result.story.id}`);
    } catch {
      setServerError('Something went wrong while composing your story. Please try again.');
      setIsGenerating(false);
    }
  };

  return (
    <div className="container section-block" style={{ maxWidth: '880px' }}>
      <div style={{ marginBottom: '24px' }}>
        <span className="badge badge-ai" style={{ marginBottom: '10px' }}>
          <Sparkles size={13} />
          AI Story Studio
        </span>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)' }}>
          Create Your Custom Audio Story
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '6px' }}>
          Shape the characters, age group, language, mood, listening time, and natural voices.
        </p>
      </div>

      {/* Quick Starter Ideas */}
      <div className="soft-panel" style={{ padding: '14px', marginBottom: '20px' }}>
        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-heading)', marginBottom: '8px' }}>
          Need inspiration? Tap a starter prompt:
        </div>
        <div className="chip-group">
          {EXAMPLE_PROMPTS.map((p) => (
            <button
              key={p.title}
              type="button"
              className="chip-btn"
              onClick={() => {
                setStoryIdea(p.idea);
                setGenre(p.genre);
                setMood(p.mood);
                setAgeGroup(p.ageGroup);
                setLanguage(p.language);
                if (!mainCharacterName) setMainCharacterName('Zoya');
              }}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {validationError && (
        <div className="alert-banner error" role="alert" style={{ marginBottom: '16px' }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{validationError}</span>
        </div>
      )}

      {serverError && (
        <div className="alert-banner error" role="alert" style={{ marginBottom: '16px' }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{serverError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '20px' }}
        noValidate
      >
        {/* Story Idea */}
        <div className="form-field">
          <label htmlFor="story-idea" className="form-label">
            1. Your Story Idea *
          </label>
          <textarea
            id="story-idea"
            rows={3}
            className="textarea-control"
            value={storyIdea}
            onChange={(e) => setStoryIdea(e.target.value)}
            placeholder="e.g., A clever crow helps desert travelers find a hidden starlight oasis..."
            required
          />
          <span className="form-hint">
            Describe the setting, quest, or lesson in any supported language.
          </span>
        </div>

        {/* Main Character & Make Me The Hero */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '16px',
          }}
        >
          <div className="form-field">
            <label htmlFor="main-character" className="form-label">
              2. Main Character Name *
            </label>
            <input
              id="main-character"
              type="text"
              className="input-control"
              value={mainCharacterName}
              onChange={(e) => setMainCharacterName(e.target.value)}
              placeholder="e.g., Ali, Zara, Hamza..."
              required
            />
          </div>

          <div className="form-field">
            <span className="form-label">Personalization</span>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1.5px solid var(--border-subtle)',
                background: makeUserHero ? 'var(--badge-personalized-bg)' : 'var(--bg-input)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={makeUserHero}
                onChange={(e) => setMakeUserHero(e.target.checked)}
              />
              <UserCheck size={17} style={{ color: 'var(--color-vibrant-pink)' }} />
              <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                Make me the hero of this story
              </span>
            </label>
          </div>
        </div>

        {makeUserHero && (
          <div className="form-field">
            <span className="form-label">Choose Your Role</span>
            <div className="chip-group">
              {HERO_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`chip-btn ${userRole === r ? 'active' : ''}`}
                  onClick={() => setUserRole(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Age Group & Language */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '16px',
          }}
        >
          <div className="form-field">
            <label htmlFor="age-group" className="form-label">
              3. Age Group
            </label>
            <select
              id="age-group"
              className="select-control"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
            >
              {AGE_GROUPS.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.label} — {ag.guidance}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="story-language" className="form-label">
              4. Story Language
            </label>
            <select
              id="story-language"
              className="select-control"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Genre */}
        <div className="form-field">
          <span className="form-label">5. Genre</span>
          <div className="chip-group">
            {STORY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`chip-btn ${genre === cat.id ? 'active' : ''}`}
                onClick={() => setGenre(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mood */}
        <div className="form-field">
          <span className="form-label">6. Mood</span>
          <div className="chip-group">
            {STORY_MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`chip-btn ${mood === m.id ? 'active' : ''}`}
                onClick={() => setMood(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Listening Time */}
        <div className="form-field">
          <span className="form-label">7. Target Listening Time</span>
          <div className="chip-group">
            {DURATION_PRESETS.map((min) => (
              <button
                key={min}
                type="button"
                className={`chip-btn ${durationPreset === min ? 'active' : ''}`}
                onClick={() => setDurationPreset(min)}
              >
                {min} min
              </button>
            ))}
            <button
              type="button"
              className={`chip-btn ${durationPreset === 'custom' ? 'active' : ''}`}
              onClick={() => setDurationPreset('custom')}
            >
              Custom
            </button>
          </div>
          {durationPreset === 'custom' && (
            <div style={{ marginTop: '8px', maxWidth: '200px' }}>
              <input
                type="number"
                min={1}
                max={45}
                className="input-control"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Number(e.target.value))}
                aria-label="Custom listening minutes"
              />
            </div>
          )}
        </div>

        {/* Voice Previews & Selection */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '16px',
          }}
        >
          <div className="form-field">
            <label htmlFor="narrator-voice" className="form-label">
              8. Narrator Voice
            </label>
            <select
              id="narrator-voice"
              className="select-control"
              value={narratorVoiceId}
              onChange={(e) => setNarratorVoiceId(e.target.value)}
            >
              {narratorVoices.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label} ({v.ageProfile})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              style={{ alignSelf: 'flex-start', marginTop: '4px' }}
              onClick={() => {
                previewVoiceProfile(narratorVoiceId, language);
                showToast('Playing narrator voice preview');
              }}
            >
              <Volume2 size={14} />
              Preview Narrator Voice
            </button>
          </div>

          <div className="form-field">
            <label htmlFor="hero-voice" className="form-label">
              9. Main Character Voice
            </label>
            <select
              id="hero-voice"
              className="select-control"
              value={mainCharacterVoiceId}
              onChange={(e) => setMainCharacterVoiceId(e.target.value)}
            >
              {characterVoices.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label} ({v.ageProfile})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              style={{ alignSelf: 'flex-start', marginTop: '4px' }}
              onClick={() => {
                previewVoiceProfile(mainCharacterVoiceId, language);
                showToast('Playing character voice preview');
              }}
            >
              <Volume2 size={14} />
              Preview Character Voice
            </button>
          </div>
        </div>

        {/* Safety Note & Submit */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            paddingTop: '14px',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={18} style={{ color: 'var(--color-success)' }} />
            <span>Age-appropriate safety &amp; content moderation active</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 size={18} />
                Composing Multi-Voice Story...
              </>
            ) : (
              <>
                <Wand2 size={18} />
                Generate Story &amp; Audio
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
