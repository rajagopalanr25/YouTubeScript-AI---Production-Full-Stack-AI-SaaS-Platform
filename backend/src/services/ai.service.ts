import OpenAI from 'openai';
import { ENV } from '../config/env';

let openaiClient: OpenAI | null = null;

if (ENV.OPENAI_API_KEY) {
  openaiClient = new OpenAI({
    apiKey: ENV.OPENAI_API_KEY,
    timeout: 60000,
    maxRetries: 2,
  });
}

export interface PromptOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  responseFormatJson?: boolean;
}

export class AIService {
  static sanitizeInput(input: string): string {
    if (!input) return '';
    // Strip control characters and guard against prompt injection delimiters
    return input
      .replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/`{3,}/g, '```')
      .trim();
  }

  static isConfigured(): boolean {
    return !!(openaiClient && ENV.OPENAI_API_KEY);
  }

  static async complete(options: PromptOptions): Promise<string> {
    const { systemPrompt, userPrompt, temperature = 0.7, responseFormatJson = false } = options;

    if (!openaiClient || !ENV.OPENAI_API_KEY) {
      console.warn('⚠️ OpenAI API key is missing or not configured. Using contextual generator.');
      throw new Error('OPENAI_KEY_NOT_CONFIGURED');
    }

    try {
      const response = await openaiClient.chat.completions.create({
        model: ENV.OPENAI_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature,
        response_format: responseFormatJson ? { type: 'json_object' } : undefined,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Empty response from AI provider.');
      }
      return content;
    } catch (error: any) {
      if (error?.status === 429) {
        throw new Error('AI rate limit exceeded. Please wait a moment before trying again.');
      }
      if (error?.code === 'insufficient_quota') {
        throw new Error('OpenAI quota exhausted. Please check your billing or plan.');
      }
      throw error;
    }
  }

  static parseJsonSafe<T>(jsonString: string, fallback: T): T {
    try {
      // Find JSON block if wrapped in markdown formatting
      const clean = jsonString
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      return JSON.parse(clean) as T;
    } catch (err) {
      console.error('Failed to parse AI JSON response:', err);
      return fallback;
    }
  }
}
