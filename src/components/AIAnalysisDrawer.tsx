import React, { useEffect, useState } from 'react';
import {
  X,
  Sparkles,
  AlertTriangle,
  Zap,
  TrendingDown,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api';
import { CandidateAction } from '../types';

interface AIAnalysisDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: CandidateAction) => void;
}

export const AIAnalysisDrawer: React.FC<AIAnalysisDrawerProps> = ({
  isOpen,
  onClose,
  onSelectAction,
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [analysisData, setAnalysisData] = useState<{
    analysisTitle: string;
    riskScore: number;
    riskLevel: string;
    projectedGap: number;
    gapDate: string;
    daysRemaining: number | null;
    primaryCause: string;
    contributingFactors: { name: string; impact: string; detail: string }[];
    recommendedPlan: { step1: string; step2: string; step3: string };
    candidateActions: CandidateAction[];
    expenseAnomalies: { category: string; percentageChange: number; explanation: string }[];
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      api
        .analyzeRootCause()
        .then((data) => setAnalysisData(data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      id="ai-analysis-drawer-overlay"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
    >
      <div
        id="ai-analysis-drawer-content"
        className="w-full max-w-2xl bg-[#0a0a0a] border-l border-[#262626] h-full shadow-2xl overflow-y-auto flex flex-col animate-in slide-in-from-right duration-300"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#262626] flex items-center justify-between sticky top-0 bg-[#0a0a0a]/95 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">AI Diagnostic & Root Cause Report</h3>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                  Deficit Detected
                </span>
              </div>
              <p className="text-xs text-zinc-400">Deterministic Financial Risk Decomposition</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-[#141414] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="p-10 flex flex-col items-center justify-center text-zinc-400 space-y-3 flex-1">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs">Decomposing working capital velocity & invoice cycles...</p>
          </div>
        ) : analysisData ? (
          <div className="p-6 space-y-6 flex-1">
            {/* Top Critical Summary Card */}
            <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span className="text-xs font-bold text-rose-300">
                    Projected Cash Gap: ₹{analysisData.projectedGap.toLocaleString('en-IN')}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30">
                  Critical In {analysisData.daysRemaining || 8} Days
                </span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                {analysisData.primaryCause}
              </p>
            </div>

            {/* Metric Triplet */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626]">
                <span className="text-[10px] text-zinc-400 uppercase font-semibold">Min Projected Cash</span>
                <p className="text-base font-bold text-rose-400 mt-1">₹42,000</p>
                <p className="text-[10px] text-zinc-500">Floor: ₹1,00,000</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626]">
                <span className="text-[10px] text-zinc-400 uppercase font-semibold">Overdue Receivables</span>
                <p className="text-base font-bold text-orange-400 mt-1">₹1,12,000</p>
                <p className="text-[10px] text-zinc-500">2 Invoices Stalled</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626]">
                <span className="text-[10px] text-zinc-400 uppercase font-semibold">Gap Window Outflows</span>
                <p className="text-base font-bold text-indigo-400 mt-1">₹1,15,000</p>
                <p className="text-[10px] text-zinc-500">Apex & Electricity</p>
              </div>
            </div>

            {/* Contributing Factor Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                Root-Cause Contributing Factors
              </h4>

              <div className="space-y-2">
                {analysisData.contributingFactors.map((fac, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[#111111] border border-[#262626] flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-white">{fac.name}</span>
                      <p className="text-[11px] text-zinc-400">{fac.detail}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-rose-400 shrink-0 bg-rose-950/30 px-2 py-0.5 rounded border border-rose-500/30">
                      {fac.impact}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommended 3-Step Mitigation Recipe */}
            <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Optimal AI Resolution Recipe
                </h4>
              </div>

              <div className="space-y-2 text-xs text-zinc-300">
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-300 font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>{analysisData.recommendedPlan.step1}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-300 font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>{analysisData.recommendedPlan.step2}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-300 font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>{analysisData.recommendedPlan.step3}</span>
                </div>
              </div>
            </div>

            {/* Quick Candidate Action Cards */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                  Top Recommended Financial Action
                </h4>
                <span className="text-[10px] text-zinc-400 font-mono">Ranked by EV</span>
              </div>

              {analysisData.candidateActions.slice(0, 2).map((act) => (
                <div
                  key={act.id}
                  className="p-4 rounded-xl bg-[#111111] border border-[#262626] hover:border-indigo-500/40 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{act.title}</span>
                        {act.isRecommended && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 font-bold">
                            TOP EV
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1">{act.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-mono font-bold text-indigo-400">
                        EV ₹{act.expectedFinancialValue.toLocaleString('en-IN')}
                      </span>
                      <p className="text-[10px] text-zinc-500">{Math.round(act.successProbability * 100)}% Certainty</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-[10px] text-zinc-400">
                      Policy: <strong className="text-emerald-400">{act.policyStatus}</strong>
                    </span>
                    <button
                      onClick={() => {
                        onSelectAction(act);
                        onClose();
                      }}
                      className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                    >
                      <span>Take Action in Sandbox</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Footer */}
        <div className="p-4 border-t border-[#262626] bg-[#0a0a0a] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] text-white text-xs font-semibold transition-colors cursor-pointer border border-[#262626]"
          >
            Close Diagnostic
          </button>
        </div>
      </div>
    </div>
  );
};
