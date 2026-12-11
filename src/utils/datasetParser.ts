import * as XLSX from 'xlsx';
import { EmployeeRecord, REQUIRED_COLUMNS } from '../types/hr';

export interface ParseResult {
  success: boolean;
  records: EmployeeRecord[];
  skippedRows: number;
  error?: string;
}

function cleanString(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

function parseNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const cleaned = String(val ?? '')
    .replace(/,/g, '')
    .replace(/[^\d.-]/g, '')
    .trim();
  if (!cleaned) return fallback;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeYesNo(val: unknown): 'Yes' | 'No' | null {
  const s = cleanString(val).toLowerCase();
  if (['yes', 'y', '1', 'true', 'left', 'attrited'].includes(s)) return 'Yes';
  if (['no', 'n', '0', 'false', 'active', 'stayed'].includes(s)) return 'No';
  return null;
}

function normalizeDate(val: unknown): string {
  if (val === null || val === undefined || val === '') return '';

  // Excel serial date number
  if (typeof val === 'number' && Number.isFinite(val) && val > 10000 && val < 90000) {
    const parsed = XLSX.SSF.parse_date_code(val);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      const y = String(parsed.y);
      const m = String(parsed.m).padStart(2, '0');
      const d = String(parsed.d).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
  }

  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().slice(0, 10);
  }

  const raw = cleanString(val);
  if (!raw || raw.toLowerCase() === 'na' || raw.toLowerCase() === 'n/a' || raw === '-') {
    return '';
  }

  // Match YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // Match DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const p1 = Number(dmyMatch[1]);
    const p2 = Number(dmyMatch[2]);
    const y = dmyMatch[3];
    // Assume DD/MM/YYYY if first > 12, otherwise safe fallback
    const day = p1 > 12 ? p1 : p2 > 12 ? p2 : p1;
    const month = p1 > 12 ? p2 : p2 > 12 ? p1 : p2;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  const parsedDate = new Date(raw);
  if (!Number.isNaN(parsedDate.getTime())) {
    return parsedDate.toISOString().slice(0, 10);
  }

  return '';
}

export async function parseUploadedDataset(file: File): Promise<ParseResult> {
  try {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      return {
        success: false,
        records: [],
        skippedRows: 0,
        error: 'Unsupported file format. Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.',
      };
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return {
        success: false,
        records: [],
        skippedRows: 0,
        error: 'The uploaded file contains no readable worksheets.',
      };
    }

    const worksheet = workbook.Sheets[firstSheetName];
    const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
      defval: '',
      raw: true,
    });

    if (!rawRows || rawRows.length === 0) {
      return {
        success: false,
        records: [],
        skippedRows: 0,
        error: 'The uploaded file is empty or has no data rows beneath the header.',
      };
    }

    // Build case-insensitive trimmed header lookup from first row
    const originalKeys = Object.keys(rawRows[0]);
    const keyMap = new Map<string, string>();
    for (const orig of originalKeys) {
      keyMap.set(orig.trim().toLowerCase(), orig);
    }

    const missingColumns = REQUIRED_COLUMNS.filter(
      (req) => !keyMap.has(req.toLowerCase())
    );

    if (missingColumns.length > 0) {
      return {
        success: false,
        records: [],
        skippedRows: 0,
        error: `Missing required column${missingColumns.length > 1 ? 's' : ''}: ${missingColumns.join(', ')}. Please ensure your file contains all 21 required HR columns.`,
      };
    }

    const getVal = (row: Record<string, unknown>, col: string) => {
      const actualKey = keyMap.get(col.toLowerCase());
      return actualKey ? row[actualKey] : '';
    };

    const records: EmployeeRecord[] = [];
    const seenIds = new Set<string>();
    let skippedRows = 0;

    for (const row of rawRows) {
      const empId = cleanString(getVal(row, 'Employee_ID'));
      const dept = cleanString(getVal(row, 'Department'));
      const attrition = normalizeYesNo(getVal(row, 'Attrition'));

      // Skip completely empty or invalid rows, or duplicate employee IDs
      if (!empId || !dept || !attrition || seenIds.has(empId)) {
        skippedRows++;
        continue;
      }
      seenIds.add(empId);

      const overtime = normalizeYesNo(getVal(row, 'Overtime')) ?? 'No';
      const exitDate = attrition === 'Yes' ? normalizeDate(getVal(row, 'Exit_Date')) : '';
      const rawExitType = cleanString(getVal(row, 'Exit_Type'));
      const exitType =
        attrition === 'Yes'
          ? rawExitType.toLowerCase().includes('invol')
            ? 'Involuntary'
            : rawExitType.toLowerCase().includes('vol')
              ? 'Voluntary'
              : rawExitType || 'Voluntary'
          : '';
      const exitReason =
        attrition === 'Yes' ? cleanString(getVal(row, 'Exit_Reason')) || 'Not Specified' : '';

      records.push({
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
        Overtime: overtime,
        Job_Satisfaction: Math.min(5, Math.max(1, Math.round(parseNumber(getVal(row, 'Job_Satisfaction'), 3)))),
        Work_Life_Balance: Math.min(5, Math.max(1, Math.round(parseNumber(getVal(row, 'Work_Life_Balance'), 3)))),
        Manager_Rating: Math.min(5, Math.max(1, Math.round(parseNumber(getVal(row, 'Manager_Rating'), 3)))),
        Performance_Rating: Math.min(5, Math.max(1, Math.round(parseNumber(getVal(row, 'Performance_Rating'), 3)))),
        Years_Since_Promotion: Math.max(0, parseNumber(getVal(row, 'Years_Since_Promotion'), 0)),
        Training_Hours: Math.max(0, parseNumber(getVal(row, 'Training_Hours'), 0)),
        Attrition: attrition,
        Exit_Date: exitDate,
        Exit_Type: exitType,
        Exit_Reason: exitReason,
      });
    }

    if (records.length === 0) {
      return {
        success: false,
        records: [],
        skippedRows,
        error: 'No valid employee records could be imported. Check that Employee_ID, Department, and Attrition (Yes/No) values are populated.',
      };
    }

    return {
      success: true,
      records,
      skippedRows,
    };
  } catch (err) {
    return {
      success: false,
      records: [],
      skippedRows: 0,
      error:
        err instanceof Error
          ? `Could not parse file: ${err.message}`
          : 'An unexpected error occurred while reading the uploaded file.',
    };
  }
}
