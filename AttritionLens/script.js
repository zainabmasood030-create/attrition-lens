(function () {
  'use strict';

  const REQUIRED_COLUMNS = [
    'Employee_ID',
    'Department',
    'Job_Level',
    'Location',
    'Gender',
    'Age',
    'Tenure_Years',
    'Annual_CTC_Lakh',
    'Work_Mode',
    'Commute_Minutes',
    'Overtime',
    'Job_Satisfaction',
    'Work_Life_Balance',
    'Manager_Rating',
    'Performance_Rating',
    'Years_Since_Promotion',
    'Training_Hours',
    'Attrition',
    'Exit_Date',
    'Exit_Type',
    'Exit_Reason',
  ];

  function createRng(seed) {
    let state = seed >>> 0;
    return function () {
      state += 0x6d2b79f5;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickWeighted(rng, items) {
    const total = items.reduce((acc, item) => acc + item.weight, 0);
    let roll = rng() * total;
    for (const item of items) {
      roll -= item.weight;
      if (roll <= 0) return item.value;
    }
    return items[items.length - 1].value;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function buildDefaultDataset() {
    const rng = createRng(20250517);

    const departments = [
      { value: 'Sales', weight: 22 },
      { value: 'Engineering', weight: 24 },
      { value: 'Customer Support', weight: 16 },
      { value: 'Operations', weight: 15 },
      { value: 'Marketing', weight: 9 },
      { value: 'Finance', weight: 8 },
      { value: 'Human Resources', weight: 6 },
    ];

    const jobLevels = [
      { value: 'Junior', weight: 32 },
      { value: 'Mid-Level', weight: 36 },
      { value: 'Senior', weight: 20 },
      { value: 'Manager', weight: 9 },
      { value: 'Director', weight: 3 },
    ];

    const locations = [
      { value: 'Bengaluru', weight: 29 },
      { value: 'Mumbai', weight: 22 },
      { value: 'Gurugram', weight: 20 },
      { value: 'Hyderabad', weight: 16 },
      { value: 'Pune', weight: 13 },
    ];

    const workModes = [
      { value: 'Hybrid', weight: 48 },
      { value: 'Onsite', weight: 35 },
      { value: 'Remote', weight: 17 },
    ];

    const genders = [
      { value: 'Male', weight: 52 },
      { value: 'Female', weight: 46 },
      { value: 'Non-Binary', weight: 2 },
    ];

    const exitMonths = [
      { month: '2024-04', weight: 7 },
      { month: '2024-05', weight: 9 },
      { month: '2024-06', weight: 10 },
      { month: '2024-07', weight: 8 },
      { month: '2024-08', weight: 7 },
      { month: '2024-09', weight: 8 },
      { month: '2024-10', weight: 7 },
      { month: '2024-11', weight: 6 },
      { month: '2024-12', weight: 6 },
      { month: '2025-01', weight: 9 },
      { month: '2025-02', weight: 10 },
      { month: '2025-03', weight: 13 },
    ];

    const ctcBaseByLevel = {
      Junior: [4.2, 8.5],
      'Mid-Level': [8.5, 16.5],
      Senior: [16.5, 28.0],
      Manager: [24.0, 38.0],
      Director: [38.0, 58.0],
    };

    const baseAgeMap = {
      Junior: [22, 28],
      'Mid-Level': [25, 34],
      Senior: [29, 41],
      Manager: [32, 46],
      Director: [37, 54],
    };

    const candidates = [];

    for (let i = 1; i <= 1200; i++) {
      const dept = pickWeighted(rng, departments);
      const level = pickWeighted(rng, jobLevels);
      const location = pickWeighted(rng, locations);
      const gender = pickWeighted(rng, genders);
      const workMode =
        dept === 'Operations'
          ? pickWeighted(rng, [
              { value: 'Onsite', weight: 68 },
              { value: 'Hybrid', weight: 27 },
              { value: 'Remote', weight: 5 },
            ])
          : pickWeighted(rng, workModes);

      const [minAge, maxAge] = baseAgeMap[level];
      const age = Math.floor(minAge + rng() * (maxAge - minAge + 1));

      const overtimeProb =
        dept === 'Sales'
          ? 0.42
          : dept === 'Customer Support'
            ? 0.39
            : dept === 'Operations'
              ? 0.34
              : dept === 'Engineering'
                ? 0.28
                : 0.18;
      const overtime = rng() < overtimeProb ? 'Yes' : 'No';

      const jobSat = clamp(
        Math.round(overtime === 'Yes' ? 1.4 + rng() * 3.1 : 2.1 + rng() * 2.8),
        1,
        5
      );

      const wlb = clamp(
        Math.round(overtime === 'Yes' ? 1.2 + rng() * 2.9 : 2.3 + rng() * 2.6),
        1,
        5
      );

      const managerRating = clamp(Math.round(1.6 + rng() * 3.3), 1, 5);
      const perfRating = pickWeighted(rng, [
        { value: 1, weight: 4 },
        { value: 2, weight: 11 },
        { value: 3, weight: 45 },
        { value: 4, weight: 28 },
        { value: 5, weight: 12 },
      ]);

      const maxPossibleTenure = Math.max(0.8, Math.min(14, age - 21));
      const tenure = round2(clamp(0.4 + Math.pow(rng(), 1.25) * maxPossibleTenure, 0.3, 14.5));
      const yearsSincePromo = round2(
        clamp(Math.min(tenure, Math.floor(rng() * (tenure + 1.2) * 0.75)), 0, 8)
      );
      const trainingHours = Math.round(clamp(8 + rng() * 58, 6, 80));

      const [minCtc, maxCtc] = ctcBaseByLevel[level];
      const deptMultiplier =
        dept === 'Engineering'
          ? 1.16
          : dept === 'Finance'
            ? 1.08
            : dept === 'Customer Support'
              ? 0.86
              : 1.0;
      const ctc = round2((minCtc + rng() * (maxCtc - minCtc)) * deptMultiplier);

      const commuteMinutes =
        workMode === 'Remote'
          ? 0
          : Math.round(15 + rng() * (location === 'Bengaluru' || location === 'Mumbai' ? 68 : 50));

      let risk = 0;
      if (dept === 'Sales') risk += 1.45;
      else if (dept === 'Customer Support') risk += 1.35;
      else if (dept === 'Operations') risk += 0.75;
      else if (dept === 'Marketing') risk += 0.35;
      else if (dept === 'Engineering') risk += 0.15;
      else if (dept === 'Finance') risk -= 0.45;
      else if (dept === 'Human Resources') risk -= 0.55;

      if (level === 'Junior') risk += 0.7;
      else if (level === 'Mid-Level') risk += 0.25;
      else if (level === 'Manager') risk -= 0.35;
      else if (level === 'Director') risk -= 0.75;

      if (location === 'Bengaluru') risk += 0.35;
      else if (location === 'Gurugram') risk += 0.25;
      else if (location === 'Pune') risk -= 0.25;

      if (overtime === 'Yes') risk += 1.35;
      if (jobSat <= 2) risk += 1.25;
      else if (jobSat === 3) risk += 0.2;
      else if (jobSat >= 4) risk -= 0.55;

      if (wlb <= 2) risk += 1.05;
      else if (wlb >= 4) risk -= 0.45;

      if (managerRating <= 2) risk += 1.0;
      else if (managerRating >= 4) risk -= 0.4;

      if (yearsSincePromo >= 3) risk += 0.7;
      if (trainingHours < 20) risk += 0.45;
      if (tenure < 3.5) risk += 0.5;
      else if (tenure > 6.5) risk -= 0.6;

      risk += (rng() - 0.5) * 1.4;

      candidates.push({
        record: {
          Employee_ID: 'EMP-' + String(1000 + i),
          Department: dept,
          Job_Level: level,
          Location: location,
          Gender: gender,
          Age: age,
          Tenure_Years: tenure,
          Annual_CTC_Lakh: ctc,
          Work_Mode: workMode,
          Commute_Minutes: commuteMinutes,
          Overtime: overtime,
          Job_Satisfaction: jobSat,
          Work_Life_Balance: wlb,
          Manager_Rating: managerRating,
          Performance_Rating: perfRating,
          Years_Since_Promotion: yearsSincePromo,
          Training_Hours: trainingHours,
        },
        riskScore: risk,
      });
    }

    const indexed = candidates.map((c, idx) => ({ ...c, origIdx: idx }));
    indexed.sort((a, b) => b.riskScore - a.riskScore);
    const leaverSet = new Set(indexed.slice(0, 317).map((item) => item.origIdx));
    const leaverIndices = Array.from(leaverSet);

    const currentTenureSum = leaverIndices.reduce(
      (sum, idx) => sum + candidates[idx].record.Tenure_Years,
      0
    );
    const targetTenureSum = 317 * 3.22;
    const scaleFactor = targetTenureSum / currentTenureSum;

    let adjustedSum = 0;
    for (let i = 0; i < leaverIndices.length; i++) {
      const idx = leaverIndices[i];
      if (i < leaverIndices.length - 1) {
        const scaled = round2(clamp(candidates[idx].record.Tenure_Years * scaleFactor, 0.3, 12.0));
        candidates[idx].record.Tenure_Years = scaled;
        candidates[idx].record.Years_Since_Promotion = round2(
          Math.min(candidates[idx].record.Years_Since_Promotion, scaled)
        );
        adjustedSum += scaled;
      } else {
        const exactLast = round2(clamp(targetTenureSum - adjustedSum, 0.3, 12.0));
        candidates[idx].record.Tenure_Years = exactLast;
        candidates[idx].record.Years_Since_Promotion = round2(
          Math.min(candidates[idx].record.Years_Since_Promotion, exactLast)
        );
      }
    }

    const leaversSortedForType = [...leaverIndices].sort((a, b) => {
      const perfDiff =
        candidates[a].record.Performance_Rating - candidates[b].record.Performance_Rating;
      return perfDiff !== 0 ? perfDiff : a - b;
    });
    const involuntarySet = new Set(leaversSortedForType.slice(0, 39));

    return candidates.map((item, idx) => {
      if (!leaverSet.has(idx)) {
        return {
          ...item.record,
          Attrition: 'No',
          Exit_Date: '',
          Exit_Type: '',
          Exit_Reason: '',
        };
      }

      const isInvoluntary = involuntarySet.has(idx);
      const exitType = isInvoluntary ? 'Involuntary' : 'Voluntary';
      let exitReason = 'Career Growth';

      if (isInvoluntary) {
        exitReason =
          item.record.Performance_Rating <= 2
            ? pickWeighted(rng, [
                { value: 'Performance', weight: 72 },
                { value: 'Restructuring', weight: 18 },
                { value: 'Policy Violation', weight: 10 },
              ])
            : pickWeighted(rng, [
                { value: 'Restructuring', weight: 65 },
                { value: 'Role Redundancy', weight: 35 },
              ]);
      } else {
        exitReason = pickWeighted(rng, [
          { value: 'Better Compensation', weight: item.record.Annual_CTC_Lakh < 14 ? 32 : 20 },
          {
            value: 'Work-Life Balance',
            weight: item.record.Overtime === 'Yes' || item.record.Work_Life_Balance <= 2 ? 34 : 14,
          },
          { value: 'Career Growth', weight: item.record.Years_Since_Promotion >= 2 ? 30 : 18 },
          { value: 'Manager Relationship', weight: item.record.Manager_Rating <= 2 ? 26 : 8 },
          { value: 'Relocation / Personal', weight: 10 },
          { value: 'Role Misalignment', weight: item.record.Job_Satisfaction <= 2 ? 16 : 8 },
        ]);
      }

      const chosenMonth = pickWeighted(
        rng,
        exitMonths.map((m) => ({ value: m.month, weight: m.weight }))
      );
      const day = String(Math.floor(1 + rng() * 28)).padStart(2, '0');

      return {
        ...item.record,
        Attrition: 'Yes',
        Exit_Date: chosenMonth + '-' + day,
        Exit_Type: exitType,
        Exit_Reason: exitReason,
      };
    });
  }

  const DEFAULT_DATASET = buildDefaultDataset();

  const state = {
    records: DEFAULT_DATASET,
    meta: {
      fileName: 'HR_Attrition_Dataset (Built-in Calibrated Default)',
      isDefault: true,
      totalImported: DEFAULT_DATASET.length,
      skippedRows: 0,
    },
    filters: {
      department: 'All',
      jobLevel: 'All',
      location: 'All',
      overtime: 'All',
    },
    charts: {},
    animValues: {
      headcount: 0,
      active: 0,
      exits: 0,
      voluntary: 0,
      involuntary: 0,
      rate: 0,
      tenure: 0,
      stayerTenure: 0,
    },
    animFrames: {},
    hasInitialKpiAnimated: false,
  };

  function safeAvg(values) {
    if (!values.length) return 0;
    return values.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0) / values.length;
  }

  function buildDimensionStats(records, getKey, sortMode, customOrder) {
    const map = new Map();
    for (const r of records) {
      const k = getKey(r) || 'Unspecified';
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(r);
    }

    const stats = [];
    for (const [label, group] of map.entries()) {
      const total = group.length;
      const leavers = group.filter((r) => r.Attrition === 'Yes');
      const exits = leavers.length;
      stats.push({
        label,
        total,
        exits,
        stayers: total - exits,
        attritionRate: total > 0 ? (exits / total) * 100 : 0,
        avgTenureLeavers: safeAvg(leavers.map((r) => r.Tenure_Years)),
        avgCtc: safeAvg(group.map((r) => r.Annual_CTC_Lakh)),
      });
    }

    if (sortMode === 'rate_desc') {
      stats.sort((a, b) => b.attritionRate - a.attritionRate || b.exits - a.exits);
    } else if (sortMode === 'custom_order' && customOrder) {
      stats.sort((a, b) => {
        const ia = customOrder.indexOf(a.label);
        const ib = customOrder.indexOf(b.label);
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      });
    } else {
      stats.sort((a, b) => a.label.localeCompare(b.label));
    }
    return stats;
  }

  function formatMonthLabel(monthKey) {
    const parts = monthKey.split('-').map(Number);
    if (!parts[0] || !parts[1]) return monthKey;
    return new Date(parts[0], parts[1] - 1, 1).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  }

  function filterRecords(records, filters) {
    return records.filter((rec) => {
      if (filters.department !== 'All' && rec.Department !== filters.department) return false;
      if (filters.jobLevel !== 'All' && rec.Job_Level !== filters.jobLevel) return false;
      if (filters.location !== 'All' && rec.Location !== filters.location) return false;
      if (filters.overtime !== 'All' && rec.Overtime !== filters.overtime) return false;
      return true;
    });
  }

  function computeAnalytics(records) {
    const totalHeadcount = records.length;
    const leavers = records.filter((r) => r.Attrition === 'Yes');
    const stayers = records.filter((r) => r.Attrition === 'No');
    const totalExits = leavers.length;
    const activeCount = stayers.length;
    const attritionRate = totalHeadcount > 0 ? (totalExits / totalHeadcount) * 100 : 0;
    const avgTenureLeavers = safeAvg(leavers.map((r) => r.Tenure_Years));
    const avgTenureStayers = safeAvg(stayers.map((r) => r.Tenure_Years));

    const voluntaryExits = leavers.filter((r) => r.Exit_Type.trim().toLowerCase() === 'voluntary').length;
    const involuntaryExits = leavers.filter((r) => r.Exit_Type.trim().toLowerCase() === 'involuntary').length;
    const voluntaryPercentage = totalExits > 0 ? (voluntaryExits / totalExits) * 100 : 0;
    const involuntaryPercentage = totalExits > 0 ? (involuntaryExits / totalExits) * 100 : 0;

    const highPerformerExitsCount = leavers.filter((r) => r.Performance_Rating >= 4).length;
    const highPerformerExitsPercentage = totalExits > 0 ? (highPerformerExitsCount / totalExits) * 100 : 0;

    const monthMap = new Map();
    for (const r of leavers) {
      if (!r.Exit_Date || r.Exit_Date.length < 7) continue;
      const monthKey = r.Exit_Date.slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(monthKey)) continue;
      const cur = monthMap.get(monthKey) || { count: 0, voluntary: 0, involuntary: 0 };
      cur.count += 1;
      if (r.Exit_Type.toLowerCase() === 'involuntary') cur.involuntary += 1;
      else cur.voluntary += 1;
      monthMap.set(monthKey, cur);
    }

    const monthlyExits = Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, val]) => ({
        monthKey,
        label: formatMonthLabel(monthKey),
        count: val.count,
        voluntary: val.voluntary,
        involuntary: val.involuntary,
      }));

    const reasonMap = new Map();
    for (const r of leavers) {
      const reason = (r.Exit_Reason || '').trim() || 'Not Specified';
      reasonMap.set(reason, (reasonMap.get(reason) || 0) + 1);
    }

    const exitReasons = Array.from(reasonMap.entries())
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
      avgCtcLeavers: safeAvg(leavers.map((r) => r.Annual_CTC_Lakh)),
      avgCtcStayers: safeAvg(stayers.map((r) => r.Annual_CTC_Lakh)),
      avgTrainingLeavers: safeAvg(leavers.map((r) => r.Training_Hours)),
      avgTrainingStayers: safeAvg(stayers.map((r) => r.Training_Hours)),
      avgPromotionGapLeavers: safeAvg(leavers.map((r) => r.Years_Since_Promotion)),
      avgPromotionGapStayers: safeAvg(stayers.map((r) => r.Years_Since_Promotion)),
      byDepartment: buildDimensionStats(records, (r) => r.Department, 'rate_desc'),
      byJobLevel: buildDimensionStats(
        records,
        (r) => r.Job_Level,
        'custom_order',
        ['Junior', 'Mid-Level', 'Senior', 'Manager', 'Director']
      ),
      byLocation: buildDimensionStats(records, (r) => r.Location, 'rate_desc'),
      byOvertime: buildDimensionStats(records, (r) => r.Overtime, 'custom_order', ['Yes', 'No']),
      byJobSatisfaction: buildDimensionStats(
        records,
        (r) => r.Job_Satisfaction + ' / 5',
        'custom_order',
        ['1 / 5', '2 / 5', '3 / 5', '4 / 5', '5 / 5']
      ),
      byWorkLifeBalance: buildDimensionStats(
        records,
        (r) => r.Work_Life_Balance + ' / 5',
        'custom_order',
        ['1 / 5', '2 / 5', '3 / 5', '4 / 5', '5 / 5']
      ),
      byManagerRating: buildDimensionStats(
        records,
        (r) => r.Manager_Rating + ' / 5',
        'custom_order',
        ['1 / 5', '2 / 5', '3 / 5', '4 / 5', '5 / 5']
      ),
      byPerformanceRating: buildDimensionStats(
        records,
        (r) => 'Rating ' + r.Performance_Rating,
        'custom_order',
        ['Rating 1', 'Rating 2', 'Rating 3', 'Rating 4', 'Rating 5']
      ),
      bySalaryBand: buildDimensionStats(
        records,
        (r) => {
          if (r.Annual_CTC_Lakh < 8) return '< 8 Lakh';
          if (r.Annual_CTC_Lakh < 15) return '8–15 Lakh';
          if (r.Annual_CTC_Lakh < 25) return '15–25 Lakh';
          return '25+ Lakh';
        },
        'custom_order',
        ['< 8 Lakh', '8–15 Lakh', '15–25 Lakh', '25+ Lakh']
      ),
      byTenureBand: buildDimensionStats(
        records,
        (r) => {
          if (r.Tenure_Years < 1) return '< 1 Year';
          if (r.Tenure_Years < 3) return '1–3 Years';
          if (r.Tenure_Years < 5) return '3–5 Years';
          return '5+ Years';
        },
        'custom_order',
        ['< 1 Year', '1–3 Years', '3–5 Years', '5+ Years']
      ),
      byPromotionBand: buildDimensionStats(
        records,
        (r) => {
          if (r.Years_Since_Promotion < 1) return '< 1 Year';
          if (r.Years_Since_Promotion < 3) return '1–3 Years';
          return '3+ Years';
        },
        'custom_order',
        ['< 1 Year', '1–3 Years', '3+ Years']
      ),
      byTrainingBand: buildDimensionStats(
        records,
        (r) => {
          if (r.Training_Hours < 20) return '< 20 Hrs';
          if (r.Training_Hours <= 40) return '20–40 Hrs';
          return '40+ Hrs';
        },
        'custom_order',
        ['< 20 Hrs', '20–40 Hrs', '40+ Hrs']
      ),
      monthlyExits,
      exitReasons,
    };
  }

  function fmtPct(v) {
    return v.toFixed(2) + '%';
  }

  function fmtNum(v) {
    return Math.round(v).toLocaleString('en-IN');
  }

  function describeScope(filters) {
    const parts = [];
    if (filters.department !== 'All') parts.push(filters.department + ' department');
    if (filters.jobLevel !== 'All') parts.push(filters.jobLevel + ' level');
    if (filters.location !== 'All') parts.push(filters.location + ' location');
    if (filters.overtime !== 'All') parts.push('Overtime = ' + filters.overtime);
    return parts.length ? parts.join(', ') : 'the entire organization';
  }

  function generateBusinessStory(analytics, filters) {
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
            action: 'Filter by one attribute at a time to verify group sizes before combining filters.',
            metricBasis: 'Ensure sufficient sample size',
          },
          {
            title: 'Verify Uploaded Data',
            focusArea: 'Data Readiness',
            action: 'Confirm that Department, Job_Level, Location, and Overtime labels match expected values.',
            metricBasis: 'Schema consistency check',
          },
        ],
      };
    }

    if (analytics.totalExits === 0) {
      return {
        headline:
          'Zero employee exits were recorded across ' +
          fmtNum(analytics.totalHeadcount) +
          ' employees in ' +
          scopeLabel +
          '.',
        context:
          'Within ' +
          scopeLabel +
          ', all ' +
          fmtNum(analytics.totalHeadcount) +
          ' employees remain active, resulting in a 0.00% attrition rate.',
        insight:
          'Because no exits occurred in this cohort, retention appears stable under current working conditions.',
        recommendations: [
          {
            title: 'Document Retention Best Practices',
            focusArea: 'Internal Benchmarking',
            action: 'Capture workload norms and manager check-in rhythms used within ' + scopeLabel + '.',
            metricBasis: '0.00% attrition across ' + fmtNum(analytics.totalHeadcount) + ' staff',
          },
          {
            title: 'Maintain Proactive Check-Ins',
            focusArea: 'Stay Interviews',
            action: 'Continue periodic stay interviews and workload monitoring to spot early risk.',
            metricBasis: 'Preventive retention cadence',
          },
          {
            title: 'Compare Against High-Attrition Segments',
            focusArea: 'Cross-Team Insights',
            action: 'Reset filters to compare satisfaction, manager ratings, and overtime against higher-turnover teams.',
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

    const lowSat = analytics.byJobSatisfaction.filter((d) => d.label.startsWith('1') || d.label.startsWith('2'));
    const lowSatTotal = lowSat.reduce((s, d) => s + d.total, 0);
    const lowSatExits = lowSat.reduce((s, d) => s + d.exits, 0);
    const lowSatRate = lowSatTotal > 0 ? (lowSatExits / lowSatTotal) * 100 : 0;

    const highSat = analytics.byJobSatisfaction.filter((d) => d.label.startsWith('4') || d.label.startsWith('5'));
    const highSatTotal = highSat.reduce((s, d) => s + d.total, 0);
    const highSatExits = highSat.reduce((s, d) => s + d.exits, 0);
    const highSatRate = highSatTotal > 0 ? (highSatExits / highSatTotal) * 100 : 0;

    const lowWlb = analytics.byWorkLifeBalance.filter((d) => d.label.startsWith('1') || d.label.startsWith('2'));
    const lowWlbTotal = lowWlb.reduce((s, d) => s + d.total, 0);
    const lowWlbExits = lowWlb.reduce((s, d) => s + d.exits, 0);
    const lowWlbRate = lowWlbTotal > 0 ? (lowWlbExits / lowWlbTotal) * 100 : 0;

    const lowMgr = analytics.byManagerRating.filter((d) => d.label.startsWith('1') || d.label.startsWith('2'));
    const lowMgrTotal = lowMgr.reduce((s, d) => s + d.total, 0);
    const lowMgrExits = lowMgr.reduce((s, d) => s + d.exits, 0);
    const lowMgrRate = lowMgrTotal > 0 ? (lowMgrExits / lowMgrTotal) * 100 : 0;

    const promoStalled = analytics.byPromotionBand.find((d) => d.label === '3+ Years');
    const topReason = analytics.exitReasons[0];
    const secondReason = analytics.exitReasons[1];

    let headline = '';
    if (filters.department === 'All' && topDept && topDept.attritionRate > analytics.attritionRate + 4) {
      headline =
        'Attrition in ' +
        scopeLabel +
        ' stands at ' +
        fmtPct(analytics.attritionRate) +
        ', led by ' +
        topDept.label +
        ' (' +
        fmtPct(topDept.attritionRate) +
        ') and strong voluntary exit momentum (' +
        fmtPct(analytics.voluntaryPercentage) +
        ' of exits).';
    } else if (otYes && otNo && otGap >= 8) {
      headline =
        'In ' +
        scopeLabel +
        ', ' +
        fmtPct(analytics.attritionRate) +
        ' attrition is strongly associated with overtime demands (' +
        fmtPct(otYes.attritionRate) +
        ' vs. ' +
        fmtPct(otNo.attritionRate) +
        ' without overtime).';
    } else {
      headline =
        fmtNum(analytics.totalExits) +
        ' of ' +
        fmtNum(analytics.totalHeadcount) +
        ' employees (' +
        fmtPct(analytics.attritionRate) +
        ') exited ' +
        scopeLabel +
        ', with ' +
        fmtPct(analytics.voluntaryPercentage) +
        ' leaving voluntarily at an average tenure of ' +
        analytics.avgTenureLeavers.toFixed(2) +
        ' years.';
    }

    const deptContext =
      analytics.byDepartment.length > 1 && topDept && lowestDept
        ? ' Across departments, attrition ranged from a high of ' +
          fmtPct(topDept.attritionRate) +
          ' in ' +
          topDept.label +
          ' (' +
          topDept.exits +
          ' of ' +
          topDept.total +
          ' staff) to a low of ' +
          fmtPct(lowestDept.attritionRate) +
          ' in ' +
          lowestDept.label +
          ' (' +
          lowestDept.exits +
          ' of ' +
          lowestDept.total +
          ').'
        : topDept
          ? ' Within ' + topDept.label + ', ' + topDept.exits + ' of ' + topDept.total + ' employees left (' + fmtPct(topDept.attritionRate) + ').'
          : '';

    const locationContext =
      analytics.byLocation.length > 1 && topLocation
        ? ' By location, ' + topLocation.label + ' recorded the highest exit rate at ' + fmtPct(topLocation.attritionRate) + ' (' + topLocation.exits + ' exits).'
        : '';

    const context =
      'Out of ' +
      fmtNum(analytics.totalHeadcount) +
      ' employees in ' +
      scopeLabel +
      ', ' +
      fmtNum(analytics.totalExits) +
      ' separated from the organization, producing an overall attrition rate of ' +
      fmtPct(analytics.attritionRate) +
      '. Voluntary exits accounted for ' +
      fmtNum(analytics.voluntaryExits) +
      ' departures (' +
      fmtPct(analytics.voluntaryPercentage) +
      ' of all exits), while involuntary exits accounted for ' +
      fmtNum(analytics.involuntaryExits) +
      ' (' +
      fmtPct(analytics.involuntaryPercentage) +
      '). Leavers had an average tenure of ' +
      analytics.avgTenureLeavers.toFixed(2) +
      ' years compared with ' +
      analytics.avgTenureStayers.toFixed(2) +
      ' years among retained employees.' +
      deptContext +
      locationContext;

    const insightParts = [];
    if (topLevel) {
      insightParts.push(
        topLevel.label +
          ' employees showed the highest level-wise attrition rate at ' +
          fmtPct(topLevel.attritionRate) +
          ' (' +
          topLevel.exits +
          ' exits out of ' +
          topLevel.total +
          ').'
      );
    }
    if (otYes && otNo) {
      insightParts.push(
        'Overtime is a clear differentiating pattern: employees logging overtime recorded ' +
          fmtPct(otYes.attritionRate) +
          ' attrition compared with ' +
          fmtPct(otNo.attritionRate) +
          ' among non-overtime staff.'
      );
    }
    if (lowSatTotal > 0 && highSatTotal > 0) {
      insightParts.push(
        'Low job satisfaction (ratings 1–2) is associated with ' +
          fmtPct(lowSatRate) +
          ' attrition versus ' +
          fmtPct(highSatRate) +
          ' for satisfied staff (ratings 4–5), while low work-life balance (1–2) and low manager ratings (1–2) show ' +
          fmtPct(lowWlbRate) +
          ' and ' +
          fmtPct(lowMgrRate) +
          ' attrition respectively.'
      );
    }

    const ctcDiff = analytics.avgCtcStayers - analytics.avgCtcLeavers;
    const ctcNote =
      Math.abs(ctcDiff) >= 0.4
        ? 'Leavers averaged ₹' + analytics.avgCtcLeavers.toFixed(2) + 'L CTC versus ₹' + analytics.avgCtcStayers.toFixed(2) + 'L among active peers'
        : 'Leavers averaged ₹' + analytics.avgCtcLeavers.toFixed(2) + 'L CTC (close to active peers at ₹' + analytics.avgCtcStayers.toFixed(2) + 'L)';

    const promoNote = promoStalled
      ? ' and employees with 3+ years since promotion experienced ' + fmtPct(promoStalled.attritionRate) + ' attrition'
      : '';
    insightParts.push(ctcNote + promoNote + '.');

    if (analytics.highPerformerExitsCount > 0) {
      insightParts.push(
        'Notably, ' +
          fmtNum(analytics.highPerformerExitsCount) +
          ' strong performers (Performance Rating 4 or 5) exited—representing ' +
          fmtPct(analytics.highPerformerExitsPercentage) +
          ' of total exits.'
      );
    }

    if (topReason) {
      const secondClause = secondReason
        ? ' followed by ' + secondReason.reason + ' (' + secondReason.count + ' exits, ' + fmtPct(secondReason.percentageOfExits) + ')'
        : '';
      insightParts.push(
        'Among exit reasons, ' +
          topReason.reason +
          ' was most frequently reported (' +
          topReason.count +
          ' exits, ' +
          fmtPct(topReason.percentageOfExits) +
          ')' +
          secondClause +
          '. Note: these patterns reflect observed workforce associations rather than proven single-factor causation.'
      );
    }

    const candidates = [
      {
        score: otYes && otNo ? otGap + (otYes.attritionRate > 25 ? 10 : 0) : 5,
        rec: {
          title: 'Workload & Overtime Rebalancing',
          focusArea: 'Workload Management',
          action:
            'Audit shift scheduling, quota targets, and peak-period staffing in ' +
            (topDept ? topDept.label : scopeLabel) +
            ' where overtime-heavy roles show elevated attrition (' +
            (otYes ? fmtPct(otYes.attritionRate) : fmtPct(analytics.attritionRate)) +
            '). Introduce workload caps and compensatory time-off.',
          metricBasis:
            otYes && otNo
              ? 'Overtime Yes: ' + fmtPct(otYes.attritionRate) + ' vs. No: ' + fmtPct(otNo.attritionRate)
              : 'Low WLB (1–2) attrition: ' + fmtPct(lowWlbRate),
        },
      },
      {
        score: lowMgrRate > analytics.attritionRate ? lowMgrRate - analytics.attritionRate + 12 : 8,
        rec: {
          title: 'Manager Enablement & Check-In Cadence',
          focusArea: 'Manager Development',
          action:
            'Deploy structured 1-on-1 coaching training, empathetic feedback workshops, and quarterly pulse follow-ups for people managers in higher-turnover teams.',
          metricBasis: 'Low manager rating (1–2) cohort attrition: ' + fmtPct(lowMgrRate),
        },
      },
      {
        score: (promoStalled ? promoStalled.attritionRate : 0) + (topReason && topReason.reason.toLowerCase().includes('career') ? 12 : 4),
        rec: {
          title: 'Career Progression & Promotion Transparency',
          focusArea: 'Career Development',
          action:
            'Establish clear competency milestones, 6-month growth reviews, and internal mobility paths—especially for ' +
            (topLevel ? topLevel.label : 'early-to-mid tenure') +
            ' staff averaging ' +
            analytics.avgTenureLeavers.toFixed(2) +
            ' years at exit.',
          metricBasis: promoStalled
            ? '3+ yrs since promotion attrition: ' + fmtPct(promoStalled.attritionRate)
            : 'Avg promotion gap of leavers: ' + analytics.avgPromotionGapLeavers.toFixed(1) + ' yrs',
        },
      },
      {
        score: (topReason && topReason.reason.toLowerCase().includes('compensation') ? 15 : 3) + (ctcDiff > 1.0 ? 8 : 0),
        rec: {
          title: 'Targeted Compensation & Pay Band Benchmarking',
          focusArea: 'Total Rewards',
          action:
            'Review market competitiveness for key roles where exit feedback cites compensation and pair base pay reviews with skill-linked retention bonuses.',
          metricBasis:
            'Leaver avg CTC: ₹' +
            analytics.avgCtcLeavers.toFixed(2) +
            'L vs. Active: ₹' +
            analytics.avgCtcStayers.toFixed(2) +
            'L',
        },
      },
      {
        score: analytics.highPerformerExitsPercentage > 25 ? 14 : 6,
        rec: {
          title: 'High-Performer Retention & Stay Interviews',
          focusArea: 'Talent Retention',
          action:
            'Conduct structured stay interviews and personalized development plans for employees rated 4–5 on performance, who currently account for ' +
            fmtPct(analytics.highPerformerExitsPercentage) +
            ' (' +
            analytics.highPerformerExitsCount +
            ' employees) of exits.',
          metricBasis:
            analytics.highPerformerExitsCount +
            ' high-performer exits (' +
            fmtPct(analytics.highPerformerExitsPercentage) +
            ')',
        },
      },
    ];

    candidates.sort((a, b) => b.score - a.score);

    return {
      headline,
      context,
      insight: insightParts.join(' '),
      recommendations: candidates.slice(0, 3).map((item) => item.rec),
    };
  }

  function animateValue(key, target, initialDurationMs, updateDurationMs, onUpdate) {
    if (state.animFrames[key]) {
      cancelAnimationFrame(state.animFrames[key]);
      state.animFrames[key] = null;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      state.animValues[key] = target;
      onUpdate(target);
      return;
    }

    const startValue = state.animValues[key] || 0;
    const delta = target - startValue;

    if (Math.abs(delta) < 0.0001) {
      state.animValues[key] = target;
      onUpdate(target);
      return;
    }

    const duration = state.hasInitialKpiAnimated ? updateDurationMs : initialDurationMs;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      const val = startValue + delta * eased;
      state.animValues[key] = val;
      onUpdate(val);

      if (progress < 1) {
        state.animFrames[key] = requestAnimationFrame(step);
      } else {
        state.animValues[key] = target;
        onUpdate(target);
      }
    }

    state.animFrames[key] = requestAnimationFrame(step);
  }

  function renderKpis(analytics) {
    const rateLevelEl = document.getElementById('kpi-rate-level');
    if (rateLevelEl) {
      rateLevelEl.textContent =
        analytics.totalHeadcount === 0
          ? 'No Data'
          : analytics.attritionRate >= 25
            ? 'High Attrition'
            : analytics.attritionRate >= 15
              ? 'Elevated'
              : 'Healthy';
    }

    const headEl = document.getElementById('kpi-headcount');
    const activeEl = document.getElementById('kpi-active');
    const exitsEl = document.getElementById('kpi-exits');
    const volSubEl = document.getElementById('kpi-voluntary-sub');
    const involSubEl = document.getElementById('kpi-involuntary-sub');
    const rateEl = document.getElementById('kpi-rate');
    const rateRatioEl = document.getElementById('kpi-rate-ratio');
    const tenureEl = document.getElementById('kpi-tenure');
    const stayerTenureEl = document.getElementById('kpi-stayer-tenure');

    function updateRatio() {
      if (rateRatioEl) {
        rateRatioEl.textContent =
          Math.round(state.animValues.exits).toLocaleString('en-IN') +
          ' / ' +
          Math.round(state.animValues.headcount).toLocaleString('en-IN');
      }
    }

    animateValue('headcount', analytics.totalHeadcount, 850, 550, (v) => {
      if (headEl) headEl.textContent = Math.round(v).toLocaleString('en-IN');
      updateRatio();
    });

    animateValue('active', analytics.activeCount, 850, 550, (v) => {
      if (activeEl) activeEl.textContent = Math.round(v).toLocaleString('en-IN') + ' Active';
    });

    animateValue('exits', analytics.totalExits, 880, 550, (v) => {
      if (exitsEl) exitsEl.textContent = Math.round(v).toLocaleString('en-IN');
      updateRatio();
    });

    animateValue('voluntary', analytics.voluntaryExits, 880, 550, (v) => {
      if (volSubEl) volSubEl.textContent = Math.round(v).toLocaleString('en-IN') + ' Voluntary';
    });

    animateValue('involuntary', analytics.involuntaryExits, 880, 550, (v) => {
      if (involSubEl) involSubEl.textContent = Math.round(v).toLocaleString('en-IN') + ' Involuntary';
    });

    animateValue('rate', analytics.attritionRate, 950, 600, (v) => {
      if (rateEl) rateEl.textContent = v.toFixed(2) + '%';
    });

    animateValue('tenure', analytics.totalExits > 0 ? analytics.avgTenureLeavers : 0, 950, 600, (v) => {
      if (tenureEl) tenureEl.textContent = v.toFixed(2) + ' yrs';
    });

    animateValue('stayerTenure', analytics.avgTenureStayers, 950, 600, (v) => {
      if (stayerTenureEl) stayerTenureEl.textContent = 'Active avg: ' + v.toFixed(2) + ' yrs';
    });

    state.hasInitialKpiAnimated = true;

    document.getElementById('sec-voluntary').textContent = analytics.voluntaryExits.toLocaleString('en-IN');
    document.getElementById('sec-involuntary').textContent = analytics.involuntaryExits.toLocaleString('en-IN');
    document.getElementById('sec-voluntary-pct').textContent = analytics.voluntaryPercentage.toFixed(2) + '%';
    document.getElementById('sec-high-perf').textContent =
      analytics.highPerformerExitsCount.toLocaleString('en-IN') +
      ' (' +
      analytics.highPerformerExitsPercentage.toFixed(1) +
      '%)';
  }

  function destroyCharts() {
    for (const key of Object.keys(state.charts)) {
      if (state.charts[key]) {
        state.charts[key].destroy();
        delete state.charts[key];
      }
    }
  }

  function renderCharts(analytics) {
    destroyCharts();
    const container = document.getElementById('charts-container');

    if (analytics.totalHeadcount === 0) {
      container.innerHTML =
        '<div class="clean-card story-card" style="text-align:center;">' +
        '<p class="chart-title">No chart data available for the current filters</p>' +
        '<p class="chart-subtitle" style="margin-top:4px;">Reset one or more filters above to display department, exit type, and timeline charts.</p>' +
        '</div>';
      return;
    }

    const topDept = analytics.byDepartment[0];
    const topReason = analytics.exitReasons[0];

    container.innerHTML =
      '<div class="chart-row split-2-1">' +
      '  <div class="clean-card chart-card">' +
      '    <div class="chart-card-header">' +
      '      <div><h3 class="chart-title">Attrition Rate by Department</h3><p class="chart-subtitle">Percentage of department headcount who separated</p></div>' +
      (topDept ? '<span class="chart-badge tabular-nums">Peak: ' + topDept.label + ' (' + topDept.attritionRate.toFixed(1) + '%)</span>' : '') +
      '    </div>' +
      '    <div class="chart-canvas-wrap tall"><canvas id="chart-dept"></canvas></div>' +
      '  </div>' +
      '  <div class="clean-card chart-card">' +
      '    <div class="chart-card-header">' +
      '      <div><h3 class="chart-title">Voluntary vs Involuntary Exits</h3><p class="chart-subtitle">Share of ' + analytics.totalExits.toLocaleString('en-IN') + ' exits</p></div>' +
      '      <span class="chart-badge tabular-nums">' + analytics.voluntaryPercentage.toFixed(1) + '% Vol</span>' +
      '    </div>' +
      (analytics.totalExits > 0
        ? '<div class="chart-canvas-wrap tall"><canvas id="chart-exittype"></canvas></div>'
        : '<div class="chart-empty">No exits in selected filter view.</div>') +
      '  </div>' +
      '</div>' +
      '<div class="clean-card chart-card">' +
      '  <div class="chart-card-header">' +
      '    <div><h3 class="chart-title">Monthly Employee Exits</h3><p class="chart-subtitle">Chronological exit trajectory derived from Exit_Date</p></div>' +
      '    <span class="chart-subtitle tabular-nums">' + analytics.monthlyExits.length + ' active exit months</span>' +
      '  </div>' +
      (analytics.monthlyExits.length > 0
        ? '<div class="chart-canvas-wrap tall"><canvas id="chart-monthly"></canvas></div>'
        : '<div class="chart-empty">No valid Exit_Date records found in the selected cohort.</div>') +
      '</div>' +
      '<div class="chart-row split-1-1">' +
      '  <div class="clean-card chart-card">' +
      '    <div class="chart-card-header"><div><h3 class="chart-title">Attrition by Job Level</h3><p class="chart-subtitle">Exit rate across organizational seniority tiers</p></div></div>' +
      '    <div class="chart-canvas-wrap"><canvas id="chart-level"></canvas></div>' +
      '  </div>' +
      '  <div class="clean-card chart-card">' +
      '    <div class="chart-card-header"><div><h3 class="chart-title">Attrition by Location</h3><p class="chart-subtitle">Regional office attrition ranked highest to lowest</p></div></div>' +
      '    <div class="chart-canvas-wrap"><canvas id="chart-location"></canvas></div>' +
      '  </div>' +
      '</div>' +
      '<div class="chart-row split-1-1">' +
      '  <div class="clean-card chart-card">' +
      '    <div class="chart-card-header"><div><h3 class="chart-title">Overtime vs Attrition</h3><p class="chart-subtitle">Exit rate comparison between overtime and standard-schedule staff</p></div></div>' +
      '    <div class="chart-canvas-wrap"><canvas id="chart-overtime"></canvas></div>' +
      '  </div>' +
      '  <div class="clean-card chart-card">' +
      '    <div class="chart-card-header"><div><h3 class="chart-title">Job Satisfaction vs Attrition</h3><p class="chart-subtitle">Attrition across satisfaction survey scores (1 = Low, 5 = High)</p></div></div>' +
      '    <div class="chart-canvas-wrap"><canvas id="chart-satisfaction"></canvas></div>' +
      '  </div>' +
      '</div>' +
      '<div class="chart-row split-1-1">' +
      '  <div class="clean-card chart-card">' +
      '    <div class="chart-card-header"><div><h3 class="chart-title">Performance Rating vs Attrition</h3><p class="chart-subtitle">Exit rates by performance tier (Ratings 4–5 highlighted in forest green)</p></div></div>' +
      '    <div class="chart-canvas-wrap"><canvas id="chart-performance"></canvas></div>' +
      '  </div>' +
      '  <div class="clean-card chart-card">' +
      '    <div class="chart-card-header">' +
      '      <div><h3 class="chart-title">Employee Exit Reasons</h3><p class="chart-subtitle">Reported exit drivers among separated employees</p></div>' +
      (topReason ? '<span class="chart-badge tabular-nums">Top: ' + topReason.percentageOfExits.toFixed(1) + '%</span>' : '') +
      '    </div>' +
      (analytics.exitReasons.length > 0
        ? '<div class="chart-canvas-wrap"><canvas id="chart-reasons"></canvas></div>'
        : '<div class="chart-empty">No exit reasons available for the selected filter view.</div>') +
      '  </div>' +
      '</div>';

    if (typeof window.Chart === 'undefined') return;

    const ChartLib = window.Chart;
    const FOREST = '#245B45';
    const SAGE = '#8BAE9A';
    const OLIVE = '#A3A878';
    const MINT = '#EAF3ED';
    const PRIMARY = '#29352F';
    const SECONDARY = '#7D8981';
    const GRID = '#E3EAE5';
    const PALETTE = [FOREST, SAGE, OLIVE, '#5A846F', '#B8C9BA', MINT];

    const tooltipBase = {
      backgroundColor: PRIMARY,
      titleColor: '#FFFFFF',
      bodyColor: '#F7F9F7',
      padding: 10,
      cornerRadius: 8,
    };

    const deptCanvas = document.getElementById('chart-dept');
    if (deptCanvas) {
      state.charts.dept = new ChartLib(deptCanvas, {
        type: 'bar',
        data: {
          labels: analytics.byDepartment.map((d) => d.label),
          datasets: [
            {
              label: 'Attrition Rate (%)',
              data: analytics.byDepartment.map((d) => Number(d.attritionRate.toFixed(2))),
              backgroundColor: analytics.byDepartment.map((d) =>
                d.attritionRate >= 30 ? FOREST : d.attritionRate >= 20 ? OLIVE : d.attritionRate >= 9 ? SAGE : MINT
              ),
              borderColor: analytics.byDepartment.map((d) => (d.attritionRate < 9 ? SAGE : 'transparent')),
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
              ...tooltipBase,
              callbacks: {
                label: (ctx) => {
                  const s = analytics.byDepartment[ctx.dataIndex];
                  return ' ' + s.attritionRate.toFixed(2) + '% (' + s.exits + ' exits / ' + s.total + ' staff)';
                },
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              suggestedMax: 45,
              border: { display: false },
              ticks: { color: SECONDARY, callback: (v) => v + '%' },
              grid: { color: GRID },
            },
            x: { border: { display: false }, ticks: { color: SECONDARY }, grid: { display: false } },
          },
        },
      });
    }

    const exitCanvas = document.getElementById('chart-exittype');
    if (exitCanvas) {
      state.charts.exittype = new ChartLib(exitCanvas, {
        type: 'doughnut',
        data: {
          labels: ['Voluntary Exits', 'Involuntary Exits'],
          datasets: [
            {
              data: [analytics.voluntaryExits, analytics.involuntaryExits],
              backgroundColor: [FOREST, OLIVE],
              borderWidth: 2,
              borderColor: '#FFFFFF',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', color: PRIMARY } },
            tooltip: {
              ...tooltipBase,
              callbacks: {
                label: (ctx) => {
                  const val = Number(ctx.raw) || 0;
                  const pct = analytics.totalExits > 0 ? (val / analytics.totalExits) * 100 : 0;
                  return ' ' + ctx.label + ': ' + val + ' (' + pct.toFixed(2) + '%)';
                },
              },
            },
          },
        },
      });
    }

    const monthlyCanvas = document.getElementById('chart-monthly');
    if (monthlyCanvas) {
      state.charts.monthly = new ChartLib(monthlyCanvas, {
        type: 'line',
        data: {
          labels: analytics.monthlyExits.map((m) => m.label),
          datasets: [
            {
              label: 'Total Monthly Exits',
              data: analytics.monthlyExits.map((m) => m.count),
              borderColor: FOREST,
              backgroundColor: 'rgba(234, 243, 237, 0.75)',
              borderWidth: 2.25,
              pointRadius: 3.5,
              pointBackgroundColor: FOREST,
              fill: true,
              tension: 0.28,
            },
            {
              label: 'Voluntary Exits',
              data: analytics.monthlyExits.map((m) => m.voluntary),
              borderColor: SAGE,
              borderDash: [4, 4],
              borderWidth: 1.75,
              pointRadius: 2.5,
              pointBackgroundColor: SAGE,
              fill: false,
              tension: 0.28,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { usePointStyle: true, color: PRIMARY } },
            tooltip: { ...tooltipBase, mode: 'index', intersect: false },
          },
          scales: {
            y: { beginAtZero: true, border: { display: false }, ticks: { precision: 0, color: SECONDARY }, grid: { color: GRID } },
            x: { border: { display: false }, ticks: { color: SECONDARY }, grid: { display: false } },
          },
        },
      });
    }

    const levelCanvas = document.getElementById('chart-level');
    if (levelCanvas) {
      state.charts.level = new ChartLib(levelCanvas, {
        type: 'bar',
        data: {
          labels: analytics.byJobLevel.map((d) => d.label),
          datasets: [
            {
              label: 'Attrition Rate (%)',
              data: analytics.byJobLevel.map((d) => Number(d.attritionRate.toFixed(2))),
              backgroundColor: analytics.byJobLevel.map((_, i) => (i === 0 ? FOREST : i === 1 ? SAGE : OLIVE)),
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
              ...tooltipBase,
              callbacks: {
                label: (ctx) => {
                  const s = analytics.byJobLevel[ctx.dataIndex];
                  return ' ' + s.attritionRate.toFixed(2) + '% (' + s.exits + ' exits / ' + s.total + ' staff)';
                },
              },
            },
          },
          scales: {
            x: { beginAtZero: true, border: { display: false }, ticks: { color: SECONDARY, callback: (v) => v + '%' }, grid: { color: GRID } },
            y: { border: { display: false }, ticks: { color: PRIMARY }, grid: { display: false } },
          },
        },
      });
    }

    const locCanvas = document.getElementById('chart-location');
    if (locCanvas) {
      state.charts.loc = new ChartLib(locCanvas, {
        type: 'bar',
        data: {
          labels: analytics.byLocation.map((d) => d.label),
          datasets: [
            {
              label: 'Attrition Rate (%)',
              data: analytics.byLocation.map((d) => Number(d.attritionRate.toFixed(2))),
              backgroundColor: analytics.byLocation.map((_, i) => PALETTE[i % PALETTE.length]),
              borderColor: analytics.byLocation.map((_, i) => (PALETTE[i % PALETTE.length] === MINT ? SAGE : 'transparent')),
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
              ...tooltipBase,
              callbacks: {
                label: (ctx) => {
                  const s = analytics.byLocation[ctx.dataIndex];
                  return ' ' + s.attritionRate.toFixed(2) + '% (' + s.exits + ' exits / ' + s.total + ' staff)';
                },
              },
            },
          },
          scales: {
            y: { beginAtZero: true, border: { display: false }, ticks: { color: SECONDARY, callback: (v) => v + '%' }, grid: { color: GRID } },
            x: { border: { display: false }, ticks: { color: SECONDARY }, grid: { display: false } },
          },
        },
      });
    }

    const otCanvas = document.getElementById('chart-overtime');
    if (otCanvas) {
      state.charts.ot = new ChartLib(otCanvas, {
        type: 'bar',
        data: {
          labels: analytics.byOvertime.map((d) => 'Overtime: ' + d.label),
          datasets: [
            {
              label: 'Attrition Rate (%)',
              data: analytics.byOvertime.map((d) => Number(d.attritionRate.toFixed(2))),
              backgroundColor: analytics.byOvertime.map((d) => (d.label === 'Yes' ? FOREST : SAGE)),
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
              ...tooltipBase,
              callbacks: {
                label: (ctx) => {
                  const s = analytics.byOvertime[ctx.dataIndex];
                  return ' ' + s.attritionRate.toFixed(2) + '% (' + s.exits + ' exits / ' + s.total + ' staff)';
                },
              },
            },
          },
          scales: {
            y: { beginAtZero: true, border: { display: false }, ticks: { color: SECONDARY, callback: (v) => v + '%' }, grid: { color: GRID } },
            x: { border: { display: false }, ticks: { color: PRIMARY }, grid: { display: false } },
          },
        },
      });
    }

    const satCanvas = document.getElementById('chart-satisfaction');
    if (satCanvas) {
      state.charts.sat = new ChartLib(satCanvas, {
        type: 'bar',
        data: {
          labels: analytics.byJobSatisfaction.map((d) => d.label),
          datasets: [
            {
              label: 'Attrition Rate (%)',
              data: analytics.byJobSatisfaction.map((d) => Number(d.attritionRate.toFixed(2))),
              backgroundColor: [FOREST, OLIVE, SAGE, '#B8C9BA', MINT],
              borderColor: [FOREST, OLIVE, SAGE, SAGE, SAGE],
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
              ...tooltipBase,
              callbacks: {
                label: (ctx) => {
                  const s = analytics.byJobSatisfaction[ctx.dataIndex];
                  return ' ' + s.attritionRate.toFixed(2) + '% (' + s.exits + ' exits / ' + s.total + ' staff)';
                },
              },
            },
          },
          scales: {
            y: { beginAtZero: true, border: { display: false }, ticks: { color: SECONDARY, callback: (v) => v + '%' }, grid: { color: GRID } },
            x: { border: { display: false }, ticks: { color: SECONDARY }, grid: { display: false } },
          },
        },
      });
    }

    const perfCanvas = document.getElementById('chart-performance');
    if (perfCanvas) {
      state.charts.perf = new ChartLib(perfCanvas, {
        type: 'bar',
        data: {
          labels: analytics.byPerformanceRating.map((d) => d.label),
          datasets: [
            {
              label: 'Attrition Rate (%)',
              data: analytics.byPerformanceRating.map((d) => Number(d.attritionRate.toFixed(2))),
              backgroundColor: analytics.byPerformanceRating.map((d) =>
                d.label.includes('4') || d.label.includes('5') ? FOREST : SAGE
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
              ...tooltipBase,
              callbacks: {
                label: (ctx) => {
                  const s = analytics.byPerformanceRating[ctx.dataIndex];
                  return ' ' + s.attritionRate.toFixed(2) + '% (' + s.exits + ' exits / ' + s.total + ' staff)';
                },
              },
            },
          },
          scales: {
            y: { beginAtZero: true, border: { display: false }, ticks: { color: SECONDARY, callback: (v) => v + '%' }, grid: { color: GRID } },
            x: { border: { display: false }, ticks: { color: SECONDARY }, grid: { display: false } },
          },
        },
      });
    }

    const reasonCanvas = document.getElementById('chart-reasons');
    if (reasonCanvas) {
      state.charts.reasons = new ChartLib(reasonCanvas, {
        type: 'bar',
        data: {
          labels: analytics.exitReasons.map((r) => r.reason),
          datasets: [
            {
              label: 'Exits',
              data: analytics.exitReasons.map((r) => r.count),
              backgroundColor: analytics.exitReasons.map((_, i) => (i === 0 ? FOREST : i % 2 === 1 ? SAGE : OLIVE)),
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
              ...tooltipBase,
              callbacks: {
                label: (ctx) => {
                  const item = analytics.exitReasons[ctx.dataIndex];
                  return ' ' + item.count + ' exits (' + item.percentageOfExits.toFixed(2) + '% of total exits)';
                },
              },
            },
          },
          scales: {
            x: { beginAtZero: true, border: { display: false }, ticks: { precision: 0, color: SECONDARY }, grid: { color: GRID } },
            y: { border: { display: false }, ticks: { color: PRIMARY }, grid: { display: false } },
          },
        },
      });
    }
  }

  function renderInsightTable(title, subtitle, rows) {
    const bodyRows = rows
      .map((row) => {
        const cls = row.attritionRate >= 30 ? 'rate-high' : row.attritionRate >= 20 ? 'rate-mid' : 'rate-low';
        return (
          '<tr>' +
          '<td style="font-weight:500;">' + row.label + '</td>' +
          '<td class="text-right tabular-nums" style="color:var(--text-secondary);">' + row.total.toLocaleString('en-IN') + '</td>' +
          '<td class="text-right tabular-nums">' + row.exits.toLocaleString('en-IN') + '</td>' +
          '<td class="text-right tabular-nums ' + cls + '">' + row.attritionRate.toFixed(2) + '%</td>' +
          '</tr>'
        );
      })
      .join('');

    return (
      '<div class="clean-card table-card">' +
      '  <div><h4 class="chart-title">' + title + '</h4><p class="chart-subtitle">' + subtitle + '</p></div>' +
      '  <div class="table-scroll">' +
      '    <table class="insight-table">' +
      '      <thead><tr><th>Segment</th><th class="text-right">Staff</th><th class="text-right">Exits</th><th class="text-right">Rate</th></tr></thead>' +
      '      <tbody>' + bodyRows + '</tbody>' +
      '    </table>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderInsights(analytics) {
    const container = document.getElementById('insights-container');
    if (analytics.totalHeadcount === 0) {
      container.innerHTML =
        '<div class="clean-card story-card" style="text-align:center;">' +
        '<p class="chart-title">No workforce patterns can be analyzed with 0 matching records.</p>' +
        '<p class="chart-subtitle" style="margin-top:4px;">Adjust or reset your filters to inspect all 14 employee attrition dimensions.</p>' +
        '</div>';
      return;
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

    const findings = [
      {
        index: '01',
        label: 'Department Concentration',
        finding: topDept
          ? topDept.label + ' leads departmental exits at ' + topDept.attritionRate.toFixed(2) + '% (' + topDept.exits + ' of ' + topDept.total + ' staff).'
          : 'N/A',
        why: 'Targeted retention in the highest-turnover department delivers immediate headcount stability and lower hiring spend.',
      },
      {
        index: '02',
        label: 'Job Level Vulnerability',
        finding: topLevel
          ? topLevel.label + ' roles show the highest level attrition at ' + topLevel.attritionRate.toFixed(2) + '% (' + topLevel.exits + ' exits).'
          : 'N/A',
        why: 'Early-career or mid-tier bottlenecks disrupt project delivery continuity and weaken internal leadership pipelines.',
      },
      {
        index: '03',
        label: 'Location Dynamics',
        finding: topLocation
          ? topLocation.label + ' records the highest site attrition at ' + topLocation.attritionRate.toFixed(2) + '% (' + topLocation.exits + ' exits).'
          : 'N/A',
        why: 'Local talent competition, commute strain, and regional pay expectations often vary significantly across office hubs.',
      },
      {
        index: '04',
        label: 'Overtime Workload',
        finding:
          otYes && otNo
            ? 'Employees working overtime show ' + otYes.attritionRate.toFixed(2) + '% attrition versus ' + otNo.attritionRate.toFixed(2) + '% for non-overtime staff.'
            : 'Single overtime group in active filter.',
        why: 'Sustained overtime is closely associated with burnout and voluntary exits, making workload balancing a high-leverage lever.',
      },
      {
        index: '05',
        label: 'Job Satisfaction & Work-Life Balance',
        finding:
          lowSat && highSat && lowWlb
            ? 'Rating 1 satisfaction shows ' + lowSat.attritionRate.toFixed(2) + '% attrition vs. ' + highSat.attritionRate.toFixed(2) + '% at rating 5; rating 1 WLB shows ' + lowWlb.attritionRate.toFixed(2) + '%.'
            : 'Observed across available satisfaction bands.',
        why: 'Pulse survey dips in satisfaction and work-life balance act as leading indicators before formal resignations occur.',
      },
      {
        index: '06',
        label: 'Manager Ratings',
        finding:
          lowMgr && highMgr
            ? 'Employees giving manager rating 1 exited at ' + lowMgr.attritionRate.toFixed(2) + '% versus ' + highMgr.attritionRate.toFixed(2) + '% at rating 5.'
            : 'Observed across available manager rating bands.',
        why: 'People manager capability strongly shapes day-to-day engagement, psychological safety, and team retention.',
      },
      {
        index: '07',
        label: 'Compensation & Tenure Profile',
        finding:
          'Leavers averaged ₹' +
          analytics.avgCtcLeavers.toFixed(2) +
          'L CTC (vs. ₹' +
          analytics.avgCtcStayers.toFixed(2) +
          'L active) and ' +
          analytics.avgTenureLeavers.toFixed(2) +
          ' yrs tenure (vs. ' +
          analytics.avgTenureStayers.toFixed(2) +
          ' yrs active).',
        why: 'Understanding compensation parity and tenure drop-off points helps HR refine pay bands and milestone retention checks.',
      },
      {
        index: '08',
        label: 'Promotion Gaps, Training & Exit Drivers',
        finding:
          'Leavers averaged ' +
          analytics.avgPromotionGapLeavers.toFixed(2) +
          ' yrs since promotion and ' +
          analytics.avgTrainingLeavers.toFixed(1) +
          ' training hrs (vs. ' +
          analytics.avgTrainingStayers.toFixed(1) +
          ' hrs active). Leading exit reason: ' +
          (topReason ? topReason.reason + ' (' + topReason.percentageOfExits.toFixed(1) + '%)' : 'N/A') +
          '.',
        why: 'Stalled career mobility and lower skill investment amplify external job switching, particularly in voluntary departures.',
      },
    ];

    container.innerHTML =
      '<div class="grid-2-1">' +
      '  <div class="clean-card highlight-card">' +
      '    <div class="highlight-icon">' +
      '      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>' +
      '    </div>' +
      '    <div>' +
      '      <h3 class="chart-title">High-Performer Exit Analysis (Performance Rating 4 or 5)</h3>' +
      '      <p class="highlight-body">In the selected cohort, <strong style="color:var(--forest-green);">' +
      analytics.highPerformerExitsCount.toLocaleString('en-IN') +
      '</strong> strong performers (Performance Rating 4 or 5) exited, representing <strong style="color:var(--forest-green);">' +
      analytics.highPerformerExitsPercentage.toFixed(2) +
      '%</strong> of all ' +
      analytics.totalExits.toLocaleString('en-IN') +
      ' departures. Protecting top performers preserves institutional capability and leadership continuity.</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="clean-card highlight-card">' +
      '    <div class="highlight-icon">' +
      '      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>' +
      '    </div>' +
      '    <div>' +
      '      <h4 class="chart-title">Analytical Governance</h4>' +
      '      <p class="highlight-body compact">Insights report aggregate workforce associations, not proven single-factor causation. Age and gender are excluded from evaluative judgments, and no recommendations target individual employees.</p>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<div class="grid-2">' +
      findings
        .map(
          (f) =>
            '<div class="clean-card finding-card">' +
            '  <div class="finding-index tabular-nums">' + f.index + '. ' + f.label + '</div>' +
            '  <p class="finding-title">' + f.finding + '</p>' +
            '  <p class="finding-why"><strong style="color:var(--text-primary);font-weight:500;">Why it matters:</strong> ' + f.why + '</p>' +
            '</div>'
        )
        .join('') +
      '</div>' +
      '<div class="grid-3">' +
      renderInsightTable('Work-Life Balance & Attrition', '1 = Poor balance · 5 = Strong balance', analytics.byWorkLifeBalance) +
      renderInsightTable('Manager Rating & Attrition', '1 = Low rating · 5 = High rating', analytics.byManagerRating) +
      renderInsightTable('Annual Salary Band (CTC Lakh)', 'Attrition rate across compensation tiers', analytics.bySalaryBand) +
      renderInsightTable('Employee Tenure & Attrition', 'Exit concentration by service length', analytics.byTenureBand) +
      renderInsightTable('Years Since Promotion', 'Career progression gap vs. exit rate', analytics.byPromotionBand) +
      renderInsightTable('Training Hours & Attrition', 'Annual learning hours vs. retention', analytics.byTrainingBand) +
      '</div>';
  }

  function renderStory(story, analytics, filters) {
    const activeChips = [
      filters.department !== 'All' ? 'Department: ' + filters.department : null,
      filters.jobLevel !== 'All' ? 'Job Level: ' + filters.jobLevel : null,
      filters.location !== 'All' ? 'Location: ' + filters.location : null,
      filters.overtime !== 'All' ? 'Overtime: ' + filters.overtime : null,
    ].filter(Boolean);

    const container = document.getElementById('section-story');
    container.innerHTML =
      '<div class="story-header">' +
      '  <div><p class="hero-eyebrow">Executive Narrative</p><h2 class="section-title">THE HR STORY – TURNING DATA INTO DECISIONS</h2></div>' +
      '  <div class="filter-count tabular-nums">' + (activeChips.length ? activeChips.join(' · ') : 'Scope: Full Organization') + '</div>' +
      '</div>' +
      '<div class="clean-card story-card">' +
      '  <div class="story-kicker"><span>A. Headline Finding</span></div>' +
      '  <p class="story-headline">' + story.headline + '</p>' +
      '  <div class="story-metrics tabular-nums">' +
      '    <span>Headcount: <strong style="color:var(--forest-green);">' + analytics.totalHeadcount.toLocaleString('en-IN') + '</strong></span>' +
      '    <span>·</span>' +
      '    <span>Exits: <strong style="color:var(--forest-green);">' + analytics.totalExits.toLocaleString('en-IN') + '</strong></span>' +
      '    <span>·</span>' +
      '    <span>Attrition: <strong style="color:var(--forest-green);">' + analytics.attritionRate.toFixed(2) + '%</strong></span>' +
      '    <span>·</span>' +
      '    <span>Avg Leaver Tenure: <strong style="color:var(--forest-green);">' + analytics.avgTenureLeavers.toFixed(2) + ' yrs</strong></span>' +
      '  </div>' +
      '</div>' +
      '<div class="grid-2">' +
      '  <div class="clean-card story-card">' +
      '    <div class="story-kicker"><span>B. Context – What Happened?</span></div>' +
      '    <p class="story-body">' + story.context + '</p>' +
      '  </div>' +
      '  <div class="clean-card story-card">' +
      '    <div class="story-kicker"><span>C. Insight – What Did We Discover?</span></div>' +
      '    <p class="story-body">' + story.insight + '</p>' +
      '  </div>' +
      '</div>' +
      '<div class="clean-card story-card">' +
      '  <div class="story-kicker"><span>D. Recommended Action – What Should HR Do?</span></div>' +
      '  <div class="grid-3" style="margin-top:16px;">' +
      story.recommendations
        .map(
          (rec, i) =>
            '<div class="rec-card">' +
            '  <div>' +
            '    <div class="rec-focus tabular-nums">0' + (i + 1) + '. ' + rec.focusArea + '</div>' +
            '    <h4 class="rec-title">' + rec.title + '</h4>' +
            '    <p class="rec-action">' + rec.action + '</p>' +
            '  </div>' +
            '  <div class="rec-basis tabular-nums">Basis: ' + rec.metricBasis + '</div>' +
            '</div>'
        )
        .join('') +
      '  </div>' +
      '</div>';
  }

  function populateFilterDropdowns() {
    const deptSelect = document.getElementById('filter-department');
    const levelSelect = document.getElementById('filter-job-level');
    const locSelect = document.getElementById('filter-location');

    const depts = Array.from(new Set(state.records.map((r) => r.Department))).sort();
    const order = ['Junior', 'Mid-Level', 'Senior', 'Manager', 'Director'];
    const levels = Array.from(new Set(state.records.map((r) => r.Job_Level))).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    const locs = Array.from(new Set(state.records.map((r) => r.Location))).sort();

    deptSelect.innerHTML =
      '<option value="All">All Departments</option>' +
      depts.map((d) => '<option value="' + d + '">' + d + '</option>').join('');
    levelSelect.innerHTML =
      '<option value="All">All Job Levels</option>' +
      levels.map((l) => '<option value="' + l + '">' + l + '</option>').join('');
    locSelect.innerHTML =
      '<option value="All">All Locations</option>' +
      locs.map((l) => '<option value="' + l + '">' + l + '</option>').join('');

    deptSelect.value = state.filters.department;
    levelSelect.value = state.filters.jobLevel;
    locSelect.value = state.filters.location;
    document.getElementById('filter-overtime').value = state.filters.overtime;
  }

  function renderAll() {
    const filtered = filterRecords(state.records, state.filters);
    const analytics = computeAnalytics(filtered);
    const story = generateBusinessStory(analytics, state.filters);

    const hasActiveFilter =
      state.filters.department !== 'All' ||
      state.filters.jobLevel !== 'All' ||
      state.filters.location !== 'All' ||
      state.filters.overtime !== 'All';

    document.getElementById('reset-filters-btn').disabled = !hasActiveFilter;
    document.getElementById('reset-default-btn').disabled = state.meta.isDefault;

    document.getElementById('sidebar-dataset-name').textContent = state.meta.fileName;
    document.getElementById('sidebar-dataset-meta').textContent =
      state.meta.totalImported.toLocaleString('en-IN') +
      ' rows · ' +
      (state.meta.isDefault ? 'Default' : 'Uploaded');

    document.getElementById('upload-filename').textContent = state.meta.fileName;
    document.getElementById('upload-count').textContent =
      state.meta.totalImported.toLocaleString('en-IN') + ' records';

    const skippedEl = document.getElementById('upload-skipped');
    if (state.meta.skippedRows > 0) {
      skippedEl.textContent = '· ' + state.meta.skippedRows + ' skipped';
      skippedEl.classList.remove('hidden');
    } else {
      skippedEl.classList.add('hidden');
    }

    document.getElementById('hero-active-badge').textContent =
      filtered.length.toLocaleString('en-IN') +
      ' / ' +
      state.records.length.toLocaleString('en-IN') +
      ' employees active';

    document.getElementById('filter-showing-count').textContent =
      'Showing ' +
      filtered.length.toLocaleString('en-IN') +
      ' of ' +
      state.records.length.toLocaleString('en-IN') +
      ' employees';

    document.getElementById('empty-filter-banner').classList.toggle('hidden', filtered.length !== 0);
    document.getElementById('download-csv-btn').disabled = filtered.length === 0;

    document.getElementById('reports-scope-desc').textContent =
      'Export the currently visible ' +
      filtered.length.toLocaleString('en-IN') +
      ' employee records as CSV, download the formatted executive brief as PDF, or print a clean report. Scope: Department (' +
      state.filters.department +
      ') · Job Level (' +
      state.filters.jobLevel +
      ') · Location (' +
      state.filters.location +
      ') · Overtime (' +
      state.filters.overtime +
      ')';

    renderKpis(analytics);
    renderCharts(analytics);
    renderInsights(analytics);
    renderStory(story, analytics, state.filters);
  }

  function showUploadBanner(type, text) {
    const banner = document.getElementById('upload-status-banner');
    banner.className = 'status-banner ' + type;
    banner.textContent = text;
    banner.classList.remove('hidden');
  }

  function hideUploadBanner() {
    const banner = document.getElementById('upload-status-banner');
    banner.classList.add('hidden');
  }

  function cleanString(v) {
    return v === null || v === undefined ? '' : String(v).trim();
  }

  function parseNumber(v, fallback) {
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    const cleaned = String(v || '').replace(/,/g, '').replace(/[^\d.-]/g, '').trim();
    if (!cleaned) return fallback;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function normalizeYesNo(v) {
    const s = cleanString(v).toLowerCase();
    if (['yes', 'y', '1', 'true', 'left', 'attrited'].includes(s)) return 'Yes';
    if (['no', 'n', '0', 'false', 'active', 'stayed'].includes(s)) return 'No';
    return null;
  }

  function normalizeDate(val) {
    if (val === null || val === undefined || val === '') return '';
    if (typeof val === 'number' && window.XLSX && val > 10000 && val < 90000) {
      const p = window.XLSX.SSF.parse_date_code(val);
      if (p && p.y && p.m && p.d) {
        return p.y + '-' + String(p.m).padStart(2, '0') + '-' + String(p.d).padStart(2, '0');
      }
    }
    if (val instanceof Date && !Number.isNaN(val.getTime())) {
      return val.toISOString().slice(0, 10);
    }
    const raw = cleanString(val);
    if (!raw || ['na', 'n/a', '-'].includes(raw.toLowerCase())) return '';
    const iso = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (iso) return iso[1] + '-' + iso[2].padStart(2, '0') + '-' + iso[3].padStart(2, '0');
    const parsed = new Date(raw);
    return !Number.isNaN(parsed.getTime()) ? parsed.toISOString().slice(0, 10) : '';
  }

  async function handleFileUpload(file) {
    if (!window.XLSX) {
      showUploadBanner('error', 'Spreadsheet parser failed to load. Please check your connection.');
      return;
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      showUploadBanner('error', 'Unsupported file format. Upload an Excel (.xlsx, .xls) or CSV (.csv) file.');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const workbook = window.XLSX.read(buffer, { type: 'array', cellDates: true });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        showUploadBanner('error', 'The uploaded file contains no readable worksheets.');
        return;
      }

      const rows = window.XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: '', raw: true });
      if (!rows.length) {
        showUploadBanner('error', 'The uploaded file has no data rows beneath the header.');
        return;
      }

      const keyMap = new Map();
      Object.keys(rows[0]).forEach((orig) => keyMap.set(orig.trim().toLowerCase(), orig));

      const missing = REQUIRED_COLUMNS.filter((c) => !keyMap.has(c.toLowerCase()));
      if (missing.length) {
        showUploadBanner('error', 'Missing required columns: ' + missing.join(', '));
        return;
      }

      const getVal = (row, col) => {
        const k = keyMap.get(col.toLowerCase());
        return k ? row[k] : '';
      };

      const parsed = [];
      const seen = new Set();
      let skipped = 0;

      for (const row of rows) {
        const empId = cleanString(getVal(row, 'Employee_ID'));
        const dept = cleanString(getVal(row, 'Department'));
        const attrition = normalizeYesNo(getVal(row, 'Attrition'));

        if (!empId || !dept || !attrition || seen.has(empId)) {
          skipped++;
          continue;
        }
        seen.add(empId);

        const rawExitType = cleanString(getVal(row, 'Exit_Type'));
        const exitType =
          attrition === 'Yes'
            ? rawExitType.toLowerCase().includes('invol')
              ? 'Involuntary'
              : rawExitType.toLowerCase().includes('vol')
                ? 'Voluntary'
                : rawExitType || 'Voluntary'
            : '';

        parsed.push({
          Employee_ID: empId,
          Department: dept,
          Job_Level: cleanString(getVal(row, 'Job_Level')) || 'Unspecified',
          Location: cleanString(getVal(row, 'Location')) || 'Unspecified',
          Gender: cleanString(getVal(row, 'Gender')) || 'Unspecified',
          Age: parseNumber(getVal(row, 'Age'), 0),
          Tenure_Years: Math.max(0, parseNumber(getVal(row, 'Tenure_Years'), 0)),
          Annual_CTC_Lakh: Math.max(0, parseNumber(getVal(row, 'Annual_CTC_Lakh'), 0)),
          Work_Mode: cleanString(getVal(row, 'Work_Mode')) || 'Unspecified',
          Commute_Minutes: Math.max(0, parseNumber(getVal(row, 'Commute_Minutes'), 0)),
          Overtime: normalizeYesNo(getVal(row, 'Overtime')) || 'No',
          Job_Satisfaction: clamp(Math.round(parseNumber(getVal(row, 'Job_Satisfaction'), 3)), 1, 5),
          Work_Life_Balance: clamp(Math.round(parseNumber(getVal(row, 'Work_Life_Balance'), 3)), 1, 5),
          Manager_Rating: clamp(Math.round(parseNumber(getVal(row, 'Manager_Rating'), 3)), 1, 5),
          Performance_Rating: clamp(Math.round(parseNumber(getVal(row, 'Performance_Rating'), 3)), 1, 5),
          Years_Since_Promotion: Math.max(0, parseNumber(getVal(row, 'Years_Since_Promotion'), 0)),
          Training_Hours: Math.max(0, parseNumber(getVal(row, 'Training_Hours'), 0)),
          Attrition: attrition,
          Exit_Date: attrition === 'Yes' ? normalizeDate(getVal(row, 'Exit_Date')) : '',
          Exit_Type: exitType,
          Exit_Reason: attrition === 'Yes' ? cleanString(getVal(row, 'Exit_Reason')) || 'Not Specified' : '',
        });
      }

      if (!parsed.length) {
        showUploadBanner('error', 'No valid employee records could be imported from this file.');
        return;
      }

      state.records = parsed;
      state.meta = {
        fileName: file.name,
        isDefault: false,
        totalImported: parsed.length,
        skippedRows: skipped,
      };
      state.filters = { department: 'All', jobLevel: 'All', location: 'All', overtime: 'All' };
      populateFilterDropdowns();
      renderAll();
      showUploadBanner(
        'success',
        'Imported ' +
          parsed.length.toLocaleString('en-IN') +
          ' employee records from "' +
          file.name +
          '"' +
          (skipped > 0 ? ' (' + skipped + ' empty/duplicate rows skipped).' : '.')
      );
    } catch (err) {
      showUploadBanner('error', 'Could not parse file: ' + (err && err.message ? err.message : 'Unknown error'));
    }
  }

  function exportFilteredCsv() {
    if (!window.XLSX) return;
    const filtered = filterRecords(state.records, state.filters);
    if (!filtered.length) return;

    const ordered = filtered.map((rec) => {
      const obj = {};
      REQUIRED_COLUMNS.forEach((col) => {
        obj[col] = rec[col];
      });
      return obj;
    });

    const sheet = window.XLSX.utils.json_to_sheet(ordered, { header: [...REQUIRED_COLUMNS] });
    const csv = window.XLSX.utils.sheet_to_csv(sheet);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'AttritionLens_export_' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function exportBusinessStoryPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) return;
    const filtered = filterRecords(state.records, state.filters);
    const analytics = computeAnalytics(filtered);
    const story = generateBusinessStory(analytics, state.filters);

    const doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 44;
    const pageWidth = doc.internal.pageSize.getWidth();
    const maxWidth = pageWidth - margin * 2;
    let y = 48;

    doc.setFillColor(36, 91, 69);
    doc.rect(0, 0, pageWidth, 82, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text('AttritionLens – HR Attrition Story Desk', margin, 38);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Turning Employee Data into Smarter HR Decisions  |  ' + new Date().toLocaleDateString(), margin, 60);

    y = 108;
    doc.setTextColor(41, 53, 47);

    function writeBlock(heading, body) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(36, 91, 69);
      doc.text(heading, margin, y);
      y += 16;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(41, 53, 47);
      const lines = doc.splitTextToSize(body, maxWidth);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 14;
    }

    writeBlock('A. HEADLINE FINDING', story.headline);
    writeBlock('B. CONTEXT – WHAT HAPPENED?', story.context);
    writeBlock('C. INSIGHT – WHAT DID WE DISCOVER?', story.insight);
    writeBlock(
      'D. RECOMMENDED ACTIONS',
      story.recommendations.map((r, i) => i + 1 + '. ' + r.title + ': ' + r.action).join('\n\n')
    );

    doc.save('AttritionLens_Executive_Story_' + new Date().toISOString().slice(0, 10) + '.pdf');
  }

  function setupNavigation() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const openBtn = document.getElementById('mobile-menu-open');
    const closeBtn = document.getElementById('mobile-menu-close');
    const navButtons = Array.from(document.querySelectorAll('.nav-item'));

    function closeDrawer() {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    }

    openBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      overlay.classList.add('open');
    });
    closeBtn.addEventListener('click', closeDrawer);
    overlay.addEventListener('click', closeDrawer);

    navButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-section');
        navButtons.forEach((b) => b.classList.toggle('active', b === btn));
        const sectionEl = document.getElementById('section-' + targetId);
        if (sectionEl) sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        closeDrawer();
      });
    });
  }

  function init() {
    populateFilterDropdowns();
    setupNavigation();
    renderAll();

    document.getElementById('filter-department').addEventListener('change', (e) => {
      state.filters.department = e.target.value;
      renderAll();
    });
    document.getElementById('filter-job-level').addEventListener('change', (e) => {
      state.filters.jobLevel = e.target.value;
      renderAll();
    });
    document.getElementById('filter-location').addEventListener('change', (e) => {
      state.filters.location = e.target.value;
      renderAll();
    });
    document.getElementById('filter-overtime').addEventListener('change', (e) => {
      state.filters.overtime = e.target.value;
      renderAll();
    });

    function resetFilters() {
      state.filters = { department: 'All', jobLevel: 'All', location: 'All', overtime: 'All' };
      populateFilterDropdowns();
      renderAll();
    }

    document.getElementById('reset-filters-btn').addEventListener('click', resetFilters);
    document.getElementById('empty-reset-btn').addEventListener('click', resetFilters);

    const fileInput = document.getElementById('dataset-file-input');
    document.getElementById('upload-dataset-btn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      document.getElementById('upload-btn-label').textContent = 'Importing...';
      await handleFileUpload(file);
      document.getElementById('upload-btn-label').textContent = 'Upload Dataset';
      fileInput.value = '';
    });

    document.getElementById('reset-default-btn').addEventListener('click', () => {
      state.records = DEFAULT_DATASET;
      state.meta = {
        fileName: 'HR_Attrition_Dataset (Built-in Calibrated Default)',
        isDefault: true,
        totalImported: DEFAULT_DATASET.length,
        skippedRows: 0,
      };
      hideUploadBanner();
      resetFilters();
    });

    document.getElementById('download-csv-btn').addEventListener('click', exportFilteredCsv);
    document.getElementById('download-pdf-btn').addEventListener('click', exportBusinessStoryPdf);
    document.getElementById('print-report-btn').addEventListener('click', () => window.print());
  }

  document.addEventListener('DOMContentLoaded', init);
})();
