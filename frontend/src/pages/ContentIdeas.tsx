import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lightbulb,
  Sparkles,
  ArrowRight,
  Star,
  Trash2,
  Clock,
  Layers,
  Search,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import type { IContentIdea } from '../types';
import { useToast } from '../components/ui/Toast';

export const ContentIdeas: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [niche, setNiche] = useState('');
  const [audience, setAudience] = useState('General');
  const [category, setCategory] = useState('Educational');
  const [ideas, setIdeas] = useState<IContentIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadSavedIdeas = async () => {
    setFetching(true);
    try {
      const res = await api.get('/ideas');
      if (res.data?.success && res.data.data) {
        setIdeas(res.data.data);
      }
    } catch (e) {
      console.warn('Could not load ideas');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    loadSavedIdeas();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche.trim()) {
      toast('Please enter your channel niche.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/ideas/generate', {
        channelNiche: niche,
        targetAudience: audience,
        category,
        count: 6,
      });

      if (res.data?.success && res.data.data) {
        setIdeas((prev) => [...res.data.data, ...prev]);
        toast('New content ideas brainstormed and saved to your library!', 'success');
      }
    } catch (err: any) {
      toast(err.message || 'Error generating ideas.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleConvertIdeaToScript = (idea: IContentIdea) => {
    // Navigate to script generator prefilled
    navigate('/dashboard/writer', {
      state: {
        topic: idea.topic,
        title: idea.suggestedTitle,
        audience: idea.targetAudience,
      },
    });
  };

  const handleToggleFavorite = async (id: string) => {
    try {
      const res = await api.patch(`/ideas/${id}/favorite`);
      if (res.data?.success) {
        setIdeas((prev) =>
          prev.map((i) => (i._id === id ? { ...i, favorite: !i.favorite } : i))
        );
        toast('Favorite updated.', 'info');
      }
    } catch (err) {
      toast('Failed to update favorite.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await api.delete(`/ideas/${id}`);
      if (res.data?.success) {
        setIdeas((prev) => prev.filter((i) => i._id !== id));
        toast('Idea removed.', 'info');
      }
    } catch (err) {
      toast('Failed to delete idea.', 'error');
    }
  };

  const filteredIdeas = ideas.filter(
    (i) =>
      i.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.suggestedTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs font-semibold mb-2">
          <Lightbulb className="w-3.5 h-3.5 text-rose-400" />
          Channel Brainstorming Engine
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Content Idea Brainstorm & Library
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Never run out of video concepts. Scout high-volume evergreen angles and convert any idea into a full video script with one click.
        </p>
      </div>

      {/* Generator Form */}
      <form onSubmit={handleGenerate} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-white mb-1.5">
              Channel Niche or Domain <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. AI productivity tools, personal finance, indie game dev"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-rose-500"
            >
              <option value="Educational">Educational & How-to</option>
              <option value="Trends & News">Trends & Analysis</option>
              <option value="Case Studies">Case Studies & Breakdowns</option>
              <option value="Reviews & Benchmarks">Tool Comparisons</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-rose-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Brainstorm 6 Ideas
          </button>
        </div>
      </form>

      {/* Ideas Library */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>Saved Content Ideas</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-mono">
              {filteredIdeas.length}
            </span>
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ideas..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        {fetching ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="glass-card rounded-2xl p-5 border border-white/5 h-40 animate-pulse" />
            ))}
          </div>
        ) : filteredIdeas.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center border border-white/5">
            <Lightbulb className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400">
              No content ideas found. Enter your channel niche above to generate your first batch!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredIdeas.map((idea) => (
              <div
                key={idea._id}
                className="glass-card rounded-2xl p-5 border border-white/5 hover:border-rose-500/30 transition-all flex flex-col justify-between group space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase tracking-wider">
                      {idea.contentFormat || 'Video'}
                    </span>
                    <button
                      onClick={() => handleToggleFavorite(idea._id)}
                      className="text-slate-500 hover:text-amber-400 transition-colors"
                    >
                      <Star className={`w-4 h-4 ${idea.favorite ? 'text-amber-400 fill-amber-400' : ''}`} />
                    </button>
                  </div>

                  <h4 className="text-sm font-bold text-white group-hover:text-rose-300 transition-colors">
                    {idea.suggestedTitle}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    <span className="text-slate-300 font-semibold">Angle:</span> {idea.angle}
                  </p>

                  {idea.hookIdea && (
                    <div className="mt-2.5 p-2 rounded-lg bg-black/40 border border-white/5 text-[11px] text-slate-300 italic">
                      🎯 <span className="font-semibold text-rose-300">Hook Concept:</span> "{idea.hookIdea}"
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span>{idea.difficulty || 'Beginner'}</span>
                    <span>•</span>
                    <span>~{idea.estimatedDuration || '10 mins'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(idea._id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400"
                      title="Delete idea"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleConvertIdeaToScript(idea)}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-purple-600 hover:brightness-110 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all hover:scale-105"
                    >
                      <Sparkles className="w-3 h-3" />
                      Write Script
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
