import React from 'react';
import {
  Building2,
  Calendar,
  Sparkles,
  Bell,
  Flame,
  Bot,
  RotateCcw,
} from 'lucide-react';

interface TopBarProps {
  companyName: string;
  isCrisisActive?: boolean;
  onOpenCrisisDemo: () => void;
  onOpenCopilot: () => void;
  onResetDemo: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  companyName,
  isCrisisActive,
  onOpenCrisisDemo,
  onOpenCopilot,
  onResetDemo,
}) => {
  return (
    <header
      id="top-navigation-bar"
      className="h-16 border-b border-[#262626] bg-[#0a0a0a]/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20"
    >
      {/* Left: Company Selector & Context */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#141414] border border-[#262626] text-[#e5e5e5] text-xs font-semibold">
          <Building2 className="w-4 h-4 text-indigo-400" />
          <span className="text-white">{companyName || 'ShreeTech Components Pvt. Ltd.'}</span>
          <span className="text-[10px] text-zinc-400 font-mono px-1.5 py-0.5 rounded bg-[#1f1f1f] border border-[#2e2e2e]">
            PUNE • SME
          </span>
        </div>

        {/* Date Range Selector */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#141414]/60 border border-[#262626] text-xs text-zinc-300">
          <Calendar className="w-3.5 h-3.5 text-zinc-400" />
          <span className="font-medium">Aug 25, 2026 – Sep 24, 2026</span>
          <span className="text-[10px] text-zinc-500 font-mono">(30D Horizon)</span>
        </div>
      </div>

      {/* Right: AI Engine Status & Quick Actions */}
      <div className="flex items-center gap-3">
        {/* AI Status Badge */}
        <div
          id="ai-engine-status-badge"
          className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium"
        >
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
          <Sparkles className="w-3 h-3 text-indigo-400" />
          <span>AI Autopilot Active</span>
        </div>

        {/* Reset State Button */}
        <button
          id="btn-reset-demo"
          onClick={onResetDemo}
          title="Reset Demo to Initial Seed State"
          className="p-2 rounded-lg bg-[#141414] border border-[#262626] text-zinc-400 hover:text-white hover:border-[#383838] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Copilot Trigger */}
        <button
          id="topbar-copilot-trigger"
          onClick={onOpenCopilot}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141414] border border-[#262626] hover:border-indigo-500/50 text-xs text-zinc-200 font-medium transition-all cursor-pointer"
        >
          <Bot className="w-3.5 h-3.5 text-indigo-400" />
          <span>Copilot</span>
        </button>

        {/* 1-Click Crisis Demo Button */}
        <button
          id="topbar-crisis-demo-btn"
          onClick={onOpenCrisisDemo}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            isCrisisActive
              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/40 animate-pulse'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-900/30'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>{isCrisisActive ? 'Crisis Active (Resolve)' : 'Run Crisis Demo'}</span>
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            id="notifications-btn"
            className="p-2 rounded-lg bg-[#141414] border border-[#262626] text-zinc-300 hover:text-white hover:border-[#383838] transition-colors relative cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500"></span>
          </button>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-[#262626]">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-sm">
            AB
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-semibold text-white leading-tight">Akash B.</p>
            <p className="text-[10px] text-zinc-400">Finance Controller</p>
          </div>
        </div>
      </div>
    </header>
  );
};
