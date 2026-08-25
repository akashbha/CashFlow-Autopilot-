import React, { useState, useEffect } from 'react';
import { ShieldCheck, Filter, ShieldAlert, CheckCircle2, Clock, User, Sparkles } from 'lucide-react';
import { api } from '../api';
import { AuditLogEntry } from '../types';

export const AuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');

  useEffect(() => {
    setLoading(true);
    api
      .getAuditLogs(severityFilter)
      .then(setLogs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [severityFilter]);

  return (
    <div id="audit-page-container" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Immutable AI Audit & Governance Trail</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Tamper-Evident Ledger
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Complete compliance logging of every risk detection, EV ranking, policy check, and human approval
          </p>
        </div>

        {/* Severity Filter */}
        <div className="flex items-center gap-1 bg-[#141414] p-1 rounded-xl border border-[#262626] self-start sm:self-auto">
          {['ALL', 'CRITICAL', 'WARNING', 'SUCCESS', 'INFO'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                severityFilter === sev
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      {loading ? (
        <div className="p-12 flex justify-center">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#0a0a0a]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111111] text-zinc-400 uppercase font-mono text-[10px] border-b border-[#262626]">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Event Type</th>
                <th className="p-3.5">Severity</th>
                <th className="p-3.5">AI Decision & Context</th>
                <th className="p-3.5">Action Executed</th>
                <th className="p-3.5">Policy Status</th>
                <th className="p-3.5">Approval State</th>
                <th className="p-3.5 text-right">Simulated Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626] font-mono">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#141414] transition-colors">
                  <td className="p-3.5 text-zinc-400 text-[11px] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="p-3.5 font-bold text-white text-[11px]">{log.eventType}</td>
                  <td className="p-3.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        log.severity === 'CRITICAL'
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          : log.severity === 'WARNING'
                          ? 'bg-orange-500/15 text-orange-300 border border-orange-500/20'
                          : log.severity === 'SUCCESS'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                          : 'bg-[#1a1a1a] text-zinc-400 border border-[#262626]'
                      }`}
                    >
                      {log.severity}
                    </span>
                  </td>
                  <td className="p-3.5 font-sans text-zinc-300 max-w-xs text-[11px] leading-relaxed">
                    {log.aiDecisionSummary}
                  </td>
                  <td className="p-3.5 font-sans text-zinc-200 font-medium text-[11px]">
                    {log.actionTaken}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        log.policyResult === 'PASSED'
                          ? 'text-emerald-400 bg-emerald-500/10'
                          : log.policyResult === 'REQUIRES_APPROVAL'
                          ? 'text-orange-400 bg-orange-500/10'
                          : 'text-rose-400 bg-rose-500/10'
                      }`}
                    >
                      {log.policyResult}
                    </span>
                  </td>
                  <td className="p-3.5 text-zinc-400 text-[11px] font-sans">
                    <span className="text-zinc-300">{log.approvalState}</span>
                    <p className="text-[10px] text-zinc-500">by {log.actor}</p>
                  </td>
                  <td className="p-3.5 text-right font-bold text-emerald-400 text-[11px]">
                    {log.financialImpactSimulated}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
