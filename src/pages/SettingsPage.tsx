import { useState } from 'react';
import {
  CheckCircle2,
  Moon,
  Settings as SettingsIcon,
  Sun,
  Trash2,
  Volume2,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../config/languages';
import { getNarratorVoices } from '../config/voices';
import { useStivora } from '../context/StivoraContext';
import { previewVoiceProfile } from '../services/audioEngine';
import type { ReaderTextSize } from '../types/story';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

const TEXT_SIZES: { id: ReaderTextSize; label: string; sample: string }[] = [
  { id: 'small', label: 'Small', sample: '0.96rem' },
  { id: 'medium', label: 'Medium', sample: '1.08rem' },
  { id: 'large', label: 'Large', sample: '1.22rem' },
  { id: 'xlarge', label: 'Extra Large', sample: '1.36rem' },
];

export function SettingsPage() {
  const {
    theme,
    setTheme,
    settings,
    updateSettings,
    history,
    clearHistory,
    apiHealth,
    showToast,
  } = useStivora();

  const narratorVoices = getNarratorVoices();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="container section-block" style={{ maxWidth: '820px' }}>
      <div style={{ marginBottom: '24px' }}>
        <span className="badge badge-ai" style={{ marginBottom: '8px' }}>
          <SettingsIcon size={13} />
          Preferences
        </span>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)' }}>Settings</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '6px' }}>
          Customize your reading, listening, voice, and theme defaults. All preferences are saved locally.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Theme */}
        <section className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h2 style={{ fontSize: '1.1rem' }}>Appearance Theme</h2>
          <div className="chip-group">
            <button
              type="button"
              className={`chip-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => {
                setTheme('light');
                showToast('Switched to Light Mode', 'success');
              }}
            >
              <Sun size={15} />
              Light Mode
            </button>
            <button
              type="button"
              className={`chip-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => {
                setTheme('dark');
                showToast('Switched to Dark Mode', 'success');
              }}
            >
              <Moon size={15} />
              Dark Mode
            </button>
          </div>
        </section>

        {/* Default Language & Narrator Voice */}
        <section className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '1.1rem' }}>Story &amp; Voice Defaults</h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
            }}
          >
            <div className="form-field">
              <label htmlFor="settings-language" className="form-label">
                Default Language
              </label>
              <select
                id="settings-language"
                className="select-control"
                value={settings.defaultLanguage}
                onChange={(e) => {
                  updateSettings({ defaultLanguage: e.target.value });
                  showToast('Default language saved', 'success');
                }}
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.nativeName})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="settings-narrator" className="form-label">
                Default Narrator Voice
              </label>
              <select
                id="settings-narrator"
                className="select-control"
                value={settings.defaultNarratorVoiceId}
                onChange={(e) => {
                  updateSettings({ defaultNarratorVoiceId: e.target.value });
                  showToast('Default narrator voice saved', 'success');
                }}
              >
                {narratorVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ alignSelf: 'flex-start', marginTop: '4px' }}
                onClick={() => {
                  previewVoiceProfile(settings.defaultNarratorVoiceId, settings.defaultLanguage);
                  showToast('Playing /api/tts narrator voice preview');
                }}
              >
                <Volume2 size={14} />
                Preview Default Narrator
              </button>
            </div>
          </div>

          <div className="soft-panel" style={{ padding: '12px 14px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            <strong>Active TTS API Provider:</strong> <code>{apiHealth.activeTtsProvider}</code>{' '}
            {apiHealth.premiumTtsConfigured ? (
              <span className="badge badge-completed" style={{ marginLeft: '6px' }}>
                <CheckCircle2 size={12} />
                Neural TTS Key Active
              </span>
            ) : (
              <span>
                — Using built-in local prosody synth. Add <code>AZURE_TTS_KEY</code>,{' '}
                <code>ELEVENLABS_API_KEY</code>, or <code>OPENAI_API_KEY</code> on the server for studio speech.
              </span>
            )}
          </div>
        </section>

        {/* Playback Speed & Reader Text Size */}
        <section className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '1.1rem' }}>Reading &amp; Audio Playback</h2>

          <div className="form-field">
            <span className="form-label">Default Playback Speed</span>
            <div className="chip-group">
              {SPEEDS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  className={`chip-btn ${settings.defaultPlaybackSpeed === spd ? 'active' : ''}`}
                  onClick={() => {
                    updateSettings({ defaultPlaybackSpeed: spd });
                    showToast(`Default playback speed set to ${spd}x`, 'success');
                  }}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <span className="form-label">Story Reader Text Size</span>
            <div className="chip-group">
              {TEXT_SIZES.map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  className={`chip-btn ${settings.textSize === sz.id ? 'active' : ''}`}
                  onClick={() => {
                    updateSettings({ textSize: sz.id });
                    showToast(`Reader text size set to ${sz.label}`, 'success');
                  }}
                >
                  {sz.label}
                </button>
              ))}
            </div>
            <p
              className={`reader-text-${settings.textSize}`}
              style={{
                marginTop: '8px',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              Preview: “With every pebble that sank into the pitcher, the cool water rose higher.”
            </p>
          </div>
        </section>

        {/* Clear History */}
        <section
          className="card"
          style={{
            padding: '20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.1rem' }}>Reading &amp; Listening History</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              You currently have {history.length} {history.length === 1 ? 'story' : 'stories'} saved in local history.
            </p>
          </div>

          {confirmClear ? (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  clearHistory();
                  setConfirmClear(false);
                  showToast('Cleared all reading & listening history', 'success');
                }}
              >
                Confirm Clear
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={history.length === 0}
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 size={15} />
              Clear History
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
