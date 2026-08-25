import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  SlidersHorizontal,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Zap,
  TrendingDown,
  ShieldAlert,
  Layers,
} from 'lucide-react';
import { api } from '../api';
import { SimulationParams, SimulationResult } from '../types';

export const SimulatorPage: React.FC = () => {
  const [params, setParams] = useState<SimulationParams>({
    customerPaymentDelayDays: 0,
    revenueChangePercent: 0,
    expenseIncreasePercent: 0,
    supplierPaymentDelayDays: 0,
    unexpectedExpense: 0,
  });

  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchSimulation = (newParams: SimulationParams) => {
    setLoading(true);
    api
      .runSimulation(newParams)
      .then(setResult)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSimulation(params);
  }, []);

  const handleParamChange = (field: keyof SimulationParams, value: number) => {
    const next = { ...params, [field]: value };
    setParams(next);
    fetchSimulation(next);
  };

  const handleReset = () => {
    const clean: SimulationParams = {
      customerPaymentDelayDays: 0,
      revenueChangePercent: 0,
      expenseIncreasePercent: 0,
      supplierPaymentDelayDays: 0,
      unexpectedExpense: 0,
    };
    setParams(clean);
    fetchSimulation(clean);
  };

  const applyPreset = (presetParams: Partial<SimulationParams>) => {
    const next = { ...params, ...presetParams };
    setParams(next);
    fetchSimulation(next);
  };

  const chartData = result?.comparisonTimeline.map((pt) => ({
    date: pt.date.slice(5),
    baseline: pt.baselineCash,
    simulated: pt.simulatedCash,
    threshold: pt.threshold,
  }));

  return (
    <div id="simulator-page-container" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Interactive What-If Scenario Simulator</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Deterministic Stress Testing
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Simulate macroeconomic shocks, delayed receivables, and supplier negotiation impacts on future liquidity
          </p>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#111111] border border-[#262626] hover:border-[#383838] text-xs font-semibold text-zinc-300 hover:text-white transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Baseline</span>
        </button>
      </div>

      {/* Scenario Presets Bar */}
      <div className="p-3.5 rounded-2xl bg-[#0a0a0a] border border-[#262626] flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[11px] font-semibold text-zinc-400 uppercase font-mono mr-1">
          Stress Presets:
        </span>
        <button
          onClick={() =>
            applyPreset({
              customerPaymentDelayDays: 14,
              revenueChangePercent: -10,
              expenseIncreasePercent: 0,
              unexpectedExpense: 0,
            })
          }
          className="px-3 py-1 rounded-lg bg-[#141414] border border-[#262626] hover:border-indigo-500 text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          Severe Late Payments (+14d Delay)
        </button>
        <button
          onClick={() =>
            applyPreset({
              customerPaymentDelayDays: 0,
              revenueChangePercent: -20,
              expenseIncreasePercent: 0,
              unexpectedExpense: 0,
            })
          }
          className="px-3 py-1 rounded-lg bg-[#141414] border border-[#262626] hover:border-rose-500 text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          Revenue Contraction (-20%)
        </button>
        <button
          onClick={() =>
            applyPreset({
              customerPaymentDelayDays: 7,
              revenueChangePercent: 0,
              expenseIncreasePercent: 15,
              unexpectedExpense: 50000,
            })
          }
          className="px-3 py-1 rounded-lg bg-[#141414] border border-[#262626] hover:border-orange-500 text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          Raw Material Inflation (+15% Exp + ₹50k Shock)
        </button>
      </div>

      {/* Main Grid: Sliders on Left, Live Chart & AI Impact on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 5 Interactive Sliders (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" />
              Adjust Stress Parameters
            </h3>

            {/* Slider 1: Customer Payment Delay */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300 font-medium">Customer Payment Delay</span>
                <span className="font-mono font-bold text-orange-400">
                  +{params.customerPaymentDelayDays} Days
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={params.customerPaymentDelayDays}
                onChange={(e) => handleParamChange('customerPaymentDelayDays', Number(e.target.value))}
                className="w-full h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>0d (On-time)</span>
                <span>+15d</span>
                <span>+30d (Extreme)</span>
              </div>
            </div>

            {/* Slider 2: Monthly Revenue Change */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300 font-medium">Monthly Revenue Change</span>
                <span
                  className={`font-mono font-bold ${
                    params.revenueChangePercent < 0
                      ? 'text-rose-400'
                      : params.revenueChangePercent > 0
                      ? 'text-emerald-400'
                      : 'text-zinc-400'
                  }`}
                >
                  {params.revenueChangePercent > 0 ? `+${params.revenueChangePercent}%` : `${params.revenueChangePercent}%`}
                </span>
              </div>
              <input
                type="range"
                min="-30"
                max="30"
                step="5"
                value={params.revenueChangePercent}
                onChange={(e) => handleParamChange('revenueChangePercent', Number(e.target.value))}
                className="w-full h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>-30%</span>
                <span>0% Baseline</span>
                <span>+30%</span>
              </div>
            </div>

            {/* Slider 3: Operating Expense Increase */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300 font-medium">Operating Expense Increase</span>
                <span className="font-mono font-bold text-rose-400">
                  +{params.expenseIncreasePercent}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="5"
                value={params.expenseIncreasePercent}
                onChange={(e) => handleParamChange('expenseIncreasePercent', Number(e.target.value))}
                className="w-full h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>0%</span>
                <span>+15%</span>
                <span>+30%</span>
              </div>
            </div>

            {/* Slider 4: Supplier Payment Delay (Mitigation) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300 font-medium">Supplier Payment Delay (Mitigation)</span>
                <span className="font-mono font-bold text-emerald-400">
                  +{params.supplierPaymentDelayDays} Days
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={params.supplierPaymentDelayDays}
                onChange={(e) => handleParamChange('supplierPaymentDelayDays', Number(e.target.value))}
                className="w-full h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>0d (Immediate)</span>
                <span>+15d</span>
                <span>+30d</span>
              </div>
            </div>

            {/* Slider 5: Unexpected One-Time Expense */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300 font-medium">Unexpected One-Time Expense</span>
                <span className="font-mono font-bold text-orange-400">
                  ₹{params.unexpectedExpense.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="300000"
                step="25000"
                value={params.unexpectedExpense}
                onChange={(e) => handleParamChange('unexpectedExpense', Number(e.target.value))}
                className="w-full h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>₹0</span>
                <span>₹1.50L</span>
                <span>₹3.00L</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Comparative Chart & AI Mitigation (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Comparison KPI Row */}
          {result && (
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#111111] border border-[#262626]">
                <span className="text-[10px] text-zinc-400 uppercase font-semibold">Simulated Min Cash</span>
                <p
                  className={`text-lg font-bold font-mono mt-1 ${
                    result.simulatedMinCash < 100000 ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  ₹{result.simulatedMinCash.toLocaleString('en-IN')}
                </p>
                <p className="text-[10px] text-zinc-500">
                  Baseline: ₹{result.baselineMinCash.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#111111] border border-[#262626]">
                <span className="text-[10px] text-zinc-400 uppercase font-semibold">Projected Cash Gap</span>
                <p className="text-lg font-bold font-mono text-rose-400 mt-1">
                  ₹{result.simulatedGap.toLocaleString('en-IN')}
                </p>
                <p className="text-[10px] text-zinc-500">Below ₹1.00L safety floor</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#111111] border border-[#262626]">
                <span className="text-[10px] text-zinc-400 uppercase font-semibold">Emergency Buffer</span>
                <p className="text-lg font-bold font-mono text-orange-400 mt-1">
                  ₹{result.emergencyFundingRequired.toLocaleString('en-IN')}
                </p>
                <p className="text-[10px] text-zinc-500">Required credit facility</p>
              </div>
            </div>
          )}

          {/* Recharts Dual Comparison Line Chart */}
          <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Trajectory Comparison: Baseline vs Simulated Shock
              </h4>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1 text-zinc-400">
                  <span className="w-2.5 h-0.5 bg-zinc-500 inline-block"></span> Baseline
                </span>
                <span className="flex items-center gap-1 text-indigo-400 font-semibold">
                  <span className="w-2.5 h-0.5 bg-indigo-500 inline-block"></span> Simulated Scenario
                </span>
              </div>
            </div>

            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="p-3 rounded-xl bg-[#111111] border border-[#262626] shadow-xl text-xs space-y-1 font-mono">
                            <div className="font-bold text-white font-sans">{d.date}</div>
                            <div className="text-zinc-400">
                              Baseline: ₹{d.baseline.toLocaleString('en-IN')}
                            </div>
                            <div className="text-indigo-400 font-bold">
                              Simulated: ₹{d.simulated.toLocaleString('en-IN')}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine
                    y={100000}
                    stroke="#F43F5E"
                    strokeDasharray="4 4"
                    label={{ value: 'Safety Floor', fill: '#F43F5E', fontSize: 10 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="baseline"
                    stroke="#71717a"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="simulated"
                    stroke="#6366F1"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Mitigation Recommendation Card */}
          {result && (
            <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/40 space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  AI Dynamic Scenario Mitigation
                </h4>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                {result.aiMitigationRecommendation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
