import {
  Company,
  Customer,
  CustomerReliability,
  Invoice,
  InvoiceStatus,
  Supplier,
  SupplierObligation,
  Transaction,
  TransactionType,
  TransactionCategory,
  PolicyRule,
  AuditLogEntry,
  CandidateAction,
} from './types.js';

// Seeded Company
export const defaultCompany: Company = {
  id: 'comp_shreetech_01',
  name: 'ShreeTech Components Pvt. Ltd.',
  industry: 'Precision Auto & Electrical Manufacturing SME',
  currency: 'INR (₹)',
  city: 'Pune',
  state: 'Maharashtra',
  gstin: '27AABCS1429B1Z8',
  availableCash: 482000,
  monthlyRevenue: 2540000,
  minSafeCashThreshold: 100000,
  createdDate: '2023-04-01',
};

// Seeded Default Policy Rules
export const defaultPolicies: PolicyRule[] = [
  {
    id: 'pol_discount_max',
    name: 'Maximum Automated Early Payment Discount',
    category: 'RECEIVABLES',
    ruleDescription: 'Automated settlement discount must never exceed 2.0% of invoice face value.',
    thresholdValue: 2.0,
    thresholdUnit: '%',
    isStrictHardBlock: true,
    isEnabled: true,
  },
  {
    id: 'pol_action_amount_max',
    name: 'Maximum Automated Financial Action Threshold',
    category: 'LIQUIDITY',
    ruleDescription: 'Any single mitigation action exceeding ₹50,000 requires explicit human approval.',
    thresholdValue: 50000,
    thresholdUnit: 'INR',
    isStrictHardBlock: false, // requires human approval
    isEnabled: true,
  },
  {
    id: 'pol_money_transfer',
    name: 'Autonomous Money Movement Restriction',
    category: 'SAFETY',
    ruleDescription: 'Direct bank account transfers and disbursements are strictly prohibited from autonomous AI execution.',
    isStrictHardBlock: true,
    isEnabled: true,
  },
  {
    id: 'pol_cancel_payment',
    name: 'Invoice / Payment Cancellation Restriction',
    category: 'SAFETY',
    ruleDescription: 'Autonomous invoice cancellation or irreversible write-off is permanently disallowed.',
    isStrictHardBlock: true,
    isEnabled: true,
  },
  {
    id: 'pol_mandatory_audit',
    name: 'Mandatory Immutable Audit Logging',
    category: 'COMPLIANCE',
    ruleDescription: 'All risk detections, candidate rankings, policy evaluations, and sandbox executions must be permanently recorded.',
    isStrictHardBlock: true,
    isEnabled: true,
  },
];

// In-Memory Database Store (Simulating live DB state with mutations for sandbox execution)
export class DatabaseStore {
  public company: Company = { ...defaultCompany };
  public customers: Customer[] = [];
  public invoices: Invoice[] = [];
  public suppliers: Supplier[] = [];
  public obligations: SupplierObligation[] = [];
  public transactions: Transaction[] = [];
  public policies: PolicyRule[] = [...defaultPolicies];
  public auditLogs: AuditLogEntry[] = [];
  public candidateActions: CandidateAction[] = [];
  public isCrisisActive: boolean = false;
  public activeMitigationId?: string;

  constructor() {
    this.seedAllData();
  }

  public resetToDefault() {
    this.company = { ...defaultCompany };
    this.policies = [...defaultPolicies];
    this.auditLogs = [];
    this.candidateActions = [];
    this.isCrisisActive = false;
    this.activeMitigationId = undefined;
    this.seedAllData();
  }

  private seedAllData() {
    this.seedCustomersAndInvoices();
    this.seedSuppliersAndObligations();
    this.seedTransactions();
    this.seedInitialAuditLogs();
  }

