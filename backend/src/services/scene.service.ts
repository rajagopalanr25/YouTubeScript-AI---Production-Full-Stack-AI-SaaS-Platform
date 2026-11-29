import { AIService } from './ai.service';
import { ISceneItem } from '../types';

export interface GenerateScenesInput {
  script: string;
  topic?: string;
}

export class SceneService {
  static async generateScenePlan(input: GenerateScenesInput): Promise<ISceneItem[]> {
    const script = AIService.sanitizeInput(input.script);
    const topic = AIService.sanitizeInput(input.topic || 'Video');

    const systemPrompt = `You are an elite video director and production planner.
Break down the provided script into an exact, scene-by-scene production timeline.
For every scene, specify:
- sceneNumber (integer)
- title (scene section title)
- narration (exact spoken voiceover or dialogue)
- visualDescription (framing, set, lighting, props)
- bRollSuggestions (suggested supplementary footage)
- onScreenText (graphics, titles, overlays)
- cameraSuggestions (lens, camera angle, movements)
- transition (cut, whip pan, dissolve, zoom)
- estimatedDurationSeconds (integer seconds)

Format your response EXCLUSIVELY as valid JSON matching this schema:
{
  "scenes": [
    {
      "sceneNumber": 1,
      "title": "Scene name",
      "narration": "Line",
      "visualDescription": "Visual setting",
      "bRollSuggestions": "B-roll",
      "onScreenText": "Graphic",
      "cameraSuggestions": "Angle",
      "transition": "Cut",
      "estimatedDurationSeconds": 15
    }
  ]
}`;

    const userPrompt = `Convert this YouTube script into a complete scene breakdown:
Topic: ${topic}

Script:
${script.substring(0, 5000)}`;

    try {
      const rawJson = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.7,
        responseFormatJson: true,
      });

      const parsed = AIService.parseJsonSafe<{ scenes: ISceneItem[] }>(rawJson, { scenes: [] });
      if (parsed.scenes && parsed.scenes.length > 0) {
        return parsed.scenes;
      }
    } catch (err: any) {
      if (err.message !== 'OPENAI_KEY_NOT_CONFIGURED' && AIService.isConfigured()) {
        console.warn('Scene generation error, falling back:', err.message);
      }
    }

    return this.getFallbackScenes(topic, script);
  }

  private static getFallbackScenes(topic: string, scriptText: string): ISceneItem[] {
    const paragraphs = scriptText
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(p => p.length > 20 && !p.startsWith('#'));

    if (paragraphs.length >= 3) {
      return paragraphs.slice(0, 6).map((para, idx) => {
        const words = para.split(/\s+/).length;
        const dur = Math.max(8, Math.round((words / 140) * 60));
        return {
          sceneNumber: idx + 1,
          title: idx === 0 ? 'Opening Hook' : idx === paragraphs.length - 1 ? 'Outro & CTA' : `Key Point ${idx}`,
          narration: para,
          visualDescription: idx % 2 === 0 ? 'Presenter on camera, medium close up, warm studio lights' : 'Screen share demonstration with animated highlight cursor',
          bRollSuggestions: idx % 2 === 0 ? 'High energy motion graphics and kinetic typography' : 'Real-time software screen recording and diagram zoom',
          onScreenText: idx === 0 ? topic.toUpperCase() : `KEY INSIGHT #${idx}`,
          cameraSuggestions: idx === 0 ? 'Punch-in cut to 50mm' : 'Static 35mm wide',
          transition: idx === 0 ? 'Fast zoom cut' : 'Subtle crossfade',
          estimatedDurationSeconds: dur,
        };
      });
    }

    return [
      {
        sceneNumber: 1,
        title: 'Opening Hook',
        narration: `Are you making the #1 mistake with ${topic}? Today we reveal what really works.`,
        visualDescription: 'Tight close-up of host speaking directly into camera, high energy',
        bRollSuggestions: 'Fast cuts of creator at desk, kinetic graphics',
        onScreenText: 'THE #1 MISTAKE',
        cameraSuggestions: '50mm f/1.8 lens, center framing',
        transition: 'Fast whip pan',
        estimatedDurationSeconds: 15,
      },
      {
        sceneNumber: 2,
        title: 'Core Breakdown',
        narration: 'Most people overcomplicate this process. Here is the simplified 3-step blueprint.',
        visualDescription: 'Medium shot seated, modern minimalist background with purple backlights',
        bRollSuggestions: 'Animated 3-step checklist graphic floating on right',
        onScreenText: '3-STEP BLUEPRINT',
        cameraSuggestions: '35mm eye-level',
        transition: 'J-cut audio transition',
        estimatedDurationSeconds: 60,
      },
      {
        sceneNumber: 3,
        title: 'Demonstration & Examples',
        narration: 'Watch what happens when we implement this strategy in real time.',
        visualDescription: 'Side-by-side screen capture with live commentary box in corner',
        bRollSuggestions: 'Macro shots of typing on mechanical keyboard, screen workflow',
        onScreenText: 'LIVE DEMONSTRATION',
        cameraSuggestions: 'Over the shoulder view',
        transition: 'Slide left',
        estimatedDurationSeconds: 90,
      },
      {
        sceneNumber: 4,
        title: 'Summary & Call to Action',
        narration: 'Apply this today and share your results. Don’t forget to hit subscribe for more.',
        visualDescription: 'Host smiling, gesturing toward animated subscribe button and next recommended video',
        bRollSuggestions: 'End screen YouTube cards and social handle animation',
        onScreenText: 'SUBSCRIBE FOR MORE',
        cameraSuggestions: 'Slow push in',
        transition: 'Fade to black',
        estimatedDurationSeconds: 25,
      },
    ];
  }
}
