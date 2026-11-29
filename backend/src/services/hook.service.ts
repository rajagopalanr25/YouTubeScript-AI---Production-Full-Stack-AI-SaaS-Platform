import { AIService } from './ai.service';
import { IHookItem } from '../types';

export interface GenerateHooksInput {
  topic: string;
  audience?: string;
  tone?: string;
  videoType?: string;
  language?: string;
}

export class HookService {
  static async generateHooks(input: GenerateHooksInput): Promise<IHookItem[]> {
    const topic = AIService.sanitizeInput(input.topic);
    const audience = AIService.sanitizeInput(input.audience || 'General audience');
    const tone = AIService.sanitizeInput(input.tone || 'Engaging');
    const videoType = AIService.sanitizeInput(input.videoType || 'YouTube Video');
    const language = AIService.sanitizeInput(input.language || 'English');

    const hookTypes = [
      'Curiosity Hook',
      'Question Hook',
      'Shocking Fact Hook',
      'Story Hook',
      'Problem Hook',
      'Contrarian Hook',
      'Emotional Hook',
      'Challenge Hook',
      'Direct Hook',
      'Mystery Hook',
    ];

    const systemPrompt = `You are a viral YouTube retention specialist.
Your job is to generate at least 10 punchy, high-converting hooks for the first 5-15 seconds of a video.
Hooks must create an immediate curiosity gap or emotional reaction to prevent viewers from swiping away.
Strictly adhere to the language: ${language}.
Format your response EXCLUSIVELY as valid JSON matching this schema:
{
  "hooks": [
    {
      "id": "hook-1",
      "type": "Curiosity Hook",
      "text": "Exact hook script to be spoken in the first 5 seconds",
      "whyItWorks": "Psychological trigger explaining why it retains viewers"
    }
  ]
}`;

    const userPrompt = `Generate 10 different hooks for:
- Video Topic: ${topic}
- Target Audience: ${audience}
- Desired Tone: ${tone}
- Video Type: ${videoType}
- Hook categories to cover: ${hookTypes.join(', ')}`;

    try {
      const rawJson = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.85,
        responseFormatJson: true,
      });

      const parsed = AIService.parseJsonSafe<{ hooks: IHookItem[] }>(rawJson, { hooks: [] });
      if (parsed.hooks && parsed.hooks.length > 0) {
        return parsed.hooks;
      }
    } catch (err: any) {
      if (err.message !== 'OPENAI_KEY_NOT_CONFIGURED' && AIService.isConfigured()) {
        console.warn('Hook generation error, falling back:', err.message);
      }
    }

    return this.getFallbackHooks(topic, audience);
  }

  private static getFallbackHooks(topic: string, audience: string): IHookItem[] {
    return [
      {
        id: 'hook-1',
        type: 'Curiosity Hook',
        text: `There is a hidden secret about ${topic} that 99% of people will never discover. In this video, I'm revealing it.`,
        whyItWorks: 'Creates an intense curiosity gap and fear of missing out on insider knowledge.',
      },
      {
        id: 'hook-2',
        type: 'Question Hook',
        text: `What if everything you've been told about ${topic} is completely wrong?`,
        whyItWorks: 'Challenges existing beliefs and forces the viewer to watch for validation.',
      },
      {
        id: 'hook-3',
        type: 'Shocking Fact Hook',
        text: `Over 80% of people trying ${topic} fail within their first 30 days. Here is why you won't be one of them.`,
        whyItWorks: 'Uses startling statistics combined with reassuring personal protection.',
      },
      {
        id: 'hook-4',
        type: 'Story Hook',
        text: `Three months ago, I was completely stuck on ${topic}. Then, one simple change revolutionized my entire approach.`,
        whyItWorks: 'Human connection through narrative vulnerability and guaranteed payoff.',
      },
      {
        id: 'hook-5',
        type: 'Problem Hook',
        text: `If you are struggling with ${topic}, the problem isn't your effort—it's the broken system you're following.`,
        whyItWorks: 'Absolves viewer of blame and introduces a direct solution.',
      },
      {
        id: 'hook-6',
        type: 'Contrarian Hook',
        text: `Stop doing ${topic} the traditional way. It's wasting your time, and here is what you should do instead.`,
        whyItWorks: 'Contrarian pattern interrupt that halts passive scrolling.',
      },
      {
        id: 'hook-7',
        type: 'Emotional Hook',
        text: `I spent hundreds of hours failing at ${topic} so you don't have to experience the same frustration.`,
        whyItWorks: 'High empathy and clear altruistic value proposition.',
      },
      {
        id: 'hook-8',
        type: 'Challenge Hook',
        text: `I challenged myself to master ${topic} in just 7 days, and the results blew my mind.`,
        whyItWorks: 'High-stakes challenge format with inherent curiosity and entertainment.',
      },
      {
        id: 'hook-9',
        type: 'Direct Hook',
        text: `In the next 8 minutes, I am going to give you the exact step-by-step masterclass on ${topic}. No fluff, let's dive in.`,
        whyItWorks: 'Respects viewer time and sets a crisp, high-value expectation.',
      },
      {
        id: 'hook-10',
        type: 'Mystery Hook',
        text: `Nobody in this industry is willing to talk about what's really happening with ${topic}... until today.`,
        whyItWorks: 'Evokes conspiracy, truth-telling, and taboo disclosure.',
      },
    ];
  }
}
