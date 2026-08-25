import React, { useState, useEffect } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Calendar,
  Layers,
  Filter,
} from 'lucide-react';
import { api } from '../api';
import { ForecastSummary } from '../types';

export const ForecastPage: React.FC = () => {
  const [horizon, setHorizon] = useState<number>(30);
  const [forecast, setForecast] = useState<ForecastSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterRiskOnly, setFilterRiskOnly] = useState<boolean>(false);

  useEffect(() => {
    setLoading(true);
    api
      .getForecast(horizon)
      .then(setForecast)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [horizon]);

  if (loading || !forecast) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Recalculating probabilistic cash flow waterfall...</p>
      </div>
    );
  }

  const chartData = forecast.timeline.map((point) => ({
    date: point.date.slice(5),
    fullDate: point.date,
    dayName: point.dayName,
    cashBalance: point.projectedCash,
    inflow: point.expectedInflow,
    outflow: point.expectedOutflow,
    netFlow: point.netDailyFlow,
    isRisk: point.isRiskZone,
    events: point.keyEvents,
  }));

  const filteredTimeline = filterRiskOnly
    ? forecast.timeline.filter((p) => p.isRiskZone)
    : forecast.timeline;

  return (
    <div id="forecast-page-container" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Cash Flow Forecast Deep-Dive</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Probabilistic Liquidity Engine
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Simulated daily cash positions factoring ML receivable payment probabilities and fixed obligations
          </p>
        </div>

        {/* Horizon Picker */}
        <div className="flex items-center gap-1 bg-[#111111] p-1 rounded-xl border border-[#262626] self-start md:self-auto">
          {[7, 30, 60, 90].map((d) => (
            <button
              key={d}
              onClick={() => setHorizon(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                horizon === d
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {d} Days View
            </button>
          ))}
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400">Current Cash</span>
          <p className="text-xl font-bold font-mono text-white">
            ₹{forecast.currentCash.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-zinc-500">Day 0 Starting Position</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400">Projected {horizon}D Min Cash</span>
          <p
            className={`text-xl font-bold font-mono ${
              forecast.projected30DayMinCash < 100000 ? 'text-rose-400' : 'text-white'
            }`}
          >
            ₹{forecast.projected30DayMinCash.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-zinc-500">Reaches low in {forecast.daysToMinCash} days</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400">Expected Inflows</span>
          <p className="text-xl font-bold font-mono text-emerald-400">
            +₹{forecast.totalExpectedInflow30D.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-zinc-500">ML Weighted Probability</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400">Expected Outflows</span>
          <p className="text-xl font-bold font-mono text-rose-400">
            -₹{forecast.totalExpectedOutflow30D.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-zinc-500">Committed Disbursements</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400">Risk Assessment</span>
          <p
            className={`text-xl font-bold font-mono ${
              forecast.riskLevel === 'HIGH' || forecast.riskLevel === 'CRITICAL'
                ? 'text-rose-400'
                : 'text-emerald-400'
            }`}
          >
            {forecast.riskLevel}
          </p>
          <p className="text-[10px] text-zinc-500">
            {forecast.gapPredictedInDays ? `Gap in ${forecast.gapPredictedInDays}d` : 'Stable Reserve'}
          </p>
        </div>
      </div>

      {/* Composed Waterfall & Cash Balance Chart */}
      <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Daily Inflow / Outflow Waterfall & Projected Balance Curve
          </h3>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-indigo-400 font-medium">
              <span className="w-3 h-0.5 bg-indigo-500 inline-block"></span> Projected Cash Balance
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-2.5 h-2.5 bg-emerald-500/60 inline-block rounded-sm"></span> Expected Inflows
            </span>
            <span className="flex items-center gap-1.5 text-rose-400 font-medium">
              <span className="w-2.5 h-2.5 bg-rose-500/60 inline-block rounded-sm"></span> Expected Outflows
            </span>
          </div>
        </div>

        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
              <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis
                yAxisId="left"
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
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
                      <div className="p-3 rounded-xl bg-[#111111] border border-[#262626] shadow-xl text-xs space-y-1.5">
                        <div className="font-semibold text-white border-b border-[#262626] pb-1">
                          {d.fullDate} ({d.dayName})
                        </div>
                        <div className="font-mono text-[11px] space-y-0.5">
                          <div className="text-indigo-300">
                            Cash Balance: <strong>₹{d.cashBalance.toLocaleString('en-IN')}</strong>
                          </div>
                          <div className="text-emerald-400">
                            Inflow: +₹{d.inflow.toLocaleString('en-IN')}
                          </div>
                          <div className="text-rose-400">
                            Outflow: -₹{d.outflow.toLocaleString('en-IN')}
                          </div>
                          <div className="text-zinc-400">
                            Net Flow: ₹{d.netFlow.toLocaleString('en-IN')}
                          </div>
                        </div>
                        {d.events.length > 0 && (
                          <div className="text-[10px] text-zinc-400 pt-1 border-t border-[#262626]">
                            Events: {d.events.join(', ')}
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <ReferenceLine
                yAxisId="left"
                y={100000}
                stroke="#F43F5E"
                strokeDasharray="4 4"
                label={{ value: 'Min Safety Floor (₹1.00L)', fill: '#F43F5E', fontSize: 10 }}
              />
              <Bar yAxisId="right" dataKey="inflow" fill="#10B981" opacity={0.6} radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="outflow" fill="#F43F5E" opacity={0.6} radius={[4, 4, 0, 0]} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="cashBalance"
                stroke="#6366F1"
                strokeWidth={3}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Cash Flow Breakdown Table */}
      <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">Daily Cash Flow Ledger</h3>
            <p className="text-xs text-zinc-400">Granular day-by-day projected liquidity</p>
          </div>
          <button
            onClick={() => setFilterRiskOnly(!filterRiskOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border cursor-pointer ${
              filterRiskOnly
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-[#111111] text-zinc-400 border-[#262626] hover:text-white'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Show Risk Days Only</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#262626]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111111] text-zinc-400 uppercase font-mono text-[10px] border-b border-[#262626]">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Day</th>
                <th className="p-3 text-right">Inflow</th>
                <th className="p-3 text-right">Outflow</th>
                <th className="p-3 text-right">Net Daily</th>
                <th className="p-3 text-right">Projected Balance</th>
                <th className="p-3">Key Scheduled Obligations</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626] font-mono">
              {filteredTimeline.map((p) => (
                <tr
                  key={p.date}
                  className={`hover:bg-[#141414] transition-colors ${
                    p.isRiskZone ? 'bg-rose-950/20' : ''
                  }`}
                >
                  <td className="p-3 text-zinc-200 font-sans font-medium">{p.date}</td>
                  <td className="p-3 text-zinc-400 font-sans">{p.dayName}</td>
                  <td className="p-3 text-right text-emerald-400">
                    {p.expectedInflow > 0 ? `+₹${p.expectedInflow.toLocaleString('en-IN')}` : '-'}
                  </td>
                  <td className="p-3 text-right text-rose-400">
                    {p.expectedOutflow > 0 ? `-₹${p.expectedOutflow.toLocaleString('en-IN')}` : '-'}
                  </td>
                  <td className="p-3 text-right text-zinc-300">
                    {p.netDailyFlow >= 0
                      ? `+₹${p.netDailyFlow.toLocaleString('en-IN')}`
                      : `-₹${Math.abs(p.netDailyFlow).toLocaleString('en-IN')}`}
                  </td>
                  <td
                    className={`p-3 text-right font-bold ${
                      p.projectedCash < 100000 ? 'text-rose-400' : 'text-white'
                    }`}
                  >
                    ₹{p.projectedCash.toLocaleString('en-IN')}
                  </td>
                  <td className="p-3 text-zinc-400 font-sans text-[11px] truncate max-w-xs">
                    {p.keyEvents.length > 0 ? p.keyEvents.join(' • ') : '—'}
                  </td>
                  <td className="p-3 text-center font-sans">
                    {p.isRiskZone ? (
                      <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30">
                        RISK ZONE
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        NORMAL
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
