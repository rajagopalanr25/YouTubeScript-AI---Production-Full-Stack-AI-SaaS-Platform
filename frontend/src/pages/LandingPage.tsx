import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import {
  Sparkles,
  ArrowRight,
  PenTool,
  Anchor,
  Search,
  Type,
  Image as ImageIcon,
  Clapperboard,
  Lightbulb,
  Wand2,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Star,
  Play,
  Zap,
  Shield,
  Layers,
  BarChart3,
  Globe,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'editor' | 'hook' | 'titles' | 'scenes'>('editor');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const features = [
    {
      icon: PenTool,
      title: 'AI Script Generation',
      description: 'Craft structured, high-retention video scripts tailored to your niche, audience, and speaking style.',
      color: 'from-purple-500 to-indigo-500',
    },
    {
      icon: Anchor,
      title: 'Viral Hook Generator',
      description: '10+ battle-tested hook frameworks (Curiosity, Contrarian, Problem) to stop viewers from swiping away in the first 5 seconds.',
      color: 'from-indigo-500 to-blue-500',
    },
    {
      icon: Type,
      title: 'High CTR Title Studio',
      description: '15 clickable title angles categorized into Curiosity, SEO, Emotional, and Punchy with AI curiosity scoring.',
      color: 'from-violet-500 to-purple-500',
    },
    {
      icon: Search,
      title: 'YouTube SEO Optimizer',
      description: 'Automated video descriptions, searchable tags, trending hashtags, and an interactive SEO audit checklist.',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: ImageIcon,
      title: 'Thumbnail Concept Studio',
      description: 'Visual layouts, focal placement, color contrast formulas, and ready-to-use Midjourney / DALL-E image prompts.',
      color: 'from-fuchsia-500 to-pink-500',
    },
    {
      icon: Wand2,
      title: 'Smart Script Rewriter',
      description: '1-click AI commands: Make it more engaging, simplify language, add storytelling, shorten, or translate effortlessly.',
      color: 'from-amber-500 to-orange-500',
    },
    {
      icon: Clapperboard,
      title: 'Scene-by-Scene Planner',
      description: 'Turn scripts into production blueprints with camera angles, visual descriptions, B-roll cues, and on-screen text.',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: Lightbulb,
      title: 'Content Idea Brainstorm',
      description: 'Never run out of video concepts. Scout high-volume evergreen angles and convert any idea into a full script in 1 click.',
      color: 'from-rose-500 to-red-500',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Enter Your Video Idea',
      description: 'Provide your topic or choose from the AI brainstorm generator. Specify audience level and niche.',
    },
    {
      step: '02',
      title: 'Customize Preferences',
      description: 'Pick target video duration (1 to 30 mins), tone, delivery format (talking head / voiceover), and language.',
    },
    {
      step: '03',
      title: 'Generate Full Production Script',
      description: 'AI crafts hook, intro, structured sections, B-roll recommendations, and camera movements in seconds.',
    },
    {
      step: '04',
      title: 'Refine, Optimize & Export',
      description: 'Fine-tune in the 3-panel editor, run SEO checks, plan scenes, and export to TXT, Markdown, PDF, or DOCX.',
    },
  ];

  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect for new YouTube creators starting their content journey.',
      quota: '5 full scripts / month',
      features: [
        '5 full AI video scripts per month',
        'Basic script generation & editor',
        '10 hook variations per topic',
        '15 title suggestions per topic',
        'Export to TXT & Markdown',
        'Standard generation speed',
      ],
      cta: 'Start Writing Free',
      popular: false,
    },
    {
      name: 'Creator',
      price: '$19',
      period: '/ month',
      description: 'For growing channels and creators uploading weekly consistent content.',
      quota: '50 full scripts / month',
      features: [
        '50 full AI scripts per month',
        'Full 3-panel advanced editor',
        'AI Script Rewriter & transformation tools',
        'Complete YouTube SEO Studio & checklist',
        'Scene-by-scene production planner',
        'Thumbnail concept generator & prompts',
        'Interactive Content Calendar',
        'Export to PDF, DOCX, MD & TXT',
      ],
      cta: 'Get Creator Access',
      popular: true,
    },
    {
      name: 'Pro Studio',
      price: '$49',
      period: '/ month',
      description: 'For professional creators, podcast hosts, and video production agencies.',
      quota: 'High generation limits',
      features: [
        '500+ scripts per month (Configurable limits)',
        'Priority AI model execution',
        'Multi-language global script translation',
        'Custom tone and creator persona matching',
        'Unlimited content ideas library',
        'Full scene timeline & B-roll direction',
        'Dedicated creator support',
      ],
      cta: 'Upgrade to Pro',
      popular: false,
    },
  ];

  const testimonials = [
    {
      quote: 'YouTubeScript AI cut my pre-production writing time from 6 hours to 45 minutes. The retention on my last three videos broke channel records.',
      author: 'Marcus Vance',
      role: 'Tech Reviewer (Demo Testimonial)',
      channel: '180K Subscribers',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
    },
    {
      quote: 'The Hook Generator alone is worth every penny. Being able to see 10 different psychological hooks before I shoot saves me so much guesswork.',
      author: 'Elena Rostova',
      role: 'Finance & Productivity Creator (Demo Testimonial)',
      channel: '420K Subscribers',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    },
    {
      quote: 'As an agency writing scripts for 8 different client channels, the Scene Planner and DOCX export features make handover to our video editors seamless.',
      author: 'David Chen',
      role: 'Creative Director at StudioLoop (Demo Testimonial)',
      channel: 'Creator Agency',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
    },
  ];

  const faqs = [
    {
      q: 'How does AI script generation work?',
      a: 'YouTubeScript AI uses state-of-the-art Large Language Models configured with specialized YouTube retention prompts. It analyzes your topic, target audience, duration, and tone to generate high-converting scripts that follow proven storytelling frameworks.',
    },
    {
      q: 'Can I edit and customize generated scripts?',
      a: 'Yes, absolutely! The application includes an advanced 3-panel script editor where you can format text, rewrite sections using 1-click AI commands, reorder scenes, and autosave your work.',
    },
    {
      q: 'What formats can I export my scripts in?',
      a: 'You can export your scripts in plain text (.txt), Markdown (.md), PDF documents (.pdf), and Microsoft Word (.docx), with options to include or exclude scene breakdowns and SEO metadata.',
    },
    {
      q: 'Is my content private and secure?',
      a: 'Yes. Your scripts, ideas, and calendar schedules are strictly tied to your authenticated account and are never shared or made public.',
    },
    {
      q: 'Can I generate scripts in multiple languages?',
      a: 'Yes! The platform supports English, Spanish, French, German, Hindi, Tamil, and many other languages, with matching cultural context and natural conversational flow.',
    },
    {
      q: 'What happens when I hit my free plan limit?',
      a: 'Free plan users receive 5 full video scripts every month, resetting every 30 days. You can upgrade to the Creator or Pro tier anytime for higher limits and advanced tools.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-purple-600 selection:text-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-purple-600/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-8 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            The All-in-One AI Studio for YouTube Creators
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.1]">
            Turn Your Ideas Into YouTube Scripts That{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-indigo-300 to-violet-400">
              Get Watched.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
            Create compelling video scripts, viral hooks, SEO titles and content plans with AI — all in one creative workspace.
          </p>

          {/* Action Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 text-white font-semibold text-base shadow-xl shadow-purple-600/30 hover:brightness-110 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              Start Writing for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#preview"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-semibold text-base transition-colors flex items-center justify-center gap-2"
            >
              Explore Interactive Preview
            </a>
          </div>

          {/* Feature highlights bar */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>5 Free scripts every month</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Export to TXT, MD, PDF & DOCX</span>
            </div>
          </div>

          {/* HERO VISUAL: ANIMATED INTERACTIVE DASHBOARD PREVIEW */}
          <div id="preview" className="mt-16 max-w-5xl mx-auto">
            <div className="glass-panel rounded-2xl border border-white/10 p-2 sm:p-4 shadow-2xl relative overflow-hidden group">
              {/* Top window bar */}
              <div className="flex items-center justify-between pb-3 px-3 border-b border-white/5 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                  <span className="ml-2 font-mono text-slate-500 text-[11px] hidden sm:inline">
                    youtubescript-ai / creator-studio
                  </span>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-1 sm:gap-2">
                  <button
                    onClick={() => setActiveTab('editor')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      activeTab === 'editor'
                        ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Script Editor
                  </button>
                  <button
                    onClick={() => setActiveTab('hook')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      activeTab === 'hook'
                        ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Hooks
                  </button>
                  <button
                    onClick={() => setActiveTab('titles')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      activeTab === 'titles'
                        ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Titles
                  </button>
                  <button
                    onClick={() => setActiveTab('scenes')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      activeTab === 'scenes'
                        ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Scene Breakdown
                  </button>
                </div>
              </div>

              {/* Preview Body */}
              <div className="p-4 sm:p-6 text-left min-h-[380px] bg-[#0E1322]/80 rounded-xl mt-2">
                {activeTab === 'editor' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                      <div>
                        <span className="text-[11px] font-mono uppercase text-purple-400 tracking-wider">
                          Video Topic: AI & Software Engineering 2026
                        </span>
                        <h3 className="text-xl font-bold text-white mt-0.5">
                          The Harsh Reality of AI Coding in 2026 (Why Most Devs Are Doing It Wrong)
                        </h3>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 border border-white/10">
                          <FileText className="w-3.5 h-3.5 text-purple-400" />
                          1,140 Words
                        </span>
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 border border-white/10">
                          <Clock className="w-3.5 h-3.5 text-indigo-400" />
                          ~8.1 Mins
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                      <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/20">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 block mb-1">
                          Opening Hook (0:00 - 0:15)
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed italic">
                          "Over 70% of developers use AI coding assistants today, but 90% of them are actually writing slower code. In the next 8 minutes, I’m showing you the exact mental model shift that changed everything for me."
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-indigo-950/20 border border-indigo-500/20">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block mb-1">
                          Core Narrative & Structure
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          [Scene 1: The Code-Gen Trap] → [Scene 2: Architect vs Typist] → [Scene 3: 3 Rules for Context Isolation] → [Scene 4: Live Demonstration & Outro].
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                          Visual B-Roll Suggestions
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          • Rapid split-screen terminal benchmark.<br />
                          • Kinetic code tree graph zooming in.<br />
                          • Studio camera close-up (50mm lens).
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'hook' && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-white">Generated Viral Hooks:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                        <span className="font-bold text-purple-400 block mb-1">Curiosity Hook:</span>
                        "There is an uncomfortable truth about AI software tools that senior engineers refuse to say out loud..."
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                        <span className="font-bold text-indigo-400 block mb-1">Contrarian Hook:</span>
                        "Stop writing boilerplate code with chatbots. You're building technical debt, and here is why..."
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'titles' && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-white">Click-Optimized Title Variations:</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                        <span>Why Most Developers Will Regret Using AI This Way</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">
                          Score: 94/100
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                        <span>The AI Coding Mistake That Costs You Hours</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">
                          Score: 92/100
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'scenes' && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-white">Production Scene Timeline:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-purple-400 font-bold block">Scene 1 (~15s)</span>
                        <p className="text-slate-300 mt-1">Talking head punch-in cut, high contrast rim lighting.</p>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-indigo-400 font-bold block">Scene 2 (~90s)</span>
                        <p className="text-slate-300 mt-1">Screen capture live demo with kinetic animated callouts.</p>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-emerald-400 font-bold block">Scene 3 (~45s)</span>
                        <p className="text-slate-300 mt-1">Conclusion with animated CTA and recommended video end-card.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 bg-[#0E1322] border-t border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 block">
              Everything You Need To Dominate YouTube
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              An AI Content Engine Built Specifically for Video Creators
            </h2>
            <p className="mt-4 text-slate-400 text-sm sm:text-base">
              Generic AI writers output dry essays. YouTubeScript AI produces high-retention spoken dialogue, visual pacing, and strategic metadata tailored for the YouTube algorithm.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, index) => {
              const Icon = feat.icon;
              return (
                <div
                  key={index}
                  className="glass-card rounded-2xl p-6 border border-white/5 hover:border-purple-500/30 transition-all duration-300 hover:-translate-y-1 group"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feat.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{feat.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 block">
              Seamless Creative Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              From Idea to Finished Script in 4 Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((st, i) => (
              <div key={i} className="relative p-6 rounded-2xl bg-white/5 border border-white/5">
                <span className="text-3xl font-black text-purple-500/40 font-mono mb-4 block">
                  {st.step}
                </span>
                <h3 className="text-lg font-bold text-white mb-2">{st.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{st.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-24 bg-[#0E1322] border-t border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 block">
              Transparent Creator Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Choose the Plan That Matches Your Publishing Velocity
            </h2>
            <p className="mt-3 text-slate-400 text-xs sm:text-sm">
              All plans include complete script generation, hook studio, title generator, and full export capabilities.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {plans.map((p, idx) => (
              <div
                key={idx}
                className={`rounded-2xl p-8 transition-all flex flex-col justify-between relative ${
                  p.popular
                    ? 'glass-panel border-2 border-purple-500/80 glow-purple shadow-2xl scale-105'
                    : 'bg-white/5 border border-white/10'
                }`}
              >
                {p.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[11px] font-bold tracking-wider uppercase shadow-md">
                    Most Popular
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-bold text-white">{p.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 mb-4">{p.description}</p>

                  <div className="flex items-baseline gap-1 my-4">
                    <span className="text-4xl font-extrabold text-white">{p.price}</span>
                    <span className="text-xs text-slate-400">{p.period}</span>
                  </div>

                  <div className="py-2 px-3 rounded-lg bg-purple-950/40 border border-purple-500/20 text-xs text-purple-300 font-semibold mb-6 flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    {p.quota}
                  </div>

                  <ul className="space-y-3 mb-8 text-xs text-slate-300">
                    {p.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/register"
                  className={`w-full py-3 rounded-xl font-semibold text-xs text-center transition-all shadow-md flex items-center justify-center gap-2 ${
                    p.popular
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:brightness-110 shadow-purple-600/30'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  {p.cta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 block">
              Creator Feedback
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Loved by Top Content Creators
            </h2>
            <p className="text-xs text-slate-400 mt-2">
              (Displaying demo creator testimonials for demonstration purposes)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 italic leading-relaxed mb-6">
                    "{t.quote}"
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                  <img
                    src={t.avatar}
                    alt={t.author}
                    className="w-10 h-10 rounded-full object-cover border border-purple-500/40"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white">{t.author}</h4>
                    <p className="text-[11px] text-slate-400">{t.role}</p>
                    <span className="text-[10px] text-purple-400 font-medium">{t.channel}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-24 bg-[#0E1322] border-t border-white/5 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 block">
              Got Questions?
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className="rounded-xl border border-white/10 bg-white/5 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-white hover:text-purple-300"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-purple-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 border-t border-white/10 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center">
              <Play className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-bold text-white text-sm">
              YouTubeScript <span className="text-purple-400">AI</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">GitHub</a>
          </div>

          <p className="text-slate-500">
            © {new Date().getFullYear()} YouTubeScript AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
