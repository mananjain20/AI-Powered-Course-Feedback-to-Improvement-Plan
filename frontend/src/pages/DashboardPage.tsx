import React from 'react';
import {
  MessageSquareText,
  Layers,
  Lightbulb,
  Clock,
  FilePlus2,
  ArrowRight,
  FolderOpen,
} from 'lucide-react';
import type { CourseAnalysis, PageId } from '../types/analysis';
import { StatCard } from '../components/StatCard';
import { ThemesChart } from '../components/ThemesChart';

interface DashboardPageProps {
  analyses: CourseAnalysis[];
  onNavigate: (page: PageId) => void;
  onSelectAnalysis: (id: string, targetPage?: PageId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  analyses,
  onNavigate,
  onSelectAnalysis,
}) => {
  const totalComments = analyses.reduce(
    (sum, a) => sum + a.feedbackComments.length,
    0
  );
  const totalThemes = analyses.reduce((sum, a) => sum + a.themes.length, 0);
  const totalActions = analyses.reduce(
    (sum, a) => sum + a.improvementActions.length,
    0
  );
  const pendingReviews = analyses.reduce(
    (sum, a) =>
      sum +
      a.improvementActions.filter((act) => act.reviewStatus === 'pending')
        .length,
    0
  );

  const allThemes = analyses.flatMap((a) => a.themes);
  const recentAnalyses = [...analyses]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-section-in">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E0F0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#E9E8F8] px-3 py-1 text-xs font-semibold text-[#1E293B]">
            Department Course Review Workspace
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#1E293B]">
            Course Feedback Overview
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Convert anonymized student feedback into evidence-backed, faculty-reviewed improvement plans.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="btn-press inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#8DB9F0] px-5 py-3 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#7AAAE8]"
        >
          <FilePlus2 className="h-4 w-4" />
          Create New Analysis
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Feedback Comments"
          value={totalComments}
          subtitle="Total anonymized comments submitted"
          icon={MessageSquareText}
          accent="blue"
        />
        <StatCard
          label="Themes Identified"
          value={totalThemes}
          subtitle="Synthesized across saved analyses"
          icon={Layers}
          accent="lavender"
        />
        <StatCard
          label="Improvement Actions"
          value={totalActions}
          subtitle="Evidence-linked suggestions drafted"
          icon={Lightbulb}
          accent="blue"
        />
        <StatCard
          label="Faculty Reviews Pending"
          value={pendingReviews}
          subtitle="Actions awaiting faculty decision"
          icon={Clock}
          accent="peach"
        />
      </div>

      {/* Chart + Recent Analyses */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ThemesChart
            themes={allThemes}
            onCreateNew={() => onNavigate('create')}
          />
        </div>

        <div className="lg:col-span-5">
          <div className="flex h-full flex-col rounded-2xl border border-[#E2E0F0] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#1E293B]">
                  Recent Analyses
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Saved locally in your browser
                </p>
              </div>
              {analyses.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="text-xs font-semibold text-[#2B5EA7] hover:underline"
                >
                  View all
                </button>
              )}
            </div>

            {recentAnalyses.length === 0 ? (
              <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#D5D3EA] bg-[#F9F8FD] px-5 py-10 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9E8F8] text-[#1E3A5F]">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#1E293B]">
                  No analyses created yet
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  Submit your first course feedback set to prepare an improvement plan.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('create')}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#E2E0F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#E9E8F8]"
                >
                  Create New Analysis
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {recentAnalyses.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectAnalysis(item.id, 'results')}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-[#E2E0F0] bg-[#FAFAFD] p-3.5 text-left transition-all duration-150 hover:border-[#8DB9F0] hover:bg-white"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#1E293B]">
                          {item.subject}
                        </p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {item.feedbackComments.length}{' '}
                          {item.feedbackComments.length === 1
                            ? 'comment'
                            : 'comments'}{' '}
                          · {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.status === 'completed'
                              ? 'bg-[#8DB9F0]/25 text-[#1E3A5F]'
                              : item.status === 'processing'
                              ? 'bg-[#E9E8F8] text-[#312E81]'
                              : 'bg-[#F5B69E]/35 text-[#7C2D12]'
                          }`}
                        >
                          {item.status === 'completed'
                            ? 'Completed'
                            : item.status === 'processing'
                            ? 'Analyzing...'
                            : item.status === 'failed'
                            ? 'Failed'
                            : 'Pending AI'}
                        </span>
                        <ArrowRight className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1E293B]" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
