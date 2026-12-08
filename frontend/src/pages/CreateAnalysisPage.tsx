import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Sparkles,
  FileText,
  BookOpen,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import {
  DEFAULT_COURSE_COMPONENTS,
  SUBJECT_SAMPLE_CLOS,
  SUPPORTED_SUBJECTS,
  type FeedbackComment,
  type NewAnalysisInput,
  type SupportedSubject,
} from '../types/analysis';

interface CreateAnalysisPageProps {
  onSubmitAnalysis: (input: NewAnalysisInput) => void;
  isSubmitting?: boolean;
}

interface SubjectDraft {
  learningOutcomesText: string;
  selectedComponents: string[];
  comments: FeedbackComment[];
}

function createInitialDrafts(): Record<SupportedSubject, SubjectDraft> {
  return {
    'AI and Prompt Engineering': {
      learningOutcomesText:
        SUBJECT_SAMPLE_CLOS['AI and Prompt Engineering'].join('\n'),
      selectedComponents: ['Lectures', 'Assignments', 'Projects'],
      comments: [],
    },
    'DSA-II': {
      learningOutcomesText: SUBJECT_SAMPLE_CLOS['DSA-II'].join('\n'),
      selectedComponents: ['Lectures', 'Labs', 'Assessments'],
      comments: [],
    },
    'Machine Learning': {
      learningOutcomesText: SUBJECT_SAMPLE_CLOS['Machine Learning'].join('\n'),
      selectedComponents: ['Lectures', 'Labs', 'Assignments', 'Projects'],
      comments: [],
    },
  };
}

