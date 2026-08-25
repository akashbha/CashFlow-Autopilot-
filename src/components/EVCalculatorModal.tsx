import React from 'react';
import { X, Calculator, Sparkles, CheckCircle2, ShieldAlert } from 'lucide-react';
import { CandidateAction } from '../types';

interface EVCalculatorModalProps {
  action: CandidateAction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EVCalculatorModal: React.FC<EVCalculatorModalProps> = ({
  action,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !action) return null;

  const { probabilityPercent, grossExpectedValue, directCost, riskPenaltyCost, netEV } =
    action.evBreakdown;

  return (
    <div
      id="ev-calculator-modal-overlay"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        id="ev-calculator-modal-content"
        className="w-full max-w-2xl bg-[#0a0a0a] border border-[#262626] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#262626] flex items-center justify-between bg-[#111111]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Expected Financial Value (EV) Breakdown</h3>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Deterministic Math
                </span>
              </div>
              <p className="text-xs text-zinc-400">{action.title}</p>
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
        <div className="p-6 space-y-6">
          {/* Formula Display Card */}
          <div className="p-4 rounded-xl bg-[#050505] border border-[#262626] space-y-2">
            <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-wider font-semibold">
              Core Optimization Formula
            </span>
            <div className="p-3 rounded-lg bg-[#111111] border border-[#262626] font-mono text-xs text-indigo-300 overflow-x-auto">
              Expected Financial Value = (Probability of Success × Financial Impact) − Action Cost − Risk Penalty
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              The AI optimization kernel weights real-world execution certainty against direct discount costs and
              counterparty relationship friction.
            </p>
          </div>

          {/* Mathematical Step Breakdown */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
              Step-by-Step Calculation for this Action
            </h4>

            {/* Step 1: Probability & Impact */}
            <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626] flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white">1. Gross Expected Recovery</span>
                <p className="text-[11px] text-zinc-400">
                  {probabilityPercent}% ML Probability × ₹{action.financialImpact.toLocaleString('en-IN')} Face Value
                </p>
              </div>
              <span className="text-sm font-mono font-bold text-emerald-400">
                +₹{grossExpectedValue.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Step 2: Direct Cost */}
            <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626] flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white">2. Direct Action Cost</span>
                <p className="text-[11px] text-zinc-400">
                  {directCost > 0
                    ? 'Settlement discount cost or delayed payment financing fee'
                    : 'Zero direct cost (Electronic reminder / Automated schedule)'}
                </p>
              </div>
              <span className="text-sm font-mono font-bold text-rose-400">
                -₹{directCost.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Step 3: Risk Penalty */}
            <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626] flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white">3. Commercial Risk Penalty</span>
                <p className="text-[11px] text-zinc-400">
                  {riskPenaltyCost > 0
                    ? 'Expected late fee or commercial relationship friction cost'
                    : 'Zero risk penalty (Within standard supplier flexibility window)'}
                </p>
              </div>
              <span className="text-sm font-mono font-bold text-orange-400">
                -₹{riskPenaltyCost.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Net Total EV Card */}
            <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/30 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span className="text-sm font-bold text-white">Net Expected Financial Value</span>
                </div>
                <p className="text-xs text-indigo-300 font-mono mt-0.5">{action.evBreakdown.formulaString}</p>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold font-mono text-indigo-400">
                  ₹{netEV.toLocaleString('en-IN')}
                </span>
                <p className="text-[10px] text-zinc-400">Deterministic Rank Metric</p>
              </div>
            </div>
          </div>

          {/* Policy Context */}
          <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626] flex items-start gap-3">
            {action.policyStatus === 'PASSED' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
            )}
            <div className="text-xs">
              <span className="font-semibold text-zinc-200">Policy Evaluation: {action.policyStatus}</span>
              <p className="text-zinc-400 mt-0.5">{action.policyReason}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#262626] bg-[#0a0a0a] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
