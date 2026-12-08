import { useEffect, useState } from 'react';
import { Menu, GraduationCap } from 'lucide-react';
import type {
  CourseAnalysis,
  FacultyReviewStatus,
  NewAnalysisInput,
  PageId,
} from './types/analysis';
import {
  clearAllAnalysesStorage,
  createPendingAnalysis,
  loadActiveAnalysisId,
  loadAnalyses,
  saveActiveAnalysisId,
  saveAnalyses,
  updateActionReviewStatus,
} from './utils/storage';
import { analyzeCourseFeedback } from './services/analysisService';
import { Sidebar } from './components/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { CreateAnalysisPage } from './pages/CreateAnalysisPage';
import { AnalysisResultsPage } from './pages/AnalysisResultsPage';
import { ImprovementPlanPage } from './pages/ImprovementPlanPage';
import { PreviousAnalysesPage } from './pages/PreviousAnalysesPage';

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard Overview',
  create: 'Create New Analysis',
  results: 'Analysis Results',
  plan: 'Improvement Plan',
  history: 'Previous Analyses',
};

export function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [analyses, setAnalyses] = useState<CourseAnalysis[]>(() =>
    loadAnalyses()
  );
  const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(() =>
    loadActiveAnalysisId()
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    saveAnalyses(analyses);
  }, [analyses]);

  useEffect(() => {
    saveActiveAnalysisId(activeAnalysisId);
  }, [activeAnalysisId]);

  const activeAnalysis =
    analyses.find((item) => item.id === activeAnalysisId) ?? null;

  const executeAnalysis = async (
    targetId: string,
    input: NewAnalysisInput
  ) => {
    setIsSubmitting(true);
    try {
      const result = await analyzeCourseFeedback(input);
      const now = new Date().toISOString();
      setAnalyses((prev) =>
        prev.map((item) =>
          item.id === targetId
            ? {
                ...item,
                status: 'completed',
                errorMessage: undefined,
                updatedAt: now,
                ...result,
              }
            : item
        )
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred during AI analysis.';
      const now = new Date().toISOString();
      setAnalyses((prev) =>
        prev.map((item) =>
          item.id === targetId
            ? {
                ...item,
                status: 'failed',
                errorMessage: message,
                updatedAt: now,
              }
            : item
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAnalysis = (input: NewAnalysisInput) => {
    if (isSubmitting) return;
    const newEntry: CourseAnalysis = {
      ...createPendingAnalysis(input),
      status: 'processing',
    };
    setAnalyses((prev) => [newEntry, ...prev]);
    setActiveAnalysisId(newEntry.id);
    setActivePage('results');
    void executeAnalysis(newEntry.id, input);
  };

  const handleRetryAnalysis = (analysisId: string) => {
    if (isSubmitting) return;
    const target = analyses.find((a) => a.id === analysisId);
    if (!target) return;

    setAnalyses((prev) =>
      prev.map((item) =>
        item.id === analysisId
          ? {
              ...item,
              status: 'processing',
              errorMessage: undefined,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );

    void executeAnalysis(analysisId, {
      subject: target.subject,
      learningOutcomes: target.learningOutcomes,
      selectedComponents: target.selectedComponents,
      feedbackComments: target.feedbackComments,
    });
  };

  const handleSelectAnalysis = (id: string, targetPage: PageId = 'results') => {
    setActiveAnalysisId(id);
    setActivePage(targetPage);
  };

  const handleDeleteAnalysis = (id: string) => {
    setAnalyses((prev) => prev.filter((item) => item.id !== id));
    if (activeAnalysisId === id) {
      setActiveAnalysisId(null);
    }
  };

  const handleClearHistory = () => {
    clearAllAnalysesStorage();
    setAnalyses([]);
    setActiveAnalysisId(null);
  };

  const handleUpdateReviewStatus = (
    analysisId: string,
    actionId: string,
    status: FacultyReviewStatus
  ) => {
    setAnalyses((prev) =>
      updateActionReviewStatus(prev, analysisId, actionId, status)
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F7FC] text-[#1E293B]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        activeCourseName={activeAnalysis?.subject}
        historyCount={analyses.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="lg:pl-68">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E2E0F0] bg-white/95 px-4 py-3 backdrop-blur-xs lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9E8F8] text-[#1E3A5F]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-[#1E293B]">
              {PAGE_TITLES[activePage]}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg border border-[#E2E0F0] p-2 text-[#1E293B] hover:bg-[#E9E8F8]/60"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div key={activePage} className="animate-section-in">
            {activePage === 'dashboard' && (
              <DashboardPage
                analyses={analyses}
                onNavigate={setActivePage}
                onSelectAnalysis={handleSelectAnalysis}
              />
            )}

            {activePage === 'create' && (
              <CreateAnalysisPage
                onSubmitAnalysis={handleCreateAnalysis}
                isSubmitting={isSubmitting}
              />
            )}

            {activePage === 'results' && (
              <AnalysisResultsPage
                analysis={activeAnalysis}
                onNavigate={setActivePage}
                onRetryAnalysis={handleRetryAnalysis}
                isSubmitting={isSubmitting}
              />
            )}

            {activePage === 'plan' && (
              <ImprovementPlanPage
                analysis={activeAnalysis}
                onUpdateReviewStatus={handleUpdateReviewStatus}
                onNavigate={setActivePage}
              />
            )}

            {activePage === 'history' && (
              <PreviousAnalysesPage
                analyses={analyses}
                activeAnalysisId={activeAnalysisId}
                onSelectAnalysis={handleSelectAnalysis}
                onDeleteAnalysis={handleDeleteAnalysis}
                onClearHistory={handleClearHistory}
                onNavigate={setActivePage}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
