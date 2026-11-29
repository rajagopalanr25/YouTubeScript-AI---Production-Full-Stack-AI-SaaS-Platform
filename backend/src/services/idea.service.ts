import { AIService } from './ai.service';
import { IContentIdea } from '../types';

export interface GenerateIdeasInput {
  channelNiche: string;
  targetAudience?: string;
  category?: string;
  language?: string;
  count?: number;
}

export class IdeaService {
  static async generateIdeas(input: GenerateIdeasInput): Promise<Partial<IContentIdea>[]> {
    const niche = AIService.sanitizeInput(input.channelNiche);
    const audience = AIService.sanitizeInput(input.targetAudience || 'General audience');
    const category = AIService.sanitizeInput(input.category || 'Educational');
    const language = AIService.sanitizeInput(input.language || 'English');
    const count = Math.min(Math.max(input.count || 6, 3), 12);

    const systemPrompt = `You are a top YouTube content strategist who scouts viral trends and high-value evergreen content ideas.
Generate ${count} high-potential YouTube content ideas tailored to the given channel niche.
Format your response EXCLUSIVELY as valid JSON:
{
  "ideas": [
    {
      "topic": "Specific, actionable video topic",
      "suggestedTitle": "High CTR clickable title",
      "angle": "Unique perspective or contrarian spin",
      "targetAudience": "${audience}",
      "contentFormat": "Tutorial / Deep Dive / Case Study / Listicle",
      "hookIdea": "One sentence opening hook concept",
      "difficulty": "Beginner",
      "estimatedDuration": "8-10 mins"
    }
  ]
}`;

    const userPrompt = `Brainstorm ${count} YouTube video concepts for:
- Channel Niche: ${niche}
- Target Audience: ${audience}
- Content Category: ${category}
- Language: ${language}`;

    try {
      const rawJson = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.8,
        responseFormatJson: true,
      });

      const parsed = AIService.parseJsonSafe<{ ideas: Partial<IContentIdea>[] }>(rawJson, { ideas: [] });
      if (parsed.ideas && parsed.ideas.length > 0) {
        return parsed.ideas.map(i => ({
          ...i,
          favorite: false,
          status: 'idea',
        }));
      }
    } catch (err: any) {
      if (err.message !== 'OPENAI_KEY_NOT_CONFIGURED' && AIService.isConfigured()) {
        console.warn('Idea generation error, falling back:', err.message);
      }
    }

    return this.getFallbackIdeas(niche, audience);
  }

  private static getFallbackIdeas(niche: string, audience: string): Partial<IContentIdea>[] {
    return [
      {
        topic: `The Complete Beginner's Roadmap to ${niche} in 2026`,
        suggestedTitle: `How to Learn ${niche} from Scratch (Zero to Pro)`,
        angle: 'Fast-track roadmap eliminating all common beginner time-wasters',
        targetAudience: audience,
        contentFormat: 'Step-by-Step Tutorial',
        hookIdea: 'Most people spend months learning this backwards. Here is the 30-day fast track.',
        difficulty: 'Beginner',
        estimatedDuration: '12-15 mins',
        favorite: false,
        status: 'idea',
      },
      {
        topic: `5 Costly Mistakes Everyone Makes in ${niche}`,
        suggestedTitle: `Stop Making These 5 ${niche} Mistakes (Fix Them Now)`,
        angle: 'Harsh reality check with immediate corrective frameworks',
        targetAudience: audience,
        contentFormat: 'Listicle & Analysis',
        hookIdea: 'If your results are plateaued, you are almost certainly doing mistake #3 right now.',
        difficulty: 'Intermediate',
        estimatedDuration: '8-10 mins',
        favorite: false,
        status: 'idea',
      },
      {
        topic: `I Tested the Top 3 Tools for ${niche}`,
        suggestedTitle: `Which ${niche} Tool is Actually Worth Your Money?`,
        angle: 'Unbiased side-by-side benchmark testing with real data',
        targetAudience: audience,
        contentFormat: 'Comparison & Review',
        hookIdea: 'Is the most expensive option actually the best? We ran the tests, and the winner surprised us.',
        difficulty: 'Beginner',
        estimatedDuration: '10-12 mins',
        favorite: false,
        status: 'idea',
      },
      {
        topic: `The Future of ${niche}: What Will Happen Next`,
        suggestedTitle: `Why ${niche} is About to Change Forever`,
        angle: 'Forward-looking industry trends and how creators can capitalize',
        targetAudience: audience,
        contentFormat: 'Documentary Commentary',
        hookIdea: 'In the next 18 months, 90% of what we know about this field will be rewritten.',
        difficulty: 'Advanced',
        estimatedDuration: '15-18 mins',
        favorite: false,
        status: 'idea',
      },
      {
        topic: `How the Top 1% Approach ${niche}`,
        suggestedTitle: `The Secret Habit That Separates Amateurs From Pros in ${niche}`,
        angle: 'Deconstructing elite performance into daily repeatable systems',
        targetAudience: audience,
        contentFormat: 'Case Study & Framework',
        hookIdea: 'I interviewed top industry veterans, and they all shared this one bizarre habit.',
        difficulty: 'Intermediate',
        estimatedDuration: '10 mins',
        favorite: false,
        status: 'idea',
      },
      {
        topic: `Build a Real-World ${niche} Project in 20 Minutes`,
        suggestedTitle: `Build This with Me: Practical ${niche} Project`,
        angle: 'Hands-on practical build from start to finish',
        targetAudience: audience,
        contentFormat: 'Live Walkthrough',
        hookIdea: 'By the time this video ends, you will have a working project live on your screen.',
        difficulty: 'Beginner',
        estimatedDuration: '20 mins',
        favorite: false,
        status: 'idea',
      },
    ];
  }
}
