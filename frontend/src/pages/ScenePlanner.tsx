import React, { useState } from 'react';
import {
  Clapperboard,
  Sparkles,
  Plus,
  Trash2,
  Copy,
  Download,
  Clock,
  Video,
  Layers,
  ArrowRight,
  RefreshCw,
  Check,
} from 'lucide-react';
import { api } from '../services/api';
import type { ISceneItem } from '../types';
import { useToast } from '../components/ui/Toast';

export const ScenePlanner: React.FC = () => {
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [scriptText, setScriptText] = useState('');
  const [scenes, setScenes] = useState<ISceneItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scriptText.trim()) {
      toast('Please enter or paste your script.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/scenes/generate', {
        script: scriptText,
        topic,
      });

      if (res.data?.success && res.data.data) {
        setScenes(res.data.data);
        toast(`Generated ${res.data.data.length} production scenes!`, 'success');
      }
    } catch (err: any) {
      toast(err.message || 'Failed to generate scene breakdown.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const addScene = () => {
    const newScene: ISceneItem = {
      sceneNumber: scenes.length + 1,
      title: `Scene ${scenes.length + 1}`,
      narration: 'Voiceover narration goes here...',
      visualDescription: 'Visual camera angle and lighting notes...',
      bRollSuggestions: 'B-roll footage overlay',
      onScreenText: 'GRAPHIC OVERLAY',
      cameraSuggestions: 'Medium shot',
      transition: 'Cut',
      estimatedDurationSeconds: 30,
    };
    setScenes([...scenes, newScene]);
    toast('Added new scene to timeline.', 'info');
  };

  const removeScene = (index: number) => {
    const filtered = scenes.filter((_, i) => i !== index).map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    setScenes(filtered);
    toast('Scene removed.', 'info');
  };

  const updateScene = (index: number, field: keyof ISceneItem, value: any) => {
    setScenes((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  };

  const copyNarration = (index: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast('Scene narration copied!', 'success');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const exportScenePlan = () => {
    if (scenes.length === 0) return;
    let text = `SCENE-BY-SCENE PRODUCTION BLUEPRINT\nTopic: ${topic || 'YouTube Video'}\n\n`;
    scenes.forEach((s) => {
      text += `========================================================\n`;
      text += `SCENE ${s.sceneNumber}: ${s.title || ''} (~${s.estimatedDurationSeconds || 0}s)\n`;
      text += `========================================================\n`;
      text += `NARRATION:\n${s.narration}\n\n`;
      text += `VISUAL DESCRIPTION:\n${s.visualDescription}\n\n`;
      if (s.bRollSuggestions) text += `B-ROLL: ${s.bRollSuggestions}\n`;
      if (s.onScreenText) text += `ON-SCREEN TEXT: ${s.onScreenText}\n`;
      if (s.cameraSuggestions) text += `CAMERA: ${s.cameraSuggestions}\n`;
      text += `TRANSITION: ${s.transition || 'Cut'}\n\n`;
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `production_scenes_${Date.now()}.txt`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast('Scene plan exported as TXT.', 'success');
  };

  const totalDurationSeconds = scenes.reduce((sum, s) => sum + (s.estimatedDurationSeconds || 0), 0);
  const totalMinutes = Math.round((totalDurationSeconds / 60) * 10) / 10;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-semibold mb-2">
          <Clapperboard className="w-3.5 h-3.5 text-emerald-400" />
          Director & Editor Handover
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Scene-by-Scene Production Planner
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Convert any YouTube script into an exact shooting timeline with camera angles, visual descriptions, B-roll cues, and text graphics.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleGenerate} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4 shadow-2xl">
        <div>
          <label className="block text-xs font-bold text-white mb-1.5">
            Video Title or Topic
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. How To Build a Full-Stack App in 2026"
            className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-white mb-1.5">
            Paste Full Script to Break Down <span className="text-rose-400">*</span>
          </label>
          <textarea
            required
            rows={5}
            value={scriptText}
            onChange={(e) => setScriptText(e.target.value)}
            placeholder="Paste your video script here to automatically generate visual scene breakdowns..."
            className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 leading-relaxed font-sans"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Generate Scene Timeline
          </button>
        </div>
      </form>

      {/* Scene Timeline */}
      {scenes.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-4 text-xs">
              <span className="font-bold text-white">{scenes.length} Production Scenes</span>
              <span>•</span>
              <span className="text-emerald-400 font-mono font-semibold">~{totalMinutes} Mins Total</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={addScene}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Scene
              </button>
              <button
                onClick={exportScenePlan}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export Blueprint (.txt)
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {scenes.map((scene, idx) => (
              <div
                key={idx}
                className="glass-card rounded-2xl p-5 border border-white/5 hover:border-emerald-500/30 transition-all space-y-4"
              >
                {/* Scene Header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono font-bold flex items-center justify-center text-xs">
                      {scene.sceneNumber}
                    </span>
                    <input
                      type="text"
                      value={scene.title || ''}
                      onChange={(e) => updateScene(idx, 'title', e.target.value)}
                      placeholder="Scene title..."
                      className="bg-transparent font-bold text-white text-sm focus:outline-none focus:underline"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-xs text-slate-400 font-mono">
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                      <input
                        type="number"
                        value={scene.estimatedDurationSeconds || 15}
                        onChange={(e) => updateScene(idx, 'estimatedDurationSeconds', parseInt(e.target.value) || 0)}
                        className="w-12 bg-white/5 px-1.5 py-0.5 rounded text-center text-white"
                      />
                      <span>sec</span>
                    </div>

                    <button
                      onClick={() => removeScene(idx)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                      title="Delete scene"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Grid Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="flex items-center justify-between mb-1 text-slate-300 font-semibold">
                      <span>🎙️ Spoken Narration / Dialogue:</span>
                      <button
                        onClick={() => copyNarration(idx, scene.narration)}
                        className="text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                      >
                        {copiedIndex === idx ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        Copy
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={scene.narration}
                      onChange={(e) => updateScene(idx, 'narration', e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-emerald-500 leading-relaxed font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      👁️ Visual Description (Framing & Lighting):
                    </label>
                    <textarea
                      rows={3}
                      value={scene.visualDescription}
                      onChange={(e) => updateScene(idx, 'visualDescription', e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-emerald-500 leading-relaxed font-sans"
                    />
                  </div>
                </div>

                {/* Production Meta Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block mb-1">📼 B-Roll Idea:</span>
                    <input
                      type="text"
                      value={scene.bRollSuggestions || ''}
                      onChange={(e) => updateScene(idx, 'bRollSuggestions', e.target.value)}
                      placeholder="e.g. typing on keyboard macro"
                      className="w-full px-2 py-1 rounded bg-white/5 border border-white/5 text-slate-200"
                    />
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">🔤 On-Screen Text:</span>
                    <input
                      type="text"
                      value={scene.onScreenText || ''}
                      onChange={(e) => updateScene(idx, 'onScreenText', e.target.value)}
                      placeholder="e.g. STEP 1"
                      className="w-full px-2 py-1 rounded bg-white/5 border border-white/5 text-slate-200"
                    />
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">📹 Camera Shot:</span>
                    <input
                      type="text"
                      value={scene.cameraSuggestions || ''}
                      onChange={(e) => updateScene(idx, 'cameraSuggestions', e.target.value)}
                      placeholder="e.g. 50mm close up"
                      className="w-full px-2 py-1 rounded bg-white/5 border border-white/5 text-slate-200"
                    />
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">✂️ Transition:</span>
                    <input
                      type="text"
                      value={scene.transition || ''}
                      onChange={(e) => updateScene(idx, 'transition', e.target.value)}
                      placeholder="e.g. Whip pan"
                      className="w-full px-2 py-1 rounded bg-white/5 border border-white/5 text-slate-200"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
