import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PenTool,
  FileText,
  Lightbulb,
  Anchor,
  Type,
  Search,
  Image as ImageIcon,
  Clapperboard,
  Calendar,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Youtube,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggle,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Script Writer', path: '/dashboard/writer', icon: PenTool, badge: 'AI' },
    { name: 'My Scripts', path: '/dashboard/scripts', icon: FileText },
    { name: 'Content Ideas', path: '/dashboard/ideas', icon: Lightbulb },
    { name: 'Hook Generator', path: '/dashboard/hooks', icon: Anchor },
    { name: 'Title Generator', path: '/dashboard/titles', icon: Type },
    { name: 'SEO Studio', path: '/dashboard/seo', icon: Search },
    { name: 'Thumbnail Studio', path: '/dashboard/thumbnails', icon: ImageIcon },
    { name: 'Scene Planner', path: '/dashboard/scenes', icon: Clapperboard },
    { name: 'Content Calendar', path: '/dashboard/calendar', icon: Calendar },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const currentUsage = user?.usage?.scriptsGeneratedThisMonth || 0;
  const quotaLimit = user?.usage?.quotaLimit || 5;
  const usagePercent = Math.min(100, Math.round((currentUsage / quotaLimit) * 100));

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-[#0E1322] border-r border-white/5 flex flex-col transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <span className="font-bold text-base tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-purple-300 truncate">
                YouTubeScript <span className="text-purple-400">AI</span>
              </span>
            )}
          </div>

          <button
            onClick={onToggle}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 items-center justify-center text-slate-400 hover:text-white transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                onClick={() => onCloseMobile && onCloseMobile()}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0 transition-transform group-hover:scale-105" />
                {!collapsed && <span className="truncate flex-1">{item.name}</span>}
                {!collapsed && item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Quota & User Footer */}
        <div className="p-3 border-t border-white/5 space-y-3">
          {!collapsed && (
            <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/20">
              <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-purple-400" />
                  Monthly Quota
                </span>
                <span className="text-purple-300 font-semibold">
                  {currentUsage} / {quotaLimit}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-indigo-500 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              <NavLink
                to="/dashboard/settings"
                className="mt-2 text-[11px] block text-center font-medium text-purple-400 hover:text-purple-300 transition-colors"
              >
                {user?.plan === 'pro' ? 'Manage Pro Plan' : '⚡ Upgrade for More Scripts'}
              </NavLink>
            </div>
          )}

          {/* Profile & Logout */}
          <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <img
                src={
                  user?.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                }
                alt={user?.name || 'User'}
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-purple-500/30"
              />
              {!collapsed && (
                <div className="truncate">
                  <p className="text-xs font-semibold text-white truncate leading-tight">
                    {user?.name || 'Creator'}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate capitalize">
                    {user?.plan || 'Free'} Plan
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
