import { CheckSquare, Compass, FileText, Sparkles } from 'lucide-react';
import { AnalyticsSummary, FilterState, HRStory } from '../types/hr';

interface BusinessStorySectionProps {
  story: HRStory;
  analytics: AnalyticsSummary;
  filters: FilterState;
}

export function BusinessStorySection({
  story,
  analytics,
  filters,
}: BusinessStorySectionProps) {
  const activeFilterChips = [
    filters.department !== 'All' ? `Department: ${filters.department}` : null,
    filters.jobLevel !== 'All' ? `Job Level: ${filters.jobLevel}` : null,
    filters.location !== 'All' ? `Location: ${filters.location}` : null,
    filters.overtime !== 'All' ? `Overtime: ${filters.overtime}` : null,
  ].filter(Boolean);

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#245B45]">
            Executive Narrative
          </p>
          <h2 className="mt-0.5 text-lg font-semibold text-[#29352F]">
            THE HR STORY – TURNING DATA INTO DECISIONS
          </h2>
        </div>
        <div className="text-xs text-[#7D8981] tabular-nums">
          {activeFilterChips.length > 0
            ? activeFilterChips.join(' · ')
            : 'Scope: Full Organization'}
        </div>
      </div>

      {/* A. Headline Finding — Clean White Card */}
      <div className="clean-card p-6 print-break-inside-avoid">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#245B45]">
          <Sparkles className="h-4 w-4 text-[#8BAE9A]" strokeWidth={1.75} />
          <span>A. Headline Finding</span>
        </div>
        <p className="mt-2.5 text-base sm:text-lg font-semibold text-[#29352F] leading-snug">
          {story.headline}
        </p>
        <div className="mt-4 pt-3.5 border-t border-[#E3EAE5] flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#7D8981] tabular-nums">
          <span>
            Headcount:{' '}
            <strong className="font-semibold text-[#245B45]">
              {analytics.totalHeadcount.toLocaleString('en-IN')}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Exits:{' '}
            <strong className="font-semibold text-[#245B45]">
              {analytics.totalExits.toLocaleString('en-IN')}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Attrition:{' '}
            <strong className="font-semibold text-[#245B45]">
              {analytics.attritionRate.toFixed(2)}%
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Avg Leaver Tenure:{' '}
            <strong className="font-semibold text-[#245B45]">
              {analytics.avgTenureLeavers.toFixed(2)} yrs
            </strong>
          </span>
        </div>
      </div>

      {/* Separate White Cards for Context & Key Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="clean-card p-6 print-break-inside-avoid">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#245B45]">
            <FileText className="h-4 w-4 text-[#8BAE9A]" strokeWidth={1.75} />
            <span>B. Context – What Happened?</span>
          </div>
          <p className="mt-3 text-sm text-[#29352F]/90 leading-relaxed">
            {story.context}
          </p>
        </div>

        <div className="clean-card p-6 print-break-inside-avoid">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#245B45]">
            <Compass className="h-4 w-4 text-[#8BAE9A]" strokeWidth={1.75} />
            <span>C. Insight – What Did We Discover?</span>
          </div>
          <p className="mt-3 text-sm text-[#29352F]/90 leading-relaxed">
            {story.insight}
          </p>
        </div>
      </div>

      {/* Separate White Card Container for Recommended Actions */}
      <div className="clean-card p-6 space-y-4 print-break-inside-avoid">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#245B45]">
          <CheckSquare className="h-4 w-4 text-[#8BAE9A]" strokeWidth={1.75} />
          <span>D. Recommended Action – What Should HR Do?</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {story.recommendations.map((rec, index) => (
            <div
              key={rec.title}
              className="rounded-xl border border-[#E3EAE5] bg-[#F7F9F7] p-5 flex flex-col justify-between print-break-inside-avoid"
            >
              <div>
                <div className="text-xs font-medium text-[#245B45] tabular-nums">
                  0{index + 1}. {rec.focusArea}
                </div>
                <h4 className="mt-1 text-sm font-semibold text-[#29352F]">
                  {rec.title}
                </h4>
                <p className="mt-2 text-xs text-[#7D8981] leading-relaxed">
                  {rec.action}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E3EAE5] text-[11px] font-medium text-[#245B45] tabular-nums">
                Basis: {rec.metricBasis}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
