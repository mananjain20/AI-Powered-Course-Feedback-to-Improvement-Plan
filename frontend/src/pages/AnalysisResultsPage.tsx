import React from 'react';
import {
  Layers,
  Quote,
  Scale,
  AlertCircle,
  GitMerge,
  Lightbulb,
  FilePlus2,
  ClipboardCheck,
  Loader2,
  RotateCw,
  CheckCircle2,
} from 'lucide-react';
import type { CourseAnalysis, PageId } from '../types/analysis';
import { getPipelineStagesForAnalysis } from '../services/analysisService';
import { PipelineProgress } from '../components/PipelineProgress';

interface AnalysisResultsPageProps {
  analysis: CourseAnalysis | null;
  onNavigate: (page: PageId) => void;
  onRetryAnalysis: (analysisId: string) => void;
  isSubmitting: boolean;
}

export const AnalysisResultsPage: React.FC<AnalysisResultsPageProps> = ({
  analysis,
  onNavigate,
  onRetryAnalysis,
  isSubmitting,
}) => {
  const stages = getPipelineStagesForAnalysis(analysis);

  if (!analysis) {
    return (
      <div className="space-y-6 animate-section-in">
        <PipelineProgress stages={stages} />
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5D3EA] bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E9E8F8] text-[#1E3A5F]">
            <Layers className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#1E293B]">
            No Analysis Selected
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
            Create a new course feedback analysis or reopen a saved analysis from your history to inspect structured results.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8DB9F0] px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#7AAAE8]"
            >
              <FilePlus2 className="h-4 w-4" />
              Create New Analysis
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="rounded-xl border border-[#E2E0F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#1E293B] hover:bg-[#E9E8F8]"
            >
              Previous Analyses
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-section-in">
      {/* Course Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E0F0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            Analysis Results
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1E293B]">
            {analysis.subject}
          </h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Submitted {new Date(analysis.createdAt).toLocaleString()} ·{' '}
            {analysis.feedbackComments.length} anonymized comments ·{' '}
            {analysis.learningOutcomes.length} learning outcomes
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('plan')}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#E2E0F0] bg-[#E9E8F8] px-4 py-2.5 text-sm font-semibold text-[#1E293B] transition-colors hover:bg-[#DCD9F0]"
        >
          <ClipboardCheck className="h-4 w-4" />
          Review Improvement Plan
        </button>
      </div>

      {/* Dedicated AI Progress Area */}
      <PipelineProgress stages={stages} analysisStatus={analysis.status} />

      {/* Status Banners */}
      {analysis.status === 'processing' && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#8DB9F0] bg-[#8DB9F0]/15 p-4 text-sm text-[#1E293B]">
          <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[#2B5EA7]" />
          <div>
            <p className="font-semibold">
              Running Gemini Course Feedback Analysis...
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
              Synthesizing themes, separating verbatim student quotes from AI interpretation, checking minority concerns, and mapping evidence to course components.
            </p>
          </div>
        </div>
      )}

      {analysis.status === 'completed' && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#8DB9F0]/60 bg-[#E9E8F8]/55 p-4 text-sm text-[#1E293B]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2B5EA7]" />
          <div>
            <p className="font-semibold">
              AI Analysis Complete — Ready for Faculty Review
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
              Identified {analysis.themes.length} theme
              {analysis.themes.length === 1 ? '' : 's'} and drafted{' '}
              {analysis.improvementActions.length} improvement action
              {analysis.improvementActions.length === 1 ? '' : 's'}. Review and
              approve or reject suggestions in the Improvement Plan tab.
            </p>
          </div>
        </div>
      )}

      {(analysis.status === 'failed' || analysis.status === 'awaiting_ai') && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#F5B69E] bg-[#F5B69E]/20 p-4 text-sm text-[#431407] sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#9A4A2E]" />
            <div>
              <p className="font-semibold">
                {analysis.status === 'failed'
                  ? 'AI Analysis Could Not Be Completed'
                  : 'Analysis Queued — Ready to Run'}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#7C2D12]">
                {analysis.errorMessage ||
                  'This saved feedback set has not been analyzed by Gemini yet.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onRetryAnalysis(analysis.id)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#8DB9F0] px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#7AAAE8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCw className="h-3.5 w-3.5" />
            {analysis.status === 'failed'
              ? 'Retry AI Analysis'
              : 'Run AI Analysis'}
          </button>
        </div>
      )}

      {/* Submitted Context Summary */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E0F0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#1E293B]">
            Course Learning Outcomes ({analysis.learningOutcomes.length})
          </h2>
          <ul className="mt-3 space-y-2">
            {analysis.learningOutcomes.map((clo, idx) => (
              <li
                key={idx}
                className="rounded-xl bg-[#F9F8FD] px-3.5 py-2 text-xs text-[#1E293B]"
              >
                {clo}
              </li>
            ))}
          </ul>
          {analysis.selectedComponents.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-[#64748B]">
                Selected Course Components
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {analysis.selectedComponents.map((comp) => (
                  <span
                    key={comp}
                    className="rounded-lg bg-[#E9E8F8] px-2.5 py-1 text-xs font-medium text-[#1E293B]"
                  >
                    {comp}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E2E0F0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#1E293B]">
            Submitted Anonymized Feedback ({analysis.feedbackComments.length})
          </h2>
          <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
            {analysis.feedbackComments.map((c, idx) => (
              <li
                key={c.id}
                className="rounded-xl border border-[#E9E8F8] bg-[#FAFAFD] p-3 text-xs text-[#1E293B]"
              >
                <span className="font-semibold text-[#64748B]">
                  Comment #{idx + 1}
                  {c.componentTag ? ` · ${c.componentTag}` : ''}:{' '}
                </span>
                {c.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Structured Analysis Sections */}
      <div
        key={`${analysis.id}-${analysis.status}`}
        className="grid gap-6 lg:grid-cols-2"
      >
        {/* 1. Identified Themes, Counts & Supporting Excerpts */}
        <section
          style={{ '--stagger-delay': '0ms' } as React.CSSProperties}
          className={`rounded-2xl border border-[#E2E0F0] bg-white p-6 transition-colors hover:border-[#8DB9F0]/60 ${
            analysis.status === 'completed' ? 'animate-results-reveal' : ''
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8DB9F0]/25 text-[#1E3A5F]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1E293B]">
                Identified Themes &amp; Theme Counts
              </h2>
              <p className="text-xs text-[#64748B]">
                Grouped feedback themes with supporting anonymized excerpts
              </p>
            </div>
          </div>

          {analysis.themes.length === 0 ? (
            <EmptySectionBox message="Identified themes, comment counts, and supporting anonymized excerpts will appear here once AI theme synthesis completes." />
          ) : (
            <div className="mt-4 space-y-3">
              {analysis.themes.map((theme) => (
                <div
                  key={theme.id}
                  className="rounded-xl border border-[#E2E0F0] bg-[#FAFAFD] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1E293B]">
                      {theme.title}
                    </h3>
                    <span className="shrink-0 rounded-full bg-[#E9E8F8] px-2.5 py-0.5 text-xs font-semibold text-[#1E293B]">
                      {theme.count} {theme.count === 1 ? 'comment' : 'comments'}
                    </span>
                  </div>

                  {theme.mappedComponents.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {theme.mappedComponents.map((comp) => (
                        <span
                          key={comp}
                          className="rounded-md bg-[#8DB9F0]/20 px-2 py-0.5 text-[11px] font-medium text-[#1E3A5F]"
                        >
                          {comp}
                        </span>
                      ))}
                    </div>
                  )}

                  {theme.supportingExcerpts.length > 0 && (
                    <ul className="mt-3 space-y-1 text-xs text-[#475569]">
                      {theme.supportingExcerpts.map((ex, i) => (
                        <li key={i}>• “{ex}”</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. Direct Comments vs AI Interpretations */}
        <section
          style={{ '--stagger-delay': '75ms' } as React.CSSProperties}
          className={`rounded-2xl border border-[#E2E0F0] bg-white p-6 transition-colors hover:border-[#8DB9F0]/60 ${
            analysis.status === 'completed' ? 'animate-results-reveal' : ''
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9E8F8] text-[#312E81]">
              <Quote className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1E293B]">
                Direct Comments vs. AI Interpretations
              </h2>
              <p className="text-xs text-[#64748B]">
                Explicit separation between verbatim student quotes and AI synthesis
              </p>
            </div>
          </div>

          {analysis.themes.length === 0 ? (
            <EmptySectionBox message="Each theme will display verbatim anonymized student excerpts alongside a clearly labeled AI interpretation column." />
          ) : (
            <div className="mt-4 space-y-3">
              {analysis.themes.map((theme) => (
                <div
                  key={theme.id}
                  className="rounded-xl border border-[#E2E0F0] bg-[#FAFAFD] p-4"
                >
                  <p className="text-xs font-semibold text-[#1E293B]">
                    {theme.title}
                  </p>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-white p-3 border border-[#E9E8F8]">
                      <p className="text-[11px] font-semibold uppercase text-[#64748B]">
                        Direct Comments
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#1E293B]">
                        {theme.directComments.map((quote, idx) => (
                          <li key={idx}>“{quote}”</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-lg bg-[#E9E8F8]/45 p-3">
                      <p className="text-[11px] font-semibold uppercase text-[#312E81]">
                        AI Interpretation
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#1E293B]">
                        {theme.aiInterpretation}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Contradictory Feedback */}
        <section
          style={{ '--stagger-delay': '150ms' } as React.CSSProperties}
          className={`rounded-2xl border border-[#E2E0F0] bg-white p-6 transition-colors hover:border-[#8DB9F0]/60 ${
            analysis.status === 'completed' ? 'animate-results-reveal' : ''
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5B69E]/35 text-[#7C2D12]">
              <Scale className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1E293B]">
                Contradictory Feedback
              </h2>
              <p className="text-xs text-[#64748B]">
                Conflicting student perspectives surfaced without averaging them out
              </p>
            </div>
          </div>

          {analysis.contradictoryFeedback.length === 0 ? (
            <EmptySectionBox
              message={
                analysis.status === 'completed'
                  ? 'No contradictory student perspectives were identified in the submitted feedback.'
                  : 'Conflicting student viewpoints (e.g., pacing too fast vs. too slow) will be highlighted here with supporting excerpts.'
              }
            />
          ) : (
            <div className="mt-4 space-y-3">
              {analysis.contradictoryFeedback.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#E2E0F0] bg-[#FAFAFD] p-4"
                >
                  <h3 className="text-sm font-semibold text-[#1E293B]">
                    {item.topic}
                  </h3>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 text-xs">
                    <div className="rounded-lg bg-white p-2.5 border border-[#E9E8F8]">
                      <span className="font-semibold text-[#2B5EA7]">
                        Perspective A:
                      </span>{' '}
                      <span className="text-[#1E293B]">
                        {item.perspectiveA}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white p-2.5 border border-[#E9E8F8]">
                      <span className="font-semibold text-[#9A4A2E]">
                        Perspective B:
                      </span>{' '}
                      <span className="text-[#1E293B]">
                        {item.perspectiveB}
                      </span>
                    </div>
                  </div>
                  {item.excerpts.length > 0 && (
                    <ul className="mt-2.5 space-y-1 text-xs text-[#475569]">
                      {item.excerpts.map((ex, i) => (
                        <li key={i}>• “{ex}”</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Minority Concerns */}
        <section
          style={{ '--stagger-delay': '225ms' } as React.CSSProperties}
          className={`rounded-2xl border border-[#E2E0F0] bg-white p-6 transition-colors hover:border-[#8DB9F0]/60 ${
            analysis.status === 'completed' ? 'animate-results-reveal' : ''
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5B69E]/35 text-[#7C2D12]">
              <AlertCircle className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1E293B]">
                Minority Concerns
              </h2>
              <p className="text-xs text-[#64748B]">
                Low-frequency but high-impact issues (frequency is not the sole measure of importance)
              </p>
            </div>
          </div>

          {analysis.minorityConcerns.length === 0 ? (
            <EmptySectionBox
              message={
                analysis.status === 'completed'
                  ? 'No distinct minority concerns were flagged in the submitted feedback.'
                  : 'Low-frequency concerns (such as accessibility, prerequisite gaps, or assessment clarity) will be surfaced here.'
              }
            />
          ) : (
            <div className="mt-4 space-y-3">
              {analysis.minorityConcerns.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#F5B69E]/60 bg-[#F5B69E]/10 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1E293B]">
                      {item.concern}
                    </h3>
                    {item.relatedComponent && (
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#7C2D12]">
                        {item.relatedComponent}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                    <strong className="text-[#1E293B]">Why it matters:</strong>{' '}
                    {item.rationaleForImportance}
                  </p>
                  {item.supportingExcerpts.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs text-[#475569]">
                      {item.supportingExcerpts.map((ex, i) => (
                        <li key={i}>• “{ex}”</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5. Evidence-Based Course-Component Mapping */}
        <section
          style={{ '--stagger-delay': '300ms' } as React.CSSProperties}
          className={`rounded-2xl border border-[#E2E0F0] bg-white p-6 transition-colors hover:border-[#8DB9F0]/60 ${
            analysis.status === 'completed' ? 'animate-results-reveal' : ''
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8DB9F0]/25 text-[#1E3A5F]">
              <GitMerge className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1E293B]">
                Evidence-Based Course-Component Mapping
              </h2>
              <p className="text-xs text-[#64748B]">
                Links to course components only where supporting feedback evidence exists
              </p>
            </div>
          </div>

          {analysis.componentMappings.length === 0 ? (
            <EmptySectionBox
              message={
                analysis.status === 'completed'
                  ? 'No specific course-component mappings were supported by the submitted feedback.'
                  : 'Course component mappings backed by direct feedback evidence will appear here.'
              }
            />
          ) : (
            <div className="mt-4 space-y-3">
              {analysis.componentMappings.map((mapping) => (
                <div
                  key={mapping.id}
                  className="rounded-xl border border-[#E2E0F0] bg-[#FAFAFD] p-4"
                >
                  <span className="inline-block rounded-lg bg-[#8DB9F0]/25 px-2.5 py-1 text-xs font-semibold text-[#1E3A5F]">
                    {mapping.component}
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-[#1E293B]">
                    {mapping.evidenceSummary}
                  </p>
                  {mapping.supportingExcerpts.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs text-[#475569]">
                      {mapping.supportingExcerpts.map((ex, i) => (
                        <li key={i}>• “{ex}”</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 6. Possible Improvement Actions */}
        <section
          style={{ '--stagger-delay': '375ms' } as React.CSSProperties}
          className={`rounded-2xl border border-[#E2E0F0] bg-white p-6 transition-colors hover:border-[#8DB9F0]/60 ${
            analysis.status === 'completed' ? 'animate-results-reveal' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9E8F8] text-[#312E81]">
                <Lightbulb className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#1E293B]">
                  Possible Improvement Actions
                </h2>
                <p className="text-xs text-[#64748B]">
                  Draft suggestions routed to the Improvement Plan for faculty review
                </p>
              </div>
            </div>
            {analysis.improvementActions.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('plan')}
                className="text-xs font-semibold text-[#2B5EA7] hover:underline"
              >
                Open Review Plan →
              </button>
            )}
          </div>

          {analysis.improvementActions.length === 0 ? (
            <EmptySectionBox
              message={
                analysis.status === 'completed'
                  ? 'No improvement actions were generated for this feedback set.'
                  : 'Draft improvement actions will appear here and in the Improvement Plan tab for faculty acceptance, rejection, or discussion.'
              }
            />
          ) : (
            <div className="mt-4 space-y-3">
              {analysis.improvementActions.map((action) => (
                <div
                  key={action.id}
                  className="rounded-xl border border-[#E2E0F0] bg-[#FAFAFD] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#E9E8F8] px-2 py-0.5 text-[11px] font-semibold text-[#1E293B]">
                      {action.relatedComponent}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        action.reviewStatus === 'accepted'
                          ? 'bg-emerald-100 text-emerald-900'
                          : action.reviewStatus === 'rejected'
                          ? 'bg-rose-100 text-rose-900'
                          : action.reviewStatus === 'needs_discussion'
                          ? 'bg-[#E9E8F8] text-[#312E81]'
                          : 'bg-[#F5B69E]/35 text-[#7C2D12]'
                      }`}
                    >
                      {action.reviewStatus === 'pending'
                        ? 'Pending Faculty Review'
                        : action.reviewStatus === 'accepted'
                        ? 'Accepted'
                        : action.reviewStatus === 'rejected'
                        ? 'Rejected'
                        : 'Requires Further Discussion'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#1E293B]">
                    Concern: {action.identifiedConcern}
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    Suggestion: {action.suggestedImprovement}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

const EmptySectionBox: React.FC<{ message: string }> = ({ message }) => (
  <div className="mt-4 rounded-xl border border-dashed border-[#D5D3EA] bg-[#F9F8FD] px-4 py-7 text-center text-xs leading-relaxed text-[#64748B]">
    {message}
  </div>
);
