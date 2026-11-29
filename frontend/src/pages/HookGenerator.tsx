import React, { useState } from 'react';
import {
  Anchor,
  Sparkles,
  Copy,
  Star,
  RefreshCw,
  ArrowRight,
  Check,
  Zap,
  Globe,
  Sliders,
} from 'lucide-react';
import { api } from '../services/api';
import type { IHookItem } from '../types';
import { useToast } from '../components/ui/Toast';

export const HookGenerator: React.FC = () => {
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('General audience');
  const [tone, setTone] = useState('High Energy & Engaging');
  const [videoType, setVideoType] = useState('Educational / Tutorial');
  const [language, setLanguage] = useState('English');

  const [hooks, setHooks] = useState<IHookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast('Please enter a video topic.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/hooks/generate', {
        topic,
        audience,
        tone,
        videoType,
        language,
      });

      if (res.data?.success && res.data.data) {
        setHooks(res.data.data);
        toast(`Generated ${res.data.data.length} viral hooks!`, 'success');
      } else {
        throw new Error('Failed to generate hooks.');
      }
    } catch (err: any) {
      toast(err.message || 'Error generating hooks.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast('Hook copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    toast('Favorites updated.', 'info');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-2">
          <Anchor className="w-3.5 h-3.5 text-indigo-400" />
          First 5-Second Retention Studio
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Viral YouTube Hook Generator
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Stop viewers from swiping away. Generate 10+ psychologically proven hooks designed to maximize click-to-watch conversion.
        </p>
      </div>

      {/* Generation Form */}
      <form onSubmit={handleGenerate} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-white mb-1.5">
              Video Topic or Core Premise <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Why most software engineers struggle to pass system design interviews"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1.5">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="Hindi">Hindi</option>
              <option value="Tamil">Tamil</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="General audience">General Audience</option>
              <option value="Beginners">Beginners</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced / Professionals">Professionals</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="High Energy & Engaging">High Energy</option>
              <option value="Shocking & Intense">Shocking & Intense</option>
              <option value="Mysterious & Curious">Mysterious</option>
              <option value="Empathetic & Relatable">Empathetic</option>
              <option value="Authoritative & Direct">Authoritative</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Generating Hooks...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate 10+ Viral Hooks
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Hook Cards Display */}
      {hooks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Generated Hook Variations</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
                {hooks.length} frameworks
              </span>
            </h3>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 font-medium transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Regenerate More
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hooks.map((h, idx) => {
              const hookKey = h.id || `hook-${idx}`;
              const isFav = favorites.has(hookKey);

              return (
                <div
                  key={hookKey}
                  className="glass-card rounded-2xl p-5 border border-white/5 hover:border-indigo-500/30 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                        {h.type}
                      </span>
                      <button
                        onClick={() => toggleFavorite(hookKey)}
                        className="text-slate-500 hover:text-amber-400 transition-colors"
                      >
                        <Star className={`w-4 h-4 ${isFav ? 'text-amber-400 fill-amber-400' : ''}`} />
                      </button>
                    </div>

                    <p className="text-sm font-medium text-white leading-relaxed mb-3">
                      "{h.text}"
                    </p>

                    {h.whyItWorks && (
                      <p className="text-[11px] text-slate-400 italic bg-white/[0.02] p-2 rounded-lg border border-white/5">
                        💡 <span className="font-semibold text-slate-300">Why it works:</span> {h.whyItWorks}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleCopy(hookKey, h.text)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      {copiedId === hookKey ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Hook
                        </>
                      )}
                    </button>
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
