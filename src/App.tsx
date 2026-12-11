import { useEffect, useMemo, useState } from 'react';
import { BusinessStorySection } from './components/BusinessStorySection';
import { ChartsGrid } from './components/ChartsGrid';
import { DatasetUploadBar } from './components/DatasetUploadBar';
import { EmployeeInsightsSection } from './components/EmployeeInsightsSection';
import { FilterBar } from './components/FilterBar';
import { KpiSection } from './components/KpiSection';
import { ReportsSection } from './components/ReportsSection';
import { NavSectionId, Sidebar } from './components/Sidebar';
import { DEFAULT_DATASET } from './data/defaultDataset';
import { DatasetMeta, EmployeeRecord, FilterState } from './types/hr';
import { computeAnalytics, filterRecords } from './utils/analytics';
import { generateBusinessStory } from './utils/storyGenerator';

const INITIAL_FILTERS: FilterState = {
  department: 'All',
  jobLevel: 'All',
  location: 'All',
  overtime: 'All',
};

const INITIAL_META: DatasetMeta = {
  fileName: 'HR_Attrition_Dataset (Built-in Calibrated Default)',
  isDefault: true,
  totalImported: DEFAULT_DATASET.length,
  skippedRows: 0,
  loadedAt: new Date().toISOString(),
};

