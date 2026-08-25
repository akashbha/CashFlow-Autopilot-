import React from 'react';
import { Customer, Invoice } from '../types';
import { X } from 'lucide-react';

interface CustomerDetailDrawerProps {
  customer: Customer | null;
  invoices: Invoice[];
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerDetailDrawer: React.FC<CustomerDetailDrawerProps> = ({
  customer,
  invoices,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !customer) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity cursor-pointer"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-[#0a0a0a] border-l border-[#262626] shadow-2xl z-50 overflow-y-auto animate-in slide-in-from-right duration-300">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">{customer.name}</h2>
              <p className="text-sm text-zinc-400">{customer.segment}</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-[#1a1a1a] rounded-full text-zinc-400 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Customer Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-[#111111] rounded-xl border border-[#262626]">
                <p className="text-xs text-zinc-400 mb-1">Outstanding</p>
                <p className="text-lg font-bold font-mono text-white">
                  ₹{customer.outstandingBalance.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-4 bg-[#111111] rounded-xl border border-[#262626]">
                <p className="text-xs text-zinc-400 mb-1">Avg Delay</p>
                <p className="text-lg font-bold font-mono text-orange-400">
                  {customer.avgPaymentDelayDays} Days
                </p>
              </div>
            </div>

            {/* Contact Info */}
            <div className="p-4 bg-[#111111] rounded-xl border border-[#262626] space-y-2 text-sm">
              <p className="text-zinc-400">Contact: <span className="text-white">{customer.contactPerson}</span></p>
              <p className="text-zinc-400">Email: <span className="text-white">{customer.email}</span></p>
              <p className="text-zinc-400">Phone: <span className="text-white">{customer.phone}</span></p>
            </div>

            {/* Invoices List */}
            <div>
              <h3 className="text-sm font-bold text-white mb-3">Recent Invoices</h3>
              <div className="space-y-3">
                {invoices.map(inv => (
                  <div key={inv.id} className="p-4 bg-[#111111] rounded-xl border border-[#262626] flex justify-between items-center hover:border-[#333] transition-colors">
                    <div>
                      <p className="font-bold text-white text-sm">{inv.invoiceNumber}</p>
                      <p className="text-xs text-zinc-400">{inv.dueDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold font-mono text-white text-sm">₹{inv.amount.toLocaleString('en-IN')}</p>
                      <p className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded inline-block mt-1 font-mono ${
                        inv.status === 'paid' ? 'bg-emerald-500/20 text-emerald-400' :
                        inv.status === 'overdue' ? 'bg-rose-500/20 text-rose-400' :
                        'bg-orange-500/20 text-orange-400'
                      }`}>
                        {inv.status.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                ))}
                {invoices.length === 0 && (
                  <p className="text-sm text-zinc-500 text-center py-4 bg-[#111111] rounded-xl border border-[#262626] border-dashed">No invoices found for this customer.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
