import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Save,
  Copy,
  Download,
  Undo2,
  Redo2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Check,
  Wand2,
  Maximize2,
  Minimize2,
  Trash2,
  ArrowLeft,
  RefreshCw,
  Sliders,
  CheckCircle2,
  Layers,
  Clapperboard,
  Languages,
} from 'lucide-react';
import { api } from '../services/api';
import type { IScript } from '../types';
import { useToast } from '../components/ui/Toast';

export const ScriptEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [script, setScript] = useState<IScript | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>('Just now');

  // Text content & undo/redo history
  const [content, setContent] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Panel collapse states
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  // AI Assistant state
  const [aiLoading, setAiLoading] = useState(false);
  const [pendingAiRewrite, setPendingAiRewrite] = useState<string | null>(null);
  const [activeAiCommand, setActiveAiCommand] = useState<string>('');
  const [selectedText, setSelectedText] = useState<string>('');
  const [exportFormat, setExportFormat] = useState<'txt' | 'md' | 'pdf' | 'docx'>('txt');
  const [exporting, setExporting] = useState(false);

  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Fetch script
  useEffect(() => {
    const fetchScript = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/scripts/${id}`);
        if (res.data?.success && res.data.data) {
          const s = res.data.data;
          setScript(s);
          setContent(s.fullScript || '');
          setHistory([s.fullScript || '']);
          setHistoryIndex(0);
        } else {
          toast('Script not found.', 'error');
          navigate('/dashboard/scripts');
        }
      } catch (err: any) {
        toast('Failed to load script.', 'error');
        navigate('/dashboard/scripts');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchScript();
  }, [id]);

  // Handle content changes & record history
  const handleContentChange = (newText: string) => {
    setContent(newText);
    const newHist = history.slice(0, historyIndex + 1);
    newHist.push(newText);
    if (newHist.length > 50) newHist.shift();
    setHistory(newHist);
    setHistoryIndex(newHist.length - 1);
  };

  // Undo / Redo
  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIdx = historyIndex - 1;
      setHistoryIndex(newIdx);
      setContent(history[newIdx]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIdx = historyIndex + 1;
      setHistoryIndex(newIdx);
      setContent(history[newIdx]);
    }
  };

  // Auto-save debounce
  useEffect(() => {
    if (!script || loading) return;

    const timer = setTimeout(async () => {
      try {
        setSaving(true);
        await api.put(`/scripts/${script._id}`, {
          fullScript: content,
          title: script.title,
        });
        setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch (e) {
        console.warn('Autosave error', e);
      } finally {
        setSaving(false);
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [content]);

  // Manual save
  const handleManualSave = async () => {
    if (!script) return;
    setSaving(true);
    try {
      await api.put(`/scripts/${script._id}`, {
        fullScript: content,
        title: script.title,
      });
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      toast('Script saved successfully.', 'success');
    } catch (e) {
      toast('Failed to save script.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Copy entire script
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    toast('Script copied to clipboard!', 'success');
  };

  // Selection detection
  const handleSelect = () => {
    if (editorRef.current) {
      const start = editorRef.current.selectionStart;
      const end = editorRef.current.selectionEnd;
      if (start !== end) {
        setSelectedText(content.substring(start, end));
      } else {
        setSelectedText('');
      }
    }
  };

  // AI Command Execution
  const executeAiCommand = async (command: string, customParam?: string) => {
    if (!content.trim()) return;
    setAiLoading(true);
    setActiveAiCommand(command);

    try {
      const res = await api.post('/scripts/rewrite', {
        script: content,
        command,
        selectedText: selectedText || undefined,
        targetLanguage: customParam,
      });

      if (res.data?.success && res.data?.data?.rewrittenText) {
        setPendingAiRewrite(res.data.data.rewrittenText);
      } else {
        throw new Error('No transformed text returned.');
      }
    } catch (err: any) {
      toast(err.message || 'AI transformation failed.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  // Accept AI Rewrite
  const acceptAiRewrite = () => {
    if (!pendingAiRewrite) return;

    if (selectedText && editorRef.current) {
      const start = editorRef.current.selectionStart;
      const end = editorRef.current.selectionEnd;
      const updated = content.substring(0, start) + pendingAiRewrite + content.substring(end);
      handleContentChange(updated);
    } else {
      handleContentChange(pendingAiRewrite);
    }

    setPendingAiRewrite(null);
    setSelectedText('');
    toast('AI improvement applied.', 'success');
  };

  // Reject AI Rewrite
  const rejectAiRewrite = () => {
    setPendingAiRewrite(null);
    toast('Suggestion dismissed.', 'info');
  };

  // Export File
  const handleExport = async (fmt: 'txt' | 'md' | 'pdf' | 'docx') => {
    if (!script) return;
    setExporting(true);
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
    } finally {
      setExporting(false);
    }
  };

  // Calculations
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = content.length;
  const estimatedReadingTimeMinutes = Math.max(1, Math.round((wordCount / 200) * 10) / 10);
  const estimatedVideoDurationMinutes = Math.max(1, Math.round((wordCount / 140) * 10) / 10);

  // Markdown Header shortcuts
  const insertFormatting = (prefix: string, suffix: string = '') => {
    if (!editorRef.current) return;
    const start = editorRef.current.selectionStart;
    const end = editorRef.current.selectionEnd;
    const sel = content.substring(start, end) || 'text';
    const replacement = `${prefix}${sel}${suffix}`;
    const newContent = content.substring(0, start) + replacement + content.substring(end);
    handleContentChange(newContent);
  };

  const aiActionButtons = [
    { label: 'Improve Writing', command: 'improve', icon: Wand2 },
    { label: 'Make More Engaging', command: 'more_engaging', icon: Sparkles },
    { label: 'Simplify Language', command: 'simplify', icon: Sliders },
    { label: 'Make Professional', command: 'professional', icon: FileText },
    { label: 'Conversational Voice', command: 'conversational', icon: Clock },
    { label: 'Add Storytelling', command: 'storytelling', icon: Clapperboard },
    { label: 'Shorten Script', command: 'shorten', icon: Minimize2 },
    { label: 'Expand & Deep Dive', command: 'expand', icon: Maximize2 },
    { label: 'Fix Grammar & Polish', command: 'fix_grammar', icon: CheckCircle2 },
    { label: 'Improve Opening Hook', command: 'improve_hook', icon: Sparkles },
    { label: 'Generate CTA', command: 'generate_cta', icon: Check },
  ];

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-3">
      {/* Top Action Toolbar */}
      <div className="glass-panel rounded-2xl px-4 py-2.5 border border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/scripts"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            title="Back to scripts"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="overflow-hidden">
            <h2 className="text-sm font-bold text-white truncate max-w-sm sm:max-w-md">
              {script?.title}
            </h2>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <span className="capitalize">{script?.videoType}</span>
              <span>•</span>
              <span>{saving ? 'Autosaving...' : `Saved at ${lastSavedTime}`}</span>
            </div>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2">
          {/* Undo / Redo */}
          <div className="hidden sm:flex items-center gap-1 border-r border-white/10 pr-2">
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          {/* Copy Script */}
          <button
            onClick={handleCopy}
            className="p-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
            title="Copy script"
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Copy</span>
          </button>

          {/* Export Dropdown */}
          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5 border border-white/10">
            {(['txt', 'md', 'pdf', 'docx'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => handleExport(fmt)}
                disabled={exporting}
                className="px-2 py-1 rounded text-[11px] font-mono font-medium text-slate-300 hover:bg-purple-600 hover:text-white transition-colors uppercase"
                title={`Export as ${fmt.toUpperCase()}`}
              >
                {fmt}
              </button>
            ))}
          </div>

          {/* Manual Save */}
          <button
            onClick={handleManualSave}
            disabled={saving}
            className="py-1.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-medium text-xs shadow-md shadow-purple-600/30 flex items-center gap-1.5 transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* 3-Panel Main Workspace */}
      <div className="flex-1 flex gap-3 overflow-hidden">
        {/* LEFT PANEL: Sections & Navigation */}
        <div
          className={`glass-panel rounded-2xl border border-white/10 transition-all duration-300 flex flex-col shrink-0 overflow-hidden ${
            leftOpen ? 'w-64' : 'w-10'
          }`}
        >
          <div className="p-3 border-b border-white/5 flex items-center justify-between">
            {leftOpen && <span className="text-xs font-bold text-white uppercase tracking-wider">Outline</span>}
            <button
              onClick={() => setLeftOpen(!leftOpen)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 mx-auto"
            >
              {leftOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>

          {leftOpen && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block mb-2">
                  Structure Sections
                </span>
                <div className="space-y-1">
                  {['🎯 HOOK', '🚀 INTRODUCTION', '🎬 MAIN SCRIPT', '💡 CONCLUSION', '📣 CALL TO ACTION'].map(
                    (sec, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          const idx = content.indexOf(sec);
                          if (idx !== -1 && editorRef.current) {
                            editorRef.current.focus();
                            editorRef.current.setSelectionRange(idx, idx + sec.length);
                          }
                        }}
                        className="w-full text-left p-2 rounded-lg text-slate-300 hover:bg-white/5 hover:text-purple-300 transition-colors font-medium truncate"
                      >
                        {sec}
                      </button>
                    )
                  )}
                </div>
              </div>

              {script?.scenes && script.scenes.length > 0 && (
                <div className="border-t border-white/5 pt-3">
                  <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider block mb-2">
                    Scene Cards ({script.scenes.length})
                  </span>
                  <div className="space-y-1.5">
                    {script.scenes.map((sc) => (
                      <div
                        key={sc.sceneNumber}
                        className="p-2 rounded-lg bg-white/5 border border-white/5 text-[11px]"
                      >
                        <span className="font-bold text-purple-400">Scene {sc.sceneNumber}:</span>{' '}
                        <span className="text-slate-300">{sc.title || 'Section'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* CENTER PANEL: Main Text Editor */}
        <div className="flex-1 glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden">
          {/* Quick Markdown Formatting Controls */}
          <div className="p-2 px-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <button
                onClick={() => insertFormatting('# ')}
                className="px-2 py-1 rounded hover:bg-white/5 hover:text-white font-bold"
                title="Heading 1"
              >
                H1
              </button>
              <button
                onClick={() => insertFormatting('## ')}
                className="px-2 py-1 rounded hover:bg-white/5 hover:text-white font-bold"
                title="Heading 2"
              >
                H2
              </button>
              <button
                onClick={() => insertFormatting('**', '**')}
                className="px-2 py-1 rounded hover:bg-white/5 hover:text-white font-bold"
                title="Bold"
              >
                B
              </button>
              <button
                onClick={() => insertFormatting('*', '*')}
                className="px-2 py-1 rounded hover:bg-white/5 hover:text-white italic"
                title="Italic"
              >
                I
              </button>
              <button
                onClick={() => insertFormatting('• ')}
                className="px-2 py-1 rounded hover:bg-white/5 hover:text-white"
                title="Bullet point"
              >
                • List
              </button>
            </div>

            {/* Metrics Bar */}
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="text-purple-300 font-bold">{wordCount} words</span>
              <span>•</span>
              <span className="text-indigo-300">~{estimatedVideoDurationMinutes} mins video</span>
              <span>•</span>
              <span className="text-slate-400">{charCount} chars</span>
            </div>
          </div>

          {/* Pending AI Rewrite Comparison Modal Banner */}
          {pendingAiRewrite && (
            <div className="p-4 bg-purple-950/70 border-b border-purple-500/40 backdrop-blur-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  AI Improvement Suggestion (Review & Accept)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={acceptAiRewrite}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-md"
                  >
                    <Check className="w-3.5 h-3.5" /> Accept Changes
                  </button>
                  <button
                    onClick={rejectAiRewrite}
                    className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-medium transition-colors"
                  >
                    Reject
                  </button>
                </div>
              </div>
              <div className="max-h-32 overflow-y-auto p-2.5 rounded-lg bg-black/40 text-xs text-purple-100 font-mono whitespace-pre-wrap border border-purple-500/20">
                {pendingAiRewrite}
              </div>
            </div>
          )}

          {/* Text Area */}
          <textarea
            ref={editorRef}
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            onSelect={handleSelect}
            className="flex-1 w-full p-6 bg-transparent text-slate-100 text-sm font-sans placeholder:text-slate-600 focus:outline-none resize-none leading-relaxed selection:bg-purple-600 selection:text-white"
            placeholder="Type or paste your video script here..."
          />
        </div>

        {/* RIGHT PANEL: AI Transformation Studio */}
        <div
          className={`glass-panel rounded-2xl border border-white/10 transition-all duration-300 flex flex-col shrink-0 overflow-hidden ${
            rightOpen ? 'w-72' : 'w-10'
          }`}
        >
          <div className="p-3 border-b border-white/5 flex items-center justify-between">
            <button
              onClick={() => setRightOpen(!rightOpen)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            >
              {rightOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            {rightOpen && (
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                AI Assistant
              </span>
            )}
          </div>

          {rightOpen && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {selectedText ? (
                <div className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-[11px] text-purple-200">
                  <span className="font-bold block mb-1">Applying to selected text:</span>
                  <p className="line-clamp-2 italic text-purple-300">"{selectedText}"</p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 leading-normal">
                  Select any text to rewrite a specific section, or click below to improve the whole script.
                </p>
              )}

              {/* Action Buttons */}
              <div className="space-y-1.5">
                {aiActionButtons.map((btn) => {
                  const Icon = btn.icon;
                  return (
                    <button
                      key={btn.command}
                      disabled={aiLoading}
                      onClick={() => executeAiCommand(btn.command)}
                      className="w-full p-2.5 rounded-xl bg-white/5 hover:bg-purple-600/20 hover:border-purple-500/40 border border-white/5 text-left text-xs font-medium text-slate-200 hover:text-white transition-all flex items-center justify-between group disabled:opacity-50"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-purple-400 group-hover:scale-110 transition-transform" />
                        {btn.label}
                      </span>
                      {aiLoading && activeAiCommand === btn.command ? (
                        <RefreshCw className="w-3 h-3 text-purple-400 animate-spin" />
                      ) : (
                        <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-purple-300" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Translation Dropdown */}
              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1.5">
                  Translate Script
                </span>
                <select
                  disabled={aiLoading}
                  onChange={(e) => {
                    if (e.target.value) executeAiCommand('translate', e.target.value);
                  }}
                  className="w-full p-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="">Select target language...</option>
                  <option value="Spanish">Spanish (Español)</option>
                  <option value="French">French (Français)</option>
                  <option value="German">German (Deutsch)</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Tamil">Tamil (தமிழ்)</option>
                  <option value="Portuguese">Portuguese</option>
                  <option value="Japanese">Japanese</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
