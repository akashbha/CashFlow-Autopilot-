export interface Company {
  id: string;
  name: string;
  industry: string;
  currency: string;
  city: string;
  state: string;
  gstin: string;
  availableCash: number;
  monthlyRevenue: number;
  minSafeCashThreshold: number;
}

export type CustomerReliability = 'reliable' | 'moderate' | 'frequently_late';

export interface Customer {
  id: string;
  name: string;
  segment: string;
  contactPerson: string;
  phone: string;
  email: string;
  reliability: CustomerReliability;
  avgPaymentDelayDays: number;
  creditLimit: number;
  totalInvoiced: number;
  totalPaid: number;
  outstandingBalance: number;
  overdueBalance: number;
  paymentDelayProbability: number;
  riskScore: number;
  notes: string;
}

export type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'partially_paid';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  paidAmount: number;
  daysOverdue: number;
  predictedPaymentDate: string;
  predictedDelayDays: number;
  paymentProbability: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  recommendedAction: string;
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  contactPerson: string;
  phone: string;
  flexibilityDays: number;
  paymentTerms: string;
  totalPayable: number;
  overduePayable: number;
  rating: number;
}

export interface SupplierObligation {
  id: string;
  supplierId: string;
  supplierName: string;
  category: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'rescheduled';
  isCritical: boolean;
  flexibilityDays: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'INFLOW' | 'OUTFLOW';
  category: string;
  paymentMode: 'NEFT' | 'RTGS' | 'UPI' | 'IMPS' | 'Cheque' | 'Auto-Debit';
  referenceNumber: string;
  entityName: string;
  status: 'COMPLETED' | 'PENDING';
}

export interface DailyForecastPoint {
  date: string;
  dayIndex: number;
  dayName: string;
  isToday: boolean;
  actualCash?: number;
  projectedCash: number;
  expectedInflow: number;
  expectedOutflow: number;
  netDailyFlow: number;
  isRiskZone: boolean;
  minThreshold: number;
  keyEvents: string[];
}

export interface ForecastSummary {
  currentCash: number;
  projected30DayMinCash: number;
  minCashDate: string;
  daysToMinCash: number;
  projected30DayEndCash: number;
  projected60DayEndCash: number;
  totalExpectedInflow30D: number;
  totalExpectedOutflow30D: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  cashGapAmount: number;
  gapPredictedInDays: number | null;
  primaryRiskCause: string;
  timeline: DailyForecastPoint[];
}

export interface CandidateAction {
  id: string;
  actionType: string;
  title: string;
  targetEntity: string;
  targetEntityId?: string;
  description: string;
  successProbability: number;
  financialImpact: number;
  actionCost: number;
  riskPenalty: number;
  expectedFinancialValue: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'PROPOSED' | 'APPROVED' | 'REJECTED' | 'EXECUTED';
  policyStatus: 'PASSED' | 'BLOCKED' | 'REQUIRES_APPROVAL';
  policyReason: string;
  requiresHumanApproval: boolean;
  isRecommended: boolean;
  executionResult?: {
    liquidityImprovement: number;
    executedAt: string;
    note: string;
    newProjectedMinCash: number;
  };
  evBreakdown: {
    probabilityPercent: number;
    grossExpectedValue: number;
    directCost: number;
    riskPenaltyCost: number;
    netEV: number;
    formulaString: string;
  };
}

export interface PolicyRule {
  id: string;
  name: string;
  category: string;
  ruleDescription: string;
  thresholdValue?: number;
  thresholdUnit?: string;
  isStrictHardBlock: boolean;
  isEnabled: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  eventType: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  aiDecisionSummary: string;
  actionTaken: string;
  policyResult: 'PASSED' | 'REQUIRES_APPROVAL' | 'BLOCKED';
  approvalState: 'AUTO_APPROVED' | 'MANUALLY_APPROVED' | 'REJECTED' | 'SYSTEM';
  actor: string;
  financialImpactSimulated: string;
  details: Record<string, unknown>;
}

export interface SimulationParams {
  customerPaymentDelayDays: number;
  revenueChangePercent: number;
  expenseIncreasePercent: number;
  supplierPaymentDelayDays: number;
  unexpectedExpense: number;
}

export interface SimulationResult {
  params: SimulationParams;
  baselineMinCash: number;
  baselineGap: number;
  baselineRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  simulatedMinCash: number;
  simulatedGap: number;
  simulatedRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  emergencyFundingRequired: number;
  comparisonTimeline: {
    date: string;
    dayIndex: number;
    baselineCash: number;
    simulatedCash: number;
    threshold: number;
  }[];
  aiMitigationRecommendation: string;
  recommendedActions: CandidateAction[];
}
