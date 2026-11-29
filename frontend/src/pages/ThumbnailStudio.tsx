import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Sparkles,
  Copy,
  Check,
  Palette,
  Eye,
  Type,
  RefreshCw,
  Sliders,
} from 'lucide-react';
import { api } from '../services/api';
import type { IThumbnailConcept } from '../types';
import { useToast } from '../components/ui/Toast';

export const ThumbnailStudio: React.FC = () => {
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [title, setTitle] = useState('');
  const [tone, setTone] = useState('High Energy');
  const [audience, setAudience] = useState('General');

  const [concepts, setConcepts] = useState<IThumbnailConcept[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast('Please enter a video topic.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/thumbnails/generate', {
        topic,
        title,
        tone,
        audience,
      });

      if (res.data?.success && res.data.data) {
        setConcepts(res.data.data);
        toast(`Generated ${res.data.data.length} visual thumbnail concepts!`, 'success');
      }
    } catch (err: any) {
      toast(err.message || 'Error generating thumbnail concepts.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyPrompt = (id: string, prompt: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    toast('Image generation prompt copied!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-950/60 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-semibold mb-2">
          <ImageIcon className="w-3.5 h-3.5 text-fuchsia-400" />
          Thumbnail Art Direction Studio
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          AI Thumbnail Concept Studio
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Generate 5 distinct visual compositions with subject placement, contrast color schemes, punchy text overlays, and Midjourney image generation prompts.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleGenerate} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-white mb-1.5">
              Video Topic <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Why most people fail at fitness resolutions"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-fuchsia-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1.5">
              Candidate Video Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Stop Going to the Gym (Do This Instead)"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-fuchsia-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-fuchsia-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Generate 5 Thumbnail Concepts
          </button>
        </div>
      </form>

      {/* Thumbnail Concepts Grid */}
      {concepts.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Visual Compositions ({concepts.length})</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {concepts.map((concept, idx) => {
              const key = concept.id || `thumb-${idx}`;
              return (
                <div
                  key={key}
                  className="glass-card rounded-2xl p-5 border border-white/5 hover:border-fuchsia-500/30 transition-all flex flex-col justify-between group space-y-4"
                >
                  <div>
                    {/* Header Layout & Text Overlay */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 uppercase tracking-wider">
                        {concept.layout}
                      </span>
                      {concept.textOverlay && (
                        <span className="text-xs font-black font-mono px-2 py-0.5 rounded bg-black/60 text-amber-300 border border-amber-500/40">
                          "{concept.textOverlay}"
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 text-xs text-slate-300">
                      <p>
                        <span className="font-bold text-white">👁️ Focal Subject:</span> {concept.mainVisual}
                      </p>
                      <p>
                        <span className="font-bold text-white">📍 Placement:</span> {concept.subjectPlacement}
                      </p>
                      <p>
                        <span className="font-bold text-white">🎨 Color Scheme:</span> {concept.colorScheme}
                      </p>
                      <p>
                        <span className="font-bold text-white">⚡ Emotion Hook:</span> {concept.emotionHook}
                      </p>
                    </div>
                  </div>

                  {/* Midjourney Image Prompt */}
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                      <span>Image Gen Prompt (Midjourney / DALL-E)</span>
                      <button
                        onClick={() => copyPrompt(key, concept.imagePrompt)}
                        className="text-fuchsia-400 hover:text-fuchsia-300 flex items-center gap-1 transition-colors"
                      >
                        {copiedId === key ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        Copy Prompt
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-300 font-mono leading-relaxed line-clamp-3">
                      {concept.imagePrompt}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
