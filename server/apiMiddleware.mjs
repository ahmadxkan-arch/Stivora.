import {
  editStoryOnServer,
  generateStoryOnServer,
  loadStarterStories,
  moderateInput,
} from './storyEngine.mjs';

/**
 * Language-accurate TTS Voice Mapping for swappable providers:
 * - Azure Neural TTS (native Urdu, Hindi, Arabic, Punjabi, English voices)
 * - ElevenLabs Multilingual v2
 * - OpenAI TTS
 * - Local Prosody Audio Synth fallback (when no external API key is configured)
 */
const VOICE_MAP = {
  'narrator-warm-storyteller': {
    pitchHz: 220,
    elevenLabs: 'EXAVITQu4vr4xnSDxMaL',
    openai: 'nova',
    azure: { en: 'en-US-AriaNeural', ur: 'ur-PK-UzmaNeural', hi: 'hi-IN-SwaraNeural', ar: 'ar-SA-ZariyahNeural', pa: 'pa-IN-VaaniNeural' },
  },
  'narrator-deep-chronicle': {
    pitchHz: 145,
    elevenLabs: 'VR6AewLTigWG4xSOukaG',
    openai: 'onyx',
    azure: { en: 'en-GB-RyanNeural', ur: 'ur-PK-AsadNeural', hi: 'hi-IN-MadhurNeural', ar: 'ar-SA-HamedNeural', pa: 'pa-IN-OjasNeural' },
  },
  'narrator-bright-energetic': {
    pitchHz: 185,
    elevenLabs: 'TxGEqnHWrfWFTfGW9XjX',
    openai: 'echo',
    azure: { en: 'en-US-GuyNeural', ur: 'ur-IN-SalmanNeural', hi: 'hi-IN-MadhurNeural', ar: 'ar-EG-ShakirNeural', pa: 'pa-IN-OjasNeural' },
  },
  'char-child-curious': {
    pitchHz: 310,
    elevenLabs: 'MF3mGyEYCl7XYWbV9V6O',
    openai: 'shimmer',
    azure: { en: 'en-US-AnaNeural', ur: 'ur-IN-GulNeural', hi: 'hi-IN-SwaraNeural', ar: 'ar-EG-SalmaNeural', pa: 'pa-IN-VaaniNeural' },
  },
  'char-child-boy-brave': {
    pitchHz: 285,
    elevenLabs: 'yoZ06aMxZJJ28mfd3POQ',
    openai: 'fable',
    azure: { en: 'en-US-ChristopherNeural', ur: 'ur-PK-AsadNeural', hi: 'hi-IN-MadhurNeural', ar: 'ar-SA-HamedNeural', pa: 'pa-IN-OjasNeural' },
  },
  'char-teen-energetic': {
    pitchHz: 245,
    elevenLabs: '21m00Tcm4TlvDq8ikWAM',
    openai: 'alloy',
    azure: { en: 'en-US-JennyNeural', ur: 'ur-PK-UzmaNeural', hi: 'hi-IN-SwaraNeural', ar: 'ar-SA-ZariyahNeural', pa: 'pa-IN-VaaniNeural' },
  },
  'char-playful-comic': {
    pitchHz: 255,
    elevenLabs: 'AZnzlk1XvdvUeBnXmlld',
    openai: 'fable',
    azure: { en: 'en-US-BrandonNeural', ur: 'ur-IN-SalmanNeural', hi: 'hi-IN-MadhurNeural', ar: 'ar-EG-ShakirNeural', pa: 'pa-IN-OjasNeural' },
  },
  'char-elder-sage': {
    pitchHz: 130,
    elevenLabs: 'pNInz6obpgDQGcFmaJgB',
    openai: 'onyx',
    azure: { en: 'en-US-DavisNeural', ur: 'ur-PK-AsadNeural', hi: 'hi-IN-MadhurNeural', ar: 'ar-SA-HamedNeural', pa: 'pa-IN-OjasNeural' },
  },
  'char-dramatic-antagonist': {
    pitchHz: 122,
    elevenLabs: 'ErXwobaYiN019PkySvjV',
    openai: 'onyx',
    azure: { en: 'en-GB-ThomasNeural', ur: 'ur-PK-AsadNeural', hi: 'hi-IN-MadhurNeural', ar: 'ar-SA-HamedNeural', pa: 'pa-IN-OjasNeural' },
  },
};

const BCP47_MAP = {
  en: 'en-US',
  ur: 'ur-PK',
  hi: 'hi-IN',
  ar: 'ar-SA',
  pa: 'pa-IN',
};

const EMOTION_FACTOR = {
  calm: 0.96,
  warm: 1.0,
  gentle: 1.02,
  happy: 1.08,
  excited: 1.14,
  playful: 1.12,
  sad: 0.88,
  tense: 0.92,
  mysterious: 0.9,
  dramatic: 0.86,
};

