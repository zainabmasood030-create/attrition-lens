import { Download, FileDown, Globe, Printer } from 'lucide-react';
import {
  AnalyticsSummary,
  DatasetMeta,
  EmployeeRecord,
  FilterState,
  HRStory,
} from '../types/hr';
import { exportBusinessStoryPdf, exportFilteredCsv } from '../utils/exporters';

interface ReportsSectionProps {
  filteredRecords: EmployeeRecord[];
  analytics: AnalyticsSummary;
  story: HRStory;
  filters: FilterState;
  meta: DatasetMeta;
}

export function ReportsSection({
  filteredRecords,
  analytics,
  story,
  filters,
  meta,
}: ReportsSectionProps) {
  const handleCsvDownload = () => {
    if (filteredRecords.length === 0) return;
    exportFilteredCsv(filteredRecords, filters);
  };

  const handlePdfDownload = () => {
    exportBusinessStoryPdf(analytics, story, filters, meta);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="no-print space-y-5">
      <div className="clean-card p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="text-sm font-semibold text-[#29352F]">
              Export Filtered Data & Executive Story
            </h3>
            <p className="mt-1 text-sm text-[#7D8981] leading-relaxed">
              Export the currently visible{' '}
              <span className="font-semibold text-[#245B45] tabular-nums">
                {filteredRecords.length.toLocaleString('en-IN')}
              </span>{' '}
              employee records as CSV, download the formatted executive brief as PDF, or print a
              clean report.
            </p>
            <div className="mt-2 text-xs text-[#7D8981]">
              Scope: Department ({filters.department}) · Job Level ({filters.jobLevel}) ·
              Location ({filters.location}) · Overtime ({filters.overtime})
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handlePdfDownload}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#245B45] text-white text-xs font-medium hover:bg-[#1D4B38] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#245B45]"
            >
              <FileDown className="h-4 w-4" strokeWidth={1.75} />
              <span>Download Business Story as PDF</span>
            </button>

            <button
              type="button"
              onClick={handleCsvDownload}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#8BAE9A] text-[#29352F] text-xs font-medium hover:bg-[#7A9F8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#8BAE9A]"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} />
              <span>Download Filtered Data as CSV</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-[#E3EAE5] bg-white text-[#29352F] text-xs font-medium hover:bg-[#F1F5F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#245B45]"
            >
              <Printer className="h-4 w-4 text-[#8BAE9A]" strokeWidth={1.75} />
              <span>Print Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Netlify Static Deployment Guide */}
      <div className="clean-card p-6">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#8BAE9A]" strokeWidth={1.75} />
          <h3 className="text-sm font-semibold text-[#29352F]">
            Netlify Deployment Guide
          </h3>
        </div>
        <p className="mt-1 text-xs text-[#7D8981] leading-relaxed">
          AttritionLens runs entirely client-side with zero backend dependencies or API keys, ready
          for immediate static hosting on Netlify.
        </p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border border-[#E3EAE5] p-4 bg-[#F1F5F0]">
            <div className="font-semibold text-[#29352F]">01. Build Static Bundle</div>
            <p className="mt-1 text-[#7D8981] leading-relaxed">
              Run <code className="bg-white border border-[#E3EAE5] px-1.5 py-0.5 rounded text-[#245B45]">npm run build</code>{' '}
              to output the production <code className="bg-white border border-[#E3EAE5] px-1.5 py-0.5 rounded text-[#245B45]">dist/</code> folder.
            </p>
          </div>
          <div className="rounded-xl border border-[#E3EAE5] p-4 bg-[#F1F5F0]">
            <div className="font-semibold text-[#29352F]">02. Manual Drop Deploy</div>
            <p className="mt-1 text-[#7D8981] leading-relaxed">
              In Netlify Sites, select <strong>Add new site → Deploy manually</strong> and upload
              the <code className="bg-white border border-[#E3EAE5] px-1.5 py-0.5 rounded text-[#245B45]">dist/</code> folder.
            </p>
          </div>
          <div className="rounded-xl border border-[#E3EAE5] p-4 bg-[#F1F5F0]">
            <div className="font-semibold text-[#29352F]">03. Continuous Git Deploy</div>
            <p className="mt-1 text-[#7D8981] leading-relaxed">
              Connect your repository with Build command{' '}
              <code className="bg-white border border-[#E3EAE5] px-1.5 py-0.5 rounded text-[#245B45]">npm run build</code>{' '}
              and Publish directory <code className="bg-white border border-[#E3EAE5] px-1.5 py-0.5 rounded text-[#245B45]">dist</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
