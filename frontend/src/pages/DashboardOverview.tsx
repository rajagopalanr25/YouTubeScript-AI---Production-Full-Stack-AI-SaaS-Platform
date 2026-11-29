import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  FileText,
  Clock,
  TrendingUp,
  Zap,
  PenTool,
  Anchor,
  Type,
  Search,
  Image as ImageIcon,
  Clapperboard,
  Calendar,
  Star,
  Trash2,
  Download,
  Edit,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { IScript } from '../types';
import { useToast } from '../components/ui/Toast';

export const DashboardOverview: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [scripts, setScripts] = useState<IScript[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'favorites' | 'drafts' | 'completed'>('all');

  const fetchScripts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/scripts');
      if (res.data?.success) {
        setScripts(res.data.data);
      }
    } catch (err: any) {
      console.warn('Could not load scripts:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScripts();
  }, []);

  const handleToggleFavorite = async (scriptId: string) => {
    try {
      const res = await api.patch(`/scripts/${scriptId}/favorite`);
      if (res.data?.success) {
        setScripts((prev) =>
          prev.map((s) => (s._id === scriptId ? { ...s, favorite: !s.favorite } : s))
        );
        toast('Favorite updated.', 'info');
      }
    } catch (err) {
      toast('Failed to update favorite.', 'error');
    }
  };

  const handleDelete = async (scriptId: string) => {
    if (!window.confirm('Are you sure you want to delete this script?')) return;
    try {
      const res = await api.delete(`/scripts/${scriptId}`);
      if (res.data?.success) {
        setScripts((prev) => prev.filter((s) => s._id !== scriptId));
        toast('Script deleted.', 'success');
      }
    } catch (err) {
      toast('Failed to delete script.', 'error');
    }
  };

  const currentUsage = user?.usage?.scriptsGeneratedThisMonth || 0;
  const quotaLimit = user?.usage?.quotaLimit || 5;
  const remaining = Math.max(0, quotaLimit - currentUsage);

  const filteredScripts = scripts.filter((s) => {
    if (filter === 'favorites') return s.favorite;
    if (filter === 'drafts') return s.status === 'draft';
    if (filter === 'completed') return s.status === 'completed';
    return true;
  });

  const quickTools = [
    { title: 'AI Script Writer', desc: 'Full script generator', icon: PenTool, path: '/dashboard/writer', color: 'from-purple-600 to-indigo-600' },
    { title: 'Viral Hooks', desc: 'High-retention hooks', icon: Anchor, path: '/dashboard/hooks', color: 'from-indigo-600 to-blue-600' },
    { title: 'Title Generator', desc: '15 Clickable titles', icon: Type, path: '/dashboard/titles', color: 'from-violet-600 to-purple-600' },
    { title: 'SEO Studio', desc: 'Descriptions & tags', icon: Search, path: '/dashboard/seo', color: 'from-blue-600 to-cyan-600' },
    { title: 'Thumbnail Studio', desc: 'Visual concepts & prompts', icon: ImageIcon, path: '/dashboard/thumbnails', color: 'from-fuchsia-600 to-pink-600' },
    { title: 'Scene Planner', desc: 'B-roll & camera plans', icon: Clapperboard, path: '/dashboard/scenes', color: 'from-emerald-600 to-teal-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            Creator Workspace Active
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome back, {user?.name || 'Creator'}!
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            What video are we creating today? Generate an engaging script with viral hooks, SEO metadata, and camera breakdowns in minutes.
          </p>
        </div>

        <Link
          to="/dashboard/writer"
          className="relative z-10 shrink-0 inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-semibold text-sm shadow-xl shadow-purple-600/30 transition-all hover:scale-105"
        >
          <Sparkles className="w-4 h-4" />
          Create New Script
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-white/5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span>Total Scripts Created</span>
            <FileText className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white">{scripts.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Across all project workspaces</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span>Created This Month</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{currentUsage}</div>
          <p className="text-[11px] text-slate-500 mt-1">Scripts generated in current cycle</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span>Quota Remaining</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {remaining} <span className="text-xs font-normal text-slate-400">/ {quotaLimit}</span>
          </div>
          <p className="text-[11px] text-purple-400 mt-1 capitalize">{user?.plan || 'Free'} plan allowance</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span>Est. Production Time Saved</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {Math.max(1, scripts.length * 4.5)} <span className="text-xs font-normal text-slate-400">Hours</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Avg 4.5 hrs saved per script</p>
        </div>
      </div>

      {/* Quick AI Tools Launchpad */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4">Quick AI Creator Tools</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickTools.map((t, idx) => {
            const Icon = t.icon;
            return (
              <Link
                key={idx}
                to={t.path}
                className="glass-card rounded-2xl p-4 border border-white/5 hover:border-purple-500/40 transition-all hover:-translate-y-1 group flex flex-col items-start"
              >
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${t.color} flex items-center justify-center mb-3 shadow-md group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h4 className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                  {t.title}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{t.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Projects / Scripts Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white">Recent Scripts</h3>
            <p className="text-xs text-slate-400">
              Pick up where you left off or generate new content
            </p>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10 text-xs">
            {(['all', 'favorites', 'drafts', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg capitalize font-medium transition-colors ${
                  filter === tab
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Script Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card rounded-2xl p-5 border border-white/5 h-44 animate-pulse" />
            ))}
          </div>
        ) : filteredScripts.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center border border-white/5">
            <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-bold text-white">No scripts found</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-6">
              You haven't created any scripts matching this view yet. Start by generating your first viral YouTube script!
            </p>
            <Link
              to="/dashboard/writer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium text-xs shadow-lg shadow-purple-600/30"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate Your First Script
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredScripts.slice(0, 6).map((script) => (
              <div
                key={script._id}
                className="glass-card rounded-2xl p-5 border border-white/5 hover:border-purple-500/30 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider truncate max-w-[150px]">
                      {script.videoType || 'Video'}
                    </span>
                    <button
                      onClick={() => handleToggleFavorite(script._id)}
                      className="text-slate-400 hover:text-amber-400 transition-colors"
                      title="Toggle favorite"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          script.favorite ? 'text-amber-400 fill-amber-400' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <h4 className="text-sm font-bold text-white line-clamp-2 group-hover:text-purple-300 transition-colors">
                    {script.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                    Topic: {script.topic}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-white/5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-indigo-400" />
                      ~{script.estimatedDurationMinutes || 5} mins
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-purple-400" />
                      {script.wordCount || 0} words
                    </span>
                    <span className="capitalize text-slate-500">{script.status}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/dashboard/editor/${script._id}`}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-white font-medium text-xs text-center transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Edit className="w-3 h-3" />
                      Edit Script
                    </Link>
                    <button
                      onClick={() => handleDelete(script._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete script"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