const inMemoryReports = [];
const inMemoryContacts = [];
const generatedStories = new Map();

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a gentle, expressive acoustic WAV buffer matching character pitch,
 * emotion cadence, and text duration when external TTS keys are absent.
 */
function buildLocalProsodyWav({ text, pitchHz, emotion, durationSec }) {
  const sampleRate = 22050;
  const wordCount = Math.max(2, String(text || '').trim().split(/\s+/).length);
  const safeDuration = Math.min(18, Math.max(2.2, durationSec || wordCount * 0.42));
  const numSamples = Math.floor(sampleRate * safeDuration);
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  const emotionMult = EMOTION_FACTOR[emotion] || 1.0;
  const baseF0 = (pitchHz || 200) * emotionMult;
  const syllableRate = 3.2;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const syllablePhase = (t * syllableRate) % 1;
    const syllableEnv = Math.sin(Math.PI * syllablePhase) ** 1.6;
    const fadeIn = Math.min(1, t / 0.08);
    const fadeOut = Math.min(1, (safeDuration - t) / 0.12);
    const contour = 1 + 0.05 * Math.sin(2 * Math.PI * 0.65 * t);
    const freq = baseF0 * contour;

    // Warm soft harmonic timbre (fundamental + gentle 2nd harmonic)
    const wave =
      0.72 * Math.sin(2 * Math.PI * freq * t) +
      0.28 * Math.sin(2 * Math.PI * freq * 1.5 * t);
    const amp = 0.09 * fadeIn * fadeOut * (0.25 + 0.75 * syllableEnv);
    const int16 = Math.max(-1, Math.min(1, wave * amp)) * 0x7fff;
    buffer.writeInt16LE(Math.round(int16), 44 + i * 2);
  }

  return buffer;
}

async function synthesizeWithProvider({ text, voiceId, language, emotion, durationSec }) {
  const voiceCfg = VOICE_MAP[voiceId] || VOICE_MAP['narrator-warm-storyteller'];
  const langCode = (language || 'en').toLowerCase();
  const azureVoice = voiceCfg.azure[langCode] || voiceCfg.azure.en;
  const bcp47 = BCP47_MAP[langCode] || 'en-US';

  // 1. Azure Neural TTS (best native support for Urdu, Hindi, Arabic, Punjabi, English)
  if (process.env.AZURE_TTS_KEY && process.env.AZURE_TTS_REGION) {
    const ssml = `<speak version="1.0" xml:lang="${bcp47}"><voice name="${azureVoice}">${escapeXml(text)}</voice></speak>`;
    const endpoint = `https://${process.env.AZURE_TTS_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': process.env.AZURE_TTS_KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      },
      body: ssml,
    });
    if (r.ok) {
      const arrayBuf = await r.arrayBuffer();
      return {
        audioBuffer: Buffer.from(arrayBuf),
        contentType: 'audio/mpeg',
        provider: 'azure-neural-tts',
        resolvedVoice: azureVoice,
        needsApiKey: false,
      };
    }
  }

  // 2. ElevenLabs Multilingual v2
  if (process.env.ELEVENLABS_API_KEY) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceCfg.elevenLabs}`, {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.55, similarity_boost: 0.78 },
      }),
    });
    if (r.ok) {
      const arrayBuf = await r.arrayBuffer();
      return {
        audioBuffer: Buffer.from(arrayBuf),
        contentType: 'audio/mpeg',
        provider: 'elevenlabs-multilingual-v2',
        resolvedVoice: voiceCfg.elevenLabs,
        needsApiKey: false,
      };
    }
  }

  // 3. OpenAI TTS
  if (process.env.OPENAI_API_KEY) {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: voiceCfg.openai,
        input: text,
      }),
    });
    if (r.ok) {
      const arrayBuf = await r.arrayBuffer();
      return {
        audioBuffer: Buffer.from(arrayBuf),
        contentType: 'audio/mpeg',
        provider: 'openai-tts',
        resolvedVoice: voiceCfg.openai,
        needsApiKey: false,
      };
    }
  }

  // 4. Built-in Local Prosody Fallback (swappable without touching client code)
  const wav = buildLocalProsodyWav({
    text,
    pitchHz: voiceCfg.pitchHz,
    emotion,
    durationSec,
  });

  return {
    audioBuffer: wav,
    contentType: 'audio/wav',
    provider: 'stivora-local-synth',
    resolvedVoice: azureVoice,
    needsApiKey: true,
  };
}

