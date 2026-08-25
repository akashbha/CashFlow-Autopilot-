import React from 'react';
import { 
  AlertTriangle, 
  TrendingDown, 
  TrendingUp, 
  Activity, 
  ShieldAlert, 
  ArrowRight,
  BrainCircuit,
  Zap,
  Wallet,
  Building2,
  CalendarClock
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { DashboardData } from '../api';
import { CandidateAction } from '../types';

interface DashboardPageProps {
  data: DashboardData | null;
  loading: boolean;
  onOpenAnalysis: () => void;
  onOpenEVModal: (action: CandidateAction) => void;
  onExecuteAction: (actionId: string) => void;
  onOpenCrisisDemo: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  data,
  loading,
  onOpenAnalysis,
  onOpenEVModal,
  onExecuteAction,
  onOpenCrisisDemo
}) => {
  if (loading || !data) {
    return (
      <div className="flex-1 p-12 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
        <p className="text-zinc-400 font-mono text-sm">Synthesizing financial data...</p>
      </div>
    );
  }

  const { kpis, aiAlert, topRecommendedAction, forecast, company } = data;
  
  // Format currency
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-indigo-400" />
            {company.name} Overview
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Real-time liquidity monitoring & predictive risk analysis</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-lg bg-[#111111] border border-[#262626] text-xs font-mono text-zinc-300">
            Next 30 Days Projection
          </span>
        </div>
      </div>

      {/* AI Alert Banner (if active) */}
      {aiAlert.isAlertActive && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-950/40 to-[#0a0a0a] border border-rose-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-rose-500/20 rounded-xl">
              <ShieldAlert className="w-6 h-6 text-rose-400" />
            </div>
            <div>
              <h2 className="text-rose-400 font-bold text-lg">{aiAlert.title}</h2>
              <p className="text-zinc-300 text-sm mt-1">
                Projected gap: <span className="font-bold text-rose-300">{formatCurrency(aiAlert.projectedGap)}</span>. 
                Primary cause: {aiAlert.primaryCause}
              </p>
            </div>
          </div>
          <button 
            onClick={onOpenAnalysis}
            className="px-5 py-2.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-xl text-sm font-bold border border-rose-500/30 transition-all flex items-center gap-2 whitespace-nowrap"
          >
            <BrainCircuit className="w-4 h-4" />
            Deep-Dive Analysis
          </button>
        </div>
      )}

      {/* Top KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1 */}
        <div className="p-5 bg-[#111111] rounded-2xl border border-[#262626] hover:border-indigo-500/30 transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Wallet className="w-12 h-12 text-indigo-400" />
          </div>
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Current Available Cash</h3>
          <p className="text-3xl font-bold font-mono text-white mt-2">{formatCurrency(kpis.availableCash)}</p>
          <div className="flex items-center gap-2 mt-3">
            <span className={`text-xs font-bold flex items-center ${kpis.availableCashChangePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {kpis.availableCashChangePercent >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
              {Math.abs(kpis.availableCashChangePercent)}%
            </span>
            <span className="text-[10px] text-zinc-500">vs last month</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="p-5 bg-[#111111] rounded-2xl border border-[#262626] hover:border-orange-500/30 transition-all">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Projected 30-Day Min</h3>
          <p className={`text-3xl font-bold font-mono mt-2 ${kpis.projected30DayMinCash < kpis.minSafeThreshold ? 'text-orange-400' : 'text-white'}`}>
            {formatCurrency(kpis.projected30DayMinCash)}
          </p>
          <div className="mt-3">
            <div className="w-full bg-[#1a1a1a] rounded-full h-1.5 mb-1.5">
              <div 
                className={`h-1.5 rounded-full ${kpis.projected30DayMinCash < kpis.minSafeThreshold ? 'bg-orange-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, Math.max(0, (kpis.projected30DayMinCash / kpis.minSafeThreshold) * 100))}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-zinc-500">Min Safe Threshold: {formatCurrency(kpis.minSafeThreshold)}</p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="p-5 bg-[#111111] rounded-2xl border border-[#262626] hover:border-emerald-500/30 transition-all">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Outstanding Receivables</h3>
          <p className="text-3xl font-bold font-mono text-white mt-2">{formatCurrency(kpis.totalOutstandingReceivables)}</p>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs font-bold text-rose-400 px-2 py-0.5 bg-rose-500/10 rounded">
              {formatCurrency(kpis.overdueReceivables)} Overdue
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className={`p-5 rounded-2xl border transition-all ${
          kpis.riskLevel === 'CRITICAL' ? 'bg-rose-950/20 border-rose-500/30' :
          kpis.riskLevel === 'HIGH' ? 'bg-orange-950/20 border-orange-500/30' :
          kpis.riskLevel === 'MEDIUM' ? 'bg-yellow-950/20 border-yellow-500/30' :
          'bg-emerald-950/20 border-emerald-500/30'
        }`}>
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            kpis.riskLevel === 'CRITICAL' || kpis.riskLevel === 'HIGH' ? 'text-rose-400' : 'text-emerald-400'
          }`}>Liquidity Risk Level</h3>
          <div className="flex items-end gap-3 mt-2">
            <p className={`text-3xl font-bold font-mono ${
              kpis.riskLevel === 'CRITICAL' || kpis.riskLevel === 'HIGH' ? 'text-rose-500' : 'text-emerald-500'
            }`}>
              {kpis.riskLevel}
            </p>
          </div>
          <p className="text-[11px] mt-3 font-mono opacity-70 flex items-center gap-1">
            <Activity className="w-3 h-3" />
            Updated by AI 2 mins ago
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Section (Spans 2 columns) */}
        <div className="lg:col-span-2 p-6 bg-[#111111] rounded-2xl border border-[#262626]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              30-Day Cash Flow Forecast
            </h3>
            <span className="text-[10px] uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded font-bold border border-indigo-500/20">
              ML Predictive Model
            </span>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast.timeline} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickFormatter={(val) => val.substring(5)} 
                  tickMargin={10}
                />
                <YAxis 
                  stroke="#52525b" 
                  fontSize={10}
                  tickFormatter={(val) => `₹${(val/1000)}k`}
                  width={60}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#262626', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#e5e5e5' }}
                  formatter={(value: number) => [formatCurrency(value), 'Projected Cash']}
                  labelStyle={{ color: '#a1a1aa', marginBottom: '4px' }}
                />
                <ReferenceLine y={kpis.minSafeThreshold} stroke="#f59e0b" strokeDasharray="3 3" strokeOpacity={0.5} label={{ position: 'insideTopLeft', value: 'Min Threshold', fill: '#f59e0b', fontSize: 10 }} />
                
                {/* Dynamically color the area based on risk zone */}
                <Area 
                  type="monotone" 
                  dataKey="projectedCash" 
                  stroke="#6366f1" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorCash)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Panel (Spans 1 column) */}
        <div className="flex flex-col gap-4">
          
          {/* Top Recommended Action */}
          {topRecommendedAction ? (
            <div className="p-6 bg-gradient-to-br from-indigo-950/40 to-[#111111] rounded-2xl border border-indigo-500/30 flex-1 flex flex-col relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Zap className="w-16 h-16 text-indigo-400" />
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                <span className="px-2 py-1 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider rounded border border-indigo-500/30">
                  Top AI Recommendation
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2 leading-tight">
                {topRecommendedAction.title}
              </h3>
              
              <p className="text-sm text-zinc-400 mb-6 flex-1">
                {topRecommendedAction.description}
              </p>
              
              <div className="bg-[#050505]/50 rounded-xl p-4 mb-6 border border-indigo-500/10">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-zinc-400">Est. Liquidity Impact</span>
                  <span className="text-sm font-bold font-mono text-emerald-400">+{formatCurrency(topRecommendedAction.financialImpact)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-zinc-400">Success Probability</span>
                  <span className="text-sm font-bold font-mono text-white">{topRecommendedAction.successProbability}%</span>
                </div>
              </div>
              
              <div className="flex gap-3 mt-auto">
                <button 
                  onClick={() => onExecuteAction(topRecommendedAction.id)}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-900/20"
                >
                  Execute 
                </button>
                <button 
                  onClick={() => onOpenEVModal(topRecommendedAction)}
                  className="px-4 py-3 bg-[#1a1a1a] hover:bg-[#242424] text-indigo-400 rounded-xl border border-[#2e2e2e] transition-all"
                  title="Analyze Expected Value"
                >
                  <Activity className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 bg-[#111111] rounded-2xl border border-[#262626] flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
                <ShieldAlert className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-lg font-bold text-white">No Urgent Actions</h3>
              <p className="text-sm text-zinc-400 mt-2">Cash flow is healthy. AI is monitoring in the background.</p>
            </div>
          )}
          
          {/* Recent Activity Mini-feed */}
          <div className="p-5 bg-[#111111] rounded-2xl border border-[#262626] flex-1 max-h-[200px] overflow-hidden flex flex-col">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-zinc-400" />
              Recent Transactions
            </h3>
            <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
              {data.recentTransactions.slice(0, 3).map(tx => (
                <div key={tx.id} className="flex justify-between items-center pb-3 border-b border-[#262626] last:border-0 last:pb-0">
                  <div>
                    <p className="text-xs font-bold text-zinc-200 truncate max-w-[150px]">{tx.entityName}</p>
                    <p className="text-[10px] text-zinc-500">{tx.date}</p>
                  </div>
                  <span className={`font-mono text-xs font-bold ${tx.type === 'INFLOW' ? 'text-emerald-400' : 'text-white'}`}>
                    {tx.type === 'INFLOW' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
            <button className="w-full text-center mt-3 text-xs text-indigo-400 font-bold hover:text-indigo-300">
              View All Activity →
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
