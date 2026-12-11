import { Award, ShieldCheck } from 'lucide-react';
import { AnalyticsSummary, DimensionStat } from '../types/hr';

interface EmployeeInsightsSectionProps {
  analytics: AnalyticsSummary;
}

function InsightTable({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: DimensionStat[];
}) {
  return (
    <div className="clean-card p-5 print-break-inside-avoid">
      <div className="mb-3.5">
        <h4 className="text-sm font-semibold text-[#29352F]">{title}</h4>
        <p className="text-xs text-[#7D8981] mt-0.5">{subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E3EAE5] text-[#7D8981] font-medium">
              <th className="py-2 pr-3">Segment</th>
              <th className="py-2 px-2 text-right">Staff</th>
              <th className="py-2 px-2 text-right">Exits</th>
              <th className="py-2 pl-2 text-right">Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3EAE5]/70">
            {rows.map((row) => (
              <tr key={row.label} className="hover:bg-[#F7F9F7] transition-colors">
                <td className="py-2 pr-3 font-medium text-[#29352F]">{row.label}</td>
                <td className="py-2 px-2 text-right text-[#7D8981] tabular-nums">
                  {row.total.toLocaleString('en-IN')}
                </td>
                <td className="py-2 px-2 text-right text-[#29352F] tabular-nums">
                  {row.exits.toLocaleString('en-IN')}
                </td>
                <td
                  className={`py-2 pl-2 text-right font-semibold tabular-nums ${
                    row.attritionRate >= 30
                      ? 'text-[#245B45]'
                      : row.attritionRate >= 20
                        ? 'text-[#A3A878]'
                        : 'text-[#8BAE9A]'
                  }`}
                >
                  {row.attritionRate.toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function EmployeeInsightsSection({ analytics }: EmployeeInsightsSectionProps) {
  if (analytics.totalHeadcount === 0) {
    return (
      <div className="clean-card p-8 text-center">
        <p className="text-sm font-semibold text-[#29352F]">
          No workforce patterns can be analyzed with 0 matching records.
        </p>
        <p className="mt-1 text-xs text-[#7D8981]">
          Adjust or reset your filters to inspect all 14 employee attrition dimensions.
        </p>
      </div>
    );
  }

  const topDept = analytics.byDepartment[0];
  const topLevel = [...analytics.byJobLevel].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const topLocation = analytics.byLocation[0];
  const otYes = analytics.byOvertime.find((d) => d.label === 'Yes');
  const otNo = analytics.byOvertime.find((d) => d.label === 'No');
  const lowSat = analytics.byJobSatisfaction[0];
  const highSat = analytics.byJobSatisfaction[analytics.byJobSatisfaction.length - 1];
  const lowWlb = analytics.byWorkLifeBalance[0];
  const lowMgr = analytics.byManagerRating[0];
  const highMgr = analytics.byManagerRating[analytics.byManagerRating.length - 1];
  const topReason = analytics.exitReasons[0];

  const keyFindings = [
    {
      index: '01',
      label: 'Department Concentration',
      finding: topDept
        ? `${topDept.label} leads departmental exits at ${topDept.attritionRate.toFixed(2)}% (${topDept.exits} of ${topDept.total} staff).`
        : 'N/A',
      whyItMatters:
        'Targeted retention in the highest-turnover department delivers immediate headcount stability and lower hiring spend.',
    },
    {
      index: '02',
      label: 'Job Level Vulnerability',
      finding: topLevel
        ? `${topLevel.label} roles show the highest level attrition at ${topLevel.attritionRate.toFixed(2)}% (${topLevel.exits} exits).`
        : 'N/A',
      whyItMatters:
        'Early-career or mid-tier bottlenecks disrupt project delivery continuity and weaken internal leadership pipelines.',
    },
    {
      index: '03',
      label: 'Location Dynamics',
      finding: topLocation
        ? `${topLocation.label} records the highest site attrition at ${topLocation.attritionRate.toFixed(2)}% (${topLocation.exits} exits).`
        : 'N/A',
      whyItMatters:
        'Local talent competition, commute strain, and regional pay expectations often vary significantly across office hubs.',
    },
    {
      index: '04',
      label: 'Overtime Workload',
      finding:
        otYes && otNo
          ? `Employees working overtime show ${otYes.attritionRate.toFixed(2)}% attrition versus ${otNo.attritionRate.toFixed(2)}% for non-overtime staff.`
          : 'Single overtime group in active filter.',
      whyItMatters:
        'Sustained overtime is closely associated with burnout and voluntary exits, making workload balancing a high-leverage lever.',
    },
    {
      index: '05',
      label: 'Job Satisfaction & Work-Life Balance',
      finding:
        lowSat && highSat && lowWlb
          ? `Rating 1 satisfaction shows ${lowSat.attritionRate.toFixed(2)}% attrition vs. ${highSat.attritionRate.toFixed(2)}% at rating 5; rating 1 WLB shows ${lowWlb.attritionRate.toFixed(2)}%.`
          : 'Observed across available satisfaction bands.',
      whyItMatters:
        'Pulse survey dips in satisfaction and work-life balance act as leading indicators before formal resignations occur.',
    },
    {
      index: '06',
      label: 'Manager Ratings',
      finding:
        lowMgr && highMgr
          ? `Employees giving manager rating 1 exited at ${lowMgr.attritionRate.toFixed(2)}% versus ${highMgr.attritionRate.toFixed(2)}% at rating 5.`
          : 'Observed across available manager rating bands.',
      whyItMatters:
        'People manager capability strongly shapes day-to-day engagement, psychological safety, and team retention.',
    },
    {
      index: '07',
      label: 'Compensation & Tenure Profile',
      finding: `Leavers averaged ₹${analytics.avgCtcLeavers.toFixed(2)}L CTC (vs. ₹${analytics.avgCtcStayers.toFixed(2)}L active) and ${analytics.avgTenureLeavers.toFixed(2)} yrs tenure (vs. ${analytics.avgTenureStayers.toFixed(2)} yrs active).`,
      whyItMatters:
        'Understanding compensation parity and tenure drop-off points helps HR refine pay bands and milestone retention checks.',
    },
    {
      index: '08',
      label: 'Promotion Gaps, Training & Exit Drivers',
      finding: `Leavers averaged ${analytics.avgPromotionGapLeavers.toFixed(2)} yrs since promotion and ${analytics.avgTrainingLeavers.toFixed(1)} training hrs (vs. ${analytics.avgTrainingStayers.toFixed(1)} hrs active). Leading exit reason: ${topReason ? `${topReason.reason} (${topReason.percentageOfExits.toFixed(1)}%)` : 'N/A'}.`,
      whyItMatters:
        'Stalled career mobility and lower skill investment amplify external job switching, particularly in voluntary departures.',
    },
  ];

  return (
    <div className="space-y-5">
      {/* High-Performer Retention Watch & Analytical Governance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 clean-card p-5 flex items-start gap-4 print-break-inside-avoid">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3ED] text-[#8BAE9A]">
            <Award className="h-4.5 w-4.5" strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#29352F]">
              High-Performer Exit Analysis (Performance Rating 4 or 5)
            </h3>
            <p className="mt-1 text-sm text-[#7D8981] leading-relaxed">
              In the selected cohort,{' '}
              <span className="font-semibold text-[#245B45] tabular-nums">
                {analytics.highPerformerExitsCount.toLocaleString('en-IN')}
              </span>{' '}
              strong performers (Performance Rating 4 or 5) exited, representing{' '}
              <span className="font-semibold text-[#245B45] tabular-nums">
                {analytics.highPerformerExitsPercentage.toFixed(2)}%
              </span>{' '}
              of all {analytics.totalExits.toLocaleString('en-IN')} departures. Protecting top
              performers preserves institutional capability, leadership continuity, and team execution.
            </p>
          </div>
        </div>

        <div className="clean-card p-5 flex items-start gap-3.5 print-break-inside-avoid">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3ED] text-[#8BAE9A]">
            <ShieldCheck className="h-4.5 w-4.5" strokeWidth={1.75} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#29352F]">Analytical Governance</h4>
            <p className="mt-1 text-xs text-[#7D8981] leading-relaxed">
              Insights report aggregate workforce associations, not proven single-factor causation.
              Age and gender are excluded from evaluative judgments, and no recommendations target
              individual employees.
            </p>
          </div>
        </div>
      </div>

      {/* Eight Structured Narrative Findings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {keyFindings.map((item) => (
          <div
            key={item.index}
            className="clean-card p-5 print-break-inside-avoid"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#245B45]">
              <span className="tabular-nums">{item.index}.</span>
              <span>{item.label}</span>
            </div>
            <p className="mt-1.5 text-sm font-semibold text-[#29352F] leading-snug">
              {item.finding}
            </p>
            <p className="mt-2 text-xs text-[#7D8981] leading-relaxed">
              <span className="font-medium text-[#29352F]">Why it matters:</span>{' '}
              {item.whyItMatters}
            </p>
          </div>
        ))}
      </div>

      {/* Detailed Tabular Breakdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <InsightTable
          title="Work-Life Balance & Attrition"
          subtitle="1 = Poor balance · 5 = Strong balance"
          rows={analytics.byWorkLifeBalance}
        />
        <InsightTable
          title="Manager Rating & Attrition"
          subtitle="1 = Low rating · 5 = High rating"
          rows={analytics.byManagerRating}
        />
        <InsightTable
          title="Annual Salary Band (CTC Lakh)"
          subtitle="Attrition rate across compensation tiers"
          rows={analytics.bySalaryBand}
        />
        <InsightTable
          title="Employee Tenure & Attrition"
          subtitle="Exit concentration by service length"
          rows={analytics.byTenureBand}
        />
        <InsightTable
          title="Years Since Promotion"
          subtitle="Career progression gap vs. exit rate"
          rows={analytics.byPromotionBand}
        />
        <InsightTable
          title="Training Hours & Attrition"
          subtitle="Annual learning hours vs. retention"
          rows={analytics.byTrainingBand}
        />
      </div>
    </div>
  );
}