  private seedCustomersAndInvoices() {
    const rawCustomers = [
      { name: 'ABC Traders & Auto Spares', segment: 'Automotive OEM Tier-2', reliability: 'moderate' as const, delay: 11, phone: '+91 98230 11422', email: 'accounts@abctraders.in' },
      { name: 'Delta Precision Engg', segment: 'Industrial Equipment', reliability: 'frequently_late' as const, delay: 18, phone: '+91 94220 88219', email: 'finance@deltaengg.com' },
      { name: 'Mahindra Die-Cast Ltd', segment: 'Automotive Tier-1', reliability: 'reliable' as const, delay: 2, phone: '+91 98811 44520', email: 'vendorpay@mahindradie.in' },
      { name: 'Tata AutoComp Vendor Unit', segment: 'Auto Components', reliability: 'reliable' as const, delay: 4, phone: '+91 97654 33210', email: 'billing@tataautocomp.com' },
      { name: 'Bajaj Ancillary Products', segment: 'Two-Wheeler Spares', reliability: 'reliable' as const, delay: 3, phone: '+91 98224 55112', email: 'procurement@bajajancillary.in' },
      { name: 'Kirloskar Pneumatic Sub-contract', segment: 'Heavy Engineering', reliability: 'moderate' as const, delay: 9, phone: '+91 99231 66723', email: 'accounts@kirloskarsub.com' },
      { name: 'Kalyani Steels Fabricators', segment: 'Metal Forming', reliability: 'moderate' as const, delay: 8, phone: '+91 98500 77123', email: 'finance@kalyanifab.com' },
      { name: 'Thermax Heat Systems Client', segment: 'Thermal Tech', reliability: 'reliable' as const, delay: 1, phone: '+91 98901 22345', email: 'payments@thermaxclient.com' },
      { name: 'Bharat Forge Allied Works', segment: 'Forging & Fasteners', reliability: 'reliable' as const, delay: 5, phone: '+91 97660 88990', email: 'vendor.desk@bharatforgeallied.in' },
      { name: 'Godrej Tooling Partners', segment: 'Precision Tooling', reliability: 'moderate' as const, delay: 12, phone: '+91 98233 44556', email: 'ap@godrejtoolingpartner.in' },
      { name: 'Varroc Lighting Systems Vendor', segment: 'Electronics & Lamps', reliability: 'moderate' as const, delay: 10, phone: '+91 98112 33445', email: 'billing@varrocvendor.in' },
      { name: 'Endurance Tech Assembly Unit', segment: 'Braking Systems', reliability: 'reliable' as const, delay: 3, phone: '+91 99220 11998', email: 'finance@enduranceassembly.com' },
      { name: 'Pooja Electricals & Motors', segment: 'Electric Motors', reliability: 'frequently_late' as const, delay: 22, phone: '+91 94235 66778', email: 'pooja.elec@gmail.com' },
      { name: 'Sahyadri Stamping Solutions', segment: 'Sheet Metal', reliability: 'moderate' as const, delay: 14, phone: '+91 98909 88776', email: 'accounts@sahyadristamp.in' },
      { name: 'Chinchwad Fasteners Corp', segment: 'Hardware Fasteners', reliability: 'reliable' as const, delay: 4, phone: '+91 97644 55667', email: 'billing@chinchwadfasteners.com' },
      { name: 'Bhosari CNC Works', segment: 'Machining Job Works', reliability: 'frequently_late' as const, delay: 25, phone: '+91 98221 22334', email: 'bhosari.cnc@rediffmail.com' },
      { name: 'Penta Hydraulics Ltd', segment: 'Hydraulic Valves', reliability: 'moderate' as const, delay: 10, phone: '+91 98810 99887', email: 'pay@pentahydraulics.com' },
      { name: 'Apex Gearbox Assemblies', segment: 'Power Transmission', reliability: 'reliable' as const, delay: 5, phone: '+91 97633 44112', email: 'ap@apexgearboxes.in' },
      { name: 'Maruti Spares Distrib Pune', segment: 'Aftermarket Spares', reliability: 'moderate' as const, delay: 13, phone: '+91 98501 23456', email: 'marutisparestock@gmail.com' },
      { name: 'Lumax Auto Electronics Client', segment: 'Sensors & Wiring', reliability: 'reliable' as const, delay: 2, phone: '+91 99234 56789', email: 'lumaxclient.ap@lumax.in' },
    ];

    // Expand to 50 realistic SME customers
    this.customers = [];
    rawCustomers.forEach((rc, idx) => {
      const custId = `cust_${idx + 1}`;
      const prob = rc.reliability === 'reliable' ? 0.92 : rc.reliability === 'moderate' ? 0.74 : 0.48;
      const riskScore = rc.reliability === 'reliable' ? 15 : rc.reliability === 'moderate' ? 45 : 85;
      this.customers.push({
        id: custId,
        name: rc.name,
        segment: rc.segment,
        contactPerson: `Mr. ${rc.name.split(' ')[0]} Head of Procurement`,
        phone: rc.phone,
        email: rc.email,
        reliability: rc.reliability,
        avgPaymentDelayDays: rc.delay,
        creditLimit: 500000,
        totalInvoiced: 450000 + idx * 35000,
        totalPaid: 380000 + idx * 30000,
        outstandingBalance: idx === 0 ? 48500 : idx === 1 ? 80000 : idx === 2 ? 65000 : idx === 3 ? 90500 : 25000,
        overdueBalance: idx === 0 ? 48500 : idx === 1 ? 63500 : 0,
        paymentDelayProbability: 1 - prob,
        riskScore,
        notes: `Customer has paid an average of ${rc.delay} days late across historical invoices.`,
      });
    });

    // Fill up to 50 customers
    for (let i = rawCustomers.length + 1; i <= 50; i++) {
      const rel: CustomerReliability = i % 4 === 0 ? 'frequently_late' : i % 2 === 0 ? 'moderate' : 'reliable';
      const delay = rel === 'reliable' ? Math.floor(Math.random() * 4) : rel === 'moderate' ? 7 + Math.floor(Math.random() * 8) : 16 + Math.floor(Math.random() * 15);
      const prob = rel === 'reliable' ? 0.94 : rel === 'moderate' ? 0.76 : 0.45;
      this.customers.push({
        id: `cust_${i}`,
        name: `Precision Client Unit #${i} Pvt Ltd`,
        segment: i % 3 === 0 ? 'Automotive Tier-2' : i % 3 === 1 ? 'Industrial Tech' : 'Precision Sheet Metal',
        contactPerson: `Ramesh Joshi (Purchasing #${i})`,
        phone: `+91 98200 ${10000 + i * 137}`,
        email: `finance@clientunit${i}.in`,
        reliability: rel,
        avgPaymentDelayDays: delay,
        creditLimit: 400000,
        totalInvoiced: 320000 + i * 15000,
        totalPaid: 290000 + i * 14000,
        outstandingBalance: i % 5 === 0 ? 42000 : 0,
        overdueBalance: (i % 5 === 0 && rel !== 'reliable') ? 22000 : 0,
        paymentDelayProbability: 1 - prob,
        riskScore: rel === 'reliable' ? 12 : rel === 'moderate' ? 42 : 88,
        notes: `Standard credit cycle 30 days. Avg delay: ${delay} days.`,
      });
    }

    // Now generate 200 Invoices
    this.invoices = [
      {
        id: 'inv_1023',
        invoiceNumber: 'INV-1023',
        customerId: 'cust_1',
        customerName: 'ABC Traders & Auto Spares',
        amount: 48500,
        issueDate: '2026-07-20',
        dueDate: '2026-08-17',
        status: 'overdue',
        paidAmount: 0,
        daysOverdue: 8,
        predictedPaymentDate: '2026-08-28',
        predictedDelayDays: 11,
        paymentProbability: 0.82,
        riskLevel: 'MEDIUM',
        recommendedAction: 'Send automated WhatsApp & Email reminder with payment link',
      },
      {
        id: 'inv_1024',
        invoiceNumber: 'INV-1024',
        customerId: 'cust_2',
        customerName: 'Delta Precision Engg',
        amount: 80000,
        issueDate: '2026-07-15',
        dueDate: '2026-08-14',
        status: 'overdue',
        paidAmount: 16500,
        daysOverdue: 11,
        predictedPaymentDate: '2026-09-02',
        predictedDelayDays: 18,
        paymentProbability: 0.65,
        riskLevel: 'HIGH',
        recommendedAction: 'Offer 1.5% instant early clearance discount or escalate to management',
      },
      {
        id: 'inv_1025',
        invoiceNumber: 'INV-1025',
        customerId: 'cust_3',
        customerName: 'Mahindra Die-Cast Ltd',
        amount: 65000,
        issueDate: '2026-08-01',
        dueDate: '2026-08-31',
        status: 'pending',
        paidAmount: 0,
        daysOverdue: 0,
        predictedPaymentDate: '2026-09-02',
        predictedDelayDays: 2,
        paymentProbability: 0.95,
        riskLevel: 'LOW',
        recommendedAction: 'Standard monitoring (High payment certainty)',
      },
      {
        id: 'inv_1026',
        invoiceNumber: 'INV-1026',
        customerId: 'cust_4',
        customerName: 'Tata AutoComp Vendor Unit',
        amount: 90500,
        issueDate: '2026-08-05',
        dueDate: '2026-09-04',
        status: 'pending',
        paidAmount: 0,
        daysOverdue: 0,
        predictedPaymentDate: '2026-09-08',
        predictedDelayDays: 4,
        paymentProbability: 0.91,
        riskLevel: 'LOW',
        recommendedAction: 'No immediate action required',
      },
    ];

    // Generate up to 200 realistic historical and current invoices
    for (let i = 5; i <= 200; i++) {
      const cust = this.customers[(i - 1) % this.customers.length];
      const isHistorical = i > 15;
      const isOverdue = !isHistorical && i <= 8 && cust.reliability !== 'reliable';
      const amount = Math.round((25000 + ((i * 3821) % 85000)) / 500) * 500;
      const status: InvoiceStatus = isHistorical ? 'paid' : isOverdue ? 'overdue' : 'pending';
      const daysOverdue = isOverdue ? 4 + (i % 12) : 0;
      const prob = cust.reliability === 'reliable' ? 0.93 : cust.reliability === 'moderate' ? 0.78 : 0.58;

      this.invoices.push({
        id: `inv_${1000 + i}`,
        invoiceNumber: `INV-${1000 + i}`,
        customerId: cust.id,
        customerName: cust.name,
        amount,
        issueDate: isHistorical ? '2026-05-10' : '2026-08-02',
        dueDate: isHistorical ? '2026-06-10' : isOverdue ? '2026-08-18' : '2026-09-05',
        status,
        paidAmount: isHistorical ? amount : 0,
        paidDate: isHistorical ? '2026-06-12' : undefined,
        daysOverdue,
        predictedPaymentDate: isOverdue ? '2026-08-30' : '2026-09-10',
        predictedDelayDays: cust.avgPaymentDelayDays,
        paymentProbability: prob,
        riskLevel: prob < 0.65 ? 'HIGH' : prob < 0.85 ? 'MEDIUM' : 'LOW',
        recommendedAction: isOverdue
          ? 'Send payment reminder via WhatsApp / Phone'
          : 'Standard receivable tracking',
      });
    }
  }

