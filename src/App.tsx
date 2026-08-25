import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { CrisisDemoModal } from './components/CrisisDemoModal';
import { AIAnalysisDrawer } from './components/AIAnalysisDrawer';
import { AICopilotDrawer } from './components/AICopilotDrawer';
import { EVCalculatorModal } from './components/EVCalculatorModal';
import { DashboardPage } from './pages/DashboardPage';
import { ForecastPage } from './pages/ForecastPage';
import { ReceivablesPage } from './pages/ReceivablesPage';
import { ActionsPage } from './pages/ActionsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { InsightsPage } from './pages/InsightsPage';
import { AuditPage } from './pages/AuditPage';
import { SettingsPage } from './pages/SettingsPage';
import { api, DashboardData } from './api';
import { CandidateAction } from './types';

export const App: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Modals & Drawers
  const [isCrisisModalOpen, setIsCrisisModalOpen] = useState<boolean>(false);
  const [isAnalysisDrawerOpen, setIsAnalysisDrawerOpen] = useState<boolean>(false);
  const [isCopilotDrawerOpen, setIsCopilotDrawerOpen] = useState<boolean>(false);
  const [selectedActionForEV, setSelectedActionForEV] = useState<CandidateAction | null>(null);
  const [isEVModalOpen, setIsEVModalOpen] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getDashboard(30);
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Global shortcut for Copilot (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCopilotDrawerOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOpenEV = (action: CandidateAction) => {
    setSelectedActionForEV(action);
    setIsEVModalOpen(true);
  };

  const handleExecuteAction = async (actionId: string) => {
    try {
      await api.executeSandboxAction(actionId, 'Finance Director');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetDemo = async () => {
    try {
      await api.resetDemo();
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <HashRouter>
      <div className="flex min-h-screen bg-[#050505] text-[#e5e5e5] font-sans selection:bg-indigo-600 selection:text-white">
        {/* Left SaaS Sidebar */}
        <Sidebar
          onOpenCrisisDemo={() => setIsCrisisModalOpen(true)}
          onOpenCopilot={() => setIsCopilotDrawerOpen(true)}
          isCrisisActive={dashboardData?.isCrisisActive}
        />

        {/* Main App Canvas */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#050505]">
          {/* Top Bar Navigation */}
          <TopBar
            companyName={dashboardData?.company.name || 'ShreeTech Components Pvt. Ltd.'}
            isCrisisActive={dashboardData?.isCrisisActive}
            onOpenCrisisDemo={() => setIsCrisisModalOpen(true)}
            onOpenCopilot={() => setIsCopilotDrawerOpen(true)}
            onResetDemo={handleResetDemo}
          />

          {/* Dynamic Page Router View */}
          <main className="flex-1 pb-16 bg-[#050505]">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/dashboard"
                element={
                  <DashboardPage
                    data={dashboardData}
                    loading={loading}
                    onOpenAnalysis={() => setIsAnalysisDrawerOpen(true)}
                    onOpenEVModal={handleOpenEV}
                    onExecuteAction={handleExecuteAction}
                    onOpenCrisisDemo={() => setIsCrisisModalOpen(true)}
                  />
                }
              />
              <Route path="/forecast" element={<ForecastPage />} />
              <Route path="/receivables" element={<ReceivablesPage />} />
              <Route
                path="/actions"
                element={
                  <ActionsPage
                    actions={dashboardData?.candidateActions || []}
                    loading={loading}
                    onRefresh={loadData}
                  />
                }
              />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/simulator" element={<SimulatorPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/audit" element={<AuditPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>

        {/* Global Floating Copilot Trigger */}
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 group">
          <button
            id="floating-copilot-btn"
            onClick={() => setIsCopilotDrawerOpen(true)}
            title="Open AI Financial Copilot (Cmd+K)"
            className="w-12 h-12 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-2xl shadow-indigo-950 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 border border-indigo-400/30 cursor-pointer"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </button>
        </div>

        {/* Global Drawers & Modals */}
        <CrisisDemoModal
          isOpen={isCrisisModalOpen}
          onClose={() => setIsCrisisModalOpen(false)}
          onRefreshData={loadData}
        />

        <AIAnalysisDrawer
          isOpen={isAnalysisDrawerOpen}
          onClose={() => setIsAnalysisDrawerOpen(false)}
          onSelectAction={(action) => {
            handleOpenEV(action);
          }}
        />

        <AICopilotDrawer
          isOpen={isCopilotDrawerOpen}
          onClose={() => setIsCopilotDrawerOpen(false)}
        />

        <EVCalculatorModal
          action={selectedActionForEV}
          isOpen={isEVModalOpen}
          onClose={() => setIsEVModalOpen(false)}
        />
      </div>
    </HashRouter>
  );
};

export default App;
