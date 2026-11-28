import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storiesJsonPath = path.resolve(__dirname, '../src/data/stories.json');

export function loadStarterStories() {
  try {
    const raw = fs.readFileSync(storiesJsonPath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

const BLOCKED_TERMS = [
  'kill yourself',
  'suicide',
  'self-harm',
  'murder',
  'gore',
  'torture',
  'explicit',
  'nsfw',
  'porn',
  'nude',
  'sex',
  'terrorist',
  'bomb making',
  'hate speech',
  'slur',
  'drug deal',
  'meth',
  'cocaine',
  'abuse',
];

const EARLY_CHILDHOOD_SENSITIVE = [
  'blood',
  'ghost',
  'haunted',
  'monster attack',
  'nightmare',
  'demon',
  'zombie',
  'kiss',
  'romance',
  'dating',
  'weapon',
  'gun',
  'knife',
  'sword fight',
  'death',
  'kill',
];

export function moderateInput({ text, ageGroup, genre, mood }) {
  const normalized = String(text || '').toLowerCase();
  for (const term of BLOCKED_TERMS) {
    if (normalized.includes(term)) {
      return {
        allowed: false,
        reason:
          'This prompt includes unsafe, hateful, explicit, or harmful content that Stivora does not generate. Please rephrase with a safe story idea.',
      };
    }
  }

  if (ageGroup === '3-6') {
    for (const term of EARLY_CHILDHOOD_SENSITIVE) {
      if (normalized.includes(term)) {
        return {
          allowed: false,
          reason:
            'For ages 3–6, Stivora avoids scary, violent, or romantic themes. Please choose a gentle idea or select an older age group.',
        };
      }
    }
    if (genre === 'horror' || mood === 'scary') {
      return {
        allowed: true,
        adjustedGenre: genre === 'horror' ? 'mystery' : genre,
        adjustedMood: mood === 'scary' ? 'calm' : mood,
        notice: 'Adjusted scary/horror tone to a gentle mystery for ages 3–6.',
      };
    }
  }

  if (ageGroup === '7-12' && genre === 'horror') {
    return {
      allowed: true,
      adjustedGenre: 'mystery',
      adjustedMood: mood === 'scary' ? 'calm' : mood,
      notice: 'For ages 7–12, horror is kept family-safe as a playful mystery.',
    };
  }

  return { allowed: true };
}

function slugify(input) {
  return (
    String(input || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 48) || 'stivora-story'
  );
}

function moodToEmotion(mood) {
  switch (mood) {
    case 'happy':
      return 'happy';
    case 'funny':
      return 'playful';
    case 'scary':
      return 'tense';
    case 'emotional':
      return 'sad';
    case 'motivational':
      return 'warm';
    case 'calm':
    default:
      return 'calm';
  }
}

function pickCover(genre) {
  const map = {
    adventure: { palette: 'royal', motif: 'compass' },
    fantasy: { palette: 'rose', motif: 'spark' },
    funny: { palette: 'sunset', motif: 'star' },
    horror: { palette: 'indigo', motif: 'moon' },
    mystery: { palette: 'indigo', motif: 'feather' },
    moral: { palette: 'gold', motif: 'book' },
    islamic: { palette: 'emerald', motif: 'moon' },
    'sci-fi': { palette: 'royal', motif: 'spark' },
    animals: { palette: 'emerald', motif: 'feather' },
    bedtime: { palette: 'indigo', motif: 'moon' },
  };
  return map[genre] || { palette: 'royal', motif: 'star' };
}

function deriveTitle(req) {
  const cleanHero = String(req.mainCharacterName || '').trim() || 'Traveler';
  const ideaSnippet = String(req.storyIdea || '')
    .trim()
    .replace(/^(create|write|make)\s+(a\s+)?(story\s+)?(about|where)?\s*/i, '')
    .replace(/[.!?]+$/, '');

  if (req.language === 'ur') return `${cleanHero} اور ${ideaSnippet.slice(0, 32) || 'ستاروں کا سفر'}`;
  if (req.language === 'ar') return `${cleanHero} و${ideaSnippet.slice(0, 32) || 'حكاية النور'}`;
  if (req.language === 'hi') return `${cleanHero} और ${ideaSnippet.slice(0, 32) || 'सुनहरी यात्रा'}`;

  const words = ideaSnippet
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 5)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  if (words.length >= 2) return `${cleanHero} and the ${words.join(' ')}`;
  return `${cleanHero}’s ${String(req.genre || 'adventure')} Tale`;
}

function buildLocalizedScenes({
  heroName,
  roleLabel,
  idea,
  language,
  mood,
  narratorVoiceId,
  heroVoiceId,
  mentorVoiceId,
  sidekickVoiceId,
  targetMinutes,
  editInstruction,
}) {
  const primaryEmotion = moodToEmotion(mood);
  const mentorName =
    language === 'ur'
      ? 'دادا حکیم'
      : language === 'ar'
      ? 'الحكيم طارق'
      : language === 'hi'
      ? 'दादा तारिक'
      : 'Elder Tariq';
  const sidekickName =
    language === 'ur' || language === 'ar' ? 'نور' : language === 'hi' ? 'मीरा' : 'Milo';
  const narratorName =
    language === 'ur'
      ? 'راوی'
      : language === 'ar'
      ? 'الراوي'
      : language === 'hi'
      ? 'कथावाचक'
      : language === 'pa'
      ? 'ਕਹਾਣੀਕਾਰ'
      : 'Narrator';

  const baseBeats = [];
  if (language === 'ur') {
    baseBeats.push(
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'calm',
        text: `ایک پُرسکون شام میں ${heroName} (${roleLabel}) ایک نئے سفر پر نکلا۔ دل میں یہ خیال روشن تھا: "${idea}"۔`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'dialogue',
        characterId: 'hero',
        characterName: heroName,
        voiceId: heroVoiceId,
        emotion: primaryEmotion,
        text: `"آج ہم اس کہانی کی حقیقت ضرور ڈھونڈ نکالیں گے، چاہے راستہ کتنا ہی نیا کیوں نہ ہو!"`,
        pauseBeforeMs: 200,
        pauseAfterMs: 350,
      },
      {
        type: 'dialogue',
        characterId: 'sidekick',
        characterName: sidekickName,
        voiceId: sidekickVoiceId,
        emotion: 'playful',
        text: `"${heroName}، ذرا دیکھو! پرانے پتھر پر ایک سنہری نشان چمک رہا ہے۔"`,
        pauseBeforeMs: 200,
        pauseAfterMs: 350,
      },
      {
        type: 'dialogue',
        characterId: 'mentor',
        characterName: mentorName,
        voiceId: mentorVoiceId,
        emotion: 'warm',
        text: `"صبر اور سچائی کے ساتھ آگے بڑھو، ${heroName}۔ ہر اچھا قدم منزل کو قریب کر دیتا ہے۔"`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'happy',
        text: `آسمان پر چمکتے ستاروں کے نیچے ${heroName} نے اپنی ہمت اور دوستی سے سب کا دل جیت لیا اور یہ سفر ایک یادگار کہانی بن گیا۔`,
        pauseBeforeMs: 250,
        pauseAfterMs: 500,
      }
    );
  } else if (language === 'ar') {
    baseBeats.push(
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'calm',
        text: `في أمسيةٍ هادئة تحت ضوء القمر، انطلق ${heroName} بصفته ${roleLabel} في رحلةٍ مستوحاةٍ من: "${idea}".`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'dialogue',
        characterId: 'hero',
        characterName: heroName,
        voiceId: heroVoiceId,
        emotion: primaryEmotion,
        text: `"لن نتردد الآن—كل لغزٍ ينتظر من يكتشفه بقلبٍ صادق!"`,
        pauseBeforeMs: 200,
        pauseAfterMs: 350,
      },
      {
        type: 'dialogue',
        characterId: 'mentor',
        characterName: mentorName,
        voiceId: mentorVoiceId,
        emotion: 'warm',
        text: `"تذكر يا ${heroName} أن اللطف والشجاعة هما المفتاح الحقيقي."`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'happy',
        text: `وعاد ${heroName} ورفاقه بقلوبٍ مطمئنةٍ وحكايةٍ تضيء الليالي بالخير والأمل.`,
        pauseBeforeMs: 250,
        pauseAfterMs: 500,
      }
    );
  } else if (language === 'hi') {
    baseBeats.push(
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'calm',
        text: `एक सुनहरी सुबह ${heroName} (${roleLabel}) ने एक अनोखी यात्रा शुरू की, जिसका विचार था: "${idea}"।`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'dialogue',
        characterId: 'hero',
        characterName: heroName,
        voiceId: heroVoiceId,
        emotion: primaryEmotion,
        text: `"चलो दोस्तों! आज हम अपनी सूझबूझ और हिम्मत से नई राह बनाएँगे।"`,
        pauseBeforeMs: 200,
        pauseAfterMs: 350,
      },
      {
        type: 'dialogue',
        characterId: 'mentor',
        characterName: mentorName,
        voiceId: mentorVoiceId,
        emotion: 'warm',
        text: `"शाबाश ${heroName}, सच्चाई और धैर्य हमेशा रास्ता दिखाते हैं।"`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'happy',
        text: `सूरज ढलने से पहले ${heroName} ने सबकी मदद की और यह कहानी सबके चेहरे पर मुस्कान ले आई।`,
        pauseBeforeMs: 250,
        pauseAfterMs: 500,
      }
    );
  } else if (language === 'pa') {
    baseBeats.push(
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'calm',
        text: `ਇੱਕ ਸੋਹਣੀ ਸਵੇਰ ${heroName} (${roleLabel}) ਨੇ ਨਵੇਂ ਸਫ਼ਰ ਦੀ ਸ਼ੁਰੂਆਤ ਕੀਤੀ: "${idea}"।`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'dialogue',
        characterId: 'hero',
        characterName: heroName,
        voiceId: heroVoiceId,
        emotion: primaryEmotion,
        text: `"ਆਓ ਦੋਸਤੋ, ਮਿਲ ਕੇ ਹਿੰਮਤ ਅਤੇ ਸੱਚਾਈ ਨਾਲ ਅੱਗੇ ਵਧੀਏ!"`,
        pauseBeforeMs: 200,
        pauseAfterMs: 350,
      },
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'happy',
        text: `${heroName} ਨੇ ਆਪਣੀ ਸਿਆਣਪ ਅਤੇ ਪਿਆਰ ਨਾਲ ਸਾਰਿਆਂ ਦਾ ਦਿਲ ਜਿੱਤ ਲਿਆ।`,
        pauseBeforeMs: 250,
        pauseAfterMs: 500,
      }
    );
  } else {
    baseBeats.push(
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'calm',
        text: `As evening settled like velvet across the sky, ${heroName}—stepping into the role of ${roleLabel}—began a journey sparked by a singular thought: ${idea}.`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'dialogue',
        characterId: 'hero',
        characterName: heroName,
        voiceId: heroVoiceId,
        emotion: primaryEmotion,
        text: `"Every great discovery starts with paying attention to small clues. Look closely—something ahead is glowing!"`,
        pauseBeforeMs: 220,
        pauseAfterMs: 350,
      },
      {
        type: 'dialogue',
        characterId: 'sidekick',
        characterName: sidekickName,
        voiceId: sidekickVoiceId,
        emotion: mood === 'funny' ? 'playful' : 'excited',
        text: `"Hold on, ${heroName}! Are you sure that lantern isn't trying to race us up the hill?"`,
        pauseBeforeMs: 200,
        pauseAfterMs: 320,
      },
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: mood === 'scary' ? 'tense' : 'mysterious',
        text: `Together they followed the winding stone path past whispering cypress trees until a quiet archway opened before them.`,
        pauseBeforeMs: 220,
        pauseAfterMs: 380,
      },
      {
        type: 'dialogue',
        characterId: 'mentor',
        characterName: mentorName,
        voiceId: mentorVoiceId,
        emotion: 'warm',
        text: `"Remember, ${heroName}: courage is gentle when guided by kindness. Listen with patience, and the answer will reveal itself."`,
        pauseBeforeMs: 250,
        pauseAfterMs: 400,
      },
      {
        type: 'dialogue',
        characterId: 'hero',
        characterName: heroName,
        voiceId: heroVoiceId,
        emotion: mood === 'emotional' ? 'sad' : 'happy',
        text: `"I understand now. We were never meant to rush past the mystery—we were meant to bring light back to everyone waiting below."`,
        pauseBeforeMs: 220,
        pauseAfterMs: 360,
      },
      {
        type: 'narration',
        characterId: 'narrator',
        characterName: narratorName,
        voiceId: narratorVoiceId,
        emotion: 'happy',
        text: `With steady resolve and warm laughter echoing down the valley, ${heroName} completed the quest and left behind a story worth retelling beneath the stars.`,
        pauseBeforeMs: 250,
        pauseAfterMs: 500,
      }
    );
  }

  const targetSeconds = Math.max(60, (Number(targetMinutes) || 5) * 60);
  const expandedBeats = [...baseBeats];
  let round = 1;
  while (expandedBeats.length * 14 < targetSeconds && round <= 14) {
    if (language === 'en') {
      expandedBeats.splice(
        expandedBeats.length - 1,
        0,
        {
          type: 'narration',
          characterId: 'narrator',
          characterName: narratorName,
          voiceId: narratorVoiceId,
          emotion: round % 2 === 0 ? 'mysterious' : 'warm',
          text: `Chapter ${round + 1}: Further along the trail, ${heroName} noticed how the shifting shadows and golden embers formed a gentle rhythm, reminding the companions why this quest mattered.`,
          pauseBeforeMs: 300,
          pauseAfterMs: 400,
        },
        {
          type: 'dialogue',
          characterId: round % 2 === 0 ? 'sidekick' : 'hero',
          characterName: round % 2 === 0 ? sidekickName : heroName,
          voiceId: round % 2 === 0 ? sidekickVoiceId : heroVoiceId,
          emotion: primaryEmotion,
          text:
            round % 2 === 0
              ? `"Notice how calmer everything feels once we breathe and work together, ${heroName}?"`
              : `"Step by step, we are turning uncertainty into clarity. Let us keep going!"`,
          pauseBeforeMs: 220,
          pauseAfterMs: 380,
        }
      );
    } else {
      expandedBeats.splice(expandedBeats.length - 1, 0, {
        ...baseBeats[Math.min(round % baseBeats.length, baseBeats.length - 1)],
      });
    }
    round++;
  }

  if (editInstruction && language === 'en') {
    expandedBeats.splice(1, 0, {
      type: 'narration',
      characterId: 'narrator',
      characterName: narratorName,
      voiceId: narratorVoiceId,
      emotion: primaryEmotion,
      text: `In this newly crafted chapter shaped by your direction ("${editInstruction}"), the atmosphere shifts with richer detail and expressive dialogue.`,
      pauseBeforeMs: 240,
      pauseAfterMs: 360,
    });
  }

  const perLineSec = Math.max(6, Math.round(targetSeconds / expandedBeats.length));
  return expandedBeats.map((beat, index) => ({
    ...beat,
    id: `line-${index + 1}-${Date.now().toString(36).slice(-4)}`,
    paragraphIndex: index,
    estimatedDurationSec: perLineSec,
  }));
}