export const CreateAnalysisPage: React.FC<CreateAnalysisPageProps> = ({
  onSubmitAnalysis,
  isSubmitting = false,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SupportedSubject>(
    'AI and Prompt Engineering'
  );
  const [drafts, setDrafts] = useState<Record<SupportedSubject, SubjectDraft>>(
    () => createInitialDrafts()
  );

  const [customComponent, setCustomComponent] = useState('');
  const [availableComponents, setAvailableComponents] = useState<string[]>([
    ...DEFAULT_COURSE_COMPONENTS,
  ]);

  const [commentInput, setCommentInput] = useState('');
  const [commentTag, setCommentTag] = useState('');
  const [bulkInput, setBulkInput] = useState('');
  const [showBulkPaste, setShowBulkPaste] = useState(false);

  const [errors, setErrors] = useState<{
    learningOutcomes?: string;
    comments?: string;
  }>({});

  const currentDraft = drafts[selectedSubject];

  const updateCurrentDraft = (updater: (prev: SubjectDraft) => SubjectDraft) => {
    setDrafts((prev) => ({
      ...prev,
      [selectedSubject]: updater(prev[selectedSubject]),
    }));
  };

  const handleSubjectChange = (subject: SupportedSubject) => {
    setSelectedSubject(subject);
    setCommentTag('');
    setErrors({});
  };

  const handleResetSampleCLOs = () => {
    updateCurrentDraft((prev) => ({
      ...prev,
      learningOutcomesText: SUBJECT_SAMPLE_CLOS[selectedSubject].join('\n'),
    }));
    if (errors.learningOutcomes) {
      setErrors((prev) => ({ ...prev, learningOutcomes: undefined }));
    }
  };

  const toggleComponent = (component: string) => {
    updateCurrentDraft((prev) => ({
      ...prev,
      selectedComponents: prev.selectedComponents.includes(component)
        ? prev.selectedComponents.filter((c) => c !== component)
        : [...prev.selectedComponents, component],
    }));
  };

  const handleAddCustomComponent = () => {
    const trimmed = customComponent.trim();
    if (!trimmed) return;
    if (!availableComponents.includes(trimmed)) {
      setAvailableComponents((prev) => [...prev, trimmed]);
    }
    if (!currentDraft.selectedComponents.includes(trimmed)) {
      updateCurrentDraft((prev) => ({
        ...prev,
        selectedComponents: [...prev.selectedComponents, trimmed],
      }));
    }
    setCustomComponent('');
  };

  const handleAddComment = () => {
    const trimmed = commentInput.trim();
    if (!trimmed) return;
    updateCurrentDraft((prev) => ({
      ...prev,
      comments: [
        ...prev.comments,
        {
          id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          text: trimmed,
          componentTag: commentTag || undefined,
        },
      ],
    }));
    setCommentInput('');
    setCommentTag('');
    if (errors.comments) {
      setErrors((prev) => ({ ...prev, comments: undefined }));
    }
  };

  const handleImportBulkComments = () => {
    const lines = bulkInput
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) return;

    const newComments: FeedbackComment[] = lines.map((line, idx) => ({
      id: `c_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      text: line,
    }));
    updateCurrentDraft((prev) => ({
      ...prev,
      comments: [...prev.comments, ...newComments],
    }));
    setBulkInput('');
    setShowBulkPaste(false);
    if (errors.comments) {
      setErrors((prev) => ({ ...prev, comments: undefined }));
    }
  };

  const handleRemoveComment = (id: string) => {
    updateCurrentDraft((prev) => ({
      ...prev,
      comments: prev.comments.filter((c) => c.id !== id),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const outcomes = currentDraft.learningOutcomesText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const nextErrors: typeof errors = {};
    if (outcomes.length === 0) {
      nextErrors.learningOutcomes =
        'Please enter at least one course learning outcome.';
    }
    if (currentDraft.comments.length === 0) {
      nextErrors.comments =
        'Please add at least one anonymized student feedback comment.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmitAnalysis({
      subject: selectedSubject,
      learningOutcomes: outcomes,
      selectedComponents: currentDraft.selectedComponents,
      feedbackComments: currentDraft.comments,
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-section-in">
      <div className="rounded-2xl border border-[#E2E0F0] bg-white p-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#1E293B]">
          Create New Analysis
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Select one of the supported subjects, review or edit its course learning outcomes, and add anonymized student feedback.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Subject Selection */}
        <div className="rounded-2xl border border-[#E2E0F0] bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#1E293B]">
                Select Subject <span className="text-[#9A4A2E]">*</span>
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Each subject maintains its own learning outcomes and feedback while sharing the same analysis workflow.
              </p>
            </div>
          </div>

          <div
            className="mt-4 grid gap-3 sm:grid-cols-3"
            role="radiogroup"
            aria-label="Supported Subjects"
          >
            {SUPPORTED_SUBJECTS.map((subject) => {
              const isSelected = selectedSubject === subject;
              const draftCount = drafts[subject].comments.length;

              return (
                <button
                  key={subject}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSubjectChange(subject)}
                  className={`flex flex-col items-start justify-between rounded-xl border p-4 text-left transition-all duration-150 ${
                    isSelected
                      ? 'border-[#8DB9F0] bg-[#8DB9F0]/15 ring-2 ring-[#8DB9F0]/35'
                      : 'border-[#E2E0F0] bg-[#FAFAFD] hover:border-[#8DB9F0]/60 hover:bg-white'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-[#8DB9F0] text-[#0F172A]'
                          : 'bg-[#E9E8F8] text-[#1E3A5F]'
                      }`}
                    >
                      <BookOpen className="h-4 w-4" />
                    </span>
                    {isSelected && (
                      <span className="rounded-full bg-[#E9E8F8] px-2 py-0.5 text-[11px] font-semibold text-[#1E293B]">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#1E293B]">
                    {subject}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    {draftCount > 0
                      ? `${draftCount} draft ${
                          draftCount === 1 ? 'comment' : 'comments'
                        }`
                      : 'Sample CLOs loaded'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Course Learning Outcomes (Editable per Subject) */}
        <div className="rounded-2xl border border-[#E2E0F0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label
                htmlFor="learning-outcomes"
                className="block text-sm font-semibold text-[#1E293B]"
              >
                Course Learning Outcomes — {selectedSubject}{' '}
                <span className="text-[#9A4A2E]">*</span>
              </label>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Pre-populated with editable sample learning outcomes for {selectedSubject} (one per line).
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetSampleCLOs}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E0F0] bg-[#F8F8FC] px-3 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:bg-[#E9E8F8] hover:text-[#1E293B]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Sample CLOs
            </button>
          </div>

          <textarea
            id="learning-outcomes"
            rows={4}
            value={currentDraft.learningOutcomesText}
            onChange={(e) => {
              const val = e.target.value;
              updateCurrentDraft((prev) => ({
                ...prev,
                learningOutcomesText: val,
              }));
              if (errors.learningOutcomes) {
                setErrors((prev) => ({
                  ...prev,
                  learningOutcomes: undefined,
                }));
              }
            }}
            className="mt-3 w-full rounded-xl border border-[#D5D3EA] bg-[#FAFAFD] px-4 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#8DB9F0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8DB9F0]/40"
          />
          {errors.learningOutcomes && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#9A4A2E]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.learningOutcomes}
            </p>
          )}
        </div>

        {/* Optional Course Components */}
        <div className="rounded-2xl border border-[#E2E0F0] bg-white p-6">
          <h2 className="text-sm font-semibold text-[#1E293B]">
            Course Components (Optional)
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Select components for {selectedSubject}. Suggestions will only map to components supported by feedback evidence.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {availableComponents.map((comp) => {
              const selected = currentDraft.selectedComponents.includes(comp);
              return (
                <button
                  key={comp}
                  type="button"
                  onClick={() => toggleComponent(comp)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                    selected
                      ? 'border-[#8DB9F0] bg-[#8DB9F0]/20 text-[#0F172A]'
                      : 'border-[#E2E0F0] bg-[#FAFAFD] text-[#475569] hover:bg-[#E9E8F8]/60'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5 text-[#2B5EA7]" />}
                  {comp}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={customComponent}
              onChange={(e) => setCustomComponent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomComponent();
                }
              }}
              placeholder="Add custom component (e.g., Tutorials, Seminars)"
              className="flex-1 rounded-xl border border-[#D5D3EA] bg-[#FAFAFD] px-3.5 py-2 text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#8DB9F0] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCustomComponent}
              className="rounded-xl border border-[#E2E0F0] bg-[#E9E8F8] px-3.5 py-2 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#DCD9F0]"
            >
              Add Component
            </button>
          </div>
        </div>

        {/* Anonymized Student Feedback */}
        <div className="rounded-2xl border border-[#E2E0F0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#1E293B]">
                Anonymized Student Feedback — {selectedSubject}{' '}
                <span className="text-[#9A4A2E]">*</span>
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Add individual anonymized comments or paste multiple comments (one per line).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBulkPaste((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E0F0] bg-[#F8F8FC] px-3 py-1.5 text-xs font-semibold text-[#1E293B] hover:bg-[#E9E8F8]"
            >
              <FileText className="h-3.5 w-3.5" />
              {showBulkPaste ? 'Hide Bulk Paste' : 'Bulk Paste Lines'}
            </button>
          </div>

          {showBulkPaste && (
            <div className="mt-4 rounded-xl border border-[#E2E0F0] bg-[#F9F8FD] p-4">
              <label
                htmlFor="bulk-feedback"
                className="block text-xs font-semibold text-[#1E293B]"
              >
                Paste multiple anonymized comments for {selectedSubject} (one comment per line)
              </label>
              <textarea
                id="bulk-feedback"
                rows={4}
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                placeholder="Paste anonymized student comments here, separated by new lines..."
                className="mt-2 w-full rounded-xl border border-[#D5D3EA] bg-white px-3.5 py-2.5 text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#8DB9F0] focus:outline-none"
              />
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={handleImportBulkComments}
                  className="rounded-xl bg-[#8DB9F0] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#7AAAE8]"
                >
                  Import Comments
                </button>
              </div>
            </div>
          )}

          {/* Single Comment Adder */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddComment();
                }
              }}
              placeholder={`Enter an anonymized student feedback comment for ${selectedSubject}...`}
              className="flex-1 rounded-xl border border-[#D5D3EA] bg-[#FAFAFD] px-4 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#8DB9F0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8DB9F0]/40"
            />
            {currentDraft.selectedComponents.length > 0 && (
              <select
                aria-label="Optional component tag"
                value={commentTag}
                onChange={(e) => setCommentTag(e.target.value)}
                className="rounded-xl border border-[#D5D3EA] bg-[#FAFAFD] px-3 py-2.5 text-xs font-medium text-[#1E293B] focus:border-[#8DB9F0] focus:outline-none"
              >
                <option value="">Optional tag...</option>
                {currentDraft.selectedComponents.map((comp) => (
                  <option key={comp} value={comp}>
                    {comp}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={handleAddComment}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E9E8F8] px-4 py-2.5 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#DCD9F0]"
            >
              <Plus className="h-4 w-4" />
              Add Comment
            </button>
          </div>

          {errors.comments && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#9A4A2E]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.comments}
            </p>
          )}

          {/* Added Comments List */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>
                Added Comments for {selectedSubject}:{' '}
                <strong className="text-[#1E293B]">
                  {currentDraft.comments.length}
                </strong>
              </span>
              {currentDraft.comments.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    updateCurrentDraft((prev) => ({ ...prev, comments: [] }))
                  }
                  className="font-medium text-[#9A4A2E] hover:underline"
                >
                  Clear all comments
                </button>
              )}
            </div>

            {currentDraft.comments.length === 0 ? (
              <div className="mt-3 rounded-xl border border-dashed border-[#D5D3EA] bg-[#F9F8FD] px-4 py-6 text-center text-xs text-[#64748B]">
                No feedback comments added for {selectedSubject} yet. Add at least one anonymized comment above.
              </div>
            ) : (
              <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {currentDraft.comments.map((c, index) => (
                  <li
                    key={c.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E0F0] bg-[#FAFAFD] p-3 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-[#64748B]">
                          #{index + 1}
                        </span>
                        {c.componentTag && (
                          <span className="rounded-md bg-[#E9E8F8] px-2 py-0.5 text-[11px] font-medium text-[#1E293B]">
                            {c.componentTag}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-[#1E293B]">{c.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveComment(c.id)}
                      className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F5B69E]/30 hover:text-[#7C2D12]"
                      aria-label={`Remove comment ${index + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E0F0] bg-white p-5">
          <p className="text-xs text-[#64748B]">
            Submission for <strong className="text-[#1E293B]">{selectedSubject}</strong> will be saved to browser storage and queued for AI theme synthesis.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-press inline-flex items-center gap-2 rounded-xl bg-[#8DB9F0] px-6 py-3 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#7AAAE8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Feedback...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Start Analysis
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
