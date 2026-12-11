import { AnalyticsSummary, FilterState, HRRecommendation, HRStory } from '../types/hr';

function fmtPct(v: number): string {
  return `${v.toFixed(2)}%`;
}

function fmtNum(v: number): string {
  return v.toLocaleString('en-IN');
}

function describeScope(filters: FilterState): string {
  const parts: string[] = [];
  if (filters.department !== 'All') parts.push(`${filters.department} department`);
  if (filters.jobLevel !== 'All') parts.push(`${filters.jobLevel} level`);
  if (filters.location !== 'All') parts.push(`${filters.location} location`);
  if (filters.overtime !== 'All') parts.push(`Overtime = ${filters.overtime}`);
  return parts.length > 0 ? parts.join(', ') : 'the entire organization';
}

export function generateBusinessStory(
  analytics: AnalyticsSummary,
  filters: FilterState
): HRStory {
  const scopeLabel = describeScope(filters);

  if (analytics.totalHeadcount === 0) {
    return {
      headline: 'No employee records match the currently selected filter combination.',
      context:
        'Zero employees match the active filters across Department, Job Level, Location, and Overtime. Broaden or reset one or more filters to evaluate workforce attrition patterns.',
      insight:
        'No exit patterns, satisfaction metrics, or department comparisons can be calculated on an empty slice.',
      recommendations: [
        {
          title: 'Reset Active Filters',
          focusArea: 'Filter Coverage',
          action: 'Clear one or more dropdown selections to restore a valid employee cohort for analysis.',
          metricBasis: '0 records currently visible',
        },
        {
          title: 'Inspect Individual Dimensions',
          focusArea: 'Cohort Sizing',
          action: 'Filter by one attribute at a time (for example, Department or Location) to verify group sizes before combining filters.',
          metricBasis: 'Ensure sufficient sample size',
        },
        {
          title: 'Verify Uploaded Data',
          focusArea: 'Data Readiness',
          action: 'If using a custom Excel or CSV file, confirm that Department, Job_Level, Location, and Overtime labels match expected values.',
          metricBasis: 'Schema consistency check',
        },
      ],
    };
  }

  if (analytics.totalExits === 0) {
    return {
      headline: `Zero employee exits were recorded across ${fmtNum(analytics.totalHeadcount)} employees in ${scopeLabel}.`,
      context: `Within ${scopeLabel}, all ${fmtNum(analytics.totalHeadcount)} employees remain active, resulting in a 0.00% attrition rate with 0 voluntary and 0 involuntary exits.`,
      insight:
        'Because no exits occurred in this cohort, retention appears stable under current working conditions. HR can benchmark practices from this group against higher-attrition cohorts.',
      recommendations: [
        {
          title: 'Document Retention Best Practices',
          focusArea: 'Internal Benchmarking',
          action: `Capture workload norms, manager check-in rhythms, and career support practices used within ${scopeLabel} to share with higher-attrition teams.`,
          metricBasis: `0.00% attrition across ${fmtNum(analytics.totalHeadcount)} staff`,
        },
        {
          title: 'Maintain Proactive Check-Ins',
          focusArea: 'Stay Interviews',
          action: 'Continue periodic stay interviews and workload monitoring so early signs of dissatisfaction are spotted before exits occur.',
          metricBasis: 'Preventive retention cadence',
        },
        {
          title: 'Compare Against High-Attrition Segments',
          focusArea: 'Cross-Team Insights',
          action: 'Reset filters to compare how satisfaction, manager ratings, and overtime differ between zero-exit groups and high-turnover departments.',
          metricBasis: 'Organization-wide comparison',
        },
      ],
    };
  }

  const topDept = analytics.byDepartment[0];
  const lowestDept = analytics.byDepartment[analytics.byDepartment.length - 1];
  const topLocation = analytics.byLocation[0];
  const topLevel = [...analytics.byJobLevel].sort((a, b) => b.attritionRate - a.attritionRate)[0];

  const otYes = analytics.byOvertime.find((d) => d.label === 'Yes');
  const otNo = analytics.byOvertime.find((d) => d.label === 'No');
  const otGap = otYes && otNo ? otYes.attritionRate - otNo.attritionRate : 0;

  const lowSat = analytics.byJobSatisfaction.filter(
    (d) => d.label.startsWith('1') || d.label.startsWith('2')
  );
  const lowSatTotal = lowSat.reduce((s, d) => s + d.total, 0);
  const lowSatExits = lowSat.reduce((s, d) => s + d.exits, 0);
  const lowSatRate = lowSatTotal > 0 ? (lowSatExits / lowSatTotal) * 100 : 0;

  const highSat = analytics.byJobSatisfaction.filter(
    (d) => d.label.startsWith('4') || d.label.startsWith('5')
  );
  const highSatTotal = highSat.reduce((s, d) => s + d.total, 0);
  const highSatExits = highSat.reduce((s, d) => s + d.exits, 0);
  const highSatRate = highSatTotal > 0 ? (highSatExits / highSatTotal) * 100 : 0;

  const lowWlb = analytics.byWorkLifeBalance.filter(
    (d) => d.label.startsWith('1') || d.label.startsWith('2')
  );
  const lowWlbTotal = lowWlb.reduce((s, d) => s + d.total, 0);
  const lowWlbExits = lowWlb.reduce((s, d) => s + d.exits, 0);
  const lowWlbRate = lowWlbTotal > 0 ? (lowWlbExits / lowWlbTotal) * 100 : 0;

  const lowMgr = analytics.byManagerRating.filter(
    (d) => d.label.startsWith('1') || d.label.startsWith('2')
  );
  const lowMgrTotal = lowMgr.reduce((s, d) => s + d.total, 0);
  const lowMgrExits = lowMgr.reduce((s, d) => s + d.exits, 0);
  const lowMgrRate = lowMgrTotal > 0 ? (lowMgrExits / lowMgrTotal) * 100 : 0;

  const promoStalled = analytics.byPromotionBand.find((d) => d.label === '3+ Years');
  const topReason = analytics.exitReasons[0];
  const secondReason = analytics.exitReasons[1];

  // Dynamic Headline Finding
  let headline = '';
  if (filters.department === 'All' && topDept && topDept.attritionRate > analytics.attritionRate + 4) {
    headline = `Attrition in ${scopeLabel} stands at ${fmtPct(analytics.attritionRate)}, led by ${topDept.label} (${fmtPct(topDept.attritionRate)}) and strong voluntary exit momentum (${fmtPct(analytics.voluntaryPercentage)} of exits).`;
  } else if (otYes && otNo && otGap >= 8) {
    headline = `In ${scopeLabel}, ${fmtPct(analytics.attritionRate)} attrition is strongly associated with overtime demands (${fmtPct(otYes.attritionRate)} vs. ${fmtPct(otNo.attritionRate)} without overtime).`;
  } else {
    headline = `${fmtNum(analytics.totalExits)} of ${fmtNum(analytics.totalHeadcount)} employees (${fmtPct(analytics.attritionRate)}) exited ${scopeLabel}, with ${fmtPct(analytics.voluntaryPercentage)} leaving voluntarily at an average tenure of ${analytics.avgTenureLeavers.toFixed(2)} years.`;
  }

  // Context – What Happened?
  const deptContext =
    analytics.byDepartment.length > 1 && topDept && lowestDept
      ? ` Across departments, attrition ranged from a high of ${fmtPct(topDept.attritionRate)} in ${topDept.label} (${topDept.exits} of ${topDept.total} staff) to a low of ${fmtPct(lowestDept.attritionRate)} in ${lowestDept.label} (${lowestDept.exits} of ${lowestDept.total}).`
      : topDept
        ? ` Within ${topDept.label}, ${topDept.exits} of ${topDept.total} employees left (${fmtPct(topDept.attritionRate)}).`
        : '';

  const locationContext =
    analytics.byLocation.length > 1 && topLocation
      ? ` By location, ${topLocation.label} recorded the highest exit rate at ${fmtPct(topLocation.attritionRate)} (${topLocation.exits} exits).`
      : '';

  const context = `Out of ${fmtNum(analytics.totalHeadcount)} employees in ${scopeLabel}, ${fmtNum(analytics.totalExits)} separated from the organization, producing an overall attrition rate of ${fmtPct(analytics.attritionRate)}. Voluntary exits accounted for ${fmtNum(analytics.voluntaryExits)} departures (${fmtPct(analytics.voluntaryPercentage)} of all exits), while involuntary exits accounted for ${fmtNum(analytics.involuntaryExits)} (${fmtPct(analytics.involuntaryPercentage)}). Leavers had an average tenure of ${analytics.avgTenureLeavers.toFixed(2)} years compared with ${analytics.avgTenureStayers.toFixed(2)} years among retained employees.${deptContext}${locationContext}`;

  // Insight – What Did We Discover?
  const insightParts: string[] = [];

  if (topLevel) {
    insightParts.push(
      `${topLevel.label} employees showed the highest level-wise attrition rate at ${fmtPct(topLevel.attritionRate)} (${topLevel.exits} exits out of ${topLevel.total}).`
    );
  }

  if (otYes && otNo) {
    insightParts.push(
      `Overtime is a clear differentiating pattern: employees logging overtime recorded ${fmtPct(otYes.attritionRate)} attrition compared with ${fmtPct(otNo.attritionRate)} among non-overtime staff.`
    );
  }

  if (lowSatTotal > 0 && highSatTotal > 0) {
    insightParts.push(
      `Low job satisfaction (ratings 1–2) is associated with ${fmtPct(lowSatRate)} attrition versus ${fmtPct(highSatRate)} for satisfied staff (ratings 4–5), while low work-life balance (1–2) and low manager ratings (1–2) show ${fmtPct(lowWlbRate)} and ${fmtPct(lowMgrRate)} attrition respectively.`
    );
  }

  const ctcDiff = analytics.avgCtcStayers - analytics.avgCtcLeavers;
  const ctcNote =
    Math.abs(ctcDiff) >= 0.4
      ? `Leavers averaged ₹${analytics.avgCtcLeavers.toFixed(2)}L CTC versus ₹${analytics.avgCtcStayers.toFixed(2)}L among active peers`
      : `Leavers averaged ₹${analytics.avgCtcLeavers.toFixed(2)}L CTC (close to active peers at ₹${analytics.avgCtcStayers.toFixed(2)}L)`;

  const promoNote = promoStalled
    ? ` and employees with 3+ years since promotion experienced ${fmtPct(promoStalled.attritionRate)} attrition`
    : '';

  insightParts.push(`${ctcNote}${promoNote}.`);

  if (analytics.highPerformerExitsCount > 0) {
    insightParts.push(
      `Notably, ${fmtNum(analytics.highPerformerExitsCount)} strong performers (Performance Rating 4 or 5) exited—representing ${fmtPct(analytics.highPerformerExitsPercentage)} of total exits.`
    );
  }

  if (topReason) {
    const secondClause = secondReason
      ? ` followed by ${secondReason.reason} (${secondReason.count} exits, ${fmtPct(secondReason.percentageOfExits)})`
      : '';
    insightParts.push(
      `Among exit reasons, ${topReason.reason} was most frequently reported (${topReason.count} exits, ${fmtPct(topReason.percentageOfExits)})${secondClause}. Note: these patterns reflect observed workforce associations rather than proven single-factor causation.`
    );
  }

  const insight = insightParts.join(' ');

  // Recommended Action – Exactly 3 tailored HR recommendations
  const candidateActions: Array<{ score: number; rec: HRRecommendation }> = [
    {
      score: otYes && otNo ? otGap + (otYes.attritionRate > 25 ? 10 : 0) : 5,
      rec: {
        title: 'Workload & Overtime Rebalancing',
        focusArea: 'Workload Management',
        action: `Audit shift scheduling, quota targets, and peak-period staffing in ${topDept ? topDept.label : scopeLabel} where overtime-heavy roles show elevated attrition (${otYes ? fmtPct(otYes.attritionRate) : fmtPct(analytics.attritionRate)}). Introduce workload caps and compensatory time-off.`,
        metricBasis:
          otYes && otNo
            ? `Overtime Yes: ${fmtPct(otYes.attritionRate)} vs. No: ${fmtPct(otNo.attritionRate)}`
            : `Low WLB (1–2) attrition: ${fmtPct(lowWlbRate)}`,
      },
    },
    {
      score: lowMgrRate > analytics.attritionRate ? lowMgrRate - analytics.attritionRate + 12 : 8,
      rec: {
        title: 'Manager Enablement & Check-In Cadence',
        focusArea: 'Manager Development',
        action:
          'Deploy structured 1-on-1 coaching training, empathetic feedback workshops, and quarterly pulse follow-ups for people managers in higher-turnover teams to address manager-linked exit risk.',
        metricBasis: `Low manager rating (1–2) cohort attrition: ${fmtPct(lowMgrRate)}`,
      },
    },
    {
      score:
        (promoStalled ? promoStalled.attritionRate : 0) +
        (topReason?.reason.toLowerCase().includes('career') ? 12 : 4),
      rec: {
        title: 'Career Progression & Promotion Transparency',
        focusArea: 'Career Development',
        action: `Establish clear competency milestones, 6-month growth reviews, and internal mobility paths—especially for ${topLevel ? topLevel.label : 'early-to-mid tenure'} staff averaging ${analytics.avgTenureLeavers.toFixed(2)} years at exit.`,
        metricBasis: promoStalled
          ? `3+ yrs since promotion attrition: ${fmtPct(promoStalled.attritionRate)}`
          : `Avg promotion gap of leavers: ${analytics.avgPromotionGapLeavers.toFixed(1)} yrs`,
      },
    },
    {
      score:
        (topReason?.reason.toLowerCase().includes('compensation') ? 15 : 3) +
        (ctcDiff > 1.0 ? 8 : 0),
      rec: {
        title: 'Targeted Compensation & Pay Band Benchmarking',
        focusArea: 'Total Rewards',
        action: `Review market competitiveness for key roles where exit feedback cites compensation (${topReason?.reason === 'Better Compensation' ? `${topReason.count} exits` : 'benchmark alignment'}) and pair base pay reviews with skill-linked retention bonuses.`,
        metricBasis: `Leaver avg CTC: ₹${analytics.avgCtcLeavers.toFixed(2)}L vs. Active: ₹${analytics.avgCtcStayers.toFixed(2)}L`,
      },
    },
    {
      score: analytics.highPerformerExitsPercentage > 25 ? 14 : 6,
      rec: {
        title: 'High-Performer Retention & Stay Interviews',
        focusArea: 'Talent Retention',
        action: `Conduct structured stay interviews and personalized development plans for employees rated 4–5 on performance, who currently account for ${fmtPct(analytics.highPerformerExitsPercentage)} (${analytics.highPerformerExitsCount} employees) of exits.`,
        metricBasis: `${analytics.highPerformerExitsCount} high-performer exits (${fmtPct(analytics.highPerformerExitsPercentage)})`,
      },
    },
  ];

  candidateActions.sort((a, b) => b.score - a.score);
  const topThree = candidateActions.slice(0, 3).map((item) => item.rec) as [
    HRRecommendation,
    HRRecommendation,
    HRRecommendation,
  ];

  return {
    headline,
    context,
    insight,
    recommendations: topThree,
  };
}
