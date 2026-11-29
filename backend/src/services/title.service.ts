import { AIService } from './ai.service';
import { ITitleItem } from '../types';

export interface GenerateTitlesInput {
  topic: string;
  keywords?: string[];
  audience?: string;
  tone?: string;
  videoType?: string;
}

export interface AnalyzeTitleInput {
  title: string;
  topic?: string;
}

export class TitleService {
  static async generateTitles(input: GenerateTitlesInput): Promise<ITitleItem[]> {
    const topic = AIService.sanitizeInput(input.topic);
    const keywords = (input.keywords || []).map(k => AIService.sanitizeInput(k)).join(', ');
    const audience = AIService.sanitizeInput(input.audience || 'General audience');
    const tone = AIService.sanitizeInput(input.tone || 'Catchy');
    const videoType = AIService.sanitizeInput(input.videoType || 'YouTube Video');

    const categories = [
      'Curiosity-driven',
      'SEO-focused',
      'Emotional',
      'Educational',
      'Short and punchy',
      'Story-based',
    ];

    const systemPrompt = `You are a YouTube viral packaging expert who crafts titles that generate millions of clicks without misleading clickbait.
Generate 15 diverse title variations organized into these categories:
- Curiosity-driven
- SEO-focused
- Emotional
- Educational
- Short and punchy
- Story-based

Format your response EXCLUSIVELY as valid JSON:
{
  "titles": [
    {
      "id": "t-1",
      "category": "Curiosity-driven",
      "title": "Title string under 65 characters preferred",
      "score": 92,
      "reason": "Why this title creates high intent to click"
    }
  ]
}`;

    const userPrompt = `Generate 15 high-converting YouTube titles for:
- Topic: ${topic}
- Target Keywords: ${keywords || 'None'}
- Audience: ${audience}
- Tone: ${tone}
- Video Type: ${videoType}`;

    try {
      const rawJson = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.85,
        responseFormatJson: true,
      });

