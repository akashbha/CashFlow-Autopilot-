import { db } from './db.js';
import { ForecastEngine } from './forecastEngine.js';
import { ActionEngine } from './actionEngine.js';
import { PolicyEngine } from './policyEngine.js';
import { SandboxEngine } from './sandboxEngine.js';

export interface CrisisDemoStep {
  stepIndex: number;
  stageName: 'Detect' | 'Diagnose' | 'Decide' | 'Validate' | 'Act' | 'Measure';
  title: string;
  description: string;
  data: Record<string, unknown>;
  timestamp: string;
}

export class CrisisDemoRunner {
  public static triggerCrisis(): {
    crisisActive: boolean;
    beforeForecast: ReturnType<typeof ForecastEngine.calculateForecast>;
    crisisForecast: ReturnType<typeof ForecastEngine.calculateForecast>;
    steps: CrisisDemoStep[];
  } {
    // 1. Reset mitigations and enable crisis mode
    db.isCrisisActive = true;
    db.activeMitigationId = undefined;

    const beforeForecast = ForecastEngine.calculateForecast(30, undefined, false);
    const crisisForecast = ForecastEngine.calculateForecast(30, undefined, true);

    const actions = ActionEngine.getCandidateActions();
    const topAction = actions[0]; // Reschedule supplier payment

    const policyRes = PolicyEngine.evaluateAction({
      actionType: topAction.actionType,
      financialImpact: topAction.financialImpact,
    });

    const steps: CrisisDemoStep[] = [
      {
        stepIndex: 1,
        stageName: 'Detect',
        title: 'Customer Payment Delay Detected',
        description: 'Delta Precision Engg payment of ₹80,000 (INV-1024) slipped by 18 days. Cash gap predicted in 8 days.',
        timestamp: new Date().toISOString(),
        data: {
          affectedCustomer: 'Delta Precision Engg',
          invoiceAmount: 80000,
          projectedMinCash: crisisForecast.projected30DayMinCash,
          riskLevel: 'HIGH',
          cashGap: crisisForecast.cashGapAmount,
        },
      },
      {
        stepIndex: 2,
        stageName: 'Diagnose',
        title: 'Root Cause Decomposed',
        description: 'Synchronized bottleneck: ₹80,000 receivable delay colliding with Apex Metal (₹60,000) & MSEDCL Power (₹55,000) obligations.',
        timestamp: new Date().toISOString(),
        data: {
          rootCause: crisisForecast.primaryRiskCause,
          totalOverdue: 112000,
          nonNegotiableOutflows: 110000,
        },
      },
      {
        stepIndex: 3,
        stageName: 'Decide',
        title: 'Expected Financial Value (EV) Optimization',
        description: 'Generated 4 candidate actions. Ranked "Reschedule Apex Metal by 7 Days" as top recommendation (EV: ₹52,000).',
        timestamp: new Date().toISOString(),
        data: {
          recommendedAction: topAction.title,
          expectedFinancialValue: topAction.expectedFinancialValue,
          probability: `${topAction.successProbability * 100}%`,
          netImpact: topAction.financialImpact,
        },
      },
      {
        stepIndex: 4,
        stageName: 'Validate',
        title: 'Deterministic Policy Guardrail Evaluation',
        description: 'Action ₹60,000 > ₹50,000 automated ceiling. Flagged for Human Approval. Safety policies verified.',
        timestamp: new Date().toISOString(),
        data: {
          policyStatus: policyRes.status,
          policyReason: policyRes.policyReason,
          requiresHumanApproval: true,
        },
      },
    ];

    // Log crisis detection event
    db.auditLogs.unshift({
      id: `aud_crisis_${Date.now()}`,
      timestamp: new Date().toISOString(),
      eventType: 'RISK_DETECTED',
      severity: 'CRITICAL',
      aiDecisionSummary: 'CRISIS TRIGGERED: Customer payment delay caused cash gap of ₹73,000 in 8 days.',
      actionTaken: 'Calculated high risk trajectory and generated EV mitigation set.',
      policyResult: 'REQUIRES_APPROVAL',
      approvalState: 'SYSTEM',
      actor: 'AI Autopilot Crisis Engine',
      financialImpactSimulated: `Deficit: -₹${crisisForecast.cashGapAmount.toLocaleString('en-IN')}`,
      details: {
        scenario: 'One-Click Crisis Demo Scenario',
        customer: 'Delta Precision Engg',
        delayedAmount: 80000,
      },
    });

    return {
      crisisActive: true,
      beforeForecast,
      crisisForecast,
      steps,
    };
  }

  public static resolveCrisis(): {
    crisisActive: boolean;
    mitigationApplied: string;
    resolvedForecast: ReturnType<typeof ForecastEngine.calculateForecast>;
    executionResult: ReturnType<typeof SandboxEngine.executeAction>;
  } {
    const topActionId = 'act_reschedule_supplier';
    const execution = SandboxEngine.executeAction(topActionId, 'Crisis Auto-Resolve / Human Approved');
    const resolvedForecast = ForecastEngine.calculateForecast(30, topActionId, true);

    return {
      crisisActive: true,
      mitigationApplied: topActionId,
      resolvedForecast,
      executionResult: execution,
    };
  }

  public static resetDemo() {
    db.resetToDefault();
    return {
      success: true,
      company: db.company,
      forecast: ForecastEngine.calculateForecast(30),
    };
  }
}
