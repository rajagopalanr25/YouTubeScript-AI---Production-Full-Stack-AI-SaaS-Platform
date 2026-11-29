export type UserPlan = 'free' | 'creator' | 'pro';

export interface IUserPreferences {
  defaultLanguage: string;
  defaultTone: string;
  defaultDuration: string;
  defaultFormat: string;
  theme: 'dark' | 'light';
}

export interface IUserUsage {
  scriptsGeneratedThisMonth: number;
  totalScriptsGenerated: number;
  lastResetDate: Date;
  quotaLimit: number;
}

export interface IUser {
  _id?: any;
  firebaseUid: string;
  name: string;
  email: string;
  avatar?: string;
  plan: UserPlan;
  preferences: IUserPreferences;
  usage: IUserUsage;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ISceneItem {
  sceneNumber: number;
  title?: string;
  narration: string;
  visualDescription: string;
  bRollSuggestions?: string;
  onScreenText?: string;
  cameraSuggestions?: string;
  transition?: string;
  estimatedDurationSeconds?: number;
}

export interface IScriptSections {
  title: string;
  hook: string;
  introduction: string;
  mainScript: string;
  conclusion: string;
  callToAction: string;
  visualSuggestions?: string[];
  scenes?: ISceneItem[];
}

export interface ISeoContent {
  title?: string;
  description: string;
  tags: string[];
  hashtags: string[];
  mainKeyword: string;
  supportingKeywords: string[];
  longTailKeywords: string[];
  checklist?: {
    hasMainKeywordInTitle: boolean;
    hasMainKeywordInDescription: boolean;
    hasReadableDescription: boolean;
    hasRelevantTags: boolean;
    hasHashtags: boolean;
    hasCta: boolean;
    hasTimestamps: boolean;
  };
}

export type ScriptStatus = 'draft' | 'in_progress' | 'completed' | 'archived';

export interface IScript {
  _id?: any;
  userId: string;
  title: string;
  topic: string;
  videoType: string;
  targetAudience: string;
  tone: string;
  language: string;
  duration: string;
  scriptFormat: string;
  callToAction: string;
  keywords?: string[];
  structurePreferences?: string;
  sections: IScriptSections;
  fullScript: string;
  scenes?: ISceneItem[];
  seoContent?: ISeoContent;
  wordCount: number;
  estimatedDurationMinutes: number;
  favorite: boolean;
  status: ScriptStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IContentIdea {
  _id?: any;
  userId: string;
  topic: string;
  suggestedTitle: string;
  angle: string;
  targetAudience: string;
  contentFormat: string;
  hookIdea: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedDuration: string;
  favorite: boolean;
  status: 'idea' | 'planned' | 'scripted' | 'published';
  createdAt?: Date;
  updatedAt?: Date;
}

export type CalendarStatus =
  | 'Idea'
  | 'Planning'
  | 'Scripted'
  | 'Recording'
  | 'Editing'
  | 'Ready to publish'
  | 'Published';

export interface ICalendarEvent {
  _id?: any;
  userId: string;
  scriptId?: string;
  title: string;
  date: Date | string;
  status: CalendarStatus;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IThumbnailConcept {
  id?: string;
  layout: string;
  mainVisual: string;
  subjectPlacement: string;
  background: string;
  colorScheme: string;
  textOverlay: string;
  emotionHook: string;
  imagePrompt: string;
}

export interface IHookItem {
  id?: string;
  type: string;
  text: string;
  whyItWorks?: string;
}

export interface ITitleItem {
  id?: string;
  category: string;
  title: string;
  score?: number;
  reason?: string;
}

export interface IGenerationHistory {
  _id?: any;
  userId: string;
  toolType: string;
  promptMetadata: Record<string, any>;
  output: any;
  tokenUsage?: number;
  createdAt?: Date;
}
