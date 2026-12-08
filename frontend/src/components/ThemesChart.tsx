import React, { useState } from 'react';
import { BarChart3, ArrowUpDown } from 'lucide-react';
import type { IdentifiedTheme } from '../types/analysis';

interface ThemesChartProps {
  themes: IdentifiedTheme[];
  onCreateNew?: () => void;
}

export const ThemesChart: React.FC<ThemesChartProps> = ({
  themes,
  onCreateNew,
}) => {
  const [sortDesc, setSortDesc] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (themes.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E0F0] bg-white p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#1E293B]">
              Feedback Themes &amp; Comment Counts
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Interactive distribution of identified themes across analyzed feedback
            </p>
          </div>
          <span className="rounded-lg bg-[#E9E8F8] px-2.5 py-1 text-xs font-medium text-[#1E293B]">
            Awaiting AI Synthesis
          </span>
        </div>

        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5D3EA] bg-[#F9F8FD] px-6 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9E8F8] text-[#1E3A5F]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#1E293B]">
            No theme counts to visualize yet
          </p>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[#64748B]">
            Theme frequencies will appear here once an analysis has completed AI theme synthesis. Frequency is shown alongside minority concerns so rare but critical issues are never overlooked.
          </p>
          {onCreateNew && (
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-4 rounded-xl bg-[#8DB9F0] px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#7AAAE8]"
            >
              Start a New Analysis
            </button>
          )}
        </div>
      </div>
    );
  }

  const sorted = [...themes].sort((a, b) =>
    sortDesc ? b.count - a.count : a.count - b.count
  );
  const maxCount = Math.max(...sorted.map((t) => t.count), 1);

  return (
    <div className="rounded-2xl border border-[#E2E0F0] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#1E293B]">
            Feedback Themes &amp; Comment Counts
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Hover over a bar to inspect mapped course components and excerpt counts
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSortDesc((prev) => !prev)}
          className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[#E2E0F0] bg-[#F8F8FC] px-3 py-1.5 text-xs font-medium text-[#1E293B] hover:bg-[#E9E8F8]"
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          {sortDesc ? 'Highest First' : 'Lowest First'}
        </button>
      </div>

      <div className="mt-5 space-y-3">
        {sorted.map((theme) => {
          const widthPct = Math.max((theme.count / maxCount) * 100, 4);
          const isHovered = hoveredId === theme.id;

          return (
            <div
              key={theme.id}
              onMouseEnter={() => setHoveredId(theme.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="group rounded-xl border border-transparent p-2.5 transition-colors hover:border-[#E2E0F0] hover:bg-[#F9F8FD]"
            >
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-[#1E293B]">{theme.title}</span>
                <span className="shrink-0 font-semibold text-[#1E293B]">
                  {theme.count} {theme.count === 1 ? 'comment' : 'comments'}
                </span>
              </div>

              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#E9E8F8]">
                <div
                  className="h-full rounded-full bg-[#8DB9F0] transition-[width,background-color] duration-300 ease-out group-hover:bg-[#6FA6EB]"
                  style={{ width: `${widthPct}%` }}
                />
              </div>

              <div
                className={`overflow-hidden transition-all duration-200 ease-out ${
                  isHovered ? 'mt-2 max-h-12 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                  <span>
                    Excerpts: <strong>{theme.supportingExcerpts.length}</strong>
                  </span>
                  {theme.mappedComponents.length > 0 && (
                    <span>
                      Components: {theme.mappedComponents.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
