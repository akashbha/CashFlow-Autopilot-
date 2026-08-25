# CashFlow Autopilot

CashFlow Autopilot is an AI-powered financial operations dashboard, designed for SME financial intelligence. It features predictive risk management, cash flow forecasting, and automated mitigation actions.

## Features
- **30-Day Cash Flow Forecast**: Predictive models for tracking your cash runway.
- **Liquidity Risk Analysis**: Automatic flagging of overdue accounts and AI-driven recommendations.
- **Financial Copilot**: Natural language interface for querying financial data.
- **What-If Simulations**: Run scenarios like delayed receivables or unexpected expenses.

## Tech Stack
- Frontend: React (Vite), Tailwind CSS, Framer Motion, Recharts
- Backend: Express (TypeScript)
- AI: Google GenAI (Gemini)

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` file and set your Gemini API key:
   ```bash
   GEMINI_API_KEY=your_key_here
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## License
MIT
