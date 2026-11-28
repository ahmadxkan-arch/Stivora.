import type { LanguageCode } from '../config/languages';
import { getVoiceById } from '../config/voices';
import type { Story, StoryLine } from '../types/story';
import { apiSynthesizeTts } from './apiClient';

/**
 * Multi-character TTS Audio Engine powered by /api/tts (no browser Web Speech API).
 * Swappable backend providers: Azure Neural TTS (Urdu/Hindi/Arabic/Punjabi/English),
 * ElevenLabs Multilingual v2, OpenAI TTS, or local prosody WAV synthesis fallback.
 */

const ttsBlobCache = new Map<string, { url: string; provider: string; resolvedVoice: string; needsApiKey: boolean }>();

export interface TtsPlaybackMeta {
  provider: string;
  resolvedVoice: string;
  needsApiKey: boolean;
}

async function getCachedTtsAudio(params: {
  text: string;
  voiceId: string;
  language: string;
  emotion: string;
  durationSec?: number;
}) {
  const key = `${params.language}:${params.voiceId}:${params.emotion}:${params.text}`;
  const existing = ttsBlobCache.get(key);
  if (existing) return existing;

  const res = await apiSynthesizeTts(params);
  const url = URL.createObjectURL(res.audioBlob);
  const entry = {
    url,
    provider: res.provider,
    resolvedVoice: res.resolvedVoice,
    needsApiKey: res.needsApiKey,
  };
  ttsBlobCache.set(key, entry);
  return entry;
}

export function previewVoiceProfile(
  voiceId: string,
  language: LanguageCode,
  onMeta?: (meta: TtsPlaybackMeta) => void
): () => void {
  const voice = getVoiceById(voiceId);
  const text =
    voice.sampleLineByLang[language] ||
    voice.sampleLineByLang.en ||
    'Hello! Welcome to Stivora, where stories come alive.';

  let cancelled = false;
  let audioEl: HTMLAudioElement | null = null;

  getCachedTtsAudio({
    text,
    voiceId,
    language,
    emotion: 'warm',
    durationSec: 3.5,
  })
    .then((entry) => {
      if (cancelled) return;
      onMeta?.({
        provider: entry.provider,
        resolvedVoice: entry.resolvedVoice,
        needsApiKey: entry.needsApiKey,
      });
      audioEl = new Audio(entry.url);
      audioEl.play().catch(() => {
        // Autoplay policy or headless environment
      });
    })
    .catch(() => {
      // Handled gracefully
    });

  return () => {
    cancelled = true;
    if (audioEl) {
      audioEl.pause();
      audioEl.src = '';
    }
  };
}

export function speakStoryLine(params: {
  line: StoryLine;
  language: LanguageCode;
  playbackSpeed: number;
  onMeta?: (meta: TtsPlaybackMeta) => void;
  onEnd: () => void;
}): () => void {
  const { line, language, playbackSpeed, onMeta, onEnd } = params;
  const adjustedDurationMs = Math.max(
    1400,
    Math.round(((line.estimatedDurationSec * 1000) + line.pauseAfterMs) / playbackSpeed)
  );

  let finished = false;
  let audioEl: HTMLAudioElement | null = null;
  let startTimer: number | null = null;
  let safetyTimer: number | null = null;

  const finishOnce = () => {
    if (finished) return;
    finished = true;
    if (startTimer !== null) window.clearTimeout(startTimer);
    if (safetyTimer !== null) window.clearTimeout(safetyTimer);
    if (audioEl) {
      audioEl.onended = null;
      audioEl.onerror = null;
    }
    onEnd();
  };

  startTimer = window.setTimeout(async () => {
    if (finished) return;
    // Safety timer guarantees timeline advances smoothly even if browser blocks audio playback
    safetyTimer = window.setTimeout(finishOnce, adjustedDurationMs + 1200);

    try {
      const entry = await getCachedTtsAudio({
        text: line.text,
        voiceId: line.voiceId,
        language,
        emotion: line.emotion,
        durationSec: line.estimatedDurationSec,
      });
      if (finished) return;

      onMeta?.({
        provider: entry.provider,
        resolvedVoice: entry.resolvedVoice,
        needsApiKey: entry.needsApiKey,
      });

      audioEl = new Audio(entry.url);
      audioEl.playbackRate = Math.min(2.0, Math.max(0.5, playbackSpeed));
      audioEl.onended = () => {
        window.setTimeout(finishOnce, Math.round(line.pauseAfterMs / playbackSpeed));
      };
      audioEl.onerror = () => {
        // Let safetyTimer advance cleanly
      };
      await audioEl.play();
    } catch {
      // Safety timer handles progression cleanly
    }
  }, Math.round(line.pauseBeforeMs / playbackSpeed));

  return () => {
    finished = true;
    if (startTimer !== null) window.clearTimeout(startTimer);
    if (safetyTimer !== null) window.clearTimeout(safetyTimer);
    if (audioEl) {
      audioEl.pause();
      audioEl.currentTime = 0;
    }
  };
}

export async function fetchStoryDownloadAudio(story: Story): Promise<Blob> {
  const combinedText = story.lines.map((l) => l.text).join(' ');
  try {
    const res = await apiSynthesizeTts({
      text: combinedText.slice(0, 2500),
      voiceId: story.narratorVoiceId,
      language: story.language,
      emotion: 'calm',
      durationSec: Math.min(20, Math.max(4, story.lines.length * 1.5)),
    });
    return res.audioBlob;
  } catch {
    return buildFallbackWav(story);
  }
}

function buildFallbackWav(story: Story): Blob {
  const sampleRate = 22050;
  const totalSec = Math.min(16, Math.max(4, story.lines.length * 1.4));
  const numSamples = Math.floor(sampleRate * totalSec);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const sample = Math.sin(2 * Math.PI * 220 * t) * 0.08;
    view.setInt16(44 + i * 2, sample * 0x7fff, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function buildStoryTranscriptText(story: Story): string {
  const header = [
    `Title: ${story.title}`,
    `Type: ${story.storyType}`,
    story.sourceCredit ? `Source: ${story.sourceCredit}` : null,
    `Language: ${story.language.toUpperCase()} | Age: ${story.ageGroup} | Duration: ~${story.listeningTimeMinutes} min`,
    '',
    story.description,
    '',
    '--- Story Script ---',
    '',
  ]
    .filter(Boolean)
    .join('\n');

  const body = story.lines
    .map((line) =>
      line.type === 'dialogue'
        ? `[${line.characterName} (${line.emotion})]: ${line.text}`
        : `[Narrator (${line.emotion})]: ${line.text}`
    )
    .join('\n\n');

  return `${header}${body}\n`;
}
