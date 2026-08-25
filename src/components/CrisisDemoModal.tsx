import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Flame,
  X,
  AlertTriangle,
  Search,
  Zap,
  ShieldCheck,
  PlayCircle,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { api } from '../api';

interface CrisisDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshData: () => void;
}

export const CrisisDemoModal: React.FC<CrisisDemoModalProps> = ({
  isOpen,
  onClose,
  onRefreshData,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [isResolved, setIsResolved] = useState<boolean>(false);

  if (!isOpen) return null;

  const steps = [
    {
      index: 1,
      name: 'Detect',
      icon: AlertTriangle,
      title: 'Cash Deficit Detection',
      desc: 'Customer payment of ₹80,000 (Delta Precision) delayed by 18 days. Projected minimum cash plunges into danger zone on Day 8.',
      badge: 'RISK: HIGH',
      badgeColor: 'text-rose-400 bg-rose-950/60 border-rose-800',
    },
    {
      index: 2,
      name: 'Diagnose',
      icon: Search,
      title: 'Root Cause Decomposition',
      desc: '₹80,000 receivable gap coincides with ₹60,000 Apex Metal raw material obligation & non-negotiable ₹55,000 power bill.',
      badge: 'GAP: ₹73,000',
      badgeColor: 'text-amber-400 bg-amber-950/60 border-amber-800',
    },
    {
      index: 3,
      name: 'Decide',
      icon: Zap,
      title: 'EV Calculation & Action Ranking',
      desc: 'Kernel generated 4 candidate actions. "Reschedule Apex Metal by 7 Days" selected as top move with Expected Value (EV) of ₹52,000.',
      badge: 'TOP EV: ₹52,000',
      badgeColor: 'text-indigo-400 bg-indigo-950/60 border-indigo-800',
    },
    {
      index: 4,
      name: 'Validate',
      icon: ShieldCheck,
      title: 'Deterministic Policy Guardrail',
      desc: 'Impact (₹60,000) > ₹50,000 automated threshold. Requires explicit human approval. Verified zero illegal bank movements.',
      badge: 'POLICY: PASSED (NEEDS APPROVAL)',
      badgeColor: 'text-cyan-400 bg-cyan-950/60 border-cyan-800',
    },
    {
      index: 5,
      name: 'Act',
      icon: PlayCircle,
      title: 'Sandbox Action Execution',
      desc: 'Simulating supplier payment deferral by 7 days in sandbox environment (no real money moved).',
      badge: 'SANDBOX SIMULATED',
      badgeColor: 'text-emerald-400 bg-emerald-950/60 border-emerald-800',
    },
    {
      index: 6,
      name: 'Measure',
      icon: TrendingUp,
      title: 'Outcome Measurement & Audit',
      desc: '30-Day minimum cash balance restored from -₹38,000 to +₹1,33,000 (+₹91,000 liquidity buffer). Immutable audit log generated.',
      badge: '+₹91,000 IMPROVEMENT',
      badgeColor: 'text-emerald-300 bg-emerald-900/60 border-emerald-700',
    },
  ];

  const handleTriggerCrisis = async () => {
    setIsExecuting(true);
    try {
      await api.triggerCrisisDemo();
      setCurrentStep(1);
      setIsResolved(false);
      onRefreshData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleApproveAndExecute = async () => {
    setIsExecuting(true);
    try {
      await api.resolveCrisisDemo();
      setCurrentStep(6);
      setIsResolved(true);
      onRefreshData();

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10B981', '#6366F1', '#F59E0B'],
        });
      } catch (e) {
        // ignore
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div
      id="crisis-demo-modal-overlay"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        id="crisis-demo-modal-content"
        className="w-full max-w-4xl bg-[#0a0a0a] border border-[#262626] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#262626] flex items-center justify-between bg-[#111111]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-black font-bold shadow-lg shadow-rose-500/10">
              <Flame className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">One-Click AI Crisis Autopilot Demo</h2>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                  Interactive Simulation
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                End-to-End Closed-Loop: Detect → Diagnose → Decide → Validate → Act → Measure
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-[#141414] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 6-Stage Progress Stepper Bar */}
        <div className="p-5 border-b border-[#262626] bg-[#050505]">
          <div className="grid grid-cols-6 gap-2">
            {steps.map((s) => {
              const Icon = s.icon;
              const isPast = s.index < currentStep;
              const isCurrent = s.index === currentStep;

              return (
                <button
                  key={s.index}
                  onClick={() => setCurrentStep(s.index)}
                  className={`p-2.5 rounded-xl border text-left transition-all relative cursor-pointer ${
                    isCurrent
                      ? 'bg-indigo-950/40 border-indigo-500/80 shadow-md shadow-indigo-500/10'
                      : isPast
                      ? 'bg-[#111111] border-[#262626] text-zinc-300'
                      : 'bg-[#0e0e0e] border-[#1e1e1e] text-zinc-600 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isCurrent
                          ? 'bg-indigo-600 text-white'
                          : isPast
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-[#1a1a1a] text-zinc-400'
                      }`}
                    >
                      {s.index}. {s.name}
                    </span>
                    {isPast ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Icon
                        className={`w-3.5 h-3.5 ${
                          isCurrent ? 'text-indigo-400 animate-bounce' : 'text-zinc-500'
                        }`}
                      />
                    )}
                  </div>
                  <p
                    className={`text-[11px] font-semibold truncate ${
                      isCurrent ? 'text-white' : 'text-zinc-400'
                    }`}
                  >
                    {s.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Step Detail View */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Active Step Content */}
          <div className="p-5 rounded-2xl bg-[#0e0e0e] border border-[#262626] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-sm">
                  {currentStep}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Stage {currentStep}: {steps[currentStep - 1].title}
                  </h3>
                  <p className="text-xs text-zinc-400">{steps[currentStep - 1].desc}</p>
                </div>
              </div>
              <span
                className={`text-xs px-2.5 py-1 rounded-full border font-mono font-semibold ${
                  steps[currentStep - 1].badgeColor
                }`}
              >
                {steps[currentStep - 1].badge}
              </span>
            </div>

            {/* Stage-Specific Visual Cards */}
            {currentStep === 1 && (
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-900/40">
                  <span className="text-[11px] text-rose-300 font-medium">Customer Payment Delayed</span>
                  <p className="text-lg font-bold text-white mt-1">₹80,000</p>
                  <p className="text-[10px] text-rose-400">Delta Precision (INV-1024)</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626]">
                  <span className="text-[11px] text-zinc-400 font-medium">Projected 30D Min Cash</span>
                  <p className="text-lg font-bold text-rose-400 mt-1">-₹38,000</p>
                  <p className="text-[10px] text-zinc-500">Dips below ₹1.00L safety floor</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#111111] border border-[#262626]">
                  <span className="text-[11px] text-zinc-400 font-medium">Predicted Crisis Window</span>
                  <p className="text-lg font-bold text-orange-400 mt-1">In 8 Days</p>
                  <p className="text-[10px] text-zinc-500">Aug 31 – Sep 02</p>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-2 pt-2 text-xs">
                <div className="p-3 rounded-xl bg-[#111111] border border-[#262626] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                    <span className="text-zinc-300">Receivable Inflow Deficit (Delta Precision & ABC)</span>
                  </div>
                  <span className="font-mono font-bold text-rose-400">-₹1,28,500</span>
                </div>
                <div className="p-3 rounded-xl bg-[#111111] border border-[#262626] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                    <span className="text-zinc-300">Raw Material Supplier Due on Aug 31 (Apex Metal)</span>
                  </div>
                  <span className="font-mono font-bold text-orange-400">-₹60,000</span>
                </div>
                <div className="p-3 rounded-xl bg-[#111111] border border-[#262626] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                    <span className="text-zinc-300">MSEDCL Electricity Tariff Due on Sep 02 (Non-negotiable)</span>
                  </div>
                  <span className="font-mono font-bold text-rose-400">-₹55,000</span>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-white">
                      Selected Strategy: Reschedule Apex Metal Payment (+7 Days)
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400">EV = ₹52,000</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Deterministic EV Formula: (90% Probability × ₹60,000 Impact) - ₹2,000 Goodwill Cost ={' '}
                  <strong className="text-white">₹52,000 Net EV</strong>. Highest value across all 4 generated
                  candidates.
                </p>
              </div>
            )}

            {currentStep === 4 && (
              <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/30 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-cyan-300 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Deterministic Guardrail Check Passed with Human-in-the-Loop Constraint</span>
                </div>
                <p className="text-zinc-300 leading-relaxed">
                  • Financial threshold check: Action amount ₹60,000 exceeds ₹50,000 automated limit → Flagged for
                  Human Approval.
                  <br />• Money transfer check: Verified zero direct bank disbursement.
                  <br />• Permanent record: Prepared audit trail entry.
                </p>
              </div>
            )}

            {currentStep === 5 && (
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-3 text-center">
                <p className="text-sm font-semibold text-white">
                  Ready to execute in Sandboxed Financial Operations Environment
                </p>
                <p className="text-xs text-zinc-400 max-w-lg mx-auto leading-relaxed">
                  Clicking "Approve & Execute Sandbox Action" simulates the 7-day supplier rescheduling, shifts
                  the cash flow schedule, and recalculates live projections without touching real bank accounts.
                </p>
              </div>
            )}

            {currentStep === 6 && (
              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Sandbox Action Successfully Executed
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/20">
                    CRISIS RESOLVED
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                  <div className="p-2.5 rounded-lg bg-[#111111] border border-[#262626]">
                    <span className="text-[10px] text-zinc-400">Before Min Cash</span>
                    <p className="text-sm font-bold text-rose-400">-₹38,000</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#111111] border border-[#262626]">
                    <span className="text-[10px] text-zinc-400">After Min Cash</span>
                    <p className="text-sm font-bold text-emerald-400">+₹1,33,000</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#111111] border border-[#262626]">
                    <span className="text-[10px] text-zinc-400">Liquidity Buffer</span>
                    <p className="text-sm font-bold text-indigo-400">+₹91,000</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Navigation & CTA Controls */}
        <div className="p-5 border-t border-[#262626] bg-[#0a0a0a] flex items-center justify-between">
          <button
            onClick={handleTriggerCrisis}
            disabled={isExecuting}
            className="px-3.5 py-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] text-zinc-300 text-xs font-medium border border-[#262626] transition-colors cursor-pointer"
          >
            Restart Crisis Scenario
          </button>

          <div className="flex items-center gap-3">
            {currentStep < 5 && (
              <button
                onClick={handleNextStep}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] text-white text-xs font-semibold border border-[#262626] transition-colors cursor-pointer"
              >
                <span>Next Stage ({steps[currentStep]?.name})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {currentStep === 5 && (
              <button
                id="btn-approve-crisis-sandbox"
                onClick={handleApproveAndExecute}
                disabled={isExecuting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isExecuting ? 'Simulating...' : 'Approve & Execute (Sandbox)'}</span>
              </button>
            )}

            {currentStep === 6 && (
              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
              >
                Close & View Live Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
