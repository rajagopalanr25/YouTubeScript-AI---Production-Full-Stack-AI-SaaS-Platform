import { z } from 'zod';

export const generateScriptSchema = z.object({
  topic: z.string().min(2, 'Topic must be at least 2 characters').max(300),
  targetAudience: z.string().optional(),
  videoType: z.string().optional(),
  duration: z.string().optional(),
  tone: z.string().optional(),
  language: z.string().optional(),
  scriptFormat: z.string().optional(),
  callToAction: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  structurePreferences: z.string().optional(),
  additionalInstructions: z.string().optional(),
});

export const rewriteScriptSchema = z.object({
  script: z.string().min(10, 'Script content must be at least 10 characters'),
  command: z.enum([
    'improve',
    'more_engaging',
    'simplify',
    'professional',
    'conversational',
    'storytelling',
    'shorten',
    'expand',
    'rewrite_selected',
    'generate_examples',
    'improve_hook',
    'generate_cta',
    'fix_grammar',
    'translate',
  ]),
  selectedText: z.string().optional(),
  targetLanguage: z.string().optional(),
});

export const generateHooksSchema = z.object({
  topic: z.string().min(2),
  audience: z.string().optional(),
  tone: z.string().optional(),
  videoType: z.string().optional(),
  language: z.string().optional(),
});

export const generateTitlesSchema = z.object({
  topic: z.string().min(2),
  keywords: z.array(z.string()).optional(),
  audience: z.string().optional(),
  tone: z.string().optional(),
  videoType: z.string().optional(),
});

export const analyzeTitleSchema = z.object({
  title: z.string().min(3),
  topic: z.string().optional(),
});

export const generateSeoSchema = z.object({
  topic: z.string().min(2),
  script: z.string().optional(),
  selectedTitle: z.string().optional(),
  keywords: z.array(z.string()).optional(),
});

export const generateThumbnailsSchema = z.object({
  topic: z.string().min(2),
  title: z.string().optional(),
  tone: z.string().optional(),
  audience: z.string().optional(),
});

export const generateIdeasSchema = z.object({
  channelNiche: z.string().min(2),
  targetAudience: z.string().optional(),
  category: z.string().optional(),
  language: z.string().optional(),
  count: z.number().min(1).max(12).optional(),
});

export const generateScenesSchema = z.object({
  script: z.string().min(10),
  topic: z.string().optional(),
});

export const calendarEventSchema = z.object({
  scriptId: z.string().optional(),
  title: z.string().min(2),
  date: z.string().or(z.date()),
  status: z.enum([
    'Idea',
    'Planning',
    'Scripted',
    'Recording',
    'Editing',
    'Ready to publish',
    'Published',
  ]),
  notes: z.string().optional(),
});
