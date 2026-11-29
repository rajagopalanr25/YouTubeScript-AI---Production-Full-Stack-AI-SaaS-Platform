import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Search,
  Star,
  Trash2,
  Copy,
  Download,
  Edit,
  Clock,
  Plus,
  Sparkles,
  Filter,
  Check,
} from 'lucide-react';
import { api } from '../services/api';
import type { IScript } from '../types';
import { useToast } from '../components/ui/Toast';

export const MyScripts: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [scripts, setScripts] = useState<IScript[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'favorites' | 'drafts' | 'completed'>('all');

  const fetchScripts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/scripts');
      if (res.data?.success && res.data.data) {
        setScripts(res.data.data);
      }
    } catch (e: any) {
      console.warn('Could not fetch scripts');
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
        toast('Favorites updated.', 'info');
      }
    } catch (err) {
      toast('Failed to update favorite.', 'error');
    }
  };

  const handleDuplicate = async (scriptId: string) => {
    try {
      const res = await api.post(`/scripts/${scriptId}/duplicate`);
      if (res.data?.success && res.data.data) {
        setScripts((prev) => [res.data.data, ...prev]);
        toast('Script duplicated.', 'success');
      }
    } catch (err) {
      toast('Failed to duplicate script.', 'error');
    }
  };

  const handleDelete = async (scriptId: string) => {
    if (!window.confirm('Are you sure you want to delete this script?')) return;
    try {
      const res = await api.delete(`/scripts/${scriptId}`);
      if (res.data?.success) {
        setScripts((prev) => prev.filter((s) => s._id !== scriptId));
        toast('Script deleted.', 'info');
      }
    } catch (err) {
      toast('Failed to delete script.', 'error');
    }
  };

  const handleExport = async (script: IScript, fmt: 'txt' | 'md' | 'pdf' | 'docx') => {
    try {
      const response = await api.post(
        `/scripts/${script._id}/export`,
        { format: fmt, includeScenes: true, includeSeo: true },
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${script.title.replace(/[^a-zA-Z0-9]/g, '_')}.${fmt}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast(`Exported as .${fmt.toUpperCase()}`, 'success');
    } catch (err) {
      toast('Export failed.', 'error');
    }
  };

  const filteredScripts = scripts.filter((s) => {
    if (activeFilter === 'favorites' && !s.favorite) return false;
    if (activeFilter === 'drafts' && s.status !== 'draft') return false;
    if (activeFilter === 'completed' && s.status !== 'completed') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const inTitle = s.title.toLowerCase().includes(q);
      const inTopic = s.topic.toLowerCase().includes(q);
      return inTitle || inTopic;
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-2">
            <FileText className="w-3.5 h-3.5 text-purple-400" />
            Project Archive & Documents
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            My Scripts Library
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Manage, edit, duplicate, and export all your generated YouTube video scripts.
          </p>
        </div>

        <Link
          to="/dashboard/writer"
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          Create New Script
        </Link>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Filters */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10 text-xs">
          {(['all', 'favorites', 'drafts', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-3 py-1.5 rounded-lg capitalize font-medium transition-colors ${
                activeFilter === tab
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search scripts by title or topic..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Scripts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-5 border border-white/5 h-48 animate-pulse" />
          ))}
        </div>
      ) : filteredScripts.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-white/5">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h4 className="text-base font-bold text-white">No scripts found</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-6">
            There are no scripts matching your current query or filter. Start by generating a new script!
          </p>
          <Link
            to="/dashboard/writer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium text-xs shadow-lg shadow-purple-600/30"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Write New Script
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredScripts.map((script) => (
            <div
              key={script._id}
              className="glass-card rounded-2xl p-5 border border-white/5 hover:border-purple-500/30 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider truncate max-w-[150px]">
                    {script.videoType || 'Video'}
                  </span>
                  <button
                    onClick={() => handleToggleFavorite(script._id)}
                    className="text-slate-500 hover:text-amber-400 transition-colors"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        script.favorite ? 'text-amber-400 fill-amber-400' : ''
                      }`}
                    />
                  </button>
                </div>

                <h4 className="text-sm font-bold text-white line-clamp-2 group-hover:text-purple-300 transition-colors mb-1">
                  {script.title}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-1 mb-3">
                  Topic: {script.topic}
                </p>
              </div>

              <div className="pt-3 border-t border-white/5 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-indigo-400" />
                    ~{script.estimatedDurationMinutes || 5}m
                  </span>
                  <span>{script.wordCount || 0} words</span>
                  <span className="capitalize">{script.status}</span>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/dashboard/editor/${script._id}`}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-white font-medium text-xs text-center transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Edit className="w-3 h-3" />
                    Open
                  </Link>

                  <button
                    onClick={() => handleDuplicate(script._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                    title="Duplicate script"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {/* Export Pill */}
                  <div className="flex items-center gap-0.5 bg-white/5 rounded-lg p-0.5 border border-white/10">
                    {(['txt', 'pdf', 'docx'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => handleExport(script, fmt)}
                        className="px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-400 hover:text-purple-300 uppercase"
                        title={`Export as ${fmt.toUpperCase()}`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handleDelete(script._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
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
  );
};
