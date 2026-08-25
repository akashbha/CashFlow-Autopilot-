import { db } from './db.js';
import { DailyForecastPoint, ForecastSummary } from './types.js';

export class ForecastEngine {
  public static calculateForecast(
    daysAhead: number = 30,
    activeMitigationId?: string,
    crisisOverride?: boolean
  ): ForecastSummary {
    const isCrisis = crisisOverride !== undefined ? crisisOverride : db.isCrisisActive;
    const mitigation = activeMitigationId || db.activeMitigationId;

    const baseCash = db.company.availableCash; // ₹4,82,000
    const safeThreshold = db.company.minSafeCashThreshold; // ₹1,00,000
    const timeline: DailyForecastPoint[] = [];

    const baseDate = new Date('2026-08-25T08:00:00Z');
    let runningCash = baseCash;
    let minCash = runningCash;
    let minCashDate = baseDate.toISOString().split('T')[0];
    let daysToMinCash = 0;
    let totalInflow = 0;
    let totalOutflow = 0;

    // Simulate daily cash movement with high precision
    for (let d = 0; d <= daysAhead; d++) {
      const currentDate = new Date(baseDate.getTime() + d * 24 * 60 * 60 * 1000);
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'short' });
      const dayOfMonth = currentDate.getDate();

      let expectedInflow = 0;
      let expectedOutflow = 0;
      const keyEvents: string[] = [];

      if (d === 0) {
        timeline.push({
          date: dateStr,
          dayIndex: 0,
          dayName,
          isToday: true,
          actualCash: baseCash,
          projectedCash: baseCash,
          expectedInflow: 0,
          expectedOutflow: 0,
          netDailyFlow: 0,
          isRiskZone: false,
          minThreshold: safeThreshold,
          keyEvents: ['Opening Balance: ₹4,82,000'],
        });
        continue;
      }

      // Scheduled Recurring Outflows
      // 1. Payroll: on 28th/1st
      if (d === 6) { // Aug 31 (month end)
        const payrollAmt = 180000;
        expectedOutflow += payrollAmt;
        keyEvents.push('Staff Salary Disbursement (Phase 1): ₹1.80L');
      }

      // 2. Supplier Obligation #1: Apex Metal Alloys (₹60,000 on Day 6 / Aug 31)
      if (d === 6) {
        if (mitigation === 'act_reschedule_supplier' || mitigation === 'act_crisis_reschedule') {
          keyEvents.push('Apex Metal Rescheduled to Day 13 (+₹60K liquidity preserved)');
        } else {
          expectedOutflow += 60000;
          keyEvents.push('Apex Metal Alloys Obligation: ₹60,000');
        }
      }

      // If supplier rescheduled, outflow occurs on day 13 instead
      if (d === 13 && (mitigation === 'act_reschedule_supplier' || mitigation === 'act_crisis_reschedule')) {
        expectedOutflow += 60000;
        keyEvents.push('Apex Metal Alloys (Rescheduled Outflow): ₹60,000');
      }

      // 3. Electricity & Power (MSEDCL: ₹55,000 on Day 8 / Sep 2)
      if (d === 8) {
        expectedOutflow += 55000;
        keyEvents.push('MSEDCL Electricity Tariff: ₹55,000 (Non-negotiable)');
      }

      // 4. Rent (Chakan Midc Industrial Park: ₹75,000 on Day 11 / Sep 5)
      if (d === 11) {
        expectedOutflow += 75000;
        keyEvents.push('MIDC Factory Premises Rent: ₹75,000');
      }

      // 5. Inflow: ABC Traders INV-1023 (₹48,500)
      if (d === 3) {
        if (mitigation === 'act_reminder_abc' || mitigation === 'act_early_discount') {
          expectedInflow += 48500;
          keyEvents.push('ABC Traders Payment Recovered: ₹48,500');
        } else {
          // Delayed to Day 14
          keyEvents.push('ABC Traders Payment Delayed (+11 days delay)');
        }
      }
      if (d === 14 && !(mitigation === 'act_reminder_abc' || mitigation === 'act_early_discount')) {
        expectedInflow += 48500 * 0.82; // discount probability
        keyEvents.push('ABC Traders Expected Receipt: ₹39,770');
      }

