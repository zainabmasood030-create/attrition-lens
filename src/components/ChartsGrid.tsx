import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import type { ChartConfiguration } from 'chart.js';
import { AnalyticsSummary } from '../types/hr';

const CHART_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', sans-serif";
const FOREST_GREEN = '#245B45';
const SAGE_GREEN = '#8BAE9A';
const MUTED_OLIVE = '#A3A878';
const SOFT_MINT = '#EAF3ED';
const PRIMARY_TEXT = '#29352F';
const SECONDARY_TEXT = '#7D8981';
const GRID_LINE = '#E3EAE5';

const GREEN_PALETTE = [
  FOREST_GREEN,
  SAGE_GREEN,
  MUTED_OLIVE,
  '#5A846F',
  '#B8C9BA',
  SOFT_MINT,
];

const TOOLTIP_STYLE = {
  backgroundColor: PRIMARY_TEXT,
  titleColor: '#FFFFFF',
  bodyColor: '#F7F9F7',
  padding: 10,
  cornerRadius: 8,
  titleFont: { family: CHART_FONT, size: 12, weight: 600 as const },
  bodyFont: { family: CHART_FONT, size: 12 },
};

interface ChartCanvasProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: ChartConfiguration<any>;
  heightClass?: string;
  ariaLabel: string;
}

function ChartCanvas({ config, heightClass = 'h-68', ariaLabel }: ChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    chartRef.current = new Chart(canvas, config);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [config]);

  return (
    <div className={`relative w-full ${heightClass}`}>
      <canvas ref={canvasRef} aria-label={ariaLabel} role="img" />
    </div>
  );
}

interface ChartsGridProps {
  analytics: AnalyticsSummary;
}

