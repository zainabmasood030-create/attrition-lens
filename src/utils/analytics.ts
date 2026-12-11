import {
  AnalyticsSummary,
  DimensionStat,
  EmployeeRecord,
  ExitReasonStat,
  FilterState,
  MonthlyExitPoint,
} from '../types/hr';

export function filterRecords(
  records: EmployeeRecord[],
  filters: FilterState
): EmployeeRecord[] {
  return records.filter((rec) => {
    if (filters.department !== 'All' && rec.Department !== filters.department) {
      return false;
    }
    if (filters.jobLevel !== 'All' && rec.Job_Level !== filters.jobLevel) {
      return false;
    }
    if (filters.location !== 'All' && rec.Location !== filters.location) {
      return false;
    }
    if (filters.overtime !== 'All' && rec.Overtime !== filters.overtime) {
      return false;
    }
    return true;
  });
}

function safeAvg(values: number[]): number {
  if (values.length === 0) return 0;
  const total = values.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
  return total / values.length;
}

function buildDimensionStats(
  records: EmployeeRecord[],
  getKey: (r: EmployeeRecord) => string,
  sortMode: 'rate_desc' | 'key_asc' | 'custom_order',
  customOrder?: string[]
): DimensionStat[] {
  const map = new Map<string, EmployeeRecord[]>();
  for (const r of records) {
    const k = getKey(r) || 'Unspecified';
    const arr = map.get(k);
    if (arr) arr.push(r);
    else map.set(k, [r]);
  }

  const stats: DimensionStat[] = [];
  for (const [label, group] of map.entries()) {
    const total = group.length;
    const leavers = group.filter((r) => r.Attrition === 'Yes');
    const exits = leavers.length;
    const stayers = total - exits;
    const attritionRate = total > 0 ? (exits / total) * 100 : 0;
    const avgTenureLeavers = safeAvg(leavers.map((r) => r.Tenure_Years));
    const avgCtc = safeAvg(group.map((r) => r.Annual_CTC_Lakh));

    stats.push({
      label,
      total,
      exits,
      stayers,
      attritionRate,
      avgTenureLeavers,
      avgCtc,
    });
  }

  if (sortMode === 'rate_desc') {
    stats.sort((a, b) => b.attritionRate - a.attritionRate || b.exits - a.exits);
  } else if (sortMode === 'custom_order' && customOrder) {
    stats.sort((a, b) => {
      const idxA = customOrder.indexOf(a.label);
      const idxB = customOrder.indexOf(b.label);
      const safeA = idxA === -1 ? 999 : idxA;
      const safeB = idxB === -1 ? 999 : idxB;
      return safeA - safeB;
    });
  } else {
    stats.sort((a, b) => a.label.localeCompare(b.label));
  }

  return stats;
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function computeAnalytics(records: EmployeeRecord[]): AnalyticsSummary {
  const totalHeadcount = records.length;
  const leavers = records.filter((r) => r.Attrition === 'Yes');
  const stayers = records.filter((r) => r.Attrition === 'No');

  const totalExits = leavers.length;
  const activeCount = stayers.length;
  const attritionRate = totalHeadcount > 0 ? (totalExits / totalHeadcount) * 100 : 0;
  const avgTenureLeavers = safeAvg(leavers.map((r) => r.Tenure_Years));
  const avgTenureStayers = safeAvg(stayers.map((r) => r.Tenure_Years));

  const voluntaryExits = leavers.filter(
    (r) => r.Exit_Type.trim().toLowerCase() === 'voluntary'
  ).length;
  const involuntaryExits = leavers.filter(
    (r) => r.Exit_Type.trim().toLowerCase() === 'involuntary'
  ).length;

  const voluntaryPercentage = totalExits > 0 ? (voluntaryExits / totalExits) * 100 : 0;
  const involuntaryPercentage = totalExits > 0 ? (involuntaryExits / totalExits) * 100 : 0;

  const highPerformerExitsCount = leavers.filter((r) => r.Performance_Rating >= 4).length;
  const highPerformerExitsPercentage =
    totalExits > 0 ? (highPerformerExitsCount / totalExits) * 100 : 0;

  const avgCtcLeavers = safeAvg(leavers.map((r) => r.Annual_CTC_Lakh));
  const avgCtcStayers = safeAvg(stayers.map((r) => r.Annual_CTC_Lakh));
  const avgTrainingLeavers = safeAvg(leavers.map((r) => r.Training_Hours));
  const avgTrainingStayers = safeAvg(stayers.map((r) => r.Training_Hours));
  const avgPromotionGapLeavers = safeAvg(leavers.map((r) => r.Years_Since_Promotion));
  const avgPromotionGapStayers = safeAvg(stayers.map((r) => r.Years_Since_Promotion));

  const byDepartment = buildDimensionStats(records, (r) => r.Department, 'rate_desc');
  const byJobLevel = buildDimensionStats(
    records,
    (r) => r.Job_Level,
    'custom_order',
    ['Junior', 'Mid-Level', 'Senior', 'Manager', 'Director']
  );
  const byLocation = buildDimensionStats(records, (r) => r.Location, 'rate_desc');
  const byOvertime = buildDimensionStats(
    records,
    (r) => r.Overtime,
    'custom_order',
    ['Yes', 'No']
  );

  const byJobSatisfaction = buildDimensionStats(
    records,
    (r) => `${r.Job_Satisfaction} / 5`,
    'custom_order',
    ['1 / 5', '2 / 5', '3 / 5', '4 / 5', '5 / 5']
  );

  const byWorkLifeBalance = buildDimensionStats(
    records,
    (r) => `${r.Work_Life_Balance} / 5`,
    'custom_order',
    ['1 / 5', '2 / 5', '3 / 5', '4 / 5', '5 / 5']
  );

  const byManagerRating = buildDimensionStats(
    records,
    (r) => `${r.Manager_Rating} / 5`,
    'custom_order',
    ['1 / 5', '2 / 5', '3 / 5', '4 / 5', '5 / 5']
  );

  const byPerformanceRating = buildDimensionStats(
    records,
    (r) => `Rating ${r.Performance_Rating}`,
    'custom_order',
    ['Rating 1', 'Rating 2', 'Rating 3', 'Rating 4', 'Rating 5']
  );

  const bySalaryBand = buildDimensionStats(
    records,
    (r) => {
      if (r.Annual_CTC_Lakh < 8) return '< 8 Lakh';
      if (r.Annual_CTC_Lakh < 15) return '8–15 Lakh';
      if (r.Annual_CTC_Lakh < 25) return '15–25 Lakh';
      return '25+ Lakh';
    },
    'custom_order',
    ['< 8 Lakh', '8–15 Lakh', '15–25 Lakh', '25+ Lakh']
  );

  const byTenureBand = buildDimensionStats(
    records,
    (r) => {
      if (r.Tenure_Years < 1) return '< 1 Year';
      if (r.Tenure_Years < 3) return '1–3 Years';
      if (r.Tenure_Years < 5) return '3–5 Years';
      return '5+ Years';
    },
    'custom_order',
    ['< 1 Year', '1–3 Years', '3–5 Years', '5+ Years']
  );

  const byPromotionBand = buildDimensionStats(
    records,
    (r) => {
      if (r.Years_Since_Promotion < 1) return '< 1 Year';
      if (r.Years_Since_Promotion < 3) return '1–3 Years';
      return '3+ Years';
    },
    'custom_order',
    ['< 1 Year', '1–3 Years', '3+ Years']
  );

  const byTrainingBand = buildDimensionStats(
    records,
    (r) => {
      if (r.Training_Hours < 20) return '< 20 Hrs';
      if (r.Training_Hours <= 40) return '20–40 Hrs';
      return '40+ Hrs';
    },
    'custom_order',
    ['< 20 Hrs', '20–40 Hrs', '40+ Hrs']
  );

  const byWorkMode = buildDimensionStats(records, (r) => r.Work_Mode, 'rate_desc');

  // Monthly exits from valid Exit_Date values on leavers
  const monthMap = new Map<string, { count: number; voluntary: number; involuntary: number }>();
  for (const r of leavers) {
    if (!r.Exit_Date || r.Exit_Date.length < 7) continue;
    const monthKey = r.Exit_Date.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(monthKey)) continue;
    const cur = monthMap.get(monthKey) ?? { count: 0, voluntary: 0, involuntary: 0 };
    cur.count += 1;
    if (r.Exit_Type.toLowerCase() === 'involuntary') cur.involuntary += 1;
    else cur.voluntary += 1;
    monthMap.set(monthKey, cur);
  }

  const monthlyExits: MonthlyExitPoint[] = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, val]) => ({
      monthKey,
      label: formatMonthLabel(monthKey),
      count: val.count,
      voluntary: val.voluntary,
      involuntary: val.involuntary,
    }));

  // Exit reasons (calculated strictly on leavers)
  const reasonMap = new Map<string, number>();
  for (const r of leavers) {
    const reason = r.Exit_Reason.trim() || 'Not Specified';
    reasonMap.set(reason, (reasonMap.get(reason) ?? 0) + 1);
  }
  const exitReasons: ExitReasonStat[] = Array.from(reasonMap.entries())
    .map(([reason, count]) => ({
      reason,
      count,
      percentageOfExits: totalExits > 0 ? (count / totalExits) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    totalHeadcount,
    totalExits,
    activeCount,
    attritionRate,
    avgTenureLeavers,
    avgTenureStayers,
    voluntaryExits,
    involuntaryExits,
    voluntaryPercentage,
    involuntaryPercentage,
    highPerformerExitsCount,
    highPerformerExitsPercentage,
    avgCtcLeavers,
    avgCtcStayers,
    avgTrainingLeavers,
    avgTrainingStayers,
    avgPromotionGapLeavers,
    avgPromotionGapStayers,
    byDepartment,
    byJobLevel,
    byLocation,
    byOvertime,
    byJobSatisfaction,
    byWorkLifeBalance,
    byManagerRating,
    byPerformanceRating,
    bySalaryBand,
    byTenureBand,
    byPromotionBand,
    byTrainingBand,
    byWorkMode,
    monthlyExits,
    exitReasons,
  };
}
