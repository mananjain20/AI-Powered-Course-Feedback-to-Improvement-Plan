import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Clock,
  FilePlus2,
} from 'lucide-react';
import type {
  CourseAnalysis,
  FacultyReviewStatus,
  PageId,
} from '../types/analysis';

interface ImprovementPlanPageProps {
  analysis: CourseAnalysis | null;
  onUpdateReviewStatus: (
    analysisId: string,
    actionId: string,
    status: FacultyReviewStatus
  ) => void;
  onNavigate: (page: PageId) => void;
}

const STATUS_BADGE: Record<
  FacultyReviewStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'Pending Faculty Review',
    className: 'bg-[#F5B69E]/35 text-[#7C2D12]',
  },
  accepted: {
    label: 'Accepted',
    className: 'bg-emerald-100 text-emerald-900',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-100 text-rose-900',
  },
  needs_discussion: {
    label: 'Requires Further Discussion',
    className: 'bg-[#E9E8F8] text-[#312E81]',
  },
};

export const ImprovementPlanPage: React.FC<ImprovementPlanPageProps> = ({
  analysis,
  onUpdateReviewStatus,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | FacultyReviewStatus>('all');

  const actions = analysis?.improvementActions ?? [];
  const filteredActions =
    filter === 'all'
      ? actions
      : actions.filter((act) => act.reviewStatus === filter);

  return (
    <div className="space-y-6 animate-section-in">
      {/* Header */}
      <div className="rounded-2xl border border-[#E2E0F0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Faculty Decision Workspace
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1E293B]">
              Course Improvement Plan
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              {analysis
                ? `Reviewing suggestions for ${analysis.subject}`
                : 'Select or create an analysis to review improvement actions.'}
            </p>
          </div>
        </div>

        {/* Governance Banner */}
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#8DB9F0]/60 bg-[#E9E8F8]/55 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2B5EA7]" />
          <div className="text-xs leading-relaxed text-[#1E293B]">
            <p className="font-semibold">
              AI Suggestions Are Never Automatically Adopted
            </p>
            <p className="mt-0.5 text-[#475569]">
              Every suggested improvement must be explicitly reviewed by faculty and marked as Accepted, Rejected, or Requires Further Discussion based on supporting student evidence and departmental judgment.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar (when actions exist) */}
      {actions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${actions.length})` },
              {
                id: 'pending',
                label: `Pending (${
                  actions.filter((a) => a.reviewStatus === 'pending').length
                })`,
              },
              {
                id: 'accepted',
                label: `Accepted (${
                  actions.filter((a) => a.reviewStatus === 'accepted').length
                })`,
              },
              {
                id: 'needs_discussion',
                label: `Needs Discussion (${
                  actions.filter((a) => a.reviewStatus === 'needs_discussion')
                    .length
                })`,
              },
              {
                id: 'rejected',
                label: `Rejected (${
                  actions.filter((a) => a.reviewStatus === 'rejected').length
                })`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[#8DB9F0] text-[#0F172A]'
                  : 'border border-[#E2E0F0] bg-white text-[#475569] hover:bg-[#E9E8F8]/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Actions List or Empty State */}
      {!analysis ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5D3EA] bg-white px-6 py-16 text-center">
          <Clock className="h-8 w-8 text-[#64748B]" />
          <h2 className="mt-3 text-base font-semibold text-[#1E293B]">
            No Active Course Analysis
          </h2>
          <p className="mt-1 max-w-md text-xs text-[#64748B]">
            Create a new analysis or reopen one from Previous Analyses to review improvement actions.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#8DB9F0] px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#7AAAE8]"
          >
            <FilePlus2 className="h-4 w-4" />
            Create New Analysis
          </button>
        </div>
      ) : actions.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E0F0] bg-white p-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9E8F8] text-[#1E3A5F]">
            <Clock className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-[#1E293B]">
            No Improvement Actions Generated Yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-[#64748B]">
            Once AI synthesis runs on <strong className="text-[#1E293B]">{analysis.subject}</strong>, each proposed action will appear here with its identified concern, supporting evidence, related course component, suggested improvement, and faculty review controls.
          </p>

          {/* Preview of Action Card Structure */}
          <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-dashed border-[#D5D3EA] bg-[#F9F8FD] p-5 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Action Review Card Structure (Phase 2)
              </span>
              <span className="rounded-full bg-[#F5B69E]/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#7C2D12]">
                Pending Faculty Review
              </span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs text-[#64748B]">
              <div>
                <p className="font-semibold text-[#1E293B]">Identified Concern</p>
                <p className="mt-0.5">Synthesized issue from student feedback</p>
              </div>
              <div>
                <p className="font-semibold text-[#1E293B]">Related Course Component</p>
                <p className="mt-0.5">Evidence-mapped lecture, lab, or assessment</p>
              </div>
              <div>
                <p className="font-semibold text-[#1E293B]">Supporting Evidence</p>
                <p className="mt-0.5">Anonymized student excerpts justifying the item</p>
              </div>
              <div>
                <p className="font-semibold text-[#1E293B]">Suggested Improvement</p>
                <p className="mt-0.5">Actionable change for faculty evaluation</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredActions.map((action) => {
            const badge = STATUS_BADGE[action.reviewStatus];
            return (
              <article
                key={action.id}
                className="rounded-2xl border border-[#E2E0F0] bg-white p-6 transition-all duration-150 hover:border-[#8DB9F0]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#E9E8F8] px-2.5 py-1 text-xs font-semibold text-[#1E293B]">
                      {action.relatedComponent}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                      Identified Concern
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#1E293B]">
                      {action.identifiedConcern}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                      Suggested Improvement
                    </p>
                    <p className="mt-1 text-sm text-[#1E293B]">
                      {action.suggestedImprovement}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-[#F9F8FD] p-3.5">
                  <p className="text-xs font-semibold text-[#475569]">
                    Supporting Evidence
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#475569]">
                    {action.supportingEvidence.map((ev, idx) => (
                      <li key={idx}>• “{ev}”</li>
                    ))}
                  </ul>
                </div>

                {/* Faculty Decision Controls */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E9E8F8] pt-4">
                  <span className="mr-2 text-xs font-semibold text-[#64748B]">
                    Faculty Decision:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReviewStatus(analysis.id, action.id, 'accepted')
                    }
                    className={`btn-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      action.reviewStatus === 'accepted'
                        ? 'border border-emerald-300 bg-emerald-100 text-emerald-900'
                        : 'border border-[#E2E0F0] bg-white text-[#1E293B] hover:bg-emerald-50'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReviewStatus(
                        analysis.id,
                        action.id,
                        'needs_discussion'
                      )
                    }
                    className={`btn-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      action.reviewStatus === 'needs_discussion'
                        ? 'bg-[#E9E8F8] text-[#312E81]'
                        : 'border border-[#E2E0F0] bg-white text-[#1E293B] hover:bg-[#E9E8F8]'
                    }`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Requires Further Discussion
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReviewStatus(analysis.id, action.id, 'rejected')
                    }
                    className={`btn-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      action.reviewStatus === 'rejected'
                        ? 'border border-rose-300 bg-rose-100 text-rose-900'
                        : 'border border-[#E2E0F0] bg-white text-[#475569] hover:bg-rose-50'
                    }`}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
