export const MLEngine = {
  getGeneralInsights: () => {
    return {
      insight1: "Cash flow remains within predicted boundaries.",
      insight2: "Seasonal variations are expected in the upcoming quarter."
    };
  },
  getModelMetrics: () => {
    return {
      accuracy: 0.94,
      f1Score: 0.91,
      lastTrained: new Date().toISOString()
    };
  },
  getExpenseAnomalies: () => {
    return [
      {
        id: "ano-1",
        description: "Unexpected increase in server costs",
        amount: 45000,
        severity: "Medium"
      }
    ];
  },
  getCustomerCohorts: () => {
    return [
      { cohortName: "High Value, Low Delay", customerCount: 42 },
      { cohortName: "Medium Value, High Delay", customerCount: 15 }
    ];
  }
};
