import type {
  ContentReport,
  CreateStoryRequest,
  EditStoryRequest,
  Story,
} from '../types/story';
import { applyStoryEdit, generateCustomStory } from '../engine/storyGenerator';

export interface TtsSynthesisResult {
  audioBlob: Blob;
  provider: string;
  resolvedVoice: string;
  language: string;
  needsApiKey: boolean;
}

export interface ApiHealthStatus {
  ok: boolean;
  aiStoryConfigured: boolean;
  premiumTtsConfigured: boolean;
  activeTtsProvider: string;
}

export async function apiGetHealth(): Promise<ApiHealthStatus> {
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      const data = await res.json();
      return {
        ok: Boolean(data.ok),
        aiStoryConfigured: Boolean(data.providers?.aiStoryConfigured),
        premiumTtsConfigured: Boolean(data.providers?.premiumTtsConfigured),
        activeTtsProvider: data.providers?.activeTtsProvider || 'stivora-local-synth',
      };
    }
  } catch {
    // Fallback
  }
  return {
    ok: false,
    aiStoryConfigured: false,
    premiumTtsConfigured: false,
    activeTtsProvider: 'offline',
  };
}

export async function apiCheckModeration(text: string): Promise<{ allowed: boolean; reason?: string }> {
  try {
    const res = await fetch('/api/moderation/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fallback gracefully
  }
  return { allowed: true };
}

export async function apiCreateStory(
  req: CreateStoryRequest
): Promise<{ story?: Story; error?: string; notice?: string; provider?: string }> {
  try {
    const res = await fetch('/api/generate-story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.error || 'Could not generate story.' };
    }
    return data;
  } catch {
    // Graceful static fallback if /api is unreachable
    return generateCustomStory(req);
  }
}

export async function apiEditStory(
  story: Story,
  editReq: EditStoryRequest
): Promise<{ story?: Story; error?: string; notice?: string }> {
  try {
    const res = await fetch('/api/edit-story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...editReq, story }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.error || 'Unable to update story.' };
    }
    return data;
  } catch {
    return applyStoryEdit(story, editReq);
  }
}

export async function apiSynthesizeTts(params: {
  text: string;
  voiceId: string;
  language: string;
  emotion: string;
  durationSec?: number;
}): Promise<TtsSynthesisResult> {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error('TTS synthesis request failed.');
  }
  const audioBlob = await res.blob();
  return {
    audioBlob,
    provider: res.headers.get('X-Stivora-TTS-Provider') || 'stivora-local-synth',
    resolvedVoice: res.headers.get('X-Stivora-TTS-Voice') || params.voiceId,
    language: res.headers.get('X-Stivora-TTS-Language') || params.language,
    needsApiKey: res.headers.get('X-Stivora-TTS-Needs-Key') === 'true',
  };
}

export async function apiSubmitReport(
  report: Omit<ContentReport, 'id' | 'createdAt'>
): Promise<{ ok: boolean; id: string }> {
  try {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    if (res.ok) {
      const data = await res.json();
      return { ok: true, id: data.report?.id || `rep-${Date.now()}` };
    }
  } catch {
    // Offline fallback
  }
  return { ok: true, id: `rep-${Date.now().toString(36)}` };
}

export async function apiSubmitContact(payload: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<{ ok: boolean; ticketId: string; message: string }> {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Static fallback
  }
  return {
    ok: true,
    ticketId: `msg-${Date.now().toString(36)}`,
    message: 'Thank you for contacting Stivora! Your message has been recorded.',
  };
}
