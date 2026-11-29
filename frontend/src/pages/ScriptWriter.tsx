import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Clock,
  Globe,
  Sliders,
  Layers,
  HelpCircle,
  CheckCircle2,
  ListPlus,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';

export const ScriptWriter: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { refreshUserProfile } = useAuth();

  const [topic, setTopic] = useState('');
  const [targetAudience, setTargetAudience] = useState('General audience');
  const [videoType, setVideoType] = useState('Educational / How-to');
  const [duration, setDuration] = useState('5 minutes');
  const [tone, setTone] = useState('Engaging & Conversational');
  const [language, setLanguage] = useState('English');
  const [scriptFormat, setScriptFormat] = useState('Talking head with B-roll');
  const [callToAction, setCallToAction] = useState('Subscribe and share your thoughts in the comments');
  const [keywordsInput, setKeywordsInput] = useState('');
  const [structurePreferences, setStructurePreferences] = useState('Hook -> Intro -> Core Insights & Examples -> Summary -> Call to Action');
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);

  const sampleTopics = [
    'How AI will change software development in 2026',
    'Why 99% of creators fail on YouTube in their first 90 days',
    '3 morning habits that completely cured my burnout',
    'Is the M4 MacBook Pro actually worth upgrading?',
    'The psychology of viral storytelling explained in 10 minutes',
  ];

  const generationSteps = [
    'Analyzing video topic and target audience...',
    'Architecting high-retention opening hook...',
    'Structuring narrative progression and pacing...',
    'Injecting B-roll, camera cues, and visual directions...',
    'Finalizing video word count and scene breakdown...',
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast('Please enter a video topic.', 'error');
      return;
    }

    setGenerating(true);
    setGenerationStep(0);

    const stepInterval = setInterval(() => {
      setGenerationStep((prev) => (prev < generationSteps.length - 1 ? prev + 1 : prev));
    }, 1500);

    try {
      const keywords = keywordsInput
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await api.post('/scripts/generate', {
        topic,
        targetAudience,
        videoType,
        duration,
        tone,
        language,
        scriptFormat,
        callToAction,
        keywords,
        structurePreferences,
        additionalInstructions,
      });

      clearInterval(stepInterval);

      if (res.data?.success && res.data?.data?._id) {
        toast('Script generated successfully!', 'success');
        await refreshUserProfile();
        navigate(`/dashboard/editor/${res.data.data._id}`);
      } else {
        throw new Error(res.data?.message || 'Failed to generate script.');
      }
    } catch (error: any) {
      clearInterval(stepInterval);
      setGenerating(false);
      const msg = error.response?.data?.message || error.message || 'Error generating script.';
      toast(msg, 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          Full Video Production Script Generator
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          AI YouTube Script Generator
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Configure your video parameters below. Our AI crafts high-retention spoken scripts with scene breakdowns, camera suggestions, and SEO metadata.
        </p>
      </div>

      {generating ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-white/10 shadow-2xl space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center mx-auto shadow-xl shadow-purple-600/40 animate-pulse">
            <RefreshCw className="w-8 h-8 text-white animate-spin" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Generating Your YouTube Script</h3>
            <p className="text-sm text-purple-300 font-medium animate-pulse">
              {generationSteps[generationStep]}
            </p>
          </div>

          <div className="max-w-md mx-auto bg-white/10 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 via-indigo-500 to-violet-500 h-2 rounded-full transition-all duration-700"
              style={{ width: `${((generationStep + 1) / generationSteps.length) * 100}%` }}
            />
          </div>

          <p className="text-xs text-slate-400">
            Synthesizing hook retention, narrative rhythm, and scene-by-scene timing...
          </p>
        </div>
      ) : (
        <form onSubmit={handleGenerate} className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6 shadow-2xl">
          {/* Topic Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-bold text-white flex items-center gap-1.5">
                1. Video Topic <span className="text-rose-400">*</span>
              </label>
              <span className="text-[11px] text-slate-400">Be as specific as possible</span>
            </div>
            <textarea
              required
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. How AI will change software development in 2026 and what developers should learn today"
              className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all leading-relaxed"
            />

            {/* Quick Inspiration Pills */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 mr-1">Inspirations:</span>
              {sampleTopics.map((s, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setTopic(s)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5 transition-colors truncate max-w-[220px]"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            {/* Target Audience */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                2. Target Audience
              </label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="General audience">General Audience</option>
                <option value="Beginners looking for practical steps">Beginners (Zero Knowledge)</option>
                <option value="Intermediate creators & practitioners">Intermediate</option>
                <option value="Advanced experts & professionals">Advanced / Experts</option>
                <option value="Students & young learners">Students & Young Adults</option>
                <option value="Business owners & entrepreneurs">Entrepreneurs & Founders</option>
              </select>
            </div>

            {/* Video Type / Genre */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                3. Video Genre / Format
              </label>
              <select
                value={videoType}
                onChange={(e) => setVideoType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="Educational / How-to">Educational / Tutorial</option>
                <option value="Documentary & Deep Dive">Documentary Deep Dive</option>
                <option value="Listicle & Rankings">Listicle (Top 5 / Top 10)</option>
                <option value="Product Review & Comparison">Review & Benchmark</option>
                <option value="Storytelling & Personal Essay">Storytelling Narrative</option>
                <option value="Commentary & Industry Trends">Commentary & Opinion</option>
                <option value="Motivational & Self-Development">Inspirational & Mindset</option>
                <option value="Podcast Conversation & Interview">Podcast Conversation</option>
              </select>
            </div>

            {/* Target Duration */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                4. Target Video Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="1 minute (Short / Reel)">1 Minute (YouTube Short)</option>
                <option value="3 minutes">3 Minutes (Fast Breakdown)</option>
                <option value="5 minutes">5 Minutes (Standard Tutorial)</option>
                <option value="8 minutes">8 Minutes (Mid-Roll Optimized)</option>
                <option value="10 minutes">10 Minutes (Deep Dive)</option>
                <option value="15 minutes">15 Minutes (Comprehensive Masterclass)</option>
                <option value="20 minutes">20 Minutes (Extended Documentary)</option>
                <option value="30 minutes">30 Minutes (Full Workshop)</option>
              </select>
            </div>

            {/* Tone of Voice */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                5. Tone of Voice
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="Engaging & Conversational">Engaging & Conversational</option>
                <option value="Authoritative & Professional">Professional & Authoritative</option>
                <option value="Humorous & Energetic">Humorous & High Energy</option>
                <option value="Dramatic & Cinematic">Dramatic & Cinematic</option>
                <option value="Inspirational & Empowering">Inspirational & Empowering</option>
                <option value="Analytical & Data-Driven">Analytical & Data-Driven</option>
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-purple-400" />
                6. Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish (Español)</option>
                <option value="French">French (Français)</option>
                <option value="German">German (Deutsch)</option>
                <option value="Hindi">Hindi (हिंदी)</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
                <option value="Portuguese">Portuguese</option>
                <option value="Japanese">Japanese</option>
              </select>
            </div>

            {/* Script Format */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                7. Production Format
              </label>
              <select
                value={scriptFormat}
                onChange={(e) => setScriptFormat(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="Talking head with B-roll">Talking Head with B-roll Cuts</option>
                <option value="Voiceover with screen recordings">Voiceover with Screen Capture</option>
                <option value="Full cinematic narration">Cinematic Voiceover</option>
                <option value="Two-person interview / dialogue">Dialogue / Two Person</option>
                <option value="High-energy whiteboard / kinetic">Kinetic Whiteboard Animation</option>
              </select>
            </div>
          </div>

          {/* Call to action & keywords */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                8. Call to Action (CTA)
              </label>
              <input
                type="text"
                value={callToAction}
                onChange={(e) => setCallToAction(e.target.value)}
                placeholder="e.g. Subscribe and download our free blueprint in description"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                9. Optional Target Keywords (comma separated)
              </label>
              <input
                type="text"
                value={keywordsInput}
                onChange={(e) => setKeywordsInput(e.target.value)}
                placeholder="e.g. ai coding, software engineer 2026, tech roadmap"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Additional instructions */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              10. Custom Creator Instructions & Context
            </label>
            <textarea
              rows={2}
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
              placeholder="e.g. Include a personal anecdote about my first coding job, keep jokes dry and witty, avoid mentioning competitor brands."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Includes hooks, scene directions & SEO checklist
            </div>

            <button
              type="submit"
              disabled={generating}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 hover:brightness-110 text-white font-semibold text-sm shadow-xl shadow-purple-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              Generate Production Script
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
