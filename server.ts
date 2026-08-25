import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';
import { ForecastEngine } from './server/forecastEngine.js';
import { ActionEngine } from './server/actionEngine.js';
import { PolicyEngine } from './server/policyEngine.js';
import { SandboxEngine } from './server/sandboxEngine.js';
import { SimulatorEngine } from './server/simulatorEngine.js';
import { MLEngine } from './server/mlEngine.js';
import { GeminiService } from './server/geminiService.js';
import { CrisisDemoRunner } from './server/crisisDemo.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ----------------------------------------------------
  // API ROUTES
  // ----------------------------------------------------

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'CashFlow Autopilot Backend API',
      aiMode: process.env.AI_MODE || 'mock',
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // GET /api/dashboard
  app.get('/api/dashboard', (req, res) => {
    const days = parseInt((req.query.days as string) || '30', 10);
    const forecast = ForecastEngine.calculateForecast(days);
    const actions = ActionEngine.getCandidateActions();
    const overdueInvoices = db.invoices.filter((i) => i.status === 'overdue');
    const totalOverdue = overdueInvoices.reduce((sum, i) => sum + (i.amount - i.paidAmount), 0);
    const totalOutstanding = db.invoices
      .filter((i) => i.status !== 'paid')
      .reduce((sum, i) => sum + (i.amount - i.paidAmount), 0);
    const upcomingObligations = db.obligations
      .filter((o) => o.status === 'pending')
      .reduce((sum, o) => sum + o.amount, 0);

    res.json({
      company: db.company,
      kpis: {
        availableCash: db.company.availableCash,
        availableCashChangePercent: 8.4,
        projected30DayEndCash: forecast.projected30DayEndCash,
        projected30DayMinCash: forecast.projected30DayMinCash,
        totalOutstandingReceivables: totalOutstanding,
        overdueReceivables: totalOverdue,
        upcomingObligations: upcomingObligations || 435000,
        riskLevel: forecast.riskLevel,
        gapPredictedInDays: forecast.gapPredictedInDays,
        cashGapAmount: forecast.cashGapAmount,
        minSafeThreshold: db.company.minSafeCashThreshold,
      },
      forecast,
      aiAlert: {
        isAlertActive: forecast.riskLevel === 'MEDIUM' || forecast.riskLevel === 'HIGH' || forecast.riskLevel === 'CRITICAL',
        title: forecast.gapPredictedInDays
          ? `Cash shortage predicted in ${forecast.gapPredictedInDays} days`
          : 'Cash reserves within normal operating parameters',
        expectedMinBalance: forecast.projected30DayMinCash,
        upcomingObligationsOnGapWindow: 115000,
        projectedGap: forecast.cashGapAmount || 73000,
        primaryCause: forecast.primaryRiskCause,
      },
      topRecommendedAction: actions[0] || null,
      candidateActions: actions,
      recentTransactions: db.transactions.slice(0, 10),
      isCrisisActive: db.isCrisisActive,
      activeMitigationId: db.activeMitigationId,
    });
  });

  // GET /api/forecast
  app.get('/api/forecast', (req, res) => {
    const days = parseInt((req.query.days as string) || '30', 10);
    const forecast = ForecastEngine.calculateForecast(days);
    res.json(forecast);
  });

  // GET /api/customers
  app.get('/api/customers', (req, res) => {
    res.json(db.customers);
  });

  // GET /api/customers/:id
  app.get('/api/customers/:id', (req, res) => {
    const cust = db.customers.find((c) => c.id === req.params.id);
    if (!cust) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    const custInvoices = db.invoices.filter((i) => i.customerId === cust.id);
    res.json({
      customer: cust,
      invoices: custInvoices,
    });
  });

  // GET /api/invoices
  app.get('/api/invoices', (req, res) => {
    const status = req.query.status as string;
    let list = db.invoices;
    if (status) {
      list = list.filter((i) => i.status === status);
    }
    res.json(list);
  });

  // GET /api/suppliers
  app.get('/api/suppliers', (req, res) => {
    res.json(db.suppliers);
  });

  // GET /api/obligations
  app.get('/api/obligations', (req, res) => {
    res.json(db.obligations);
  });

  // GET /api/transactions
  app.get('/api/transactions', (req, res) => {
    const category = req.query.category as string;
    const type = req.query.type as string;
    const limit = parseInt((req.query.limit as string) || '500', 10);

    let list = db.transactions;
    if (category && category !== 'ALL') {
      list = list.filter((t) => t.category === category);
    }
    if (type && type !== 'ALL') {
      list = list.filter((t) => t.type === type);
    }
    res.json(list.slice(0, limit));
  });

  // GET /api/actions
  app.get('/api/actions', (req, res) => {
    const actions = ActionEngine.getCandidateActions();
    res.json(actions);
  });

  // POST /api/actions/:id/approve
  app.post('/api/actions/:id/approve', (req, res) => {
    try {
      const { actor } = req.body || {};
      const result = SandboxEngine.executeAction(req.params.id, actor || 'Finance Controller');
      res.json(result);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Approval failed';
      res.status(400).json({ error: errorMsg });
    }
  });

  // POST /api/actions/:id/reject
  app.post('/api/actions/:id/reject', (req, res) => {
    const { reason, actor } = req.body || {};
    const result = SandboxEngine.rejectAction(req.params.id, reason, actor);
    res.json(result);
  });

  // POST /api/actions/:id/execute (Sandbox Execution)
  app.post('/api/actions/:id/execute', (req, res) => {
    try {
      const { actor } = req.body || {};
      const result = SandboxEngine.executeAction(req.params.id, actor || 'Authorized Manager');
      res.json(result);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Execution failed';
      res.status(400).json({ error: errorMsg });
    }
  });

  // GET /api/policies
  app.get('/api/policies', (req, res) => {
    res.json(PolicyEngine.getPolicies());
  });

  // PUT /api/policies/:id
  app.put('/api/policies/:id', (req, res) => {
    try {
      const updated = PolicyEngine.updatePolicy(req.params.id, req.body);
      res.json(updated);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Policy update failed';
      res.status(400).json({ error: errorMsg });
    }
  });

  // POST /api/simulations (What-If Simulator)
  app.post('/api/simulations', (req, res) => {
    const params = {
      customerPaymentDelayDays: Number(req.body.customerPaymentDelayDays ?? 0),
      revenueChangePercent: Number(req.body.revenueChangePercent ?? 0),
      expenseIncreasePercent: Number(req.body.expenseIncreasePercent ?? 0),
      supplierPaymentDelayDays: Number(req.body.supplierPaymentDelayDays ?? 0),
      unexpectedExpense: Number(req.body.unexpectedExpense ?? 0),
    };
    const result = SimulatorEngine.runSimulation(params);
    res.json(result);
  });

  // GET /api/insights
  app.get('/api/insights', (req, res) => {
    const general = MLEngine.getGeneralInsights();
    const metrics = MLEngine.getModelMetrics();
    const anomalies = MLEngine.getExpenseAnomalies();
    const cohorts = MLEngine.getCustomerCohorts();

    res.json({
      ...general,
      mlModelMetrics: metrics,
      expenseAnomalies: anomalies,
      customerCohorts: cohorts,
    });
  });

  // GET /api/audit
  app.get('/api/audit', (req, res) => {
    const severity = req.query.severity as string;
    let list = db.auditLogs;
    if (severity && severity !== 'ALL') {
      list = list.filter((a) => a.severity === severity);
    }
    res.json(list);
  });

  // POST /api/ai/chat
  app.post('/api/ai/chat', async (req, res) => {
    const { query } = req.body || {};
    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }
    const response = await GeminiService.answerFinancialQuery(query);
    res.json(response);
  });

  // POST /api/ai/analyze
  app.post('/api/ai/analyze', (req, res) => {
    const forecast = ForecastEngine.calculateForecast(30);
    const actions = ActionEngine.getCandidateActions();
    const anomalies = MLEngine.getExpenseAnomalies();

    res.json({
      analysisTitle: 'AI Deep-Dive Root Cause & Liquidity Diagnostic',
      riskScore: forecast.riskLevel === 'HIGH' || forecast.riskLevel === 'CRITICAL' ? 88 : 62,
      riskLevel: forecast.riskLevel,
      projectedGap: forecast.cashGapAmount,
      gapDate: forecast.minCashDate,
      daysRemaining: forecast.gapPredictedInDays,
      primaryCause: forecast.primaryRiskCause,
      contributingFactors: [
        {
          name: 'Delayed Receivables Bottleneck',
          impact: '₹1,12,000 overdue',
          detail: 'ABC Traders (₹48,500) & Delta Precision (₹80,000) late payment clusters.',
        },
        {
          name: 'Mandatory Non-Deferrable Utilities',
          impact: '₹55,000 outflow',
          detail: 'MSEDCL high-tension power bill due on Sep 02 cannot be rescheduled without power disruption.',
        },
        {
          name: 'Supplier Timing Collision',
          impact: '₹60,000 obligation',
          detail: 'Apex Metal Alloys payment coincides directly with salary disbursement window.',
        },
      ],
      recommendedPlan: {
        step1: 'Reschedule Apex Metal Alloys by 7 days (+₹60,000 liquidity freed)',
        step2: 'Offer Delta Precision 1.5% prompt settlement incentive (+₹70,000 cash acceleration)',
        step3: 'Automated WhatsApp reminder link to ABC Traders (+₹48,500 collection)',
      },
      candidateActions: actions,
      expenseAnomalies: anomalies,
    });
  });

  // POST /api/crisis-demo/trigger
  app.post('/api/crisis-demo/trigger', (req, res) => {
    const result = CrisisDemoRunner.triggerCrisis();
    res.json(result);
  });

  // POST /api/crisis-demo/resolve
  app.post('/api/crisis-demo/resolve', (req, res) => {
    const result = CrisisDemoRunner.resolveCrisis();
    res.json(result);
  });

  // POST /api/crisis-demo/reset
  app.post('/api/crisis-demo/reset', (req, res) => {
    const result = CrisisDemoRunner.resetDemo();
    res.json(result);
  });

  // ----------------------------------------------------
  // VITE & STATIC MIDDLEWARE SETUP
  // ----------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CashFlow Autopilot Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
