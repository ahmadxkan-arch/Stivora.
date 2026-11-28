import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG_STORIES } from '../src/data/catalogStories.ts';
import { getLiveSearchSuggestions, getRecommendedStories, searchStories } from '../src/engine/searchEngine.ts';
import { applyStoryEdit, generateCustomStory } from '../src/engine/storyGenerator.ts';
import { moderateStoryInput } from '../src/engine/moderation.ts';

test('Live search suggestions for "thir" include Thirsty Crow, Urdu version, Crow and Pitcher, and AI idea', () => {
  const suggestions = getLiveSearchSuggestions(CATALOG_STORIES, 'thir');
  const labels = suggestions.map((s) => s.label);
  assert.ok(labels.some((l) => l.includes('Thirsty Crow')));
  assert.ok(labels.some((l) => l.includes('Thirsty Crow in Urdu')));
  assert.ok(labels.some((l) => l.includes('The Crow and the Pitcher')));
  assert.ok(labels.some((l) => l.includes('Create a crow adventure story')));
});

test('Live search suggestions for "Ali" include Ali classics, preview sample, and personalized suggestion', () => {
  const suggestions = getLiveSearchSuggestions(CATALOG_STORIES, 'Ali');
  const labels = suggestions.map((s) => s.label);
  assert.ok(labels.some((l) => l.includes('Ali and the Magic Lamp')));
  assert.ok(labels.some((l) => l.includes('Ali Baba and the Forty Thieves')));
  assert.ok(labels.some((l) => l.includes('Ali aur Jaadui Tiger')));
  assert.ok(labels.some((l) => l.includes('Create a story where you are Ali')));
});

test('Search filters narrow results accurately by language and storyType', () => {
  const urRes = searchStories(CATALOG_STORIES, '', { language: 'ur', storyType: 'verified' });
  assert.ok(urRes.results.length >= 2);
  assert.ok(urRes.results.every((s) => s.language === 'ur' && s.storyType === 'verified'));
});

test('Verified stories cannot be edited', () => {
  const verified = CATALOG_STORIES.find((s) => s.storyType === 'verified');
  assert.ok(verified);
  const res = applyStoryEdit(verified, {
    storyId: verified.id,
    instruction: 'Change the ending',
  });
  assert.ok(res.error);
  assert.equal(res.story, undefined);
});

test('Generating a 5-minute personalized story scales duration near 5 minutes and assigns distinct voices', () => {
  const res = generateCustomStory({
    storyIdea: 'A young lantern keeper rescues fireflies in an ancient garden.',
    mainCharacterName: 'Zara',
    makeUserHero: true,
    userRole: 'Hero',
    ageGroup: '7-12',
    language: 'en',
    genre: 'fantasy',
    mood: 'happy',
    listeningTimeMinutes: 5,
    narratorVoiceId: 'narrator-warm-storyteller',
    mainCharacterVoiceId: 'char-child-curious',
  });

  assert.ok(res.story);
  assert.equal(res.story.storyType, 'personalized');
  assert.equal(res.story.editable, true);
  assert.ok(res.story.totalDurationSec >= 240 && res.story.totalDurationSec <= 360);
  const hasNarrator = res.story.lines.some((l) => l.type === 'narration' && l.voiceId === 'narrator-warm-storyteller');
  const hasDialogue = res.story.lines.some((l) => l.type === 'dialogue' && l.voiceId === 'char-child-curious');
  assert.ok(hasNarrator && hasDialogue);
});

test('Editing an AI story preserves version history (v1 -> v2)', () => {
  const created = generateCustomStory({
    storyIdea: 'A brave sparrow crosses a misty valley.',
    mainCharacterName: 'Hadi',
    makeUserHero: false,
    userRole: 'Hero',
    ageGroup: '7-12',
    language: 'en',
    genre: 'adventure',
    mood: 'calm',
    listeningTimeMinutes: 3,
    narratorVoiceId: 'narrator-warm-storyteller',
    mainCharacterVoiceId: 'char-child-boy-brave',
  });
  assert.ok(created.story);

  const edited = applyStoryEdit(created.story, {
    storyId: created.story.id,
    instruction: 'Make it funnier',
    targetMood: 'funny',
  });
  assert.ok(edited.story);
  assert.equal(edited.story.activeVersion, 2);
  assert.equal(edited.story.versions?.length, 2);
});

test('Moderation blocks unsafe content and adjusts scary themes for ages 3-6', () => {
  const blocked = moderateStoryInput({
    text: 'A story about explicit violence and murder',
    ageGroup: '18+',
  });
  assert.equal(blocked.allowed, false);

  const adjusted = moderateStoryInput({
    text: 'A tiny cloud loses its rainbow',
    ageGroup: '3-6',
    genre: 'horror',
    mood: 'scary',
  });
  assert.equal(adjusted.allowed, true);
  assert.equal(adjusted.adjustedGenre, 'mystery');
  assert.equal(adjusted.adjustedMood, 'calm');
});

test('Recommendations exclude current story and rank relevant stories', () => {
  const crow = CATALOG_STORIES[0];
  const recs = getRecommendedStories(CATALOG_STORIES, crow, [], 3);
  assert.equal(recs.length, 3);
  assert.ok(recs.every((r) => r.id !== crow.id));
});

test('Live HTTP API endpoints respond correctly', async () => {
  const modRes = await fetch('http://localhost:3000/api/moderation/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'A peaceful journey through autumn woods' }),
  });
  assert.equal(modRes.status, 200);
  const modJson = await modRes.json();
  assert.equal(modJson.allowed, true);

  const contactRes = await fetch('http://localhost:3000/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email: 'test@example.com',
      topic: 'General Feedback',
      message: 'Great storytelling platform!',
    }),
  });
  assert.equal(contactRes.status, 201);
  const contactJson = await contactRes.json();
  assert.equal(contactJson.ok, true);

  const reportRes = await fetch('http://localhost:3000/api/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      storyId: 'verified-thirsty-crow',
      storyTitle: 'Thirsty Crow',
      reason: 'audio',
      details: 'Test report check',
    }),
  });
  assert.equal(reportRes.status, 201);
});
