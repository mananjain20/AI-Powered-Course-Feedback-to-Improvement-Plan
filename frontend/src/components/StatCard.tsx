import React from 'react';

interface StatCardProps {
  label: string;
  value: number;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: 'blue' | 'lavender' | 'peach';
}

const ACCENT_STYLES = {
  blue: 'bg-[#8DB9F0]/25 text-[#1E3A5F]',
  lavender: 'bg-[#E9E8F8] text-[#312E81]',
  peach: 'bg-[#F5B69E]/35 text-[#7C2D12]',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
}) => {
  return (
    <div className="rounded-2xl border border-[#E2E0F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8DB9F0]/70 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#1E293B]">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ACCENT_STYLES[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-xs text-[#64748B]">{subtitle}</p>
    </div>
  );
};
