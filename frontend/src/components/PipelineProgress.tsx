import React from 'react';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  CircleDashed,
  Loader2,
} from 'lucide-react';
import type { AnalysisStageState, AnalysisStatus } from '../types/analysis';

interface PipelineProgressProps {
  stages: AnalysisStageState[];
  analysisStatus?: AnalysisStatus;
}

export const PipelineProgress: React.FC<PipelineProgressProps> = ({
  stages,
  analysisStatus,
}) => {
  const statusBadge = () => {
    switch (analysisStatus) {
      case 'completed':
        return (
          <span className="rounded-full bg-[#8DB9F0]/25 px-3 py-1 text-xs font-semibold text-[#1E3A5F]">
            Analysis Complete
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8DB9F0]/30 px-3 py-1 text-xs font-semibold text-[#1E3A5F]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Analyzing with Gemini...
          </span>
        );
      case 'failed':
        return (
          <span className="rounded-full bg-[#F5B69E]/45 px-3 py-1 text-xs font-semibold text-[#7C2D12]">
            Analysis Failed
          </span>
        );
      case 'awaiting_ai':
        return (
          <span className="rounded-full bg-[#F5B69E]/35 px-3 py-1 text-xs font-semibold text-[#7C2D12]">
            Queued — Ready for AI Analysis
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-[#E9E8F8] px-3 py-1 text-xs font-semibold text-[#475569]">
            Idle
          </span>
        );
    }
  };

  return (
    <section
      aria-label="AI Analysis Pipeline Stages"
      className="rounded-2xl border border-[#E2E0F0] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#1E293B]">
            AI Analysis Pipeline
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Stage tracker for evidence-based theme synthesis and component mapping
          </p>
        </div>
        {statusBadge()}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {stages.map((stage) => {
          const isCompleted = stage.status === 'completed';
          const isRunning = stage.status === 'running';
          const isQueued = stage.status === 'queued';
          const isError = stage.status === 'error';

          return (
            <div
              key={stage.id}
              className={`relative overflow-hidden rounded-xl border p-3.5 transition-all duration-300 ${
                isCompleted
                  ? 'border-[#8DB9F0] bg-[#8DB9F0]/10'
                  : isRunning
                  ? 'animate-pipeline-pulse border-[#8DB9F0] bg-[#E9E8F8]/65'
                  : isQueued
                  ? 'border-[#E2E0F0] bg-[#F9F8FD]'
                  : isError
                  ? 'border-[#F5B69E] bg-[#F5B69E]/15'
                  : 'border-[#E9E8F8] bg-[#FAFAFD]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2B5EA7] transition-transform duration-200" />
                ) : isRunning ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#2B5EA7]" />
                ) : isQueued ? (
                  <Clock className="h-4 w-4 shrink-0 text-[#9A4A2E]" />
                ) : isError ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#9A4A2E]" />
                ) : (
                  <CircleDashed className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                )}
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  {isRunning
                    ? 'Running'
                    : isQueued
                    ? 'Pending'
                    : isCompleted
                    ? 'Done'
                    : isError
                    ? 'Error'
                    : 'Ready'}
                </span>
              </div>
              <p className="mt-2.5 text-xs font-semibold text-[#1E293B]">
                {stage.label}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#64748B]">
                {stage.description}
              </p>
              {isRunning && (
                <div
                  className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E9E8F8]"
                  aria-hidden="true"
                >
                  <div className="animate-indeterminate-bar h-full w-2/5 rounded-full bg-[#8DB9F0]" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
