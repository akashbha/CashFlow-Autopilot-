import {
  ForecastSummary,
  CandidateAction,
  Transaction,
  Customer,
  Invoice,
  PolicyRule,
  AuditLogEntry,
  SimulationParams,
  SimulationResult,
} from './types';

export interface DashboardData {
  company: {
    name: string;
    industry: string;
    currency: string;
    city: string;
    state: string;
    gstin: string;
    availableCash: number;
    monthlyRevenue: number;
  };
  kpis: {
    availableCash: number;
    availableCashChangePercent: number;
    projected30DayEndCash: number;
    projected30DayMinCash: number;
    totalOutstandingReceivables: number;
    overdueReceivables: number;
    upcomingObligations: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    gapPredictedInDays: number | null;
    cashGapAmount: number;
    minSafeThreshold: number;
  };
  forecast: ForecastSummary;
  aiAlert: {
    isAlertActive: boolean;
    title: string;
    expectedMinBalance: number;
    upcomingObligationsOnGapWindow: number;
    projectedGap: number;
    primaryCause: string;
  };
  topRecommendedAction: CandidateAction | null;
  candidateActions: CandidateAction[];
  recentTransactions: Transaction[];
  isCrisisActive: boolean;
  activeMitigationId?: string;
}

export const api = {
  async getDashboard(days: number = 30): Promise<DashboardData> {
    const res = await fetch(`/api/dashboard?days=${days}`);
    if (!res.ok) throw new Error('Failed to load dashboard data');
    return res.json();
  },

  async getForecast(days: number = 30): Promise<ForecastSummary> {
    const res = await fetch(`/api/forecast?days=${days}`);
    if (!res.ok) throw new Error('Failed to load forecast data');
    return res.json();
  },

  async getCustomers(): Promise<Customer[]> {
    const res = await fetch('/api/customers');
    if (!res.ok) throw new Error('Failed to load customers');
    return res.json();
  },

  async getInvoices(status?: string): Promise<Invoice[]> {
    const url = status ? `/api/invoices?status=${status}` : '/api/invoices';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to load invoices');
    return res.json();
  },

  async getTransactions(category?: string, type?: string, limit: number = 500): Promise<Transaction[]> {
    let url = `/api/transactions?limit=${limit}`;
    if (category) url += `&category=${encodeURIComponent(category)}`;
    if (type) url += `&type=${encodeURIComponent(type)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to load transactions');
    return res.json();
  },

  async getActions(): Promise<CandidateAction[]> {
    const res = await fetch('/api/actions');
    if (!res.ok) throw new Error('Failed to load actions');
    return res.json();
  },

  async approveAction(actionId: string, actor: string = 'Finance Manager') {
    const res = await fetch(`/api/actions/${actionId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to approve action');
    }
    return res.json();
  },

  async rejectAction(actionId: string, reason: string = 'Rejected by user') {
    const res = await fetch(`/api/actions/${actionId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) throw new Error('Failed to reject action');
    return res.json();
  },

  async executeSandboxAction(actionId: string, actor: string = 'Authorized Finance User') {
    const res = await fetch(`/api/actions/${actionId}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Execution failed');
    }
    return res.json();
  },

  async runSimulation(params: SimulationParams): Promise<SimulationResult> {
    const res = await fetch('/api/simulations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error('Simulation failed');
    return res.json();
  },

  async getInsights() {
    const res = await fetch('/api/insights');
    if (!res.ok) throw new Error('Failed to load insights');
    return res.json();
  },

  async getAuditLogs(severity?: string): Promise<AuditLogEntry[]> {
    const url = severity ? `/api/audit?severity=${severity}` : '/api/audit';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to load audit logs');
    return res.json();
  },

  async getPolicies(): Promise<PolicyRule[]> {
    const res = await fetch('/api/policies');
    if (!res.ok) throw new Error('Failed to load policies');
    return res.json();
  },

  async updatePolicy(id: string, updates: Partial<PolicyRule>) {
    const res = await fetch(`/api/policies/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update policy');
    return res.json();
  },

  async chatWithAI(query: string): Promise<{ answer: string; isMock: boolean }> {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error('AI query failed');
    return res.json();
  },

  async analyzeRootCause() {
    const res = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    if (!res.ok) throw new Error('AI analysis failed');
    return res.json();
  },

  async triggerCrisisDemo() {
    const res = await fetch('/api/crisis-demo/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Failed to trigger crisis demo');
    return res.json();
  },

  async resolveCrisisDemo() {
    const res = await fetch('/api/crisis-demo/resolve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Failed to resolve crisis demo');
    return res.json();
  },

  async resetDemo() {
    const res = await fetch('/api/crisis-demo/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Failed to reset demo');
    return res.json();
  },
};
