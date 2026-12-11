import {
  BarChart3,
  BookOpenText,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Lightbulb,
  Menu,
  X,
} from 'lucide-react';
import { DatasetMeta } from '../types/hr';

export type NavSectionId =
  | 'overview'
  | 'analysis'
  | 'insights'
  | 'story'
  | 'reports';

interface SidebarProps {
  activeSection: NavSectionId;
  onNavigate: (id: NavSectionId) => void;
  meta: DatasetMeta;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'analysis', label: 'Attrition Analysis', icon: BarChart3 },
  { id: 'insights', label: 'Employee Insights', icon: Lightbulb },
  { id: 'story', label: 'Business Story', icon: BookOpenText },
  { id: 'reports', label: 'Download Reports', icon: Download },
];

function BrandMark() {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#8BAE9A]/25 border border-[#8BAE9A]/40 text-white">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-4.5 w-4.5"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M16 16L20 20"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M8.5 13V10.5M11 13V8.5M13.5 13V11.2"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function Sidebar({
  activeSection,
  onNavigate,
  meta,
  mobileOpen,
  onCloseMobile,
  onOpenMobile,
}: SidebarProps) {
  const handleSelect = (id: NavSectionId) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="no-print lg:hidden sticky top-0 z-30 flex items-center justify-between bg-[#245B45] text-white border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <BrandMark />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white truncate">
              AttritionLens
            </div>
            <div className="text-[11px] text-[#EAF3ED]/80 truncate">
              HR Attrition Story Desk
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#8BAE9A]"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-[#29352F]/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Deep Forest Green Sidebar (#245B45) */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#245B45] text-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary Navigation"
      >
        {/* Brand Identity */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/12">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark />
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-white tracking-tight truncate">
                AttritionLens
              </div>
              <div className="text-[11px] text-[#EAF3ED]/80 truncate">
                HR Attrition Story Desk
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#EAF3ED] hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors whitespace-nowrap text-left focus-visible:outline-2 focus-visible:outline-[#8BAE9A] cursor-pointer ${
                  isActive
                    ? 'bg-[#8BAE9A]/30 text-white font-medium border border-[#8BAE9A]/40'
                    : 'text-[#EAF3ED]/90 font-normal hover:bg-white/8 hover:text-white border border-transparent'
                }`}
              >
                <Icon
                  strokeWidth={1.75}
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-[#8BAE9A]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quiet Dataset Source Summary */}
        <div className="p-4 m-3 rounded-xl bg-white/8 border border-white/12">
          <div className="flex items-center gap-2 text-xs font-medium text-white">
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#8BAE9A] shrink-0" strokeWidth={1.75} />
            <span className="truncate">Active Dataset</span>
          </div>
          <p className="mt-1.5 text-xs text-[#EAF3ED]/85 truncate" title={meta.fileName}>
            {meta.fileName}
          </p>
          <div className="mt-1 text-[11px] text-[#EAF3ED]/75 tabular-nums">
            {meta.totalImported.toLocaleString('en-IN')} rows ·{' '}
            {meta.isDefault ? 'Default' : 'Uploaded'}
          </div>
        </div>
      </aside>
    </>
  );
}