      const parsed = AIService.parseJsonSafe<{ titles: ITitleItem[] }>(rawJson, { titles: [] });
      if (parsed.titles && parsed.titles.length > 0) {
        return parsed.titles;
      }
    } catch (err: any) {
      if (err.message !== 'OPENAI_KEY_NOT_CONFIGURED' && AIService.isConfigured()) {
        console.warn('Title generation error, falling back:', err.message);
      }
    }

    return this.getFallbackTitles(topic);
  }

  static async analyzeTitle(input: AnalyzeTitleInput): Promise<{
    score: number;
    clarityScore: number;
    curiosityScore: number;
    seoScore: number;
    strengths: string[];
    improvements: string[];
    alternativeSuggestions: string[];
  }> {
    const title = AIService.sanitizeInput(input.title);
    const topic = AIService.sanitizeInput(input.topic || '');

    const systemPrompt = `You are a YouTube metadata analyst. Evaluate this YouTube title based on clarity, curiosity, and relevance.
Notice: Do not claim this predicts guaranteed real-world CTR; it is a qualitative scoring rubric.
Format as JSON:
{
  "score": 85,
  "clarityScore": 90,
  "curiosityScore": 82,
  "seoScore": 84,
  "strengths": ["Clear subject", "Strong emotional trigger"],
  "improvements": ["Could be slightly shorter to avoid mobile cutoff"],
  "alternativeSuggestions": ["Alternative 1", "Alternative 2", "Alternative 3"]
}`;

    const userPrompt = `Analyze this YouTube title: "${title}" (Topic: ${topic || 'Not specified'})`;

    try {
      const rawJson = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.6,
        responseFormatJson: true,
      });
      return AIService.parseJsonSafe(rawJson, this.getFallbackAnalysis(title));
    } catch (err) {
      return this.getFallbackAnalysis(title);
    }
  }

  private static getFallbackTitles(topic: string): ITitleItem[] {
    return [
      {
        id: 't-1',
        category: 'Curiosity-driven',
        title: `The Truth About ${topic} That Nobody Talks About`,
        score: 94,
        reason: 'Appeals to insider curiosity and counter-intuitive knowledge.',
      },
      {
        id: 't-2',
        category: 'Curiosity-driven',
        title: `I Tried ${topic} For 30 Days (Here's What Happened)`,
        score: 92,
        reason: 'Experimental challenge structure with strong personal proof.',
      },
      {
        id: 't-3',
        category: 'SEO-focused',
        title: `${topic} Full Guide: Step-by-Step for Beginners`,
        score: 89,
        reason: 'Optimized for high-intent search volume and clarity.',
      },
      {
        id: 't-4',
        category: 'SEO-focused',
        title: `How to Master ${topic} Fast (Complete Walkthrough)`,
        score: 88,
        reason: 'High utility keyword match targeting intent.',
      },
      {
        id: 't-5',
        category: 'Emotional',
        title: `Why Most People Will Regret Ignoring ${topic}`,
        score: 91,
        reason: 'Triggers psychological loss aversion and urgency.',
      },
      {
        id: 't-6',
        category: 'Emotional',
        title: `The Harsh Reality of ${topic} in 2026`,
        score: 90,
        reason: 'Evokes seriousness, reality check, and immediate relevance.',
      },
      {
        id: 't-7',
        category: 'Educational',
        title: `${topic} Explained in 10 Minutes`,
        score: 87,
        reason: 'Clear time commitment promise appealing to busy learners.',
      },
      {
        id: 't-8',
        category: 'Educational',
        title: `3 Rules to Completely Dominate ${topic}`,
        score: 86,
        reason: 'Listicle format that promises structured simplicity.',
      },
      {
        id: 't-9',
        category: 'Short and punchy',
        title: `Master ${topic} Today`,
        score: 85,
        reason: 'Ultra clean, fits perfectly on mobile feed thumbnails.',
      },
      {
        id: 't-10',
        category: 'Short and punchy',
        title: `Don't Learn ${topic} Until You Watch This`,
        score: 93,
        reason: 'Cautionary gatekeeper hook creating urgency.',
      },
      {
        id: 't-11',
        category: 'Story-based',
        title: `How ${topic} Changed My Life Forever`,
        score: 89,
        reason: 'Narrative transformation case study.',
      },
      {
        id: 't-12',
        category: 'Story-based',
        title: `From Zero to Expert in ${topic}: My Journey`,
        score: 88,
        reason: 'Relatable hero arc with clear progression.',
      },
      {
        id: 't-13',
        category: 'Curiosity-driven',
        title: `The 1 Mistake Ruining Your ${topic}`,
        score: 92,
        reason: 'Singular focus on a fatal flaw drives high click instinct.',
      },
      {
        id: 't-14',
        category: 'Educational',
        title: `The Ultimate Roadmap to ${topic}`,
        score: 86,
        reason: 'Authoritative comprehensive resource positioning.',
      },
      {
        id: 't-15',
        category: 'Short and punchy',
        title: `Is ${topic} Really Worth It?`,
        score: 91,
        reason: 'Direct dilemma question viewers constantly search for.',
      },
    ];
  }

  private static getFallbackAnalysis(title: string) {
    const length = title.length;
    const hasNumbers = /\d+/.test(title);
    const hasCuriosityWords = /(truth|secret|why|how|mistake|stop|never|warning)/i.test(title);

    let score = 75;
    if (length >= 25 && length <= 65) score += 10;
    if (hasNumbers) score += 5;
    if (hasCuriosityWords) score += 10;
    score = Math.min(score, 96);

    return {
      score,
      clarityScore: Math.min(score + 2, 98),
      curiosityScore: hasCuriosityWords ? 92 : 78,
      seoScore: length > 30 ? 88 : 74,
      strengths: [
        'Clear focus on the core subject matter',
        length <= 65 ? 'Ideal character count for mobile displays' : 'Detailed keyword coverage',
        hasCuriosityWords ? 'Includes compelling curiosity or urgency trigger words' : 'Direct and straightforward premise',
      ],
      improvements: [
        length > 65 ? 'Consider trimming under 60 characters to avoid cutoff on mobile feeds' : 'Ensure thumbnail visual complements this title directly',
        !hasNumbers ? 'Experiment with specific numbers or timeframes (e.g., "in 10 Mins" or "3 Steps")' : 'Maintain authenticity and avoid clickbait mismatch',
      ],
      alternativeSuggestions: [
        `The Ultimate Guide to ${title}`,
        `Why ${title} Matters More Than Ever`,
        `Stop Making Mistakes With ${title}`,
      ],
    };
  }
}