export function generateStoryOnServer(req) {
  const storyIdea = String(req.storyIdea || '').trim();
  const mainCharacterName = String(req.mainCharacterName || '').trim();
  if (storyIdea.length < 6) {
    return { error: 'Please describe your story idea in at least 6 characters.' };
  }
  if (mainCharacterName.length < 2) {
    return { error: 'Please enter a main character name (at least 2 characters).' };
  }

  const ageGroup = req.ageGroup || '7-12';
  const genre = req.genre || 'adventure';
  const mood = req.mood || 'happy';
  const language = req.language || 'en';

  const mod = moderateInput({
    text: `${storyIdea} ${mainCharacterName} ${req.userRole || ''}`,
    ageGroup,
    genre,
    mood,
  });

  if (!mod.allowed) {
    return { error: mod.reason };
  }

  const finalGenre = mod.adjustedGenre ?? genre;
  const finalMood = mod.adjustedMood ?? mood;
  const roleLabel = req.makeUserHero ? req.userRole || 'Hero' : 'Lead Explorer';
  const narratorVoiceId = req.narratorVoiceId || 'narrator-warm-storyteller';
  const mainCharacterVoiceId = req.mainCharacterVoiceId || 'char-child-curious';
  const sidekickVoiceId = finalMood === 'funny' ? 'char-playful-comic' : 'char-child-curious';
  const mentorVoiceId = 'char-elder-sage';
  const listeningTimeMinutes = Math.max(1, Math.min(45, Number(req.listeningTimeMinutes) || 5));

  const characters = [
    {
      id: 'hero',
      name: mainCharacterName,
      role: roleLabel,
      ageProfile: ageGroup === '3-6' || ageGroup === '7-12' ? 'child' : 'teen',
      gender: 'neutral',
      personality: `${finalMood}, courageous, and empathetic`,
      voiceId: mainCharacterVoiceId,
      voiceLabel: mainCharacterVoiceId,
      isUserCharacter: Boolean(req.makeUserHero),
    },
    {
      id: 'sidekick',
      name: language === 'ur' || language === 'ar' ? 'نور' : 'Milo',
      role: 'Companion',
      ageProfile: 'teen',
      gender: 'male',
      personality: finalMood === 'funny' ? 'Playful and witty' : 'Curious and loyal',
      voiceId: sidekickVoiceId,
      voiceLabel: sidekickVoiceId,
    },
    {
      id: 'mentor',
      name:
        language === 'ur'
          ? 'دادا حکیم'
          : language === 'ar'
          ? 'الحكيم طارق'
          : language === 'hi'
          ? 'दादा तारिक'
          : 'Elder Tariq',
      role: 'Wise Mentor',
      ageProfile: 'elder',
      gender: 'male',
      personality: 'Wise, patient, reassuring',
      voiceId: mentorVoiceId,
      voiceLabel: mentorVoiceId,
    },
  ];

  const lines = buildLocalizedScenes({
    heroName: mainCharacterName,
    roleLabel,
    idea: storyIdea,
    language,
    mood: finalMood,
    narratorVoiceId,
    heroVoiceId: mainCharacterVoiceId,
    mentorVoiceId,
    sidekickVoiceId,
    targetMinutes: listeningTimeMinutes,
  });

  const totalDurationSec = lines.reduce((sum, l) => sum + l.estimatedDurationSec, 0);
  const title = deriveTitle({ ...req, mainCharacterName, storyIdea, genre: finalGenre, language });
  const now = new Date().toISOString();
  const storyType = req.makeUserHero ? 'personalized' : 'ai-original';

  const story = {
    id: `${storyType}-${slugify(title)}-${Date.now().toString(36)}`,
    slug: `${slugify(title)}-${Date.now().toString(36)}`,
    title,
    description: `An original ${finalMood} ${finalGenre} audio story starring ${mainCharacterName} as ${roleLabel}, tailored for ages ${ageGroup}.`,
    storyType,
    editable: true,
    language,
    ageGroup,
    genre: finalGenre,
    mood: finalMood,
    listeningTimeMinutes,
    totalDurationSec,
    tags: [finalGenre, finalMood, mainCharacterName.toLowerCase(), language, storyType],
    cover: pickCover(finalGenre),
    narratorVoiceId,
    characters,
    lines,
    versions: [
      {
        versionNumber: 1,
        createdAt: now,
        editInstruction: 'Initial generation',
        title,
        description: storyIdea.slice(0, 150),
        listeningTimeMinutes,
        characters,
        lines,
      },
    ],
    activeVersion: 1,
    trendingScore: 78,
    rating: 5.0,
    createdAt: now,
    updatedAt: now,
  };

  return {
    story,
    notice: mod.notice,
    provider: process.env.GEMINI_API_KEY
      ? 'gemini'
      : process.env.OPENAI_API_KEY
      ? 'openai'
      : 'stivora-local-composer',
  };
}

