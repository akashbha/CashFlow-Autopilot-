import { ForecastEngine } from './forecastEngine.js';
import { ActionEngine } from './actionEngine.js';
import { SimulationParams, SimulationResult } from './types.js';

export class SimulatorEngine {
  public static runSimulation(params: SimulationParams): SimulationResult {
    const baseline = ForecastEngine.calculateForecast(30);

    const baseCash = baseline.currentCash;
    const threshold = 100000;
    const days = 30;

    const timeline: {
      date: string;
      dayIndex: number;
      baselineCash: number;
      simulatedCash: number;
      threshold: number;
    }[] = [];

    let simRunningCash = baseCash;
    let simMinCash = simRunningCash;

    for (let d = 0; d <= days; d++) {
      const basePoint = baseline.timeline[d] || baseline.timeline[baseline.timeline.length - 1];
      let simInflow = basePoint.expectedInflow;
      let simOutflow = basePoint.expectedOutflow;

      if (d > 0) {
        // Apply revenue change
        if (params.revenueChangePercent !== 0) {
          simInflow = simInflow * (1 + params.revenueChangePercent / 100);
        }

        // Apply customer payment delay: push inflows back
        if (params.customerPaymentDelayDays > 0) {
          if (d <= params.customerPaymentDelayDays) {
            simInflow = simInflow * 0.2; // 80% delayed
          } else if (d > params.customerPaymentDelayDays) {
            simInflow = simInflow * 1.35; // catch up later
          }
        }

        // Apply expense increase
        if (params.expenseIncreasePercent > 0) {
          simOutflow = simOutflow * (1 + params.expenseIncreasePercent / 100);
        }

        // Apply supplier payment delay: push outflows back
        if (params.supplierPaymentDelayDays > 0) {
          if (d <= params.supplierPaymentDelayDays) {
            simOutflow = simOutflow * 0.3; // delayed outflow
          } else {
            simOutflow = simOutflow * 1.25;
          }
        }

        // Apply unexpected expense on Day 5
        if (d === 5 && params.unexpectedExpense > 0) {
          simOutflow += params.unexpectedExpense;
        }

        simRunningCash = simRunningCash + simInflow - simOutflow;
      }

      if (simRunningCash < simMinCash) {
        simMinCash = simRunningCash;
      }

      timeline.push({
        date: basePoint.date,
        dayIndex: d,
        baselineCash: basePoint.projectedCash,
        simulatedCash: Math.round(simRunningCash),
        threshold,
      });
    }

    let simRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    let emergencyFunding = 0;
    let simGap = 0;

    if (simMinCash < 0) {
      simRisk = 'CRITICAL';
      emergencyFunding = Math.abs(simMinCash) + threshold;
      simGap = emergencyFunding;
    } else if (simMinCash < threshold) {
      simRisk = 'HIGH';
      simGap = threshold - simMinCash;
      emergencyFunding = simGap;
    } else {
      simRisk = 'LOW';
      simGap = 0;
      emergencyFunding = 0;
    }

    // Dynamic AI Mitigation Recommendation
    let aiMitigationRecommendation = '';
    if (emergencyFunding > 150000) {
      aiMitigationRecommendation = `CRITICAL DEFICIT DETECTED: Accelerate ₹1,40,000 of receivables through immediate 1.5% prompt settlement incentives, execute TReDS invoice discounting on Tata AutoComp (₹90,500), and reschedule ₹60,000 of non-critical supplier obligations by 14 days to avert a ₹${emergencyFunding.toLocaleString('en-IN')} cash crater.`;
    } else if (emergencyFunding > 50000) {
      aiMitigationRecommendation = `HIGH DEFICIT WARNING: Accelerate ₹55,000 of receivables from ABC Traders and reschedule ₹60,000 of Apex Metal supplier obligations to preserve ₹1,15,000 in immediate working capital.`;
    } else if (emergencyFunding > 0) {
      aiMitigationRecommendation = `MODERATE RISK: Dispatch automated payment reminder links to tier-2 customers and defer minor discretionary consumables by 7 days.`;
    } else {
      aiMitigationRecommendation = `STABLE SCENARIO: Projected cash balances remain safely above the ₹1,00,000 minimum threshold across the full 30-day window.`;
    }

    return {
      params,
      baselineMinCash: baseline.projected30DayMinCash,
      baselineGap: baseline.cashGapAmount,
      baselineRisk: baseline.riskLevel,
      simulatedMinCash: Math.round(simMinCash),
      simulatedGap: Math.round(simGap),
      simulatedRisk: simRisk,
      emergencyFundingRequired: Math.round(emergencyFunding),
      comparisonTimeline: timeline,
      aiMitigationRecommendation,
      recommendedActions: ActionEngine.getCandidateActions().slice(0, 3),
    };
  }
}
