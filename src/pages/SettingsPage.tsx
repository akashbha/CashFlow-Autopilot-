import React, { useState, useEffect } from 'react';
import {
  Settings,
  ShieldCheck,
  Building2,
  Cpu,
  Save,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { api } from '../api';
import { PolicyRule } from '../types';

export const SettingsPage: React.FC = () => {
  const [policies, setPolicies] = useState<PolicyRule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    setLoading(true);
    api
      .getPolicies()
      .then(setPolicies)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleTogglePolicy = (id: string, isEnabled: boolean) => {
    setPolicies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isEnabled } : p))
    );
  };

  const handleUpdateThreshold = (id: string, thresholdValue: number) => {
    setPolicies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, thresholdValue } : p))
    );
  };

  const handleSavePolicies = async () => {
    try {
      for (const p of policies) {
        await api.updatePolicy(p.id, {
          isEnabled: p.isEnabled,
          thresholdValue: p.thresholdValue,
        });
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="settings-page-container" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">System & Policy Settings</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              SME Governance
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Configure financial safety guardrails, discount limits, and AI inference configurations
          </p>
        </div>

        <button
          onClick={handleSavePolicies}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
        >
          {savedSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>Settings Saved!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Guardrail Rules</span>
            </>
          )}
        </button>
      </div>

      {/* 1. Company Profile Card */}
      <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
        <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
          <Building2 className="w-4 h-4 text-indigo-400" />
          Company Profile & Entity Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626] space-y-1">
            <span className="text-zinc-400">Legal Entity Name</span>
            <p className="text-sm font-bold text-white">ShreeTech Components Pvt. Ltd.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626] space-y-1">
            <span className="text-zinc-400">GSTIN Registration</span>
            <p className="text-sm font-mono font-bold text-zinc-200">27AABCS1429B1Z8</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626] space-y-1">
            <span className="text-zinc-400">Manufacturing Cluster</span>
            <p className="text-sm font-bold text-zinc-200">MIDC Bhosari / Chakan, Pune (MH)</p>
          </div>
        </div>
      </div>

      {/* 2. Deterministic Policy Guardrails Configurator */}
      <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Deterministic Policy Rules & Limits
          </h3>
          <span className="text-[10px] text-zinc-500 font-mono">Strict Hard Guardrails</span>
        </div>

        {loading ? (
          <div className="p-8 flex justify-center">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-3">
            {policies.map((pol) => (
              <div
                key={pol.id}
                className="p-4 rounded-xl bg-[#111111] border border-[#262626] flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{pol.name}</span>
                    {pol.isStrictHardBlock && (
                      <span className="text-[10px] font-mono font-bold bg-rose-500/15 text-rose-300 px-1.5 py-0.5 rounded border border-rose-500/30">
                        NON-NEGOTIABLE HARD BLOCK
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400">{pol.ruleDescription}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {pol.thresholdValue !== undefined && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400 font-mono">{pol.thresholdUnit}:</span>
                      <input
                        type="number"
                        value={pol.thresholdValue}
                        onChange={(e) => handleUpdateThreshold(pol.id, Number(e.target.value))}
                        className="w-24 bg-[#141414] border border-[#262626] rounded-lg px-2.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-indigo-500 text-right"
                      />
                    </div>
                  )}

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pol.isEnabled}
                      disabled={pol.isStrictHardBlock}
                      onChange={(e) => handleTogglePolicy(pol.id, e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-[#262626] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. AI Copilot Engine Configuration */}
      <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
        <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-400" />
          AI Reasoning & Copilot Engine Mode
        </h3>

        <div className="p-4 rounded-xl bg-[#111111] border border-[#262626] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-white">Current Mode: Deterministic Financial Mock AI</span>
              <p className="text-zinc-400 text-[11px] mt-0.5">
                Operates with full mathematical precision using live in-memory ledger state even with no external API keys configured.
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/20">
              STANDALONE ACTIVE
            </span>
          </div>

          <div className="pt-2 border-t border-[#262626] flex items-center justify-between text-xs text-zinc-400">
            <span>Gemini API Integration: Connected (Server-Side via @google/genai)</span>
            <span className="font-mono text-indigo-400">Model: gemini-2.5-flash</span>
          </div>
        </div>
      </div>
    </div>
  );
};
