import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar,
} from 'lucide-react';
import { api } from '../api';
import { Transaction } from '../types';

export const TransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setLoading(true);
    api
      .getTransactions(categoryFilter, typeFilter, 500)
      .then(setTransactions)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [categoryFilter, typeFilter]);

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.entityName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const categories = [
    'ALL',
    'Customer Payment',
    'Raw Materials',
    'Payroll & Salaries',
    'Electricity & Power',
    'Rent & Facilities',
    'Logistics & Transport',
    'GST & Taxes',
  ];

  return (
    <div id="transactions-page-container" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Ledger & Historical Transactions</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              2,000 Records
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Historical bank feeds, GST invoices, vendor payouts, and automated reconciliation audit log
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Exporting 2,000 reconciled ledger records to CSV (Simulated)')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#111111] border border-[#262626] hover:border-[#383838] text-xs font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-[#0a0a0a] border border-[#262626] flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search description, reference, vendor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#141414] border border-[#262626] rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Type Filter */}
          <div className="flex items-center gap-1 bg-[#141414] p-1 rounded-xl border border-[#262626]">
            {['ALL', 'INFLOW', 'OUTFLOW'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  typeFilter === t
                    ? 'bg-indigo-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#141414] border border-[#262626] text-xs text-zinc-300 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Transaction Table */}
      {loading ? (
        <div className="p-12 flex justify-center">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#0a0a0a]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111111] text-zinc-400 uppercase font-mono text-[10px] border-b border-[#262626]">
              <tr>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Description & Entity</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Payment Mode</th>
                <th className="p-3.5">Reference #</th>
                <th className="p-3.5 text-right">Amount</th>
                <th className="p-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626] font-mono">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#141414] transition-colors">
                  <td className="p-3.5 text-zinc-400 font-sans">{tx.date}</td>
                  <td className="p-3.5 font-sans">
                    <p className="font-semibold text-white">{tx.description}</p>
                    <p className="text-[11px] text-zinc-400">{tx.entityName}</p>
                  </td>
                  <td className="p-3.5 font-sans">
                    <span className="text-[11px] text-zinc-300 bg-[#141414] px-2 py-0.5 rounded border border-[#262626]">
                      {tx.category}
                    </span>
                  </td>
                  <td className="p-3.5 text-zinc-400 font-sans">{tx.paymentMode}</td>
                  <td className="p-3.5 text-zinc-500 text-[11px]">{tx.referenceNumber}</td>
                  <td
                    className={`p-3.5 text-right font-bold ${
                      tx.type === 'INFLOW' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.type === 'INFLOW' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="p-3.5 text-center font-sans">
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                      {tx.status}
                    </span>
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
