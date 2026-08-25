import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Zap,
  Sparkles,
  Calculator,
  ShieldCheck,
  ShieldAlert,
  PlayCircle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { CandidateAction } from '../types';
import { api } from '../api';
import { EVCalculatorModal } from '../components/EVCalculatorModal';

interface ActionsPageProps {
  actions: CandidateAction[];
  loading: boolean;
  onRefresh: () => void;
}

export const ActionsPage: React.FC<ActionsPageProps> = ({ actions, loading, onRefresh }) => {
  const [selectedActionForEV, setSelectedActionForEV] = useState<CandidateAction | null>(null);
  const [isEVModalOpen, setIsEVModalOpen] = useState<boolean>(false);
  const [approvingActionId, setApprovingActionId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleOpenEV = (action: CandidateAction) => {
    setSelectedActionForEV(action);
    setIsEVModalOpen(true);
  };

  const handleExecuteAction = async (actionId: string) => {
    setIsProcessing(true);
    try {
      await api.executeSandboxAction(actionId, 'Finance Director (Sandbox)');
      onRefresh();
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#6366F1', '#10B981', '#F59E0B'],
        });
      } catch (e) {
        // ignore
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
      setApprovingActionId(null);
    }
  };

  const handleRejectAction = async (actionId: string) => {
    setIsProcessing(true);
    try {
      await api.rejectAction(actionId, 'Manually dismissed by Finance Controller');
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div id="actions-page-container" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">AI Financial Action Center</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Deterministic EV Engine
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Candidate financial interventions ranked mathematically by Net Expected Value (EV) with policy guardrails
          </p>
        </div>

        {/* Global Policy Notice */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111111] border border-[#262626] text-xs text-zinc-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Automated Policy Guardrails Active</span>
        </div>
      </div>

      {/* EV Methodology Explainer Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-[#111111] to-[#111111] border border-indigo-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              How the EV Optimization Algorithm Works
            </h3>
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed font-mono">
            Expected Financial Value = (Probability of Success × Financial Impact) − Action Cost − Risk Penalty
          </p>
          <p className="text-[11px] text-zinc-400">
            Unlike generic heuristics, each intervention is scored on historical counterparty friction and net liquidity velocity.
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20 shrink-0">
          Deterministic Ranking
        </span>
      </div>

      {/* Action Cards List */}
      {loading ? (
        <div className="p-12 flex justify-center">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {actions.map((action, idx) => {
            const isExecuted = action.status === 'EXECUTED';
            const isRejected = action.status === 'REJECTED';

            return (
              <div
                key={action.id}
                id={`action-item-${action.id}`}
                className={`p-6 rounded-2xl border transition-all ${
                  action.isRecommended && !isExecuted
                    ? 'bg-[#111111] border-indigo-500/60 shadow-xl shadow-indigo-950/20'
                    : isExecuted
                    ? 'bg-emerald-950/15 border-emerald-500/40'
                    : isRejected
                    ? 'bg-[#111111]/40 border-[#262626]/40 opacity-60'
                    : 'bg-[#111111] border-[#262626] hover:border-[#383838]'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left Column: Details */}
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-[#1a1a1a] text-zinc-300 font-mono font-bold text-xs flex items-center justify-center border border-[#2e2e2e]">
                        #{idx + 1}
                      </span>
                      <h4 className="text-base font-bold text-white tracking-tight">{action.title}</h4>

                      {action.isRecommended && (
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-600 text-white shadow-sm">
                          TOP RECOMMENDED
                        </span>
                      )}

                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          action.policyStatus === 'PASSED'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                        }`}
                      >
                        POLICY: {action.policyStatus}
                      </span>

                      {isExecuted && (
                        <span className="text-[10px] font-mono font-bold bg-emerald-500 text-black px-2 py-0.5 rounded flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> EXECUTED IN SANDBOX
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed max-w-3xl">
                      {action.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 pt-1">
                      <span>
                        Target: <strong className="text-zinc-200">{action.targetEntity}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Face Impact:{' '}
                        <strong className="text-white font-mono">
                          ₹{action.financialImpact.toLocaleString('en-IN')}
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        Policy Check: <span className="text-zinc-300">{action.policyReason}</span>
                      </span>
                    </div>
                  </div>

                  {/* Right Column: EV Math & Buttons */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-end justify-between gap-4 shrink-0 lg:w-64 border-t lg:border-t-0 lg:border-l border-[#262626] pt-4 lg:pt-0 lg:pl-6">
                    <div className="text-right w-full">
                      <span className="text-[10px] text-zinc-400 uppercase font-semibold">
                        Net Expected Value
                      </span>
                      <p className="text-2xl font-bold font-mono text-indigo-300">
                        ₹{action.expectedFinancialValue.toLocaleString('en-IN')}
                      </p>
                      <button
                        onClick={() => handleOpenEV(action)}
                        className="text-[11px] text-indigo-400 hover:text-indigo-300 underline font-medium mt-0.5 inline-block cursor-pointer"
                      >
                        How is this calculated?
                      </button>
                    </div>

                    {/* Action Execution Buttons */}
                    <div className="flex items-center gap-2 w-full justify-end">
                      {!isExecuted && !isRejected && (
                        <>
                          <button
                            onClick={() => handleRejectAction(action.id)}
                            disabled={isProcessing}
                            className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-[#1a1a1a] transition-colors cursor-pointer"
                            title="Dismiss Action"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleExecuteAction(action.id)}
                            disabled={isProcessing}
                            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                          >
                            <PlayCircle className="w-4 h-4" />
                            <span>Execute (Sandbox)</span>
                          </button>
                        </>
                      )}

                      {isExecuted && action.executionResult && (
                        <div className="text-right text-[11px] text-emerald-400 font-mono">
                          Liquidity Boost: +₹
                          {action.executionResult.liquidityImprovement.toLocaleString('en-IN')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EV Calculator Detail Modal */}
      <EVCalculatorModal
        action={selectedActionForEV}
        isOpen={isEVModalOpen}
        onClose={() => setIsEVModalOpen(false)}
      />
    </div>
  );
};
