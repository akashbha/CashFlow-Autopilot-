import { db } from './db.js';
import { CandidateAction, PolicyRule } from './types.js';

export interface PolicyEvaluationResult {
  status: 'PASSED' | 'REQUIRES_APPROVAL' | 'BLOCKED';
  requiresApproval: boolean;
  policyReason: string;
  triggeredRules: string[];
}

export class PolicyEngine {
  public static evaluateAction(action: {
    actionType: string;
    financialImpact: number;
    discountPercent?: number;
    isMoneyTransfer?: boolean;
    isCancellation?: boolean;
  }): PolicyEvaluationResult {
    const triggeredRules: string[] = [];

    // 1. Hard Block: Money Transfer Restriction
    if (action.isMoneyTransfer || action.actionType === 'DIRECT_BANK_TRANSFER') {
      return {
        status: 'BLOCKED',
        requiresApproval: false,
        policyReason: 'Action blocked by policy: Autonomous money disbursement/wire transfers are strictly prohibited.',
        triggeredRules: ['Autonomous Money Movement Restriction'],
      };
    }

    // 2. Hard Block: Payment / Invoice Cancellation
    if (action.isCancellation || action.actionType === 'CANCEL_INVOICE') {
      return {
        status: 'BLOCKED',
        requiresApproval: false,
        policyReason: 'Action blocked by policy: Autonomous cancellation or invoice write-off is permanently disallowed.',
        triggeredRules: ['Invoice / Payment Cancellation Restriction'],
      };
    }

    // 3. Discount Rule: Max 2.0%
    if (action.discountPercent !== undefined && action.discountPercent > 2.0) {
      return {
        status: 'BLOCKED',
        requiresApproval: false,
        policyReason: `Action blocked by policy: Requested discount rate of ${action.discountPercent}% exceeds the maximum 2.0% threshold.`,
        triggeredRules: ['Maximum Automated Early Payment Discount'],
      };
    }

    // 4. Threshold Rule: Action Amount > ₹50,000 requires human approval
    const maxThreshold = 50000;
    if (action.financialImpact > maxThreshold) {
      triggeredRules.push('Maximum Automated Financial Action Threshold');
      return {
        status: 'REQUIRES_APPROVAL',
        requiresApproval: true,
        policyReason: `Human approval required: Financial impact (₹${action.financialImpact.toLocaleString('en-IN')}) exceeds the automated threshold limit of ₹50,000.`,
        triggeredRules,
      };
    }

    return {
      status: 'PASSED',
      requiresApproval: false,
      policyReason: 'Action complies with all deterministic SME governance policies.',
      triggeredRules,
    };
  }

  public static getPolicies(): PolicyRule[] {
    return db.policies;
  }

  public static updatePolicy(policyId: string, updates: Partial<PolicyRule>): PolicyRule {
    const p = db.policies.find((item) => item.id === policyId);
    if (!p) {
      throw new Error(`Policy ${policyId} not found`);
    }
    Object.assign(p, updates);
    return p;
  }
}
