import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { FilterState } from '../types/hr';

interface FilterBarProps {
  filters: FilterState;
  departments: string[];
  jobLevels: string[];
  locations: string[];
  totalCount: number;
  filteredCount: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  departments,
  jobLevels,
  locations,
  totalCount,
  filteredCount,
  onChange,
  onReset,
}: FilterBarProps) {
  const hasActiveFilter =
    filters.department !== 'All' ||
    filters.jobLevel !== 'All' ||
    filters.location !== 'All' ||
    filters.overtime !== 'All';

  return (
    <section
      aria-label="Workforce Filters"
      className="no-print clean-card p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#E3EAE5]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#29352F]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#8BAE9A]" strokeWidth={1.75} />
          <span>Filters</span>
        </div>
        <div className="text-xs text-[#7D8981] tabular-nums">
          Showing {filteredCount.toLocaleString('en-IN')} of{' '}
          {totalCount.toLocaleString('en-IN')} employees
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
          <label className="block">
            <span className="block text-xs font-medium text-[#7D8981] mb-1.5">
              Department
            </span>
            <select
              value={filters.department}
              onChange={(e) => onChange({ ...filters, department: e.target.value })}
              className="w-full h-10 rounded-xl border border-[#E3EAE5] bg-white px-3 text-sm font-medium text-[#29352F] transition-colors hover:border-[#8BAE9A] focus:border-[#245B45] focus:outline-none"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[#7D8981] mb-1.5">
              Job Level
            </span>
            <select
              value={filters.jobLevel}
              onChange={(e) => onChange({ ...filters, jobLevel: e.target.value })}
              className="w-full h-10 rounded-xl border border-[#E3EAE5] bg-white px-3 text-sm font-medium text-[#29352F] transition-colors hover:border-[#8BAE9A] focus:border-[#245B45] focus:outline-none"
            >
              <option value="All">All Job Levels</option>
              {jobLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[#7D8981] mb-1.5">
              Location
            </span>
            <select
              value={filters.location}
              onChange={(e) => onChange({ ...filters, location: e.target.value })}
              className="w-full h-10 rounded-xl border border-[#E3EAE5] bg-white px-3 text-sm font-medium text-[#29352F] transition-colors hover:border-[#8BAE9A] focus:border-[#245B45] focus:outline-none"
            >
              <option value="All">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[#7D8981] mb-1.5">
              Overtime
            </span>
            <select
              value={filters.overtime}
              onChange={(e) => onChange({ ...filters, overtime: e.target.value })}
              className="w-full h-10 rounded-xl border border-[#E3EAE5] bg-white px-3 text-sm font-medium text-[#29352F] transition-colors hover:border-[#8BAE9A] focus:border-[#245B45] focus:outline-none"
            >
              <option value="All">All Overtime Status</option>
              <option value="Yes">Overtime: Yes</option>
              <option value="No">Overtime: No</option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilter}
          className={`inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#245B45] ${
            hasActiveFilter
              ? 'bg-[#8BAE9A] text-[#29352F] hover:bg-[#7A9F8A] cursor-pointer'
              : 'border border-[#E3EAE5] bg-[#F1F5F0] text-[#7D8981]/60 cursor-not-allowed'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Reset Filters</span>
        </button>
      </div>
    </section>
  );
}
