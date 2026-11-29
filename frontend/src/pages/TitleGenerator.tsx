import React, { useState } from 'react';
import {
  Type,
  Sparkles,
  Copy,
  Star,
  RefreshCw,
  BarChart3,
  Check,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { api } from '../services/api';
import type { ITitleItem } from '../types';
import { useToast } from '../components/ui/Toast';

export const TitleGenerator: React.FC = () => {
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [keywordsInput, setKeywordsInput] = useState('');
  const [audience, setAudience] = useState('General audience');
  const [tone, setTone] = useState('Catchy');

  const [titles, setTitles] = useState<ITitleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // Title Analyzer state
  const [testTitle, setTestTitle] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast('Please enter a topic.', 'error');
      return;
    }

    setLoading(true);
    try {
      const keywords = keywordsInput
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await api.post('/titles/generate', {
        topic,
        keywords,
        audience,
        tone,
      });

      if (res.data?.success && res.data.data) {
        setTitles(res.data.data);
        toast(`Generated ${res.data.data.length} click-worthy titles!`, 'success');
      }
    } catch (err: any) {
      toast(err.message || 'Error generating titles.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeTitle = async (titleToTest: string) => {
    if (!titleToTest.trim()) return;
    setAnalyzing(true);
    setTestTitle(titleToTest);

    try {
      const res = await api.post('/titles/analyze', {
        title: titleToTest,
        topic,
      });

      if (res.data?.success && res.data.data) {
        setAnalysisResult(res.data.data);
      }
    } catch (err: any) {
      toast(err.message || 'Analysis failed.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast('Title copied!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/60 border border-violet-500/30 text-violet-300 text-xs font-semibold mb-2">
          <Type className="w-3.5 h-3.5 text-violet-400" />
          Click-Through Rate (CTR) Optimizer
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          AI YouTube Title Generator & Scoring Studio
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Generate 15 high-converting titles categorized by psychology: Curiosity, SEO, Emotional, Educational, Punchy, and Story-based.
        </p>
      </div>

      {/* Input Form */}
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
              placeholder="e.g. How to learn Python in 30 days"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1.5">
              Target Keywords (comma separated)
            </label>
            <input
              type="text"
              value={keywordsInput}
              onChange={(e) => setKeywordsInput(e.target.value)}
              placeholder="e.g. python tutorial, learn to code, beginner guide"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-violet-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Generate 15 Title Variations
          </button>
        </div>
      </form>

      {/* Title Analysis Modal / Preview */}
      {analysisResult && (
        <div className="glass-panel rounded-2xl p-6 border border-purple-500/40 bg-purple-950/20 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" />
              Title Quality Score Analysis
            </span>
            <button
              onClick={() => setAnalysisResult(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>

          <h4 className="text-base font-bold text-white">"{testTitle}"</h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[10px] text-slate-400 block mb-1">Overall Quality</span>
              <span className="text-2xl font-black text-purple-300">{analysisResult.score}/100</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[10px] text-slate-400 block mb-1">Clarity</span>
              <span className="text-2xl font-black text-indigo-300">{analysisResult.clarityScore}/100</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[10px] text-slate-400 block mb-1">Curiosity</span>
              <span className="text-2xl font-black text-amber-300">{analysisResult.curiosityScore}/100</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[10px] text-slate-400 block mb-1">SEO Readiness</span>
              <span className="text-2xl font-black text-emerald-300">{analysisResult.seoScore}/100</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 italic">
            * Note: Quality scores evaluate readability and curiosity patterns; they do not guarantee real-world CTR.
          </p>
        </div>
      )}

      {/* Generated Titles */}
      {titles.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Categorized Title Variations ({titles.length})</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {titles.map((t, idx) => {
              const key = t.id || `title-${idx}`;
              const isFav = favorites.has(key);

              return (
                <div
                  key={key}
                  className="glass-card rounded-2xl p-4 border border-white/5 hover:border-violet-500/30 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-wider">
                        {t.category}
                      </span>
                      <button
                        onClick={() => toggleFavorite(key)}
                        className="text-slate-500 hover:text-amber-400 transition-colors"
                      >
                        <Star className={`w-3.5 h-3.5 ${isFav ? 'text-amber-400 fill-amber-400' : ''}`} />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-white leading-snug mb-2">
                      {t.title}
                    </p>

                    {t.reason && (
                      <p className="text-[11px] text-slate-400 line-clamp-2">
                        {t.reason}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 mt-3 border-t border-white/5 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleAnalyzeTitle(t.title)}
                      disabled={analyzing}
                      className="text-[11px] text-violet-400 hover:text-violet-300 font-medium flex items-center gap-1 transition-colors"
                    >
                      <BarChart3 className="w-3 h-3" />
                      Analyze Score
                    </button>

                    <button
                      onClick={() => handleCopy(key, t.title)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-medium flex items-center gap-1 transition-colors"
                    >
                      {copiedId === key ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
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