  private seedSuppliersAndObligations() {
    const rawSuppliers = [
      { name: 'Apex Metal Alloys & Sheets Ltd', category: 'Raw Materials (CRCA / Copper)', terms: 'Net 30 Days', flex: 7, rating: 4.8 },
      { name: 'Pinnacle Tooling & Carbide Inserts', category: 'Tooling & Consumables', terms: 'Net 15 Days', flex: 5, rating: 4.5 },
      { name: 'MSEDCL (Maharashtra State Electricity)', category: 'Electricity & High-Tension Power', terms: 'Strict Net 10', flex: 0, rating: 5.0 },
      { name: 'Chakan Industrial Real Estate Park', category: 'Factory Premises Rent', terms: 'Monthly Advance', flex: 3, rating: 4.9 },
      { name: 'V-Trans Logistics & Freight Corp', category: 'Logistics & Transport', terms: 'Net 21 Days', flex: 10, rating: 4.2 },
      { name: 'Godrej Industrial Gases & Oxygen', category: 'Shielding Gases', terms: 'Net 30 Days', flex: 7, rating: 4.6 },
      { name: 'Bharat Petroleum Commercial Diesel', category: 'Generator Fuel', terms: 'Cash / 7 Days', flex: 2, rating: 4.7 },
      { name: 'Castrol Industrial Lubricants', category: 'Coolants & Oils', terms: 'Net 30 Days', flex: 12, rating: 4.4 },
      { name: 'Sai Packaging & Corrugated Boxes', category: 'Packaging Materials', terms: 'Net 45 Days', flex: 15, rating: 4.1 },
      { name: 'Hexagon Metrology Calibration Services', category: 'Quality & Calibration', terms: 'Net 15 Days', flex: 5, rating: 4.8 },
    ];

    this.suppliers = [];
    rawSuppliers.forEach((rs, idx) => {
      this.suppliers.push({
        id: `supp_${idx + 1}`,
        name: rs.name,
        category: rs.category,
        contactPerson: `Mr. Supplier Rep #${idx + 1}`,
        phone: `+91 98229 ${20000 + idx * 432}`,
        flexibilityDays: rs.flex,
        paymentTerms: rs.terms,
        totalPayable: 120000 + idx * 25000,
        overduePayable: 0,
        rating: rs.rating,
      });
    });

    for (let i = rawSuppliers.length + 1; i <= 30; i++) {
      this.suppliers.push({
        id: `supp_${i}`,
        name: `Industrial Vendor #${i} Pune`,
        category: i % 2 === 0 ? 'Consumables & Hardware' : 'Machining Services',
        contactPerson: `Sunil More (Vendor #${i})`,
        phone: `+91 94221 ${30000 + i * 111}`,
        flexibilityDays: 7 + (i % 7),
        paymentTerms: 'Net 30 Days',
        totalPayable: 45000,
        overduePayable: 0,
        rating: 4.3,
      });
    }

    // Seed Supplier Obligations
    this.obligations = [
      {
        id: 'ob_1',
        supplierId: 'supp_1',
        supplierName: 'Apex Metal Alloys & Sheets Ltd',
        category: 'Raw Materials (CRCA / Copper)',
        amount: 60000,
        dueDate: '2026-08-31', // In 6 days
        status: 'pending',
        isCritical: false,
        flexibilityDays: 7,
      },
      {
        id: 'ob_2',
        supplierId: 'supp_3',
        supplierName: 'MSEDCL (Maharashtra State Electricity)',
        category: 'Electricity & High-Tension Power',
        amount: 55000,
        dueDate: '2026-09-02', // In 8 days
        status: 'pending',
        isCritical: true, // Non-negotiable utility
        flexibilityDays: 0,
      },
      {
        id: 'ob_3',
        supplierId: 'supp_4',
        supplierName: 'Chakan Industrial Real Estate Park',
        category: 'Factory Premises Rent',
        amount: 75000,
        dueDate: '2026-09-05',
        status: 'pending',
        isCritical: true,
        flexibilityDays: 3,
      },
      {
        id: 'ob_4',
        supplierId: 'supp_2',
        supplierName: 'Pinnacle Tooling & Carbide Inserts',
        category: 'Tooling & Consumables',
        amount: 32000,
        dueDate: '2026-09-08',
        status: 'pending',
        isCritical: false,
        flexibilityDays: 5,
      },
      {
        id: 'ob_5',
        supplierId: 'supp_5',
        supplierName: 'V-Trans Logistics & Freight Corp',
        category: 'Logistics & Transport',
        amount: 28000,
        dueDate: '2026-09-12',
        status: 'pending',
        isCritical: false,
        flexibilityDays: 10,
      },
    ];

    // Add up to 50 upcoming & past obligations
    for (let i = 6; i <= 50; i++) {
      const sup = this.suppliers[(i - 1) % this.suppliers.length];
      const isPast = i > 25;
      const amt = Math.round((15000 + ((i * 7139) % 65000)) / 1000) * 1000;
      this.obligations.push({
        id: `ob_${i}`,
        supplierId: sup.id,
        supplierName: sup.name,
        category: sup.category,
        amount: amt,
        dueDate: isPast ? '2026-07-20' : `2026-09-${(i % 25) + 5}`,
        status: isPast ? 'paid' : 'pending',
        isCritical: sup.category.includes('Electricity') || sup.category.includes('Rent'),
        flexibilityDays: sup.flexibilityDays,
      });
    }
  }

