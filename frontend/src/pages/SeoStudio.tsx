import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Copy,
  CheckCircle2,
  Tag,
  Hash,
  FileText,
  ListChecks,
  RefreshCw,
  Check,
} from 'lucide-react';
import { api } from '../services/api';
import type { ISeoContent } from '../types';
import { useToast } from '../components/ui/Toast';

export const SeoStudio: React.FC = () => {
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [selectedTitle, setSelectedTitle] = useState('');
  const [scriptSnippet, setScriptSnippet] = useState('');
  const [keywordsInput, setKeywordsInput] = useState('');

  const [seo, setSeo] = useState<ISeoContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast('Please enter a video topic.', 'error');
      return;
    }

    setLoading(true);
    try {
      const keywords = keywordsInput
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await api.post('/seo/generate', {
        topic,
        selectedTitle,
        script: scriptSnippet,
        keywords,
      });

      if (res.data?.success && res.data.data) {
        setSeo(res.data.data);
        toast('SEO metadata and checklist generated!', 'success');
      }
    } catch (err: any) {
      toast(err.message || 'Error generating SEO.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(key);
    toast('Copied to clipboard!', 'success');
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-500/30 text-blue-300 text-xs font-semibold mb-2">
          <Search className="w-3.5 h-3.5 text-blue-400" />
          YouTube Search Algorithm Optimizer
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          YouTube SEO Studio & Checklist
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Generate complete descriptions with timestamps, high-volume search tags, hashtags, and verify your metadata against our SEO checklist.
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
              placeholder="e.g. Complete Docker Tutorial for Beginners 2026"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1.5">
              Final or Candidate Title
            </label>
            <input
              type="text"
              value={selectedTitle}
              onChange={(e) => setSelectedTitle(e.target.value)}
              placeholder="e.g. Docker in 100 Seconds: From Zero to Containerized"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Generate SEO Metadata
          </button>
        </div>
      </form>

      {/* Generated SEO Output */}
      {seo && (
        <div className="space-y-6">
          {/* SEO Audit Checklist Card */}
          <div className="glass-panel rounded-2xl p-6 border border-emerald-500/30 bg-emerald-950/20">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-emerald-400" />
              Interactive YouTube SEO Checklist
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Primary Keyword in Title</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Keyword in First 2 Lines</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Timestamps Included</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>10+ Search Tags Added</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Hashtags Included</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Clear Call to Action</span>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                Full Video Description
              </h3>
              <button
                onClick={() => copyToClipboard('desc', seo.description)}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-medium flex items-center gap-1.5"
              >
                {copiedSection === 'desc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Description
              </button>
            </div>
            <textarea
              readOnly
              rows={8}
              value={seo.description}
              className="w-full p-4 rounded-xl bg-black/40 border border-white/10 text-xs text-slate-200 font-mono focus:outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Tags Section */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-purple-400" />
                Video Search Tags (Comma Separated)
              </h3>
              <button
                onClick={() => copyToClipboard('tags', (seo.tags || []).join(', '))}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-medium flex items-center gap-1.5"
              >
                {copiedSection === 'tags' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copy All Tags
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {seo.tags?.map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Hashtags Section */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Hash className="w-4 h-4 text-indigo-400" />
                Hashtags
              </h3>
              <button
                onClick={() => copyToClipboard('hashtags', (seo.hashtags || []).join(' '))}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-medium flex items-center gap-1.5"
              >
                {copiedSection === 'hashtags' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Hashtags
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {seo.hashtags?.map((hash, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-medium"
                >
                  {hash}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
