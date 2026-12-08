import React, { useState } from 'react';
import {
  Search,
  Trash2,
  FolderOpen,
  ArrowRight,
  FilePlus2,
} from 'lucide-react';
import {
  SUPPORTED_SUBJECTS,
  type CourseAnalysis,
  type PageId,
  type SupportedSubject,
} from '../types/analysis';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface PreviousAnalysesPageProps {
  analyses: CourseAnalysis[];
  activeAnalysisId: string | null;
  onSelectAnalysis: (id: string, targetPage?: PageId) => void;
  onDeleteAnalysis: (id: string) => void;
  onClearHistory: () => void;
  onNavigate: (page: PageId) => void;
}

export const PreviousAnalysesPage: React.FC<PreviousAnalysesPageProps> = ({
  analyses,
  activeAnalysisId,
  onSelectAnalysis,
  onDeleteAnalysis,
  onClearHistory,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SupportedSubject>(
    'all'
  );
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CourseAnalysis | null>(null);

  const sorted = [...analyses].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const filtered = sorted.filter((item) => {
    const matchesSubject =
      subjectFilter === 'all' || item.subject === subjectFilter;
    const matchesSearch = item.subject
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesSubject && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-section-in">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E0F0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E293B]">
            Previous Analyses
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Reopen saved course feedback analyses stored locally in your browser.
          </p>
        </div>

        {analyses.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#F5B69E] bg-[#F5B69E]/20 px-4 py-2.5 text-xs font-semibold text-[#7C2D12] transition-colors hover:bg-[#F5B69E]/35"
          >
            <Trash2 className="h-4 w-4" />
            Clear History
          </button>
        )}
      </div>

      {analyses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5D3EA] bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E9E8F8] text-[#1E3A5F]">
            <FolderOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[#1E293B]">
            No Saved Analyses Found
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[#64748B]">
            Analyses you create are automatically saved in browser storage so you can revisit them anytime.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8DB9F0] px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#7AAAE8]"
          >
            <FilePlus2 className="h-4 w-4" />
            Create New Analysis
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Search & Subject Filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSubjectFilter('all')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  subjectFilter === 'all'
                    ? 'bg-[#8DB9F0] text-[#0F172A]'
                    : 'border border-[#E2E0F0] bg-white text-[#475569] hover:bg-[#E9E8F8]/60'
                }`}
              >
                All Subjects
              </button>
              {SUPPORTED_SUBJECTS.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSubjectFilter(subj)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    subjectFilter === subj
                      ? 'bg-[#8DB9F0] text-[#0F172A]'
                      : 'border border-[#E2E0F0] bg-white text-[#475569] hover:bg-[#E9E8F8]/60'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by subject..."
                className="w-full rounded-xl border border-[#E2E0F0] bg-white py-2 pr-4 pl-10 text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#8DB9F0] focus:outline-none focus:ring-2 focus:ring-[#8DB9F0]/35"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E0F0] bg-white p-8 text-center text-sm text-[#64748B]">
              No saved analyses match “{searchQuery}”.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const isActive = item.id === activeAnalysisId;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 transition-all duration-150 sm:flex-row sm:items-center ${
                      isActive
                        ? 'border-[#8DB9F0] ring-1 ring-[#8DB9F0]/40'
                        : 'border-[#E2E0F0] hover:border-[#8DB9F0]/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-semibold text-[#1E293B]">
                          {item.subject}
                        </h2>
                        {isActive && (
                          <span className="rounded-full bg-[#8DB9F0]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A5F]">
                            Active
                          </span>
                        )}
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
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">
                        Created {new Date(item.createdAt).toLocaleString()} ·{' '}
                        {item.feedbackComments.length} comments ·{' '}
                        {item.learningOutcomes.length} CLOs
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectAnalysis(item.id, 'results')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#8DB9F0] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#7AAAE8]"
                      >
                        Open Results
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAnalysis(item.id, 'plan')}
                        className="rounded-xl border border-[#E2E0F0] bg-[#F8F8FC] px-3.5 py-2 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#E9E8F8]"
                      >
                        Improvement Plan
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-xl p-2 text-[#64748B] transition-colors hover:bg-[#F5B69E]/30 hover:text-[#7C2D12]"
                        aria-label={`Delete ${item.subject}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        open={confirmClearAll}
        title="Clear All Saved Analyses?"
        message={`This will permanently remove all ${analyses.length} saved course analyses from your browser storage. This action cannot be undone.`}
        confirmLabel="Clear All History"
        onConfirm={() => {
          onClearHistory();
          setConfirmClearAll(false);
        }}
        onCancel={() => setConfirmClearAll(false)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Saved Analysis?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.subject}" from browser storage?`
            : ''
        }
        confirmLabel="Delete Analysis"
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteAnalysis(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
