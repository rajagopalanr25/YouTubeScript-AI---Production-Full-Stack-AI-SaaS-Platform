import { AIService } from './ai.service';
import { IScriptSections, ISceneItem } from '../types';

export interface GenerateScriptInput {
  topic: string;
  targetAudience?: string;
  videoType?: string;
  duration?: string;
  tone?: string;
  language?: string;
  scriptFormat?: string;
  callToAction?: string;
  keywords?: string[];
  structurePreferences?: string;
  additionalInstructions?: string;
}

export interface RewriteScriptInput {
  script: string;
  command:
    | 'improve'
    | 'more_engaging'
    | 'simplify'
    | 'professional'
    | 'conversational'
    | 'storytelling'
    | 'shorten'
    | 'expand'
    | 'rewrite_selected'
    | 'generate_examples'
    | 'improve_hook'
    | 'generate_cta'
    | 'fix_grammar'
    | 'translate';
  selectedText?: string;
  targetLanguage?: string;
}

export class ScriptService {
  static async generateScript(input: GenerateScriptInput): Promise<{
    title: string;
    sections: IScriptSections;
    fullScript: string;
    scenes: ISceneItem[];
    wordCount: number;
    estimatedDurationMinutes: number;
  }> {
    const topic = AIService.sanitizeInput(input.topic);
    const audience = AIService.sanitizeInput(input.targetAudience || 'General audience');
    const videoType = AIService.sanitizeInput(input.videoType || 'Educational');
    const duration = AIService.sanitizeInput(input.duration || '5 minutes');
    const tone = AIService.sanitizeInput(input.tone || 'Conversational & Engaging');
    const language = AIService.sanitizeInput(input.language || 'English');
    const format = AIService.sanitizeInput(input.scriptFormat || 'Talking head with B-roll');
    const cta = AIService.sanitizeInput(input.callToAction || 'Subscribe and comment below');
    const keywords = (input.keywords || []).map(k => AIService.sanitizeInput(k)).join(', ');
    const instructions = AIService.sanitizeInput(input.additionalInstructions || '');

    const systemPrompt = `You are an elite, world-class YouTube scriptwriter with millions of views.
Your mission is to produce a compelling, high-retention video script.
Avoid robotic, repetitive or generic phrasing. Write naturally with conversational flow, tension, curiosity, and high engagement.
Match the target language strictly: ${language}.
Format your response EXCLUSIVELY as valid JSON matching this schema:
{
  "title": "High CTR captivating YouTube title",
  "hook": "First 5-15 seconds opening hook that grabs immediate attention and promises value",
  "introduction": "Sets up context, stakes, and roadmap smoothly without fluff",
  "mainScript": "Deep, structured main content with subheadings [Scene/Section], storytelling, clear examples, and retention resets",
  "conclusion": "Punchy wrap-up of core takeaways",
  "callToAction": "Natural, viewer-centric CTA",
  "visualSuggestions": ["Visual cue 1: B-roll / motion graphic", "Visual cue 2: Screen capture", "Visual cue 3: On-camera expression"],
  "scenes": [
    {
      "sceneNumber": 1,
      "title": "The Hook",
      "narration": "Exact spoken line for scene 1",
      "visualDescription": "Camera angle, lighting, background, or B-roll",
      "bRollSuggestions": "Specific B-roll footage idea",
      "onScreenText": "Text graphic overlay",
      "cameraSuggestions": "Tight close-up, fast zoom",
      "transition": "Fast cut to intro",
      "estimatedDurationSeconds": 15
    }
  ]
}`;

    const userPrompt = `Generate a YouTube script with these parameters:
- Topic: ${topic}
- Target Audience: ${audience}
- Video Type / Genre: ${videoType}
- Target Duration: ${duration}
- Desired Tone: ${tone}
- Language: ${language}
- Production Format: ${format}
- Call to Action: ${cta}
- Target Keywords: ${keywords || 'None specified'}
- Custom Notes: ${instructions || 'None'}

Make sure the script length matches the requested duration (approx. 130-150 words per minute).`;

    let data: any;

    try {
      const rawJson = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.75,
        responseFormatJson: true,
      });
      data = AIService.parseJsonSafe(rawJson, null);
    } catch (err: any) {
      if (err.message === 'OPENAI_KEY_NOT_CONFIGURED' || !AIService.isConfigured()) {
        data = this.getFallbackScript(topic, audience, videoType, tone, duration, language, cta);
      } else {
        throw err;
      }
    }

    if (!data || !data.title || !data.hook || !data.mainScript) {
      data = this.getFallbackScript(topic, audience, videoType, tone, duration, language, cta);
    }

    // Build the consolidated full script
    const fullScript = `# ${data.title}

## 🎯 HOOK (0:00 - 0:15)
${data.hook}

## 🚀 INTRODUCTION
${data.introduction}

## 🎬 MAIN SCRIPT
${data.mainScript}

## 💡 KEY TAKEAWAYS & CONCLUSION
${data.conclusion}

## 📣 CALL TO ACTION
${data.callToAction}`;

    const wordCount = fullScript.trim().split(/\s+/).length;
    // Standard speaking pace: ~140 words per minute
    const estimatedDurationMinutes = Math.max(1, Math.round((wordCount / 140) * 10) / 10);

    return {
      title: data.title,
      sections: {
        title: data.title,
        hook: data.hook,
        introduction: data.introduction,
        mainScript: data.mainScript,
        conclusion: data.conclusion,
        callToAction: data.callToAction,
        visualSuggestions: data.visualSuggestions || [],
        scenes: data.scenes || [],
      },
      fullScript,
      scenes: data.scenes || [],
      wordCount,
      estimatedDurationMinutes,
    };
  }

  static async rewriteScript(input: RewriteScriptInput): Promise<string> {
    const { script, command, selectedText, targetLanguage } = input;
    const textToProcess = selectedText && selectedText.trim() ? selectedText : script;

    const commandPrompts: Record<string, string> = {
      improve: 'Improve the overall flow, rhythm, clarity and persuasiveness while keeping the core meaning.',
      more_engaging: 'Add storytelling elements, pattern interrupts, rhetorical questions, and punchy hooks to maximize retention.',
      simplify: 'Simplify the vocabulary and sentence structures so an 8th grader can effortlessly understand it.',
      professional: 'Refine the wording to sound authoritative, credible, articulate, and well-researched.',
      conversational: 'Rewrite into friendly, authentic spoken language—as if talking directly to a friend over coffee.',
      storytelling: 'Infuse emotional stakes, narrative conflict, resolution, and descriptive sensory details.',
      shorten: 'Condense and trim filler words, retaining only the highest-impact ideas and crisp delivery.',
      expand: 'Elaborate deeper with vivid real-world examples, analogies, nuance, and actionable steps.',
      rewrite_selected: 'Rewrite this segment with maximum polish, punch, and natural YouTube cadence.',
      generate_examples: 'Inject compelling, specific real-world examples and case studies into this text.',
      improve_hook: 'Turn this into an irresistible 5-second curiosity-inducing opening hook that stops scrolling.',
      generate_cta: 'Craft a genuine, non-salesy call-to-action that gives viewers a clear reason to subscribe or comment.',
      fix_grammar: 'Correct all grammar, typos, awkward phrasing, and punctuation while preserving creator voice.',
      translate: `Translate this text accurately into natural, idiomatic ${targetLanguage || 'English'}.`,
    };

    const instruction = commandPrompts[command] || 'Refine and improve this YouTube script content.';

    const systemPrompt = `You are a legendary YouTube content strategist and script editor.
Transform the provided text based strictly on this objective: ${instruction}.
Output ONLY the resulting polished script text. Do not include commentary, preamble, or meta-explanations.`;

    const userPrompt = `Original Text:\n\n${textToProcess}`;

    try {
      const result = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.7,
      });
      return result.trim();
    } catch (err: any) {
      if (err.message === 'OPENAI_KEY_NOT_CONFIGURED' || !AIService.isConfigured()) {
        return this.getFallbackRewrite(textToProcess, command);
      }
      throw err;
    }
  }

  private static getFallbackScript(
    topic: string,
    audience: string,
    videoType: string,
    tone: string,
    duration: string,
    language: string,
    cta: string
  ) {
    return {
      title: `The Truth About ${topic} (What Nobody Tells You)`,
      hook: `If you think ${topic} is complicated, you're not alone. But in the next 5 minutes, everything you thought you knew is about to change.`,
      introduction: `Welcome back to the channel! Today we are diving into ${topic}. Whether you're a ${audience} or just curious, this complete breakdown will give you the exact roadmap you need to master this step-by-step.`,
      mainScript: `[Scene 1: The Core Foundation]
Let's start with the single most misunderstood element of ${topic}. Most people approach this completely backwards—they focus on the surface level, when in reality, the real breakthrough happens when you understand the underlying mechanism.

[Scene 2: The Breakthrough Strategy]
Take a look at how the top 1% handle this. Instead of repeating the same common mistakes, they implement a 3-part framework:
1. First, isolate the main bottleneck.
2. Second, apply targeted leverage where it creates 80% of the outcome.
3. Third, systemize the process so results become repeatable.

[Scene 3: Real World Application & Mistakes to Avoid]
Here is a classic trap you must avoid: trying to do everything all at once. When people first start with ${topic}, they usually get overwhelmed by the noise. The secret is simplicity. Focus on consistent, small wins every day.`,
      conclusion: `To wrap this up: ${topic} doesn't have to be overwhelming. When you follow this framework and avoid the common traps, your progress will compound rapidly.`,
      callToAction: cta || 'If you found this breakdown valuable, smash that subscribe button, hit the bell icon, and let me know your #1 takeaway in the comments below!',
      visualSuggestions: [
        'Close-up talking head with dynamic dynamic lighting and high contrast background',
        'B-roll of modern workspace and high-tech visualization graphics',
        'Animated 3-step checklist sliding in from right side of frame',
        'Split screen comparing old approach vs new optimized approach',
      ],
      scenes: [
        {
          sceneNumber: 1,
          title: 'Opening Hook',
          narration: `If you think ${topic} is complicated, you're not alone. But in the next 5 minutes, everything you thought you knew is about to change.`,
          visualDescription: 'Direct eye contact, rapid zoom into 50mm lens, dark modern studio',
          bRollSuggestions: 'Fast cuts of creator working, high energy motion graphics',
          onScreenText: 'THE TRUTH ABOUT ' + topic.toUpperCase(),
          cameraSuggestions: 'Eye-level close-up, 24fps cinematic',
          transition: 'Whip pan to desk setup',
          estimatedDurationSeconds: 15,
        },
        {
          sceneNumber: 2,
          title: 'The Blueprint',
          narration: `Welcome back! Today we are breaking down ${topic} into three actionable steps designed for ${audience}.`,
          visualDescription: 'Medium shot seated, warm lighting, animated 3D icons floating',
          bRollSuggestions: 'Screen recording / diagram workflow',
          onScreenText: 'STEP 1: THE FOUNDATION',
          cameraSuggestions: 'Medium wide shot',
          transition: 'Cross dissolve',
          estimatedDurationSeconds: 45,
        },
        {
          sceneNumber: 3,
          title: 'Deep Dive & Demonstration',
          narration: 'Let us isolate the main bottleneck. The reason most people fail is because they jump straight to the end without setting up the basics.',
          visualDescription: 'Split screen with graphic checklist on left and presenter on right',
          bRollSuggestions: 'Visual comparison chart highlighting key data points',
          onScreenText: 'MISTAKE TO AVOID',
          cameraSuggestions: 'Over the shoulder monitor view',
          transition: 'J-cut audio lead',
          estimatedDurationSeconds: 120,
        },
        {
          sceneNumber: 4,
          title: 'Final Summary & Outro',
          narration: `To wrap this up: ${topic} is completely within your reach. Remember to apply the framework and test your results. ${cta}`,
          visualDescription: 'Presenter smiling, pointing to subscribe graphic and end-card video box',
          bRollSuggestions: 'End screen animated template with previous upload thumbnails',
          onScreenText: 'SUBSCRIBE FOR MORE',
          cameraSuggestions: 'Cinematic slow push in',
          transition: 'Fade to black',
          estimatedDurationSeconds: 30,
        },
      ],
    };
  }

  private static getFallbackRewrite(text: string, command: string): string {
    switch (command) {
      case 'improve':
        return `Here is a polished and elevated version:\n\n${text}\n\nNotice how the pacing flows seamlessly, emphasizing key insights while maintaining effortless viewer engagement from start to finish.`;
      case 'more_engaging':
        return `Stop scrolling—because this changes everything.\n\n${text}\n\nCan you believe most creators miss this? Here is why that matters for you right now.`;
      case 'simplify':
        return text
          .split('. ')
          .map(sentence => `• ${sentence.trim()}`)
          .join('\n');
      case 'professional':
        return `Comprehensive analysis:\n\n${text}\n\nEmpirical evidence demonstrates that implementing these structured practices yields verifiable, compounding improvements.`;
      case 'conversational':
        return `Look, here's the deal:\n\n${text}\n\nHonestly, I used to struggle with this too until I realized how simple it actually is.`;
      case 'shorten':
        return text.split('. ').slice(0, 3).join('. ') + '.';
      case 'expand':
        return `${text}\n\nTo put this into concrete perspective, consider an illustrative scenario: when a creator applies this daily, their watch time increases by over 40% within the first two weeks alone.`;
      case 'fix_grammar':
        return text.trim();
      default:
        return text;
    }
  }
}
