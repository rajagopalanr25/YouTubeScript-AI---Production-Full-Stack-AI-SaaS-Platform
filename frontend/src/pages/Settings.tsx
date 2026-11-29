import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  User,
  Zap,
  Globe,
  Sliders,
  Shield,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { useToast } from '../components/ui/Toast';

export const Settings: React.FC = () => {
  const { user, refreshUserProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [defaultLanguage, setDefaultLanguage] = useState(user?.preferences?.defaultLanguage || 'English');
  const [defaultTone, setDefaultTone] = useState(user?.preferences?.defaultTone || 'Engaging & Conversational');
  const [defaultDuration, setDefaultDuration] = useState(user?.preferences?.defaultDuration || '5-8 minutes');
  const [defaultFormat, setDefaultFormat] = useState(user?.preferences?.defaultFormat || 'Talking head with B-roll');

  const [savingPrefs, setSavingPrefs] = useState(false);
  const [updatingPlan, setUpdatingPlan] = useState(false);

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const res = await api.put('/users/preferences', {
        name,
        preferences: {
          defaultLanguage,
          defaultTone,
          defaultDuration,
          defaultFormat,
          theme,
        },
      });

      if (res.data?.success) {
        toast('Preferences saved successfully.', 'success');
        await refreshUserProfile();
      }
    } catch (err: any) {
      toast(err.message || 'Failed to update preferences.', 'error');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleUpgradePlan = async (targetPlan: 'free' | 'creator' | 'pro') => {
    setUpdatingPlan(true);
    try {
      const res = await api.post('/users/plan', { plan: targetPlan });
      if (res.data?.success) {
        toast(`Plan upgraded to ${targetPlan.toUpperCase()} (Demo Mode).`, 'success');
        await refreshUserProfile();
      }
    } catch (err: any) {
      toast(err.message || 'Plan update failed.', 'error');
    } finally {
      setUpdatingPlan(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = window.prompt(
      'Are you sure you want to permanently delete your account and all saved scripts? Type "DELETE" to confirm:'
    );

    if (confirmation === 'DELETE') {
      try {
        await api.delete('/users/account');
        toast('Account deleted.', 'info');
        await logout();
      } catch (err) {
        toast('Failed to delete account.', 'error');
      }
    } else if (confirmation !== null) {
      toast('Deletion canceled. Input did not match "DELETE".', 'info');
    }
  };

  const currentUsage = user?.usage?.scriptsGeneratedThisMonth || 0;
  const quotaLimit = user?.usage?.quotaLimit || 5;
  const usagePercent = Math.min(100, Math.round((currentUsage / quotaLimit) * 100));

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-2">
          <SettingsIcon className="w-3.5 h-3.5 text-purple-400" />
          Account & Production Preferences
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Settings & Usage Quota
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Manage your creator profile, default script generation preferences, and monthly AI quota.
        </p>
      </div>

      {/* Subscription & Quota Card */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-base font-bold text-white capitalize">
                {user?.plan || 'Free'} Plan
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider">
                Active Tier
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Monthly quota resets every 30 days based on your subscription date.
            </p>
          </div>

          <div className="text-right">
            <span className="text-2xl font-black text-white">{currentUsage}</span>
            <span className="text-xs text-slate-400"> / {quotaLimit} scripts generated</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2.5 rounded-full transition-all duration-700"
            style={{ width: `${usagePercent}%` }}
          />
        </div>

        {/* Plan Upgrade Switcher (Demo Mode) */}
        <div className="pt-4 border-t border-white/5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-3">
            Switch Subscription Tier (Demo Subscription Mode)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'free', name: 'Free Tier', quota: '5 scripts/mo' },
              { id: 'creator', name: 'Creator Tier', quota: '50 scripts/mo' },
              { id: 'pro', name: 'Pro Tier', quota: '500 scripts/mo' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={updatingPlan || user?.plan === p.id}
                onClick={() => handleUpgradePlan(p.id as any)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  user?.plan === p.id
                    ? 'bg-purple-950/60 border-purple-500 text-white font-bold'
                    : 'bg-white/5 border-white/5 text-slate-300 hover:border-purple-500/40 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span>{p.name}</span>
                  {user?.plan === p.id && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />}
                </div>
                <span className="text-[11px] text-slate-400 font-normal">{p.quota}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Creator Profile & Defaults Form */}
      <form onSubmit={handleSavePreferences} className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5 shadow-2xl">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-purple-400" />
          Default Script Generation Preferences
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Creator Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Account Email</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-500 text-sm cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Default Language</label>
            <select
              value={defaultLanguage}
              onChange={(e) => setDefaultLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-purple-500"
            >
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
              <option value="Hindi">Hindi</option>
              <option value="Tamil">Tamil</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Default Tone of Voice</label>
            <select
              value={defaultTone}
              onChange={(e) => setDefaultTone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-purple-500"
            >
              <option value="Engaging & Conversational">Engaging & Conversational</option>
              <option value="Professional & Authoritative">Professional & Authoritative</option>
              <option value="Humorous & High Energy">Humorous & High Energy</option>
              <option value="Dramatic & Cinematic">Dramatic & Cinematic</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-3">
          <button
            type="submit"
            disabled={savingPrefs}
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md transition-colors"
          >
            {savingPrefs ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {/* Danger Zone: Delete Account */}
      <div className="glass-card rounded-2xl p-6 border border-rose-500/30 bg-rose-950/20 space-y-3">
        <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
          <AlertTriangle className="w-4 h-4" />
          Danger Zone
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Permanently delete your account along with all saved scripts, content ideas, and calendar schedules. This action cannot be undone.
        </p>
        <button
          onClick={handleDeleteAccount}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors"
        >
          Delete Account & All Data
        </button>
      </div>
    </div>
  );
};