export function ChartsGrid({ analytics }: ChartsGridProps) {
  if (analytics.totalHeadcount === 0) {
    return (
      <div className="clean-card p-10 text-center">
        <p className="text-sm font-semibold text-[#29352F]">
          No chart data available for the current filters
        </p>
        <p className="mt-1 text-xs text-[#7D8981]">
          Reset one or more filters above to display department, exit type, and timeline charts.
        </p>
      </div>
    );
  }

  const topDept = analytics.byDepartment[0];
  const topReason = analytics.exitReasons[0];

  // CHART 1 – BAR CHART: Attrition Rate by Department
  const deptConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: analytics.byDepartment.map((d) => d.label),
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: analytics.byDepartment.map((d) => Number(d.attritionRate.toFixed(2))),
          backgroundColor: analytics.byDepartment.map((d) =>
            d.attritionRate >= 30
              ? FOREST_GREEN
              : d.attritionRate >= 20
                ? MUTED_OLIVE
                : d.attritionRate >= 9
                  ? SAGE_GREEN
                  : SOFT_MINT
          ),
          borderColor: analytics.byDepartment.map((d) =>
            d.attritionRate < 9 ? SAGE_GREEN : 'transparent'
          ),
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 38,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TOOLTIP_STYLE,
          callbacks: {
            label: (ctx) => {
              const stat = analytics.byDepartment[ctx.dataIndex];
              return ` ${stat.attritionRate.toFixed(2)}% (${stat.exits} exits / ${stat.total} staff)`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: 45,
          border: { display: false },
          ticks: {
            color: SECONDARY_TEXT,
            font: { family: CHART_FONT, size: 11 },
            callback: (v) => `${v}%`,
          },
          grid: { color: GRID_LINE },
        },
        x: {
          border: { display: false },
          ticks: { color: SECONDARY_TEXT, font: { family: CHART_FONT, size: 11 } },
          grid: { display: false },
        },
      },
    },
  };

  // CHART 2 – DOUGHNUT CHART: Voluntary vs Involuntary Exits
  const exitTypeConfig: ChartConfiguration<'doughnut'> = {
    type: 'doughnut',
    data: {
      labels: ['Voluntary Exits', 'Involuntary Exits'],
      datasets: [
        {
          data: [analytics.voluntaryExits, analytics.involuntaryExits],
          backgroundColor: [FOREST_GREEN, MUTED_OLIVE],
          borderWidth: 2,
          borderColor: '#FFFFFF',
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 16,
            color: PRIMARY_TEXT,
            font: { family: CHART_FONT, size: 11.5 },
          },
        },
        tooltip: {
          ...TOOLTIP_STYLE,
          callbacks: {
            label: (ctx) => {
              const val = Number(ctx.raw) || 0;
              const pct = analytics.totalExits > 0 ? (val / analytics.totalExits) * 100 : 0;
              return ` ${ctx.label}: ${val} (${pct.toFixed(2)}%)`;
            },
          },
        },
      },
    },
  };

  // CHART 3 – LINE CHART: Monthly Employee Exits (from Exit_Date)
  const monthlyConfig: ChartConfiguration<'line'> = {
    type: 'line',
    data: {
      labels: analytics.monthlyExits.map((m) => m.label),
      datasets: [
        {
          label: 'Total Monthly Exits',
          data: analytics.monthlyExits.map((m) => m.count),
          borderColor: FOREST_GREEN,
          backgroundColor: 'rgba(234, 243, 237, 0.75)',
          borderWidth: 2.25,
          pointRadius: 3.5,
          pointHoverRadius: 5,
          pointBackgroundColor: FOREST_GREEN,
          fill: true,
          tension: 0.28,
        },
        {
          label: 'Voluntary Exits',
          data: analytics.monthlyExits.map((m) => m.voluntary),
          borderColor: SAGE_GREEN,
          borderDash: [4, 4],
          borderWidth: 1.75,
          pointRadius: 2.5,
          pointBackgroundColor: SAGE_GREEN,
          fill: false,
          tension: 0.28,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 16,
            color: PRIMARY_TEXT,
            font: { family: CHART_FONT, size: 11.5 },
          },
        },
        tooltip: {
          ...TOOLTIP_STYLE,
          mode: 'index',
          intersect: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          border: { display: false },
          ticks: {
            precision: 0,
            color: SECONDARY_TEXT,
            font: { family: CHART_FONT, size: 11 },
          },
          grid: { color: GRID_LINE },
        },
        x: {
          border: { display: false },
          ticks: { color: SECONDARY_TEXT, font: { family: CHART_FONT, size: 11 } },
          grid: { display: false },
        },
      },
    },
  };

  // CHART 4 – HORIZONTAL BAR: Attrition by Job Level
  const jobLevelConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: analytics.byJobLevel.map((d) => d.label),
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: analytics.byJobLevel.map((d) => Number(d.attritionRate.toFixed(2))),
          backgroundColor: analytics.byJobLevel.map((_, idx) =>
            idx === 0 ? FOREST_GREEN : idx === 1 ? SAGE_GREEN : MUTED_OLIVE
          ),
          borderRadius: 6,
          maxBarThickness: 24,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TOOLTIP_STYLE,
          callbacks: {
            label: (ctx) => {
              const stat = analytics.byJobLevel[ctx.dataIndex];
              return ` ${stat.attritionRate.toFixed(2)}% (${stat.exits} exits / ${stat.total} staff)`;
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          border: { display: false },
          ticks: {
            color: SECONDARY_TEXT,
            font: { family: CHART_FONT, size: 11 },
            callback: (v) => `${v}%`,
          },
          grid: { color: GRID_LINE },
        },
        y: {
          border: { display: false },
          ticks: { color: PRIMARY_TEXT, font: { family: CHART_FONT, size: 11.5 } },
          grid: { display: false },
        },
      },
    },
  };

  // CHART 5 – BAR: Attrition by Location
  const locationConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: analytics.byLocation.map((d) => d.label),
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: analytics.byLocation.map((d) => Number(d.attritionRate.toFixed(2))),
          backgroundColor: analytics.byLocation.map(
            (_, idx) => GREEN_PALETTE[idx % GREEN_PALETTE.length]
          ),
          borderColor: analytics.byLocation.map((_, idx) =>
            GREEN_PALETTE[idx % GREEN_PALETTE.length] === SOFT_MINT ? SAGE_GREEN : 'transparent'
          ),
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 36,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TOOLTIP_STYLE,
          callbacks: {
            label: (ctx) => {
              const stat = analytics.byLocation[ctx.dataIndex];
              return ` ${stat.attritionRate.toFixed(2)}% (${stat.exits} exits / ${stat.total} staff)`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          border: { display: false },
          ticks: {
            color: SECONDARY_TEXT,
            font: { family: CHART_FONT, size: 11 },
            callback: (v) => `${v}%`,
          },
          grid: { color: GRID_LINE },
        },
        x: {
          border: { display: false },
          ticks: { color: SECONDARY_TEXT, font: { family: CHART_FONT, size: 11 } },
          grid: { display: false },
        },
      },
    },
  };

  // CHART 6 – BAR: Overtime vs Attrition
  const overtimeConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: analytics.byOvertime.map((d) => `Overtime: ${d.label}`),
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: analytics.byOvertime.map((d) => Number(d.attritionRate.toFixed(2))),
          backgroundColor: analytics.byOvertime.map((d) =>
            d.label === 'Yes' ? FOREST_GREEN : SAGE_GREEN
          ),
          borderRadius: 6,
          maxBarThickness: 52,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TOOLTIP_STYLE,
          callbacks: {
            label: (ctx) => {
              const stat = analytics.byOvertime[ctx.dataIndex];
              return ` ${stat.attritionRate.toFixed(2)}% (${stat.exits} exits / ${stat.total} staff)`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          border: { display: false },
          ticks: {
            color: SECONDARY_TEXT,
            font: { family: CHART_FONT, size: 11 },
            callback: (v) => `${v}%`,
          },
          grid: { color: GRID_LINE },
        },
        x: {
          border: { display: false },
          ticks: { color: PRIMARY_TEXT, font: { family: CHART_FONT, size: 11.5 } },
          grid: { display: false },
        },
      },
    },
  };

  // CHART 7 – BAR: Job Satisfaction vs Attrition
  const satisfactionConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: analytics.byJobSatisfaction.map((d) => d.label),
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: analytics.byJobSatisfaction.map((d) => Number(d.attritionRate.toFixed(2))),
          backgroundColor: [FOREST_GREEN, MUTED_OLIVE, SAGE_GREEN, '#B8C9BA', SOFT_MINT],
          borderColor: ['#245B45', '#A3A878', '#8BAE9A', '#8BAE9A', '#8BAE9A'],
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 36,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TOOLTIP_STYLE,
          callbacks: {
            label: (ctx) => {
              const stat = analytics.byJobSatisfaction[ctx.dataIndex];
              return ` ${stat.attritionRate.toFixed(2)}% (${stat.exits} exits / ${stat.total} staff)`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          border: { display: false },
          ticks: {
            color: SECONDARY_TEXT,
            font: { family: CHART_FONT, size: 11 },
            callback: (v) => `${v}%`,
          },
          grid: { color: GRID_LINE },
        },
        x: {
          border: { display: false },
          ticks: { color: SECONDARY_TEXT, font: { family: CHART_FONT, size: 11 } },
          grid: { display: false },
        },
      },
    },
  };

  // CHART 8 – HORIZONTAL BAR: Employee Exit Reasons
  const exitReasonsConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: analytics.exitReasons.map((r) => r.reason),
      datasets: [
        {
          label: 'Exits',
          data: analytics.exitReasons.map((r) => r.count),
          backgroundColor: analytics.exitReasons.map((_, idx) =>
            idx === 0 ? FOREST_GREEN : idx % 2 === 1 ? SAGE_GREEN : MUTED_OLIVE
          ),
          borderRadius: 6,
          maxBarThickness: 22,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TOOLTIP_STYLE,
          callbacks: {
            label: (ctx) => {
              const item = analytics.exitReasons[ctx.dataIndex];
              return ` ${item.count} exits (${item.percentageOfExits.toFixed(2)}% of total exits)`;
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          border: { display: false },
          ticks: {
            precision: 0,
            color: SECONDARY_TEXT,
            font: { family: CHART_FONT, size: 11 },
          },
          grid: { color: GRID_LINE },
        },
        y: {
          border: { display: false },
          ticks: { color: PRIMARY_TEXT, font: { family: CHART_FONT, size: 11.5 } },
          grid: { display: false },
        },
      },
    },
  };

  // CHART 9 – BAR: Performance Rating vs Attrition
  const performanceConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: analytics.byPerformanceRating.map((d) => d.label),
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: analytics.byPerformanceRating.map((d) => Number(d.attritionRate.toFixed(2))),
          backgroundColor: analytics.byPerformanceRating.map((d) =>
            d.label.includes('4') || d.label.includes('5') ? FOREST_GREEN : SAGE_GREEN
          ),
          borderRadius: 6,
          maxBarThickness: 36,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TOOLTIP_STYLE,
          callbacks: {
            label: (ctx) => {
              const stat = analytics.byPerformanceRating[ctx.dataIndex];
              return ` ${stat.attritionRate.toFixed(2)}% (${stat.exits} exits / ${stat.total} staff)`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          border: { display: false },
          ticks: {
            color: SECONDARY_TEXT,
            font: { family: CHART_FONT, size: 11 },
            callback: (v) => `${v}%`,
          },
          grid: { color: GRID_LINE },
        },
        x: {
          border: { display: false },
          ticks: { color: SECONDARY_TEXT, font: { family: CHART_FONT, size: 11 } },
          grid: { display: false },
        },
      },
    },
  };

  return (
    <div className="space-y-5">
      {/* Row 1: Primary Bar & Doughnut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 clean-card p-5 print-break-inside-avoid">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#29352F]">
                Attrition Rate by Department
              </h3>
              <p className="text-xs text-[#7D8981] mt-0.5">
                Percentage of department headcount who separated
              </p>
            </div>
            {topDept && (
              <span className="text-xs font-medium text-[#245B45] tabular-nums shrink-0">
                Peak: {topDept.label} ({topDept.attritionRate.toFixed(1)}%)
              </span>
            )}
          </div>
          <ChartCanvas
            config={deptConfig}
            heightClass="h-68"
            ariaLabel="Bar chart showing attrition rate by department"
          />
        </div>

        <div className="clean-card p-5 print-break-inside-avoid">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#29352F]">
                Voluntary vs Involuntary Exits
              </h3>
              <p className="text-xs text-[#7D8981] mt-0.5">
                Share of {analytics.totalExits.toLocaleString('en-IN')} exits
              </p>
            </div>
            <span className="text-xs font-medium text-[#245B45] tabular-nums shrink-0">
              {analytics.voluntaryPercentage.toFixed(1)}% Vol
            </span>
          </div>
          {analytics.totalExits > 0 ? (
            <ChartCanvas
              config={exitTypeConfig}
              heightClass="h-68"
              ariaLabel="Doughnut chart showing voluntary versus involuntary exits"
            />
          ) : (
            <div className="h-68 flex items-center justify-center text-xs text-[#7D8981]">
              No exits in selected filter view.
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Monthly Employee Exits Line Chart */}
      <div className="clean-card p-5 print-break-inside-avoid">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#29352F]">
              Monthly Employee Exits
            </h3>
            <p className="text-xs text-[#7D8981] mt-0.5">
              Chronological exit trajectory derived from Exit_Date
            </p>
          </div>
          <span className="text-xs text-[#7D8981] tabular-nums">
            {analytics.monthlyExits.length} active exit months
          </span>
        </div>
        {analytics.monthlyExits.length > 0 ? (
          <ChartCanvas
            config={monthlyConfig}
            heightClass="h-68"
            ariaLabel="Line chart showing monthly employee exits over time"
          />
        ) : (
          <div className="h-60 flex items-center justify-center text-xs text-[#7D8981]">
            No valid Exit_Date records found in the selected cohort.
          </div>
        )}
      </div>

      {/* Row 3: Job Level & Location */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="clean-card p-5 print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#29352F]">
              Attrition by Job Level
            </h3>
            <p className="text-xs text-[#7D8981] mt-0.5">
              Exit rate across organizational seniority tiers
            </p>
          </div>
          <ChartCanvas
            config={jobLevelConfig}
            heightClass="h-60"
            ariaLabel="Horizontal bar chart showing attrition rate by job level"
          />
        </div>

        <div className="clean-card p-5 print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#29352F]">
              Attrition by Location
            </h3>
            <p className="text-xs text-[#7D8981] mt-0.5">
              Regional office attrition ranked highest to lowest
            </p>
          </div>
          <ChartCanvas
            config={locationConfig}
            heightClass="h-60"
            ariaLabel="Bar chart showing attrition rate by office location"
          />
        </div>
      </div>

      {/* Row 4: Overtime vs Attrition & Job Satisfaction vs Attrition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="clean-card p-5 print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#29352F]">
              Overtime vs Attrition
            </h3>
            <p className="text-xs text-[#7D8981] mt-0.5">
              Exit rate comparison between overtime and standard-schedule staff
            </p>
          </div>
          <ChartCanvas
            config={overtimeConfig}
            heightClass="h-60"
            ariaLabel="Bar chart comparing attrition rates by overtime status"
          />
        </div>

        <div className="clean-card p-5 print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#29352F]">
              Job Satisfaction vs Attrition
            </h3>
            <p className="text-xs text-[#7D8981] mt-0.5">
              Attrition across satisfaction survey scores (1 = Low, 5 = High)
            </p>
          </div>
          <ChartCanvas
            config={satisfactionConfig}
            heightClass="h-60"
            ariaLabel="Bar chart comparing attrition rates across job satisfaction levels"
          />
        </div>
      </div>

      {/* Row 5: Performance Rating vs Attrition & Exit Reasons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="clean-card p-5 print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#29352F]">
              Performance Rating vs Attrition
            </h3>
            <p className="text-xs text-[#7D8981] mt-0.5">
              Exit rates by performance tier (Ratings 4–5 highlighted in forest green)
            </p>
          </div>
          <ChartCanvas
            config={performanceConfig}
            heightClass="h-60"
            ariaLabel="Bar chart comparing attrition rates by performance rating"
          />
        </div>

        <div className="clean-card p-5 print-break-inside-avoid">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#29352F]">
                Employee Exit Reasons
              </h3>
              <p className="text-xs text-[#7D8981] mt-0.5">
                Reported exit drivers among separated employees
              </p>
            </div>
            {topReason && (
              <span className="text-xs font-medium text-[#245B45] tabular-nums shrink-0">
                Top: {topReason.percentageOfExits.toFixed(1)}%
              </span>
            )}
          </div>
          {analytics.exitReasons.length > 0 ? (
            <ChartCanvas
              config={exitReasonsConfig}
              heightClass="h-60"
              ariaLabel="Horizontal bar chart showing employee exit reasons"
            />
          ) : (
            <div className="h-60 flex items-center justify-center text-xs text-[#7D8981]">
              No exit reasons available for the selected filter view.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
