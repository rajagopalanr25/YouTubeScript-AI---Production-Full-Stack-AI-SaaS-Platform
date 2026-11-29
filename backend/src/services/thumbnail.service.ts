import { AIService } from './ai.service';
import { IThumbnailConcept } from '../types';

export interface GenerateThumbnailInput {
  topic: string;
  title?: string;
  tone?: string;
  audience?: string;
}

export class ThumbnailService {
  static async generateThumbnailConcepts(input: GenerateThumbnailInput): Promise<IThumbnailConcept[]> {
    const topic = AIService.sanitizeInput(input.topic);
    const title = AIService.sanitizeInput(input.title || topic);
    const tone = AIService.sanitizeInput(input.tone || 'High Energy');
    const audience = AIService.sanitizeInput(input.audience || 'General');

    const systemPrompt = `You are a YouTube thumbnail art director.
Generate 5 distinct visual thumbnail concepts that maximize Click-Through-Rate (CTR).
Do not use copyrighted character names or copyrighted brands.
Each concept must provide:
- Layout structure (rule of thirds, split screen, isolated focal point, etc.)
- Main visual subject description
- Subject placement (left, center, right)
- Background details & lighting
- High-contrast color scheme
- Short text overlay (max 3-4 punchy words, or NO text if visual speaks)
- Emotion or visual hook
- A detailed Midjourney / DALL-E image generation prompt

Format your response EXCLUSIVELY as valid JSON matching this schema:
{
  "concepts": [
    {
      "id": "concept-1",
      "layout": "Split screen comparison with glowing divider",
      "mainVisual": "Shocked creator on left pointing towards illuminated floating holographic chart on right",
      "subjectPlacement": "Left third",
      "background": "Deep navy studio with rim light and subtle neon bokeh",
      "colorScheme": "Vibrant violet and electric gold (#7c3aed and #fbbf24)",
      "textOverlay": "IT'S OVER?",
      "emotionHook": "Curiosity and urgency",
      "imagePrompt": "Hyper-realistic close-up portrait of a creator looking surprised, soft cinematic studio purple rim lighting, bokeh background, 8k resolution, photorealistic --ar 16:9"
    }
  ]
}`;

    const userPrompt = `Generate 5 thumbnail concepts for:
- Video Topic: ${topic}
- Video Title: ${title}
- Tone: ${tone}
- Audience: ${audience}`;

    try {
      const rawJson = await AIService.complete({
        systemPrompt,
        userPrompt,
        temperature: 0.8,
        responseFormatJson: true,
      });

      const parsed = AIService.parseJsonSafe<{ concepts: IThumbnailConcept[] }>(rawJson, { concepts: [] });
      if (parsed.concepts && parsed.concepts.length > 0) {
        return parsed.concepts;
      }
    } catch (err: any) {
      if (err.message !== 'OPENAI_KEY_NOT_CONFIGURED' && AIService.isConfigured()) {
        console.warn('Thumbnail generation error, falling back:', err.message);
      }
    }

    return this.getFallbackConcepts(topic, title);
  }

  private static getFallbackConcepts(topic: string, title: string): IThumbnailConcept[] {
    return [
      {
        id: 'concept-1',
        layout: 'Extreme Close-Up + Focal Subject (Rule of Thirds)',
        mainVisual: 'Intense expressive facial expression with glowing icon floating in foreground',
        subjectPlacement: 'Right side facing left toward the focal text',
        background: 'Dark moody gradient with cinematic purple rim lighting',
        colorScheme: 'Electric Purple & Warning Yellow (#8B5CF6 & #FACC15)',
        textOverlay: 'DON\'T DO THIS!',
        emotionHook: 'Warning and urgency',
        imagePrompt: `Cinematic 16:9 YouTube thumbnail showing an expressive creator pointing in disbelief, dramatic purple backlighting, clean dark aesthetic, photorealistic, 8k --ar 16:9`,
      },
      {
        id: 'concept-2',
        layout: 'Before vs After Split Screen',
        mainVisual: 'Dull monochrome failed attempt on the left vs glowing successful result on the right',
        subjectPlacement: 'Center divided screen',
        background: 'Clean minimalist dark gradient with neon cyan dividing beam',
        colorScheme: 'Muted Slate Gray vs Electric Emerald (#64748B vs #10B981)',
        textOverlay: '0 vs 100%',
        emotionHook: 'Aspirational transformation',
        imagePrompt: `Clean split-screen thumbnail showing side-by-side comparison of ${topic}, left side gloomy and chaotic, right side sleek, glowing and organized, 4k resolution, cinematic lighting --ar 16:9`,
      },
      {
        id: 'concept-3',
        layout: 'Center Mystery Object / Trophy Shot',
        mainVisual: 'Futuristic glowing device or blueprint centered with light rays emitting outward',
        subjectPlacement: 'Center focal lock',
        background: 'Deep void with radial violet volumetric fog',
        colorScheme: 'Deep Indigo & Hot Coral (#4F46E5 & #FF6B6B)',
        textOverlay: 'SECRET REVEALED',
        emotionHook: 'Curiosity and mystery',
        imagePrompt: `A mysterious glowing blueprint representing ${topic} levitating on a dark futuristic table, volumetric neon rays, mysterious and premium atmosphere, octane render, 8k --ar 16:9`,
      },
      {
        id: 'concept-4',
        layout: 'Question & Curiosity Reaction',
        mainVisual: 'Creator holding up a magnifying glass or pointing to an exaggerated red question mark',
        subjectPlacement: 'Left side',
        background: 'Modern tech studio with soft diffused purple ambient lighting',
        colorScheme: 'Electric Blue & White (#3B82F6 & #FFFFFF)',
        textOverlay: 'WHY NOW?',
        emotionHook: 'Puzzled curiosity and immediacy',
        imagePrompt: `Expressive young creator inspecting a holographic display representing ${topic}, studio lighting, vivid colors, shallow depth of field, high detail --ar 16:9`,
      },
      {
        id: 'concept-5',
        layout: 'Minimalist High-Contrast Bold Type',
        mainVisual: 'Giant bold high-impact 3D typography with small silhouette figure at bottom',
        subjectPlacement: 'Silhouette at bottom center',
        background: 'Deep textured obsidian stone background with dramatic upward spotlight',
        colorScheme: 'Gold, Pure White & Charcoal (#F59E0B, #FFFFFF, #111827)',
        textOverlay: 'THE TRUTH',
        emotionHook: 'Authority and prestige',
        imagePrompt: `Massive 3D glowing letters spelling "THE TRUTH" hovering over an epic dark arena, epic cinematic rim lighting, wide angle, photorealistic --ar 16:9`,
      },
    ];
  }
}