  private seedTransactions() {
    this.transactions = [];
    const categories: { name: TransactionCategory; type: TransactionType; range: [number, number] }[] = [
      { name: 'Customer Payment', type: 'INFLOW', range: [35000, 185000] },
      { name: 'Raw Materials', type: 'OUTFLOW', range: [40000, 120000] },
      { name: 'Payroll & Salaries', type: 'OUTFLOW', range: [280000, 310000] },
      { name: 'Electricity & Power', type: 'OUTFLOW', range: [45000, 65000] },
      { name: 'Rent & Facilities', type: 'OUTFLOW', range: [70000, 80000] },
      { name: 'Logistics & Transport', type: 'OUTFLOW', range: [12000, 35000] },
      { name: 'GST & Taxes', type: 'OUTFLOW', range: [60000, 110000] },
      { name: 'Machinery Maintenance', type: 'OUTFLOW', range: [8000, 24000] },
      { name: 'Software & Subscriptions', type: 'OUTFLOW', range: [4000, 15000] },
      { name: 'Packaging', type: 'OUTFLOW', range: [9000, 22000] },
      { name: 'Miscellaneous', type: 'OUTFLOW', range: [2000, 8000] },
    ];

    const paymentModes: ('NEFT' | 'RTGS' | 'UPI' | 'IMPS' | 'Cheque' | 'Auto-Debit')[] = [
      'NEFT', 'RTGS', 'UPI', 'IMPS', 'Cheque', 'Auto-Debit'
    ];

    // Generate 2000 realistic transactions across the last 180 days
    const baseDate = new Date('2026-08-25T08:00:00Z');

    for (let i = 1; i <= 2000; i++) {
      const daysAgo = Math.floor((i / 2000) * 180);
      const txDate = new Date(baseDate.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const dateStr = txDate.toISOString().split('T')[0];

      let catObj: { name: TransactionCategory; type: TransactionType; range: [number, number] };
      let entityName = '';

      if (i % 3 === 0) {
        catObj = categories[0]; // Customer Payment Inflow
        const c = this.customers[i % this.customers.length];
        entityName = c ? c.name : 'Automotive Client';
      } else {
        const outCats = categories.slice(1);
        catObj = outCats[i % outCats.length];
        if (catObj.name === 'Raw Materials' || catObj.name === 'Packaging' || catObj.name === 'Machinery Maintenance') {
          const s = this.suppliers[i % this.suppliers.length];
          entityName = s ? s.name : 'Apex Materials Ltd';
        } else if (catObj.name === 'Electricity & Power') {
          entityName = 'MSEDCL Pune Circle';
        } else if (catObj.name === 'Payroll & Salaries') {
          entityName = 'Monthly Employee Bank Disbursement (32 Staff)';
        } else if (catObj.name === 'Rent & Facilities') {
          entityName = 'Chakan MIDC Industrial Park Phase-2';
        } else if (catObj.name === 'GST & Taxes') {
          entityName = 'GSTIN 27AABCS1429B1Z8 Monthly GSTR-3B Tax Challan';
        } else {
          entityName = 'Operations Vendor & Service Provider';
        }
      }

      const rawAmount = catObj.range[0] + Math.floor(Math.random() * (catObj.range[1] - catObj.range[0]));
      const amount = Math.round(rawAmount / 100) * 100;
      const mode = paymentModes[i % paymentModes.length];

      this.transactions.push({
        id: `tx_${2000 - i + 1}`,
        date: dateStr,
        description: `${catObj.name} - ${entityName}`,
        amount,
        type: catObj.type,
        category: catObj.name,
        paymentMode: mode,
        referenceNumber: `HDFC${dateStr.replace(/-/g, '')}${10000 + i}`,
        entityName,
        status: 'COMPLETED',
      });
    }

    // Sort descending by date
    this.transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  private seedInitialAuditLogs() {
    this.auditLogs = [
      {
        id: 'aud_101',
        timestamp: '2026-08-25T08:15:00Z',
        eventType: 'RISK_DETECTED',
        severity: 'WARNING',
        aiDecisionSummary: 'Medium risk cash flow gap predicted on Day 8 (Projected minimum cash dips to ₹42,000 against ₹1,00,000 threshold)',
        actionTaken: 'Triggered candidate action generation & root-cause decomposition',
        policyResult: 'PASSED',
        approvalState: 'SYSTEM',
        actor: 'AI Autopilot Guardrail Engine v2.4',
        financialImpactSimulated: '₹73,000 gap isolated',
        details: {
          affectedInterval: '2026-08-31 to 2026-09-05',
          rootCause: 'Delayed customer receivables from ABC Traders (₹48,500) and Delta Precision (₹80,000) overlapping with ₹1,15,000 supplier obligations.',
        },
      },
      {
        id: 'aud_100',
        timestamp: '2026-08-25T08:10:00Z',
        eventType: 'ACTION_GENERATED',
        severity: 'INFO',
        aiDecisionSummary: 'Ranked 4 candidate actions by Expected Financial Value (EV = P × Impact - Cost - RiskPenalty)',
        actionTaken: 'Generated ranked action cards in AI Action Center',
        policyResult: 'PASSED',
        approvalState: 'SYSTEM',
        actor: 'AI Optimization Kernel',
        financialImpactSimulated: 'Max EV: ₹52,000 via Supplier Reschedule',
        details: {
          candidateCount: 4,
          topAction: 'Reschedule Apex Metal Alloys by 7 days',
        },
      },
    ];
  }
}

export const db = new DatabaseStore();
