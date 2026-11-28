import type {
  CreateStoryRequest,
  EditStoryRequest,
  Story,
  StoryCharacter,
  StoryCoverTheme,
  StoryLine,
  StoryMood,
  StoryVersion,
  VoiceEmotion,
} from '../types/story';
import { getVoiceById } from '../config/voices';
import { moderateStoryInput } from './moderation';

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 48) || 'stivora-story'
  );
}

function moodToEmotion(mood: StoryMood): VoiceEmotion {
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

function pickCover(genre: CreateStoryRequest['genre']): StoryCoverTheme {
  const map: Record<CreateStoryRequest['genre'], StoryCoverTheme> = {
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

function deriveTitle(req: CreateStoryRequest): string {
  const cleanHero = req.mainCharacterName.trim() || 'Traveler';
  const ideaSnippet = req.storyIdea
    .trim()
    .replace(/^(create|write|make)\s+(a\s+)?(story\s+)?(about|where)?\s*/i, '')
    .replace(/[.!?]+$/, '');

  if (req.language === 'ur') {
    return `${cleanHero} اور ${ideaSnippet.slice(0, 32) || 'ستاروں کا سفر'}`;
  }
  if (req.language === 'ar') {
    return `${cleanHero} و${ideaSnippet.slice(0, 32) || 'حكاية النور'}`;
  }
  if (req.language === 'hi') {
    return `${cleanHero} और ${ideaSnippet.slice(0, 32) || 'सुनहरी यात्रा'}`;
  }

  const words = ideaSnippet
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 5)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  if (words.length >= 2) {
    return `${cleanHero} and the ${words.join(' ')}`;
  }
  return `${cleanHero}’s ${req.genre.charAt(0).toUpperCase() + req.genre.slice(1)} Tale`;
}

function buildLocalizedScenes(params: {
  heroName: string;
  roleLabel: string;
  idea: string;
  language: string;
  genre: CreateStoryRequest['genre'];
  mood: StoryMood;
  narratorVoiceId: string;
  heroVoiceId: string;
  mentorVoiceId: string;
  sidekickVoiceId: string;
  targetMinutes: number;
  editInstruction?: string;
}): StoryLine[] {
  const {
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
  } = params;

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
    language === 'ur'
      ? 'نور'
      : language === 'ar'
      ? 'نور'
      : language === 'hi'
      ? 'मीरा'
      : 'Milo';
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

  const baseBeats: Omit<StoryLine, 'id' | 'paragraphIndex' | 'estimatedDurationSec'>[] = [];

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

  // Scale scene depth & pacing to match requested listening time (2 to 20+ minutes)
  const targetSeconds = Math.max(60, targetMinutes * 60);
  const expandedBeats: Omit<StoryLine, 'id' | 'paragraphIndex' | 'estimatedDurationSec'>[] = [...baseBeats];

  let expansionRound = 1;
  while (expandedBeats.length * 14 < targetSeconds && expansionRound <= 14) {
    if (language === 'en') {
      expandedBeats.splice(
        expandedBeats.length - 1,
        0,
        {
          type: 'narration',
          characterId: 'narrator',
          characterName: narratorName,
          voiceId: narratorVoiceId,
          emotion: expansionRound % 2 === 0 ? 'mysterious' : 'warm',
          text: `Chapter ${expansionRound + 1}: Further along the trail, ${heroName} noticed how the shifting shadows and golden embers formed a gentle rhythm, reminding the companions why this quest mattered.`,
          pauseBeforeMs: 300,
          pauseAfterMs: 400,
        },
        {
          type: 'dialogue',
          characterId: expansionRound % 2 === 0 ? 'sidekick' : 'hero',
          characterName: expansionRound % 2 === 0 ? sidekickName : heroName,
          voiceId: expansionRound % 2 === 0 ? sidekickVoiceId : heroVoiceId,
          emotion: primaryEmotion,
          text:
            expansionRound % 2 === 0
              ? `"Notice how calmer everything feels once we breathe and work together, ${heroName}?"`
              : `"Step by step, we are turning uncertainty into clarity. Let us keep going!"`,
          pauseBeforeMs: 220,
          pauseAfterMs: 380,
        }
      );
    } else {
      expandedBeats.splice(
        expandedBeats.length - 1,
        0,
        {
          type: 'narration',
          characterId: 'narrator',
          characterName: narratorName,
          voiceId: narratorVoiceId,
          emotion: primaryEmotion,
          text: baseBeats[Math.min(expansionRound % baseBeats.length, baseBeats.length - 1)].text,
          pauseBeforeMs: 280,
          pauseAfterMs: 400,
        }
      );
    }
    expansionRound++;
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

export function generateCustomStory(req: CreateStoryRequest): {
  story?: Story;
  error?: string;
  notice?: string;
} {
  const mod = moderateStoryInput({
    text: `${req.storyIdea} ${req.mainCharacterName} ${req.userRole}`,
    ageGroup: req.ageGroup,
    genre: req.genre,
    mood: req.mood,
  });

  if (!mod.allowed) {
    return { error: mod.reason };
  }

  const finalGenre = mod.adjustedGenre ?? req.genre;
  const finalMood = mod.adjustedMood ?? req.mood;
  const heroName = req.mainCharacterName.trim() || 'Amina';
  const roleLabel = req.makeUserHero ? req.userRole || 'Hero' : 'Lead Explorer';
  const narratorVoice = getVoiceById(req.narratorVoiceId);
  const heroVoice = getVoiceById(req.mainCharacterVoiceId);
  const mentorVoice = getVoiceById('char-elder-sage');
  const sidekickVoice = getVoiceById(
    finalMood === 'funny' ? 'char-playful-comic' : 'char-child-curious'
  );

  const characters: StoryCharacter[] = [
    {
      id: 'hero',
      name: heroName,
      role: roleLabel,
      ageProfile: req.ageGroup === '3-6' ? 'child' : req.ageGroup === '7-12' ? 'child' : 'teen',
      gender: heroVoice.gender,
      personality: `${finalMood}, courageous, and empathetic`,
      voiceId: heroVoice.id,
      voiceLabel: heroVoice.label,
      isUserCharacter: req.makeUserHero,
    },
    {
      id: 'sidekick',
      name: req.language === 'ur' || req.language === 'ar' ? 'نور' : 'Milo',
      role: 'Companion',
      ageProfile: 'teen',
      gender: sidekickVoice.gender,
      personality: finalMood === 'funny' ? 'Playful and witty' : 'Curious and loyal',
      voiceId: sidekickVoice.id,
      voiceLabel: sidekickVoice.label,
    },
    {
      id: 'mentor',
      name:
        req.language === 'ur'
          ? 'دادا حکیم'
          : req.language === 'ar'
          ? 'الحكيم طارق'
          : req.language === 'hi'
          ? 'दादा तारिक'
          : 'Elder Tariq',
      role: 'Wise Mentor',
      ageProfile: 'elder',
      gender: mentorVoice.gender,
      personality: 'Wise, patient, reassuring',
      voiceId: mentorVoice.id,
      voiceLabel: mentorVoice.label,
    },
  ];

  const lines = buildLocalizedScenes({
    heroName,
    roleLabel,
    idea: req.storyIdea.trim(),
    language: req.language,
    genre: finalGenre,
    mood: finalMood,
    narratorVoiceId: narratorVoice.id,
    heroVoiceId: heroVoice.id,
    mentorVoiceId: mentorVoice.id,
    sidekickVoiceId: sidekickVoice.id,
    targetMinutes: req.listeningTimeMinutes,
  });

  const totalDurationSec = lines.reduce((sum, l) => sum + l.estimatedDurationSec, 0);
  const title = deriveTitle(req);
  const now = new Date().toISOString();
  const storyType = req.makeUserHero ? 'personalized' : 'ai-original';

  const initialVersion: StoryVersion = {
    versionNumber: 1,
    createdAt: now,
    editInstruction: 'Initial generation',
    title,
    description: `${req.storyIdea.trim().slice(0, 150)}`,
    listeningTimeMinutes: req.listeningTimeMinutes,
    characters,
    lines,
  };

  const story: Story = {
    id: `${storyType}-${slugify(title)}-${Date.now().toString(36)}`,
    slug: `${slugify(title)}-${Date.now().toString(36)}`,
    title,
    description: `An original ${finalMood} ${finalGenre} audio story starring ${heroName} as ${roleLabel}, tailored for ages ${req.ageGroup}.`,
    storyType,
    editable: true,
    language: req.language,
    ageGroup: req.ageGroup,
    genre: finalGenre,
    mood: finalMood,
    listeningTimeMinutes: req.listeningTimeMinutes,
    totalDurationSec,
    tags: [finalGenre, finalMood, heroName.toLowerCase(), req.language, storyType],
    cover: pickCover(finalGenre),
    narratorVoiceId: narratorVoice.id,
    characters,
    lines,
    versions: [initialVersion],
    activeVersion: 1,
    trendingScore: 75,
    rating: 5.0,
    createdAt: now,
    updatedAt: now,
  };

  return { story, notice: mod.notice };
}

export function applyStoryEdit(
  existing: Story,
  editReq: EditStoryRequest
): { story?: Story; error?: string; notice?: string } {
  if (existing.storyType === 'verified' || !existing.editable) {
    return {
      error:
        'Verified stories preserve their authentic original text and cannot be edited. You can create a new AI Original or Personalized story inspired by this tale.',
    };
  }

  const mod = moderateStoryInput({
    text: `${editReq.instruction} ${editReq.userCharacterName || ''}`,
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

  const existingHero = existing.characters[0];
  const heroName = editReq.addUserAsHero
    ? editReq.userCharacterName?.trim() || existingHero?.name || 'Hero'
    : existingHero?.name || 'Hero';

  const heroVoiceId = existingHero?.voiceId || 'char-teen-energetic';
  const mentorVoiceId = existing.characters.find((c) => c.ageProfile === 'elder')?.voiceId || 'char-elder-sage';
  const sidekickVoiceId = existing.characters.find((c) => c.id === 'sidekick')?.voiceId || 'char-child-curious';

  const updatedCharacters = existing.characters.map((c, idx) =>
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
    genre: nextGenre,
    mood: nextMood,
    narratorVoiceId: existing.narratorVoiceId,
    heroVoiceId,
    mentorVoiceId,
    sidekickVoiceId,
    targetMinutes: nextMinutes,
    editInstruction: editReq.instruction,
  });

  const existingVersions: StoryVersion[] =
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

  const nextVersion: StoryVersion = {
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

  const updatedStory: Story = {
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
  };

  return { story: updatedStory, notice: mod.notice };
}
