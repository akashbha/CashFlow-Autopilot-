import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Cpu,
  TrendingUp,
  AlertCircle,
  ShieldCheck,
  Layers,
  BarChart3,
  Users,
  Zap,
} from 'lucide-react';
import { api } from '../api';

export const InsightsPage: React.FC = () => {
  const [insightsData, setInsightsData] = useState<{
    cashFlowHealth: { score: number; status: string; summary: string };
    keyInsights: { id: string; title: string; description: string; impact: string; actionText: string }[];
    mlModelMetrics: {
      modelName: string;
      algorithm: string;
      datasetType: string;
      sampleCount: number;
      precision: number;
      recall: number;
      f1Score: number;
      rocAuc: number;
      features: { name: string; importance: number; description: string }[];
      confusionMatrix: { truePositive: number; falsePositive: number; trueNegative: number; falseNegative: number };
      lastTrainedAt: string;
    };
    expenseAnomalies: {
      id: string;
      category: string;
      currentPeriodAmount: number;
      previousPeriodAmount: number;
      percentageChange: number;
      isAnomaly: boolean;
      severity: string;
      explanation: string;
    }[];
    customerCohorts: {
      cohort: string;
      customerCount: number;
      avgDelayDays: number;
      defaultProbability: number;
      totalOutstanding: number;
      recommendedPolicy: string;
    }[];
  } | null>(null);

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    api
      .getInsights()
      .then(setInsightsData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !insightsData) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-zinc-400">Evaluating predictive ML models & anomaly algorithms...</p>
      </div>
    );
  }

  const { mlModelMetrics, expenseAnomalies, customerCohorts } = insightsData;

  return (
    <div id="insights-page-container" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">AI Insights & ML Model Analytics</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {mlModelMetrics.datasetType}
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Ensemble Gradient Boosted Trees for payment delay forecasting & statistical expense anomaly detection
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111111] border border-[#262626] text-xs text-zinc-300">
          <Cpu className="w-4 h-4 text-indigo-400" />
          <span>Model: {mlModelMetrics.modelName}</span>
        </div>
      </div>

      {/* 1. ML Model Performance Metric Quad */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400 font-medium">Precision (Late vs On-time)</span>
          <p className="text-2xl font-bold font-mono text-emerald-400">
            {(mlModelMetrics.precision * 100).toFixed(1)}%
          </p>
          <p className="text-[10px] text-zinc-500">Low false positive rate</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400 font-medium">Recall (Delay Detection)</span>
          <p className="text-2xl font-bold font-mono text-indigo-300">
            {(mlModelMetrics.recall * 100).toFixed(1)}%
          </p>
          <p className="text-[10px] text-zinc-500">Catches 88.7% of delinquent invoices</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400 font-medium">F1-Score</span>
          <p className="text-2xl font-bold font-mono text-white">
            {(mlModelMetrics.f1Score * 100).toFixed(1)}%
          </p>
          <p className="text-[10px] text-zinc-500">Harmonic balance</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400 font-medium">ROC-AUC Score</span>
          <p className="text-2xl font-bold font-mono text-indigo-400">
            {mlModelMetrics.rocAuc.toFixed(3)}
          </p>
          <p className="text-[10px] text-zinc-500">High discrimination power</p>
        </div>
      </div>

      {/* 2. Feature Importance & Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Feature Importance (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              Feature Importance Weights
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono">XGBoost Gain Weights</span>
          </div>

          <div className="space-y-3">
            {mlModelMetrics.features.map((feat) => (
              <div key={feat.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300 font-medium font-mono">{feat.name}</span>
                  <span className="font-mono text-indigo-400 font-bold">
                    {(feat.importance * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-[#141414] h-2 rounded-full overflow-hidden border border-[#262626]">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all"
                    style={{ width: `${feat.importance * 100}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-zinc-500">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Confusion Matrix (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            Confusion Matrix (Validation Set)
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-center">
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">True Positive (Delayed)</span>
              <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
                {mlModelMetrics.confusionMatrix.truePositive}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 text-center">
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">False Positive (False Alarm)</span>
              <p className="text-xl font-bold font-mono text-rose-400 mt-1">
                {mlModelMetrics.confusionMatrix.falsePositive}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 text-center">
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">False Negative (Missed Delay)</span>
              <p className="text-xl font-bold font-mono text-rose-400 mt-1">
                {mlModelMetrics.confusionMatrix.falseNegative}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-center">
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">True Negative (On-Time)</span>
              <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
                {mlModelMetrics.confusionMatrix.trueNegative}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-zinc-400">
            Trained on {mlModelMetrics.sampleCount} synthetic Indian SME manufacturing invoices.
          </p>
        </div>
      </div>

      {/* 3. Expense Anomaly Detection Table */}
      <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-orange-400" />
            Statistical Expense Anomaly Detection
          </h3>
          <span className="text-[10px] text-zinc-500 font-mono">Monthly vs Rolling Baseline</span>
        </div>

        <div className="space-y-3">
          {expenseAnomalies.map((anom) => (
            <div
              key={anom.id}
              className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                anom.isAnomaly
                  ? 'bg-orange-950/15 border-orange-500/40'
                  : 'bg-[#111111] border-[#262626]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{anom.category}</span>
                  {anom.isAnomaly && (
                    <span className="text-[10px] font-mono font-bold bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded border border-orange-500/30">
                      +{anom.percentageChange}% ANOMALY
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-300">{anom.explanation}</p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs text-zinc-400">Current Period: </span>
                <span className="text-sm font-bold font-mono text-white">
                  ₹{anom.currentPeriodAmount.toLocaleString('en-IN')}
                </span>
                <p className="text-[10px] text-zinc-500">
                  Prev: ₹{anom.previousPeriodAmount.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Customer Cohort Risk Breakdown */}
      <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Customer Portfolio Risk Cohorts
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {customerCohorts.map((cohort, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#111111] border border-[#262626] space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-white">{cohort.cohort}</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-[#0a0a0a] border border-[#262626]">
                    <span className="text-[10px] text-zinc-400">Avg Delay</span>
                    <p className="text-sm font-bold font-mono text-orange-400">
                      {cohort.avgDelayDays} Days
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-[#0a0a0a] border border-[#262626]">
                    <span className="text-[10px] text-zinc-400">Default Prob</span>
                    <p className="text-sm font-bold font-mono text-rose-400">
                      {Math.round(cohort.defaultProbability * 100)}%
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#262626] text-[11px] text-zinc-400">
                <span className="text-indigo-400 font-semibold">Policy: </span>
                {cohort.recommendedPolicy}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
