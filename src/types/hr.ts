export const REQUIRED_COLUMNS = [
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
] as const;

export type RequiredColumn = (typeof REQUIRED_COLUMNS)[number];

export interface EmployeeRecord {
  Employee_ID: string;
  Department: string;
  Job_Level: string;
  Location: string;
  Gender: string;
  Age: number;
  Tenure_Years: number;
  Annual_CTC_Lakh: number;
  Work_Mode: string;
  Commute_Minutes: number;
  Overtime: 'Yes' | 'No';
  Job_Satisfaction: number;
  Work_Life_Balance: number;
  Manager_Rating: number;
  Performance_Rating: number;
  Years_Since_Promotion: number;
  Training_Hours: number;
  Attrition: 'Yes' | 'No';
  Exit_Date: string;
  Exit_Type: string;
  Exit_Reason: string;
}

export interface FilterState {
  department: string;
  jobLevel: string;
  location: string;
  overtime: string;
}

export interface DatasetMeta {
  fileName: string;
  isDefault: boolean;
  totalImported: number;
  skippedRows: number;
  loadedAt: string;
}

export interface DimensionStat {
  label: string;
  total: number;
  exits: number;
  stayers: number;
  attritionRate: number;
  avgTenureLeavers: number;
  avgCtc: number;
}

export interface MonthlyExitPoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g., Apr 2024
  count: number;
  voluntary: number;
  involuntary: number;
}

export interface ExitReasonStat {
  reason: string;
  count: number;
  percentageOfExits: number;
}

export interface AnalyticsSummary {
  totalHeadcount: number;
  totalExits: number;
  activeCount: number;
  attritionRate: number;
  avgTenureLeavers: number;
  avgTenureStayers: number;
  voluntaryExits: number;
  involuntaryExits: number;
  voluntaryPercentage: number;
  involuntaryPercentage: number;
  highPerformerExitsCount: number;
  highPerformerExitsPercentage: number;
  avgCtcLeavers: number;
  avgCtcStayers: number;
  avgTrainingLeavers: number;
  avgTrainingStayers: number;
  avgPromotionGapLeavers: number;
  avgPromotionGapStayers: number;
  byDepartment: DimensionStat[];
  byJobLevel: DimensionStat[];
  byLocation: DimensionStat[];
  byOvertime: DimensionStat[];
  byJobSatisfaction: DimensionStat[];
  byWorkLifeBalance: DimensionStat[];
  byManagerRating: DimensionStat[];
  byPerformanceRating: DimensionStat[];
  bySalaryBand: DimensionStat[];
  byTenureBand: DimensionStat[];
  byPromotionBand: DimensionStat[];
  byTrainingBand: DimensionStat[];
  byWorkMode: DimensionStat[];
  monthlyExits: MonthlyExitPoint[];
  exitReasons: ExitReasonStat[];
}

export interface HRRecommendation {
  title: string;
  focusArea: string;
  action: string;
  metricBasis: string;
}

export interface HRStory {
  headline: string;
  context: string;
  insight: string;
  recommendations: [HRRecommendation, HRRecommendation, HRRecommendation];
}