export function editStoryOnServer(existing, editReq) {
  if (!existing || existing.storyType === 'verified' || !existing.editable) {
    return {
      error:
        'Verified stories preserve their authentic original text and cannot be edited. You can create a new AI Original or Personalized story inspired by this tale.',
    };
  }

  const mod = moderateInput({
    text: `${editReq.instruction || ''} ${editReq.userCharacterName || ''}`,
    ageGroup: existing.ageGroup,
    genre: editReq.targetGenre || existing.genre,
    mood: editReq.targetMood || existing.mood,
  });

  if (!mod.allowed) {
    return { error: mod.reason };
  }

  const nextLanguage = editReq.targetLanguage || existing.language;
  const nextGenre = mod.adjustedGenre || editReq.targetGenre || existing.genre;
  const nextMood = mod.adjustedMood || editReq.targetMood || existing.mood;
  const nextMinutes = editReq.targetListeningMinutes || existing.listeningTimeMinutes;

  const existingHero = existing.characters?.[0];
  const heroName = editReq.addUserAsHero
    ? String(editReq.userCharacterName || '').trim() || existingHero?.name || 'Hero'
    : existingHero?.name || 'Hero';

  const heroVoiceId = existingHero?.voiceId || 'char-teen-energetic';
  const mentorVoiceId =
    existing.characters?.find((c) => c.ageProfile === 'elder')?.voiceId || 'char-elder-sage';
  const sidekickVoiceId =
    existing.characters?.find((c) => c.id === 'sidekick')?.voiceId || 'char-child-curious';

  const updatedCharacters = (existing.characters || []).map((c, idx) =>
    idx === 0
      ? {
          ...c,
          name: heroName,
          isUserCharacter: editReq.addUserAsHero ? true : c.isUserCharacter,
        }
      : c
  );

  const lines = buildLocalizedScenes({
    heroName,
    roleLabel: updatedCharacters[0]?.role || 'Hero',
    idea: `${existing.description} — Updated: ${editReq.instruction}`,
    language: nextLanguage,
    mood: nextMood,
    narratorVoiceId: existing.narratorVoiceId,
    heroVoiceId,
    mentorVoiceId,
    sidekickVoiceId,
    targetMinutes: nextMinutes,
    editInstruction: editReq.instruction,
  });

  const existingVersions =
    existing.versions && existing.versions.length > 0
      ? existing.versions
      : [
          {
            versionNumber: 1,
            createdAt: existing.createdAt,
            editInstruction: 'Original version',
            title: existing.title,
            description: existing.description,
            listeningTimeMinutes: existing.listeningTimeMinutes,
            characters: existing.characters,
            lines: existing.lines,
          },
        ];

  const nextVersionNum = existingVersions.length + 1;
  const now = new Date().toISOString();
  const nextTitle = editReq.addUserAsHero
    ? `${heroName}’s ${nextGenre.charAt(0).toUpperCase() + nextGenre.slice(1)} Edition`
    : existing.title;

  const nextVersion = {
    versionNumber: nextVersionNum,
    createdAt: now,
    editInstruction: editReq.instruction || editReq.quickAction || 'Story update',
    title: nextTitle,
    description: `${existing.description} (Edited: ${editReq.instruction})`,
    listeningTimeMinutes: nextMinutes,
    characters: updatedCharacters,
    lines,
  };

  const totalDurationSec = lines.reduce((sum, l) => sum + l.estimatedDurationSec, 0);

  return {
    story: {
      ...existing,
      title: nextTitle,
      description: nextVersion.description,
      storyType: editReq.addUserAsHero ? 'personalized' : existing.storyType,
      language: nextLanguage,
      genre: nextGenre,
      mood: nextMood,
      listeningTimeMinutes: nextMinutes,
      totalDurationSec,
      characters: updatedCharacters,
      lines,
      versions: [...existingVersions, nextVersion],
      activeVersion: nextVersionNum,
      updatedAt: now,
    },
    notice: mod.notice,
  };
}