      // 6. Inflow: Delta Precision INV-1024 (₹80,000)
      if (isCrisis) {
        // Crisis mode: Delta Precision payment is postponed heavily past day 18
        if (mitigation === 'act_early_discount' || mitigation === 'act_crisis_accelerate') {
          if (d === 4) {
            expectedInflow += 78800; // 1.5% discount cleared
            keyEvents.push('Delta Precision Early Clearance: ₹78,800');
          }
        } else {
          keyEvents.push('CRISIS ALERT: Delta Precision ₹80,000 Payment Delayed by 18 days');
          if (d === 22) {
            expectedInflow += 80000 * 0.7;
            keyEvents.push('Delta Precision Delayed Inflow: ₹56,000');
          }
        }
      } else {
        // Normal mode
        if (d === 7) {
          expectedInflow += 40000;
          keyEvents.push('Delta Precision Partial Inflow: ₹40,000');
        }
      }

      // 7. Tata AutoComp & Mahindra Die-Cast regular collections
      if (d === 9) {
        expectedInflow += 65000;
        keyEvents.push('Mahindra Die-Cast Receipt: ₹65,000');
      }
      if (d === 15) {
        expectedInflow += 90500;
        keyEvents.push('Tata AutoComp Receipt: ₹90,500');
      }
      if (d === 20) {
        expectedInflow += 120000;
        keyEvents.push('Mid-Month Tier-2 Client Batches: ₹1,20,000');
      }
      if (d === 25) {
        expectedOutflow += 95000;
        keyEvents.push('GST Challan GSTR-3B & Taxes: ₹95,000');
      }
      if (d === 28) {
        expectedInflow += 140000;
        keyEvents.push('OEM Client Clearance: ₹1,40,000');
      }

      // Baseline small operational drift
      if (d > 0 && d % 4 === 0 && d !== 8 && d !== 11) {
        expectedOutflow += 15000;
        keyEvents.push('Operational Consumables & Freight: ₹15,000');
      }

      runningCash = runningCash + expectedInflow - expectedOutflow;
      totalInflow += expectedInflow;
      totalOutflow += expectedOutflow;

      if (runningCash < minCash) {
        minCash = runningCash;
        minCashDate = dateStr;
        daysToMinCash = d;
      }

      const isRiskZone = runningCash < safeThreshold;

      timeline.push({
        date: dateStr,
        dayIndex: d,
        dayName,
        isToday: false,
        projectedCash: Math.round(runningCash),
        expectedInflow: Math.round(expectedInflow),
        expectedOutflow: Math.round(expectedOutflow),
        netDailyFlow: Math.round(expectedInflow - expectedOutflow),
        isRiskZone,
        minThreshold: safeThreshold,
        keyEvents,
      });
    }

    // Determine risk status
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    let gapPredictedInDays: number | null = null;
    let cashGapAmount = 0;

    if (minCash < 0) {
      riskLevel = 'CRITICAL';
      cashGapAmount = Math.abs(minCash) + safeThreshold;
      gapPredictedInDays = daysToMinCash;
    } else if (minCash < safeThreshold) {
      riskLevel = isCrisis ? 'HIGH' : 'MEDIUM';
      cashGapAmount = safeThreshold - minCash;
      gapPredictedInDays = daysToMinCash;
    } else {
      riskLevel = 'LOW';
      cashGapAmount = 0;
      gapPredictedInDays = null;
    }

    let primaryRiskCause = 'Cash reserves healthy with balanced collection cycles.';
    if (riskLevel === 'CRITICAL' || riskLevel === 'HIGH') {
      primaryRiskCause =
        'Delayed customer receivables (Delta Precision ₹80K + ABC Traders ₹48.5K) overlapping with fixed month-end payroll (₹1.80L) and non-negotiable power bills (₹55K).';
    } else if (riskLevel === 'MEDIUM') {
      primaryRiskCause =
        'Delayed customer receivables (ABC Traders ₹48,500) colliding with Apex Metal raw material obligation (₹60,000) and power tariff (₹55,000) in 8 days.';
    }

    return {
      currentCash: baseCash,
      projected30DayMinCash: Math.round(minCash),
      minCashDate,
      daysToMinCash,
      projected30DayEndCash: Math.round(timeline[Math.min(30, daysAhead)]?.projectedCash || runningCash),
      projected60DayEndCash: Math.round(timeline[Math.min(60, daysAhead)]?.projectedCash || runningCash),
      totalExpectedInflow30D: Math.round(totalInflow),
      totalExpectedOutflow30D: Math.round(totalOutflow),
      riskLevel,
      cashGapAmount: Math.round(cashGapAmount),
      gapPredictedInDays,
      primaryRiskCause,
      timeline,
    };
  }
}