export async function stivoraApiMiddleware(req, res, next) {
  const [rawPath, queryStr] = (req.url || '/').split('?');
  const url = rawPath || '/';
  const method = (req.method || 'GET').toUpperCase();
  const params = new URLSearchParams(queryStr || '');

  try {
    if (url === '/health' && method === 'GET') {
      const ttsProvider =
        process.env.AZURE_TTS_KEY && process.env.AZURE_TTS_REGION
          ? 'azure-neural-tts'
          : process.env.ELEVENLABS_API_KEY
          ? 'elevenlabs-multilingual-v2'
          : process.env.OPENAI_API_KEY
          ? 'openai-tts'
          : 'stivora-local-synth';

      return sendJson(res, 200, {
        ok: true,
        service: 'stivora-api',
        providers: {
          aiStoryConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
          premiumTtsConfigured: ttsProvider !== 'stivora-local-synth',
          activeTtsProvider: ttsProvider,
        },
        timestamp: new Date().toISOString(),
      });
    }

    if (url === '/stories' && method === 'GET') {
      const starters = loadStarterStories();
      const all = [...Array.from(generatedStories.values()), ...starters];
      const cat = (params.get('category') || '').toLowerCase();
      const q = (params.get('q') || '').toLowerCase();
      const filtered = all.filter((s) => {
        if (cat && s.genre.toLowerCase() !== cat) return false;
        if (
          q &&
          !s.title.toLowerCase().includes(q) &&
          !s.description.toLowerCase().includes(q) &&
          !(s.tags || []).some((t) => t.toLowerCase().includes(q))
        ) {
          return false;
        }
        return true;
      });
      return sendJson(res, 200, { stories: filtered, total: filtered.length });
    }

    if (url.startsWith('/stories/') && method === 'GET') {
      const id = decodeURIComponent(url.replace('/stories/', ''));
      const starters = loadStarterStories();
      const all = [...Array.from(generatedStories.values()), ...starters];
      const found = all.find((s) => s.id === id || s.slug === id);
      if (!found) return sendJson(res, 404, { error: 'Story not found.' });
      return sendJson(res, 200, { story: found });
    }

    if (url === '/generate-story' && method === 'POST') {
      const body = await readBody(req);
      const result = generateStoryOnServer(body);
      if (result.error) {
        return sendJson(res, 400, { error: result.error });
      }
      generatedStories.set(result.story.id, result.story);
      return sendJson(res, 201, result);
    }

    if (url === '/edit-story' && method === 'POST') {
      const body = await readBody(req);
      const existing = body.story || generatedStories.get(body.storyId);
      const result = editStoryOnServer(existing, body);
      if (result.error) {
        return sendJson(res, 400, { error: result.error });
      }
      generatedStories.set(result.story.id, result.story);
      return sendJson(res, 200, result);
    }

    if (url === '/tts' && method === 'POST') {
      const body = await readBody(req);
      if (!body.text) {
        return sendJson(res, 400, { error: 'text is required for TTS synthesis.' });
      }
      const synth = await synthesizeWithProvider({
        text: String(body.text),
        voiceId: String(body.voiceId || 'narrator-warm-storyteller'),
        language: String(body.language || 'en'),
        emotion: String(body.emotion || 'calm'),
        durationSec: Number(body.durationSec || 0),
      });

      res.statusCode = 200;
      res.setHeader('Content-Type', synth.contentType);
      res.setHeader('Content-Length', synth.audioBuffer.length);
      res.setHeader('X-Stivora-TTS-Provider', synth.provider);
      res.setHeader('X-Stivora-TTS-Voice', synth.resolvedVoice);
      res.setHeader('X-Stivora-TTS-Language', String(body.language || 'en'));
      res.setHeader('X-Stivora-TTS-Needs-Key', synth.needsApiKey ? 'true' : 'false');
      res.end(synth.audioBuffer);
      return;
    }

    if (url === '/moderation/check' && method === 'POST') {
      const body = await readBody(req);
      const result = moderateInput({
        text: body.text || '',
        ageGroup: body.ageGroup || '7-12',
        genre: body.genre,
        mood: body.mood,
      });
      return sendJson(res, 200, result);
    }

    if (url === '/reports' && method === 'POST') {
      const body = await readBody(req);
      if (!body.storyId || !body.reason) {
        return sendJson(res, 400, { error: 'storyId and reason are required.' });
      }
      const entry = {
        id: `rep-${Date.now().toString(36)}`,
        storyId: String(body.storyId),
        storyTitle: String(body.storyTitle || ''),
        reason: String(body.reason),
        details: String(body.details || ''),
        createdAt: new Date().toISOString(),
      };
      inMemoryReports.push(entry);
      return sendJson(res, 201, { ok: true, report: entry });
    }

    if (url === '/contact' && method === 'POST') {
      const body = await readBody(req);
      if (!body.name || !body.email || !body.message) {
        return sendJson(res, 400, { error: 'Name, email, and message are required.' });
      }
      const submission = {
        id: `msg-${Date.now().toString(36)}`,
        name: String(body.name).trim(),
        email: String(body.email).trim(),
        topic: String(body.topic || 'General'),
        message: String(body.message).trim(),
        createdAt: new Date().toISOString(),
      };
      inMemoryContacts.push(submission);
      return sendJson(res, 201, {
        ok: true,
        ticketId: submission.id,
        message: 'Thank you for reaching out to Stivora. Our team has received your note.',
      });
    }

    if (next) return next();
    return sendJson(res, 404, { error: 'API route not found.' });
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Unexpected server error.',
    });
  }
}
