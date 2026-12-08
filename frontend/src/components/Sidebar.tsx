import React from 'react';
import {
  LayoutDashboard,
  FilePlus2,
  BarChart3,
  ClipboardCheck,
  History,
  GraduationCap,
  X,
} from 'lucide-react';
import type { PageId } from '../types/analysis';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  activeCourseName?: string;
  historyCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'create', label: 'Create New Analysis', icon: FilePlus2 },
  { id: 'results', label: 'Analysis Results', icon: BarChart3 },
  { id: 'plan', label: 'Improvement Plan', icon: ClipboardCheck },
  { id: 'history', label: 'Previous Analyses', icon: History },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  activeCourseName,
  historyCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (page: PageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#E2E0F0]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-[#E9E8F8]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9E8F8] text-[#1E3A5F]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-[#1E293B]">
              CoursePulse
            </p>
            <p className="text-[11px] font-medium text-[#64748B]">
              Faculty Review Studio
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-[#64748B] hover:bg-[#E9E8F8]/60 hover:text-[#1E293B]"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`btn-press group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                isActive
                  ? 'bg-[#E9E8F8] text-[#1E293B] shadow-xs'
                  : 'text-[#475569] hover:bg-[#F4F3FB] hover:text-[#1E293B]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#8DB9F0] text-[#0F172A]'
                      : 'text-[#64748B] group-hover:text-[#1E293B]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>{item.label}</span>
              </span>
              {item.id === 'history' && historyCount > 0 && (
                <span className="rounded-full bg-[#E9E8F8] px-2 py-0.5 text-xs font-semibold text-[#1E293B]">
                  {historyCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Context Footer */}
      <div className="border-t border-[#E9E8F8] p-4">
        <div className="rounded-xl bg-[#E9E8F8]/55 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Active Course Context
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-[#1E293B]">
            {activeCourseName || 'No analysis selected'}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            AI suggestions require faculty review before adoption.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-68">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-[#0F172A]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="animate-drawer-in fixed inset-y-0 left-0 w-72 max-w-[85vw]">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
