import { AIService } from './ai.service';
import { ISeoContent } from '../types';

export interface GenerateSeoInput {
  topic: string;
  script?: string;
  selectedTitle?: string;
  keywords?: string[];
}

export class SeoService {
  static async generateSeo(input: GenerateSeoInput): Promise<ISeoContent> {
    const topic = AIService.sanitizeInput(input.topic);
    const title = AIService.sanitizeInput(input.selectedTitle || `Everything About ${topic}`);
    const script = AIService.sanitizeInput(input.script || '');
    const keywords = (input.keywords || []).map(k => AIService.sanitizeInput(k)).join(', ');

    const systemPrompt = `You are a certified YouTube SEO strategist and metadata optimizer.
Generate complete, search-optimized YouTube metadata including:
- A high-converting video description (first 2 lines hook, topic summary, bullet points, CTA, timestamps placeholder)
- High-relevance tags (15-20 comma separated phrases)
- High-traffic hashtags (3-5 relevant hashtags)
- Main keyword, supporting keywords, and long-tail search queries
- An SEO audit checklist verification

Format your response EXCLUSIVELY as valid JSON matching this schema:
{
  "title": "${title}",
  "description": "Engaging description text with timestamps and links",
  "tags": ["tag 1", "tag 2"],
  "hashtags": ["#tag1", "#tag2", "#tag3"],
  "mainKeyword": "Primary focus keyword",
  "supportingKeywords": ["keyword 1", "keyword 2"],
  "longTailKeywords": ["long tail query 1", "long tail query 2"],
  "checklist": {
    "hasMainKeywordInTitle": true,
    "hasMainKeywordInDescription": true,
    "hasReadableDescription": true,
    "hasRelevantTags": true,
    "hasHashtags": true,
    "hasCta": true,
    "hasTimestamps": true
  }
}`;

    const userPrompt = `Generate YouTube SEO metadata for:
- Video Title: ${title}
- Topic: ${topic}
- Target Keywords: ${keywords || 'None specified'}
- Script snippet: ${script.substring(0, 1000) || 'None provided'}`;

    try {
      const rawJson = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.7,
        responseFormatJson: true,
      });

      const parsed = AIService.parseJsonSafe<ISeoContent>(rawJson, null as any);
      if (parsed && parsed.description && parsed.tags) {
        return parsed;
      }
    } catch (err: any) {
      if (err.message !== 'OPENAI_KEY_NOT_CONFIGURED' && AIService.isConfigured()) {
        console.warn('SEO generation error, falling back:', err.message);
      }
    }

    return this.getFallbackSeo(topic, title);
  }

  private static getFallbackSeo(topic: string, title: string): ISeoContent {
    const slug = topic.toLowerCase().replace(/[^a-z0-9]/g, '');
    return {
      title,
      description: `In this video, we explore ${topic} and everything you need to know to get started and succeed. Watch until the end for our top tips and strategies!

📌 TIMESTAMPS:
0:00 - Introduction & Hook
0:45 - The Big Problem With ${topic}
2:15 - Step-by-Step Breakdown
4:30 - Common Pitfalls To Avoid
6:15 - Final Thoughts & Action Plan

🔔 Subscribe for more in-depth breakdowns: https://youtube.com/@channel?sub_confirmation=1
💬 Leave your questions and takeaways in the comments below!

#${slug} #YouTubeCreator #Education #Tutorial`,
      tags: [
        topic,
        `${topic} tutorial`,
        `how to ${topic}`,
        `${topic} guide`,
        `${topic} for beginners`,
        `${topic} tips`,
        `${topic} 2026`,
        'youtube growth',
        'creator tips',
        'step by step tutorial',
      ],
      hashtags: [`#${slug}`, '#YouTubeTips', '#ContentCreator', '#Tutorial'],
      mainKeyword: topic,
      supportingKeywords: [
        `${topic} guide`,
        `${topic} explained`,
        `${topic} tips`,
        `how to do ${topic}`,
      ],
      longTailKeywords: [
        `how to learn ${topic} step by step`,
        `best practices for ${topic} in 2026`,
        `${topic} tutorial for complete beginners`,
      ],
      checklist: {
        hasMainKeywordInTitle: true,
        hasMainKeywordInDescription: true,
        hasReadableDescription: true,
        hasRelevantTags: true,
        hasHashtags: true,
        hasCta: true,
        hasTimestamps: true,
      },
    };
  }
}
