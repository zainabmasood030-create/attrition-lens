import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  TrendingDown,
  TrendingUp,
  UserMinus,
  Users,
} from 'lucide-react';
import { AnalyticsSummary } from '../types/hr';

interface KpiSectionProps {
  analytics: AnalyticsSummary;
}

function useAnimatedNumber(
  target: number,
  initialDurationMs = 900,
  updateDurationMs = 600
): number {
  const [display, setDisplay] = useState<number>(0);
  const currentRef = useRef<number>(0);
  const hasAnimatedInitialRef = useRef<boolean>(false);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      currentRef.current = target;
      hasAnimatedInitialRef.current = true;
      setDisplay(target);
      return;
    }

    const startValue = currentRef.current;
    const delta = target - startValue;

    if (Math.abs(delta) < 0.0001) {
      currentRef.current = target;
      hasAnimatedInitialRef.current = true;
      setDisplay(target);
      return;
    }

    const duration = hasAnimatedInitialRef.current
      ? updateDurationMs
      : initialDurationMs;
    hasAnimatedInitialRef.current = true;

    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth ease-out quartic curve for natural deceleration
      const eased = 1 - Math.pow(1 - progress, 4);
      const nextVal = startValue + delta * eased;

      currentRef.current = nextVal;
      setDisplay(nextVal);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    frameRef.current = requestAnimationFrame(step);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [target, initialDurationMs, updateDurationMs]);

  return display;
}

