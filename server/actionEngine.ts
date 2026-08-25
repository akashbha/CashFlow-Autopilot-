import { db } from './db.js';
import { CandidateAction } from './types.js';
import { PolicyEngine } from './policyEngine.js';

export class ActionEngine {
  public static calculateEV(
    probability: number,
    financialImpact: number,
    actionCost: number,
    riskPenalty: number = 0
  ): {
    ev: number;
    probabilityPercent: number;
    grossExpectedValue: number;
    directCost: number;
    riskPenaltyCost: number;
    formulaString: string;
  } {
    const grossEV = Math.round(probability * financialImpact);
    const netEV = Math.round(grossEV - actionCost - riskPenalty);
    const probPercent = Math.round(probability * 100);

    return {
      ev: netEV,
      probabilityPercent: probPercent,
      grossExpectedValue: grossEV,
      directCost: actionCost,
      riskPenaltyCost: riskPenalty,
      formulaString: `(${probPercent}% × ₹${financialImpact.toLocaleString('en-IN')}) - ₹${actionCost.toLocaleString('en-IN')} - ₹${riskPenalty.toLocaleString('en-IN')} = ₹${netEV.toLocaleString('en-IN')}`,
    };
  }

  public static getCandidateActions(): CandidateAction[] {
    const actionsRaw = [
      {
        id: 'act_reschedule_supplier',
        actionType: 'RESCHEDULE_SUPPLIER' as const,
        title: 'Reschedule Apex Metal Alloys Payment',
        targetEntity: 'Apex Metal Alloys & Sheets Ltd',
        targetEntityId: 'supp_1',
        description: 'Defer scheduled raw material payment of ₹60,000 by 7 days. Supplier agreement permits flexibility without contract penalties.',
        probability: 0.90,
        financialImpact: 60000,
        actionCost: 2000,
        riskPenalty: 0,
        riskLevel: 'LOW' as const,
        discountPercent: undefined,
      },
      {
        id: 'act_early_discount',
        actionType: 'OFFER_EARLY_PAYMENT_DISCOUNT' as const,
        title: 'Offer 1.5% Early-Payment Incentive',
        targetEntity: 'Delta Precision Engg (INV-1024)',
        targetEntityId: 'inv_1024',
        description: 'Offer a 1.5% settlement rebate (₹5,000 cost/rebate) to accelerate ₹70,000 cash recovery within 48 hours.',
        probability: 0.76,
        financialImpact: 70000,
        actionCost: 5000,
        riskPenalty: 0,
        riskLevel: 'MEDIUM' as const,
        discountPercent: 1.5,
      },
      {
        id: 'act_reminder_abc',
        actionType: 'SEND_REMINDER' as const,
        title: 'Send Automated Payment Reminder & Payment Link',
        targetEntity: 'ABC Traders & Auto Spares (INV-1023)',
        targetEntityId: 'inv_1023',
        description: 'Dispatch automated WhatsApp & Email escalation with UPI/Virtual Account payment link for overdue ₹48,500 balance.',
        probability: 0.82,
        financialImpact: 55000,
        actionCost: 0,
        riskPenalty: 0,
        riskLevel: 'LOW' as const,
        discountPercent: undefined,
      },
      {
        id: 'act_invoice_factoring',
        actionType: 'INVOICE_FACTORING' as const,
        title: 'TReDS Invoice Discounting (Tata AutoComp)',
        targetEntity: 'Tata AutoComp Vendor Unit (INV-1026)',
        targetEntityId: 'inv_1026',
        description: 'Factor verified tier-1 invoice of ₹90,500 on TReDS platform at 8.5% annualized discount cost (₹3,200 discount).',
        probability: 0.95,
        financialImpact: 90500,
        actionCost: 3200,
        riskPenalty: 0,
        riskLevel: 'LOW' as const,
        discountPercent: undefined,
      },
      {
        id: 'act_do_nothing',
        actionType: 'DO_NOTHING' as const,
        title: 'Do Nothing (Passive Monitoring)',
        targetEntity: 'Internal Treasury',
        description: 'Maintain existing payment schedules. Rely solely on organic customer clearing without proactive intervention.',
        probability: 1.0,
        financialImpact: 0,
        actionCost: 0,
        riskPenalty: 15000,
        riskLevel: 'HIGH' as const,
        discountPercent: undefined,
      },
    ];

    const actions: CandidateAction[] = actionsRaw.map((raw) => {
      const evCalc = this.calculateEV(raw.probability, raw.financialImpact, raw.actionCost, raw.riskPenalty);
      const policyRes = PolicyEngine.evaluateAction({
        actionType: raw.actionType,
        financialImpact: raw.financialImpact,
        discountPercent: raw.discountPercent,
      });

      const isCurrentActive = db.activeMitigationId === raw.id;

      return {
        id: raw.id,
        actionType: raw.actionType,
        title: raw.title,
        targetEntity: raw.targetEntity,
        targetEntityId: raw.targetEntityId,
        description: raw.description,
        successProbability: raw.probability,
        financialImpact: raw.financialImpact,
        actionCost: raw.actionCost,
        riskPenalty: raw.riskPenalty,
        expectedFinancialValue: evCalc.ev,
        riskLevel: raw.riskLevel,
        status: isCurrentActive ? 'EXECUTED' : 'PROPOSED',
        policyStatus: policyRes.status,
        policyReason: policyRes.policyReason,
        requiresHumanApproval: policyRes.requiresApproval,
        isRecommended: raw.id === 'act_reschedule_supplier', // Highest EV: ₹52,000
        evBreakdown: {
          probabilityPercent: evCalc.probabilityPercent,
          grossExpectedValue: evCalc.grossExpectedValue,
          directCost: evCalc.directCost,
          riskPenaltyCost: evCalc.riskPenaltyCost,
          netEV: evCalc.ev,
          formulaString: evCalc.formulaString,
        },
        executionResult: isCurrentActive
          ? {
              liquidityImprovement: 91000,
              executedAt: new Date().toISOString(),
              note: 'Simulated in Sandbox environment. Cash position improved.',
              newProjectedMinCash: 133000,
            }
          : undefined,
      };
    });

    // Sort descending by Expected Financial Value
    actions.sort((a, b) => b.expectedFinancialValue - a.expectedFinancialValue);
    db.candidateActions = actions;
    return actions;
  }
}
