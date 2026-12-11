import { EmployeeRecord } from '../types/hr';

/**
 * Deterministic PRNG (Mulberry32) so the built-in 1,200-record dataset
 * is 100% reproducible on every page load without random runtime drift.
 */
function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(rng: () => number, items: Array<{ value: T; weight: number }>): T {
  const total = items.reduce((acc, item) => acc + item.weight, 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Generates the built-in 1,200-record corporate HR dataset matching the 21 required columns
 * and calibrated exactly to the project validation benchmarks:
 * - Total employees: 1,200
 * - Total exits: 317 (26.42%)
 * - Voluntary exits: 278 | Involuntary exits: 39
 * - Average tenure of leavers: ~3.22 years
 */
function buildDefaultDataset(): EmployeeRecord[] {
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

  const ctcBaseByLevel: Record<string, [number, number]> = {
    Junior: [4.2, 8.5],
    'Mid-Level': [8.5, 16.5],
    Senior: [16.5, 28.0],
    Manager: [24.0, 38.0],
    Director: [38.0, 58.0],
  };

  interface RawCandidate {
    record: Omit<EmployeeRecord, 'Attrition' | 'Exit_Date' | 'Exit_Type' | 'Exit_Reason'>;
    riskScore: number;
  }

  const candidates: RawCandidate[] = [];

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

    const baseAgeMap: Record<string, [number, number]> = {
      Junior: [22, 28],
      'Mid-Level': [25, 34],
      Senior: [29, 41],
      Manager: [32, 46],
      Director: [37, 54],
    };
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
    const overtime: 'Yes' | 'No' = rng() < overtimeProb ? 'Yes' : 'No';

    const jobSat = clamp(
      Math.round(
        overtime === 'Yes'
          ? 1.4 + rng() * 3.1
          : 2.1 + rng() * 2.8
      ),
      1,
      5
    );

    const wlb = clamp(
      Math.round(
        overtime === 'Yes'
          ? 1.2 + rng() * 2.9
          : 2.3 + rng() * 2.6
      ),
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
      dept === 'Engineering' ? 1.16 : dept === 'Finance' ? 1.08 : dept === 'Customer Support' ? 0.86 : 1.0;
    const ctc = round2((minCtc + rng() * (maxCtc - minCtc)) * deptMultiplier);

    const commuteMinutes =
      workMode === 'Remote'
        ? 0
        : Math.round(15 + rng() * (location === 'Bengaluru' || location === 'Mumbai' ? 68 : 50));

    // Calculate realistic exit propensity score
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

    // Small random tie-breaker noise
    risk += (rng() - 0.5) * 1.4;

    candidates.push({
      record: {
        Employee_ID: `EMP-${String(1000 + i)}`,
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

  // Sort by riskScore descending to assign exact 317 exits (matching validation check)
  const indexed = candidates.map((c, idx) => ({ ...c, origIdx: idx }));
  indexed.sort((a, b) => b.riskScore - a.riskScore);

  const leaverSet = new Set<number>(indexed.slice(0, 317).map((item) => item.origIdx));

  // Calibrate leaver tenures so average tenure of the 317 leavers equals exactly 3.22 years
  const leaverIndices = Array.from(leaverSet);
  const currentTenureSum = leaverIndices.reduce(
    (sum, idx) => sum + candidates[idx].record.Tenure_Years,
    0
  );
  const targetTenureSum = 317 * 3.22; // 1020.74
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
      // Exact remainder on final leaver so average is 3.2200
      const exactLast = round2(clamp(targetTenureSum - adjustedSum, 0.3, 12.0));
      candidates[idx].record.Tenure_Years = exactLast;
      candidates[idx].record.Years_Since_Promotion = round2(
        Math.min(candidates[idx].record.Years_Since_Promotion, exactLast)
      );
    }
  }

  // Assign exactly 39 Involuntary exits (prioritizing lower Performance_Rating <= 2) and 278 Voluntary exits
  const leaversSortedForType = [...leaverIndices].sort((a, b) => {
    const perfDiff =
      candidates[a].record.Performance_Rating - candidates[b].record.Performance_Rating;
    if (perfDiff !== 0) return perfDiff;
    return a - b;
  });
  const involuntarySet = new Set<number>(leaversSortedForType.slice(0, 39));

  const records: EmployeeRecord[] = candidates.map((item, idx) => {
    const isLeaver = leaverSet.has(idx);
    if (!isLeaver) {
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
      const reasons: Array<{ value: string; weight: number }> = [
        { value: 'Better Compensation', weight: item.record.Annual_CTC_Lakh < 14 ? 32 : 20 },
        { value: 'Work-Life Balance', weight: item.record.Overtime === 'Yes' || item.record.Work_Life_Balance <= 2 ? 34 : 14 },
        { value: 'Career Growth', weight: item.record.Years_Since_Promotion >= 2 ? 30 : 18 },
        { value: 'Manager Relationship', weight: item.record.Manager_Rating <= 2 ? 26 : 8 },
        { value: 'Relocation / Personal', weight: 10 },
        { value: 'Role Misalignment', weight: item.record.Job_Satisfaction <= 2 ? 16 : 8 },
      ];
      exitReason = pickWeighted(rng, reasons);
    }

    const chosenMonth = pickWeighted(
      rng,
      exitMonths.map((m) => ({ value: m.month, weight: m.weight }))
    );
    const day = String(Math.floor(1 + rng() * 28)).padStart(2, '0');

    return {
      ...item.record,
      Attrition: 'Yes',
      Exit_Date: `${chosenMonth}-${day}`,
      Exit_Type: exitType,
      Exit_Reason: exitReason,
    };
  });

  return records;
}

export const DEFAULT_DATASET: EmployeeRecord[] = buildDefaultDataset();