export default function App() {
  const [records, setRecords] = useState<EmployeeRecord[]>(DEFAULT_DATASET);
  const [meta, setMeta] = useState<DatasetMeta>(INITIAL_META);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  const departments = useMemo(
    () => Array.from(new Set(records.map((r) => r.Department))).sort(),
    [records]
  );

  const jobLevels = useMemo(() => {
    const order = ['Junior', 'Mid-Level', 'Senior', 'Manager', 'Director'];
    return Array.from(new Set(records.map((r) => r.Job_Level))).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [records]);

  const locations = useMemo(
    () => Array.from(new Set(records.map((r) => r.Location))).sort(),
    [records]
  );

  const filteredRecords = useMemo(
    () => filterRecords(records, filters),
    [records, filters]
  );

  const analytics = useMemo(
    () => computeAnalytics(filteredRecords),
    [filteredRecords]
  );

  const story = useMemo(
    () => generateBusinessStory(analytics, filters),
    [analytics, filters]
  );

  const handleDatasetLoaded = (
    nextRecords: EmployeeRecord[],
    fileName: string,
    skippedRows: number
  ) => {
    setRecords(nextRecords);
    setMeta({
      fileName,
      isDefault: false,
      totalImported: nextRecords.length,
      skippedRows,
      loadedAt: new Date().toISOString(),
    });
    setFilters(INITIAL_FILTERS);
  };

  const handleResetDefault = () => {
    setRecords(DEFAULT_DATASET);
    setMeta({
      ...INITIAL_META,
      loadedAt: new Date().toISOString(),
    });
    setFilters(INITIAL_FILTERS);
  };

  const handleNavigate = (id: NavSectionId) => {
    setActiveSection(id);
    const el = document.getElementById(`section-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const sectionIds: NavSectionId[] = [
      'overview',
      'analysis',
      'insights',
      'story',
      'reports',
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const rawId = entry.target.id.replace('section-', '') as NavSectionId;
            if (sectionIds.includes(rawId)) {
              setActiveSection(rawId);
            }
          }
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(`section-${id}`);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F9F7] text-[#29352F]">
      <Sidebar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        meta={meta}
        mobileOpen={mobileOpen}
        onOpenMobile={() => setMobileOpen(true)}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="lg:pl-64 print-full-width">
        {/* Clean Minimal Top Bar */}
        <div className="no-print border-b border-[#E3EAE5] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#7D8981] min-w-0">
              <span className="truncate">Workforce Analytics</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-[#245B45] truncate">
                AttritionLens
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2.5 text-xs text-[#7D8981] shrink-0">
              <span>Bennett University BBA Semester 5</span>
              <span aria-hidden="true">·</span>
              <span>Business Storytelling Project</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">
          {/* Calm Minimalist Header */}
          <header className="clean-card px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#245B45]">
                HR Attrition Story Desk
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#29352F]">
                AttritionLens
              </h1>
              <p className="mt-1 text-sm text-[#7D8981]">
                Turning Employee Data into Smarter HR Decisions.
              </p>
            </div>
            <div className="rounded-xl bg-[#EAF3ED] px-3.5 py-2 text-xs font-medium text-[#245B45] tabular-nums self-start sm:self-center">
              {filteredRecords.length.toLocaleString('en-IN')} /{' '}
              {records.length.toLocaleString('en-IN')} employees active
            </div>
          </header>

          {/* Data Input & Cohort Filter Bar */}
          <div className="space-y-4">
            <DatasetUploadBar
              meta={meta}
              onDatasetLoaded={handleDatasetLoaded}
              onResetDefault={handleResetDefault}
            />

            <FilterBar
              filters={filters}
              departments={departments}
              jobLevels={jobLevels}
              locations={locations}
              totalCount={records.length}
              filteredCount={filteredRecords.length}
              onChange={setFilters}
              onReset={() => setFilters(INITIAL_FILTERS)}
            />
          </div>

          {/* Empty Filter State */}
          {filteredRecords.length === 0 && (
            <div
              role="status"
              className="clean-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h2 className="text-sm font-semibold text-[#29352F]">
                  No employees match the selected filters
                </h2>
                <p className="mt-1 text-xs text-[#7D8981]">
                  Broaden your Department, Job Level, Location, or Overtime criteria to view KPIs,
                  charts, and HR recommendations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTERS)}
                className="h-9.5 px-4 rounded-xl bg-[#245B45] text-white text-xs font-medium hover:bg-[#1D4B38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Section 1: Dashboard Overview (KPIs) */}
          <section id="section-overview" className="scroll-mt-20 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[#29352F]">
                Dashboard Overview
              </h2>
              <p className="text-xs text-[#7D8981] mt-0.5">
                Core workforce headcount, exit volume, attrition rate, and leaver tenure metrics.
              </p>
            </div>
            <KpiSection analytics={analytics} />
          </section>

          {/* Section 2: Attrition Analysis (Interactive Charts) */}
          <section id="section-analysis" className="scroll-mt-20 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[#29352F]">
                Attrition Analysis
              </h2>
              <p className="text-xs text-[#7D8981] mt-0.5">
                Interactive charts across departments, exit types, monthly trends, job levels, locations, overtime, satisfaction, performance, and exit reasons.
              </p>
            </div>
            <ChartsGrid analytics={analytics} />
          </section>

          {/* Section 3: Employee Insights (14 Analytical Dimensions) */}
          <section id="section-insights" className="scroll-mt-20 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[#29352F]">
                Employee Insights
              </h2>
              <p className="text-xs text-[#7D8981] mt-0.5">
                Workforce patterns across compensation, tenure, promotion intervals, manager ratings, work-life balance, training, and high-performer exits.
              </p>
            </div>
            <EmployeeInsightsSection analytics={analytics} />
          </section>

          {/* Section 4: Business Story */}
          <section id="section-story" className="scroll-mt-20 space-y-4">
            <BusinessStorySection
              story={story}
              analytics={analytics}
              filters={filters}
            />
          </section>

          {/* Section 5: Download Reports */}
          <section id="section-reports" className="scroll-mt-20 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[#29352F]">
                Download Reports
              </h2>
              <p className="text-xs text-[#7D8981] mt-0.5">
                Export filtered employee records, download an executive PDF brief, or print a summary.
              </p>
            </div>
            <ReportsSection
              filteredRecords={filteredRecords}
              analytics={analytics}
              story={story}
              filters={filters}
              meta={meta}
            />
          </section>

          <footer className="border-t border-[#E3EAE5] pt-6 pb-8 text-xs text-[#7D8981] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-medium text-[#29352F]">AttritionLens – HR Attrition Story Desk</span>
            <span>All metrics dynamically computed from the active dataset.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
