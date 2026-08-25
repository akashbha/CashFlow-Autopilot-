import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Receipt,
  Zap,
  ArrowLeftRight,
  SlidersHorizontal,
  Sparkles,
  ShieldCheck,
  Settings,
  Flame,
  Bot,
} from 'lucide-react';

interface SidebarProps {
  onOpenCrisisDemo: () => void;
  onOpenCopilot: () => void;
  isCrisisActive?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenCrisisDemo,
  onOpenCopilot,
  isCrisisActive = false,
}) => {
  const navItems = [
    { path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { path: '/forecast', label: 'Forecast', icon: TrendingUp },
    { path: '/receivables', label: 'Receivables', icon: Receipt },
    { path: '/actions', label: 'AI Actions', icon: Zap, badge: 'EV Ranked' },
    { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { path: '/simulator', label: 'What-If Simulator', icon: SlidersHorizontal },
    { path: '/insights', label: 'AI Insights', icon: Sparkles },
    { path: '/audit', label: 'Audit Log', icon: ShieldCheck },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      id="main-sidebar"
      className="w-64 bg-[#0a0a0a] border-r border-[#262626] flex flex-col justify-between shrink-0 h-screen sticky top-0 text-[#e5e5e5] select-none z-30"
    >
      {/* Brand & Logo */}
      <div>
        <div className="p-6 border-b border-[#262626] flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-base shadow-md shadow-indigo-600/30 shrink-0">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white tracking-tight text-base">CASHFLOW</span>
              <span className="bg-indigo-500/20 text-indigo-400 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded tracking-wider border border-indigo-500/30">
                AUTOPILOT
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 font-medium">Predict • Decide • Act</p>
          </div>
        </div>

        {/* Quick Launch Crisis Demo Banner */}
        <div className="p-3.5">
          <button
            id="sidebar-crisis-demo-btn"
            onClick={onOpenCrisisDemo}
            className={`w-full group relative overflow-hidden rounded-xl p-3 text-left transition-all border ${
              isCrisisActive
                ? 'bg-rose-950/30 border-rose-500/40 shadow-lg shadow-rose-950/40'
                : 'bg-[#111111] border-[#262626] hover:border-orange-500/40 hover:bg-[#161616]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame
                  className={`w-4 h-4 ${
                    isCrisisActive ? 'text-rose-400 animate-pulse' : 'text-orange-400 group-hover:scale-110 transition-transform'
                  }`}
                />
                <span className="text-xs font-semibold text-white">
                  {isCrisisActive ? 'Active Crisis Demo' : 'Run Crisis Demo'}
                </span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">
                1-CLICK
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">
              {isCrisisActive ? 'Simulating ₹80K payment delay...' : 'Trigger 6-stage AI recovery loop'}
            </p>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="px-3 space-y-1 mt-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              id={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#141414]'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="bg-indigo-500/20 text-indigo-400 text-[10px] px-1.5 py-0.5 rounded-full font-medium">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer Copilot Trigger & System Status */}
      <div className="p-3.5 border-t border-[#262626] space-y-2 mt-auto">
        <button
          id="sidebar-ai-copilot-btn"
          onClick={onOpenCopilot}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#111111] border border-[#262626] hover:border-indigo-500/40 text-left transition-all hover:bg-[#161616] group"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white group-hover:text-indigo-300 transition-colors">
                AI Copilot
              </p>
              <p className="text-[10px] text-zinc-500">Ask financial questions</p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
            ⌘K
          </span>
        </button>

        {/* System Status Box */}
        <div className="bg-gradient-to-br from-indigo-900/20 to-transparent border border-indigo-500/30 rounded-xl p-3">
          <p className="text-[9px] uppercase tracking-wider text-indigo-400 font-bold mb-1">
            System Status
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-zinc-300">Deterministic Engine</span>
            </div>
            <span className="text-[10px] text-zinc-500 font-mono">Sandbox</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
