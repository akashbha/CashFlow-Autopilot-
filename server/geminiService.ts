import { GoogleGenAI } from '@google/genai';
import { db } from './db.js';
import { ForecastEngine } from './forecastEngine.js';
import { ActionEngine } from './actionEngine.js';

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

export class GeminiService {
  public static async answerFinancialQuery(userQuery: string): Promise<{ answer: string; isMock: boolean }> {
    const aiMode = process.env.AI_MODE || 'mock';
    const apiKey = process.env.GEMINI_API_KEY;

    const forecast = ForecastEngine.calculateForecast(30);
    const actions = ActionEngine.getCandidateActions();
    const overdueInvoices = db.invoices.filter((i) => i.status === 'overdue');

    // Context summary for grounding
    const financialContext = {
      companyName: db.company.name,
      industry: db.company.industry,
      availableCash: `₹${db.company.availableCash.toLocaleString('en-IN')}`,
      monthlyRevenue: `₹${db.company.monthlyRevenue.toLocaleString('en-IN')}`,
      projected30DayMinCash: `₹${forecast.projected30DayMinCash.toLocaleString('en-IN')}`,
      cashGap: `₹${forecast.cashGapAmount.toLocaleString('en-IN')}`,
      riskLevel: forecast.riskLevel,
      gapPredictedInDays: forecast.gapPredictedInDays,
      primaryRiskCause: forecast.primaryRiskCause,
      overdueInvoices: overdueInvoices.map((inv) => ({
        invoice: inv.invoiceNumber,
        customer: inv.customerName,
        amount: `₹${inv.amount.toLocaleString('en-IN')}`,
        daysOverdue: inv.daysOverdue,
        paymentProbability: `${Math.round(inv.paymentProbability * 100)}%`,
      })),
      topRecommendedAction: actions[0]
        ? {
            title: actions[0].title,
            impact: `₹${actions[0].financialImpact.toLocaleString('en-IN')}`,
            ev: `₹${actions[0].expectedFinancialValue.toLocaleString('en-IN')}`,
            policyStatus: actions[0].policyStatus,
          }
        : null,
    };

    // If mock mode or no api key, use deterministic knowledge engine
    if (aiMode === 'mock' || !apiKey) {
      return {
        answer: this.getDeterministicAnswer(userQuery, financialContext),
        isMock: true,
      };
    }

    try {
      const ai = getGeminiClient();
      if (!ai) {
        return {
          answer: this.getDeterministicAnswer(userQuery, financialContext),
          isMock: true,
        };
      }

      const prompt = `You are CashFlow Autopilot, the AI Chief Financial Operations Officer for "${db.company.name}" (an Indian SME in Pune).
Strictly answer the user's question using ONLY the provided real-time financial ground truth data below. Do not invent or hallucinate any numbers or entities.

Ground Truth Financial Context:
${JSON.stringify(financialContext, null, 2)}

User Question: "${userQuery}"

Provide a concise, direct, professional response with specific INR ₹ numbers, actionable recommendations, and policy notes.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
      });

      return {
        answer: response.text || this.getDeterministicAnswer(userQuery, financialContext),
        isMock: false,
      };
    } catch (err) {
      console.warn('Gemini API query failed, falling back to deterministic response:', err);
      return {
        answer: this.getDeterministicAnswer(userQuery, financialContext),
        isMock: true,
      };
    }
  }

  private static getDeterministicAnswer(
    query: string,
    context: {
      companyName: string;
      availableCash: string;
      projected30DayMinCash: string;
      cashGap: string;
      riskLevel: string;
      primaryRiskCause: string;
      gapPredictedInDays: number | null;
      topRecommendedAction: { title: string; impact: string; ev: string } | null;
    }
  ): string {
    const q = query.toLowerCase();

    if (q.includes('why') && (q.includes('risk') || q.includes('gap') || q.includes('shortage'))) {
      return `### Root Cause of Cash Flow Risk

Your current cash risk is **${context.riskLevel}** with a projected minimum balance of **${context.projected30DayMinCash}** in **${context.gapPredictedInDays || 8} days** (below your ₹1.00L safety threshold).

**Key Contributing Factors:**
1. **Delayed Receivables**: ₹1.12L in overdue invoices from **ABC Traders (₹48,500, 8d overdue)** and **Delta Precision (₹80,000, 11d overdue)**.
2. **Synchronized Outflows**: Upcoming supplier obligation to **Apex Metal Alloys (₹60,000)** on Aug 31 and mandatory **MSEDCL electricity bill (₹55,000)** on Sep 02.
3. **Recommended Fix**: Rescheduling the Apex Metal supplier obligation by 7 days preserves ₹60,000 in immediate liquidity with an Expected Financial Value (EV) of **₹52,000**.`;
    }

    if (q.includes('customer') || q.includes('follow up') || q.includes('who to contact') || q.includes('overdue')) {
      return `### Priority Customer Follow-up List

1. **ABC Traders & Auto Spares (INV-1023)**:
   - **Amount:** ₹48,500 (8 days overdue)
   - **ML Payment Probability:** 82%
   - **Recommended Move:** Dispatch automated WhatsApp reminder with 1-click UPI collection link.

2. **Delta Precision Engg (INV-1024)**:
   - **Amount:** ₹80,000 (11 days overdue)
   - **ML Payment Probability:** 65% (High Risk)
   - **Recommended Move:** Offer a 1.5% prompt settlement incentive (₹5,000 rebate) to unlock ₹70,000 within 48 hours.`;
    }

    if (q.includes('revenue') && (q.includes('fall') || q.includes('drop') || q.includes('15%') || q.includes('-15%'))) {
      return `### Impact of a 15% Revenue Contraction

If monthly revenue drops by 15% (from ₹25.40L to ~₹21.59L):
- **30-Day Minimum Cash:** Plunges from ${context.projected30DayMinCash} to **-₹38,000** (Critical Deficit).
- **Emergency Working Capital Gap:** **₹1,38,000** required to maintain payroll and utility commitments.
- **Recommended Action:** Execute TReDS invoice discounting on Tata AutoComp invoice (₹90,500) and enforce 7-day payment deferral on non-critical suppliers.`;
    }

    if (q.includes('improve') || q.includes('action') || q.includes('best move') || q.includes('recommend')) {
      return `### Top Financial Actions to Improve Liquidity

1. **Reschedule Apex Metal Alloys Payment (Top EV: ₹52,000)**:
   - Defers ₹60,000 obligation by 7 days (90% supplier agreement probability).
2. **Offer 1.5% Early Payment Incentive to Delta Precision (EV: ₹48,200)**:
   - Accelerates ₹70,000 collection with ₹5,000 incentive cost.
3. **Automated WhatsApp Payment Reminder for ABC Traders (EV: ₹45,100)**:
   - Recovers ₹48,500 with zero direct cost.

Executing **Action 1** completely resolves your 8-day cash gap in sandbox simulation.`;
    }

    return `### CashFlow Autopilot Financial Status for ${context.companyName}

- **Available Liquidity:** ${context.availableCash}
- **30-Day Forecast Minimum:** ${context.projected30DayMinCash}
- **Risk Assessment:** ${context.riskLevel} (${context.primaryRiskCause})
- **Top Recommended Action:** ${context.topRecommendedAction?.title || 'Reschedule Apex Metal Alloys Payment'} with an Expected Value of ${context.topRecommendedAction?.ev || '₹52,000'}.

You can approve and test this action safely in the **AI Action Center** under Sandbox Mode.`;
  }
}