export function KpiSection({ analytics }: KpiSectionProps) {
  const animatedHeadcount = Math.round(useAnimatedNumber(analytics.totalHeadcount, 850, 550));
  const animatedActive = Math.round(useAnimatedNumber(analytics.activeCount, 850, 550));
  const animatedExits = Math.round(useAnimatedNumber(analytics.totalExits, 880, 550));
  const animatedVoluntary = Math.round(useAnimatedNumber(analytics.voluntaryExits, 880, 550));
  const animatedInvoluntary = Math.round(useAnimatedNumber(analytics.involuntaryExits, 880, 550));
  const animatedRate = useAnimatedNumber(analytics.attritionRate, 950, 600);
  const animatedTenure = useAnimatedNumber(
    analytics.totalExits > 0 ? analytics.avgTenureLeavers : 0,
    950,
    600
  );
  const animatedStayerTenure = useAnimatedNumber(analytics.avgTenureStayers, 950, 600);

  const rateLevel =
    analytics.attritionRate >= 25
      ? 'High Attrition'
      : analytics.attritionRate >= 15
        ? 'Elevated'
        : 'Healthy';

  return (
    <div className="space-y-4">
      {/* Four Soft-Pastel KPI Boxes — Smooth Entrance, Hover Lift & Count-Up */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        {/* 1. Total Employees — Soft Mint Green #DCEFE3 & Forest Green #245B45 */}
        <div
          style={{ animationDelay: '0ms' }}
          className="group kpi-card-entrance kpi-card-interactive h-full flex flex-col justify-between rounded-2xl bg-[#DCEFE3] border border-[#245B45]/15 hover:border-[#245B45]/35 p-5 shadow-[0_2px_10px_rgba(36,91,69,0.06)] hover:shadow-[0_12px_24px_rgba(36,91,69,0.12)] print-break-inside-avoid"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-[#245B45]/90">
                Total Employees
              </span>
              <span className="kpi-icon-badge flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/70 group-hover:bg-white text-[#245B45]">
                <Users className="h-4 w-4" strokeWidth={1.9} />
              </span>
            </div>
            <div className="mt-3.5 text-3xl font-bold tracking-tight text-[#1E2B24] tabular-nums">
              {animatedHeadcount.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#245B45]/12 flex items-center gap-2 text-xs text-[#245B45]/85 tabular-nums">
            <span className="font-semibold text-[#245B45]">
              {animatedActive.toLocaleString('en-IN')} Active
            </span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span>Selected headcount</span>
          </div>
        </div>

        {/* 2. Employee Exits — Soft Peach #FCE4D9 & Coral #B85E46 */}
        <div
          style={{ animationDelay: '65ms' }}
          className="group kpi-card-entrance kpi-card-interactive h-full flex flex-col justify-between rounded-2xl bg-[#FCE4D9] border border-[#B85E46]/15 hover:border-[#B85E46]/35 p-5 shadow-[0_2px_10px_rgba(184,94,70,0.06)] hover:shadow-[0_12px_24px_rgba(184,94,70,0.12)] print-break-inside-avoid"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-[#B85E46]">
                Employee Exits
              </span>
              <span className="kpi-icon-badge flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/70 group-hover:bg-white text-[#B85E46]">
                <UserMinus className="h-4 w-4" strokeWidth={1.9} />
              </span>
            </div>
            <div className="mt-3.5 text-3xl font-bold tracking-tight text-[#2B211E] tabular-nums">
              {animatedExits.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#B85E46]/12 flex items-center gap-2 text-xs text-[#7D4435] tabular-nums">
            <span className="font-semibold text-[#B85E46]">
              {animatedVoluntary.toLocaleString('en-IN')} Voluntary
            </span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span>{animatedInvoluntary.toLocaleString('en-IN')} Involuntary</span>
          </div>
        </div>

        {/* 3. Attrition Rate — Soft Lavender #E7E2F7 & Purple #7055A5 */}
        <div
          style={{ animationDelay: '130ms' }}
          className="group kpi-card-entrance kpi-card-interactive h-full flex flex-col justify-between rounded-2xl bg-[#E7E2F7] border border-[#7055A5]/15 hover:border-[#7055A5]/35 p-5 shadow-[0_2px_10px_rgba(112,85,165,0.06)] hover:shadow-[0_12px_24px_rgba(112,85,165,0.12)] print-break-inside-avoid"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-[#7055A5]">
                Attrition Rate
              </span>
              <span className="kpi-icon-badge flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/70 group-hover:bg-white text-[#7055A5]">
                {analytics.attritionRate >= 15 ? (
                  <TrendingUp className="h-4 w-4" strokeWidth={1.9} />
                ) : (
                  <TrendingDown className="h-4 w-4" strokeWidth={1.9} />
                )}
              </span>
            </div>
            <div className="mt-3.5 text-3xl font-bold tracking-tight text-[#231D33] tabular-nums">
              {animatedRate.toFixed(2)}%
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#7055A5]/12 flex items-center gap-2 text-xs text-[#54417C] tabular-nums">
            <span className="font-semibold text-[#7055A5]">
              {analytics.totalHeadcount === 0 ? 'No Data' : rateLevel}
            </span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span>
              {animatedExits.toLocaleString('en-IN')} / {animatedHeadcount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* 4. Average Tenure — Soft Pastel Yellow #F8EFCF & Muted Gold #95742D */}
        <div
          style={{ animationDelay: '195ms' }}
          className="group kpi-card-entrance kpi-card-interactive h-full flex flex-col justify-between rounded-2xl bg-[#F8EFCF] border border-[#95742D]/16 hover:border-[#95742D]/38 p-5 shadow-[0_2px_10px_rgba(149,116,45,0.06)] hover:shadow-[0_12px_24px_rgba(149,116,45,0.12)] print-break-inside-avoid"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-[#95742D]">
                Average Tenure of Leavers
              </span>
              <span className="kpi-icon-badge flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/70 group-hover:bg-white text-[#95742D]">
                <Clock className="h-4 w-4" strokeWidth={1.9} />
              </span>
            </div>
            <div className="mt-3.5 text-3xl font-bold tracking-tight text-[#2D2514] tabular-nums">
              {animatedTenure.toFixed(2)} yrs
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#95742D]/14 flex items-center gap-2 text-xs text-[#725922] tabular-nums">
            <span className="font-medium">
              Active avg: {animatedStayerTenure.toFixed(2)} yrs
            </span>
          </div>
        </div>
      </div>

      {/* Secondary Workforce Metrics Bar */}
      <div className="clean-card grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E3EAE5] print-break-inside-avoid">
        <div className="px-5 py-3.5">
          <span className="block text-xs text-[#7D8981]">Voluntary Exits</span>
          <span className="mt-1 block text-base font-semibold text-[#29352F] tabular-nums">
            {analytics.voluntaryExits.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="px-5 py-3.5">
          <span className="block text-xs text-[#7D8981]">Involuntary Exits</span>
          <span className="mt-1 block text-base font-semibold text-[#29352F] tabular-nums">
            {analytics.involuntaryExits.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="px-5 py-3.5">
          <span className="block text-xs text-[#7D8981]">Voluntary Exit Percentage</span>
          <span className="mt-1 block text-base font-semibold text-[#245B45] tabular-nums">
            {analytics.voluntaryPercentage.toFixed(2)}%
          </span>
        </div>
        <div className="px-5 py-3.5">
          <span className="block text-xs text-[#7D8981]">High-Performer Exits (4–5)</span>
          <span className="mt-1 block text-base font-semibold text-[#245B45] tabular-nums">
            {analytics.highPerformerExitsCount.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-medium text-[#7D8981]">
              ({analytics.highPerformerExitsPercentage.toFixed(1)}%)
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
