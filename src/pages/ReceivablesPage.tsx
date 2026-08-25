import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Search,
  Filter,
  UserCheck,
  AlertTriangle,
  Send,
  Sparkles,
  ChevronRight,
  TrendingDown,
} from 'lucide-react';
import { api } from '../api';
import { Invoice, Customer } from '../types';
import { CustomerDetailDrawer } from '../components/CustomerDetailDrawer';

export const ReceivablesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'invoices' | 'customers'>('invoices');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getInvoices(), api.getCustomers()])
      .then(([invs, custs]) => {
        setInvoices(invs);
        setCustomers(custs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleOpenCustomer = (customerNameOrId: string) => {
    const cust =
      customers.find((c) => c.id === customerNameOrId || c.name === customerNameOrId) ||
      customers[0];
    setSelectedCustomer(cust);
    setIsDrawerOpen(true);
  };

  const filteredInvoices = invoices.filter((inv) => {
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalOutstanding = invoices
    .filter((i) => i.status !== 'paid')
    .reduce((sum, i) => sum + (i.amount - i.paidAmount), 0);

  const totalOverdue = invoices
    .filter((i) => i.status === 'overdue')
    .reduce((sum, i) => sum + (i.amount - i.paidAmount), 0);

  return (
    <div id="receivables-page-container" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Receivables & Customer Portfolio</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              ML Delay Risk Scoring
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Predictive tracking of customer payment velocity, overdue balances, and automated collection workflows
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-[#111111] p-1 rounded-xl border border-[#262626] self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('invoices')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'invoices'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Invoices ({invoices.length})
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'customers'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Customer Accounts ({customers.length})
          </button>
        </div>
      </div>

      {/* Top Receivables Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400 font-medium">Total Outstanding Receivables</span>
          <p className="text-2xl font-bold font-mono text-white tracking-tight">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-zinc-500">Across 30 active customer invoices</p>
        </div>

        <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-rose-300 font-medium">Overdue Past Grace Period</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
              HIGH RISK
            </span>
          </div>
          <p className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            ₹{totalOverdue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-rose-400/80">Primary driver of the 8-day cash gap</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-[#262626] space-y-1">
          <span className="text-xs text-zinc-400 font-medium">Average SME Collection Cycle (DSO)</span>
          <p className="text-2xl font-bold font-mono text-indigo-300 tracking-tight">34.2 Days</p>
          <p className="text-[11px] text-zinc-500">Benchmark for Pune Auto Cluster: 45 Days</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-[#0a0a0a] border border-[#262626] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search invoice or customer name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#141414] border border-[#262626] rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {activeTab === 'invoices' && (
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {['all', 'overdue', 'pending', 'paid'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#141414] text-zinc-400 hover:text-white border border-[#262626]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Table View */}
      {loading ? (
        <div className="p-12 flex justify-center">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : activeTab === 'invoices' ? (
        <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#0a0a0a]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111111] text-zinc-400 uppercase font-mono text-[10px] border-b border-[#262626]">
              <tr>
                <th className="p-3.5">Invoice #</th>
                <th className="p-3.5">Customer Name</th>
                <th className="p-3.5 text-right">Amount</th>
                <th className="p-3.5">Due Date</th>
                <th className="p-3.5 text-center">Days Overdue</th>
                <th className="p-3.5 text-center">ML Pay Probability</th>
                <th className="p-3.5 text-center">Risk Level</th>
                <th className="p-3.5">AI Recommended Action</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626] font-mono">
              {filteredInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  onClick={() => handleOpenCustomer(inv.customerName)}
                  className={`hover:bg-[#141414] cursor-pointer transition-colors ${
                    inv.status === 'overdue' ? 'bg-rose-950/15' : ''
                  }`}
                >
                  <td className="p-3.5 font-bold text-white">{inv.invoiceNumber}</td>
                  <td className="p-3.5 font-sans font-medium text-zinc-200">{inv.customerName}</td>
                  <td className="p-3.5 text-right font-bold text-white">
                    ₹{inv.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="p-3.5 text-zinc-400">{inv.dueDate}</td>
                  <td className="p-3.5 text-center">
                    {inv.daysOverdue > 0 ? (
                      <span className="text-rose-400 font-bold bg-rose-500/20 px-2 py-0.5 rounded">
                        +{inv.daysOverdue}d Late
                      </span>
                    ) : (
                      <span className="text-zinc-500">On-Time</span>
                    )}
                  </td>
                  <td className="p-3.5 text-center">
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        inv.paymentProbability >= 0.85
                          ? 'text-emerald-400 bg-emerald-500/10'
                          : inv.paymentProbability >= 0.7
                          ? 'text-orange-400 bg-orange-500/10'
                          : 'text-rose-400 bg-rose-500/10'
                      }`}
                    >
                      {Math.round(inv.paymentProbability * 100)}%
                    </span>
                  </td>
                  <td className="p-3.5 text-center font-sans">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                        inv.riskLevel === 'HIGH'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : inv.riskLevel === 'MEDIUM'
                          ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {inv.riskLevel}
                    </span>
                  </td>
                  <td className="p-3.5 font-sans text-zinc-300 truncate max-w-xs">
                    {inv.recommendedAction}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenCustomer(inv.customerName);
                      }}
                      className="px-3 py-1 rounded-lg bg-[#1a1a1a] hover:bg-[#242424] text-indigo-400 text-xs font-semibold border border-[#2e2e2e] transition-colors cursor-pointer"
                    >
                      Remind
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Customer Accounts View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map((cust) => (
            <div
              key={cust.id}
              onClick={() => {
                setSelectedCustomer(cust);
                setIsDrawerOpen(true);
              }}
              className="p-5 rounded-2xl bg-[#111111] border border-[#262626] hover:border-indigo-500/50 cursor-pointer transition-all space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white tracking-tight">{cust.name}</h4>
                  <p className="text-xs text-zinc-400">{cust.segment}</p>
                </div>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded font-mono ${
                    cust.reliability === 'reliable'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : cust.reliability === 'moderate'
                      ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {cust.reliability.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="p-2.5 rounded-xl bg-[#0a0a0a] border border-[#262626]">
                  <span className="text-[10px] text-zinc-400">Outstanding</span>
                  <p className="text-sm font-bold font-mono text-white">
                    ₹{cust.outstandingBalance.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0a0a0a] border border-[#262626]">
                  <span className="text-[10px] text-zinc-400">Avg Delay</span>
                  <p className="text-sm font-bold font-mono text-orange-400">{cust.avgPaymentDelayDays} Days</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#262626] flex items-center justify-between text-xs text-zinc-400">
                <span>{cust.contactPerson}</span>
                <span className="text-indigo-400 flex items-center gap-0.5">
                  View Profile <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Customer Detail Drawer */}
      <CustomerDetailDrawer
        customer={selectedCustomer}
        invoices={invoices.filter((i) => i.customerName === selectedCustomer?.name)}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  );
};
