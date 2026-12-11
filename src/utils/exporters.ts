import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import {
  AnalyticsSummary,
  DatasetMeta,
  EmployeeRecord,
  FilterState,
  HRStory,
  REQUIRED_COLUMNS,
} from '../types/hr';

export function exportFilteredCsv(
  records: EmployeeRecord[],
  filters: FilterState
): void {
  const orderedRows = records.map((rec) => {
    const row: Record<string, string | number> = {};
    for (const col of REQUIRED_COLUMNS) {
      row[col] = rec[col];
    }
    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(orderedRows, {
    header: [...REQUIRED_COLUMNS],
  });
  const csvContent = XLSX.utils.sheet_to_csv(worksheet);

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const filterSuffix =
    filters.department === 'All' &&
    filters.jobLevel === 'All' &&
    filters.location === 'All' &&
    filters.overtime === 'All'
      ? 'all_employees'
      : 'filtered_employees';

  link.href = url;
  link.setAttribute('download', `AttritionLens_${filterSuffix}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportBusinessStoryPdf(
  analytics: AnalyticsSummary,
  story: HRStory,
  filters: FilterState,
  meta: DatasetMeta
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  const addWrappedText = (
    text: string,
    fontSize: number,
    color: [number, number, number],
    fontStyle: 'normal' | 'bold' = 'normal',
    lineHeight = 1.4
  ) => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    const step = fontSize * lineHeight;
    for (const line of lines) {
      ensureSpace(step);
      doc.text(line, margin, y);
      y += step;
    }
  };

  // Header bar
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 86, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text('AttritionLens – HR Attrition Story Desk', margin, 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Turning Employee Data into Smarter HR Decisions  |  Generated: ${new Date().toLocaleString()}`,
    margin,
    62
  );

  y = 112;

  // Dataset & Filter Info
  const filterSummary = `Department: ${filters.department}  |  Job Level: ${filters.jobLevel}  |  Location: ${filters.location}  |  Overtime: ${filters.overtime}`;
  addWrappedText(`Dataset Source: ${meta.fileName}`, 9.5, [71, 85, 105], 'bold');
  y += 2;
  addWrappedText(`Active Filters: ${filterSummary}`, 9.5, [71, 85, 105], 'normal');
  y += 12;

  // KPI Strip
  ensureSpace(68);
  const boxW = (maxWidth - 24) / 4;
  const kpis = [
    { label: 'TOTAL HEADCOUNT', value: analytics.totalHeadcount.toLocaleString('en-IN') },
    { label: 'TOTAL EXITS', value: analytics.totalExits.toLocaleString('en-IN') },
    { label: 'ATTRITION RATE', value: `${analytics.attritionRate.toFixed(2)}%` },
    { label: 'AVG LEAVER TENURE', value: `${analytics.avgTenureLeavers.toFixed(2)} yrs` },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (boxW + 8);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, boxW, 54, 4, 4, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 10, y + 18);
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(kpi.value, x + 10, y + 40);
  });
  y += 70;

  addWrappedText(
    `Voluntary Exits: ${analytics.voluntaryExits} (${analytics.voluntaryPercentage.toFixed(2)}%)   |   Involuntary Exits: ${analytics.involuntaryExits} (${analytics.involuntaryPercentage.toFixed(2)}%)   |   High-Performer Exits (4–5): ${analytics.highPerformerExitsCount} (${analytics.highPerformerExitsPercentage.toFixed(2)}%)`,
    9,
    [51, 65, 85],
    'normal'
  );
  y += 18;

  // Headline Finding
  ensureSpace(44);
  addWrappedText('A. HEADLINE FINDING', 10, [29, 78, 216], 'bold');
  y += 4;
  addWrappedText(story.headline, 12.5, [15, 23, 42], 'bold', 1.38);
  y += 14;

  // Context
  ensureSpace(44);
  addWrappedText('B. CONTEXT – WHAT HAPPENED?', 10, [29, 78, 216], 'bold');
  y += 4;
  addWrappedText(story.context, 10.5, [30, 41, 59], 'normal', 1.45);
  y += 14;

  // Insight
  ensureSpace(44);
  addWrappedText('C. INSIGHT – WHAT DID WE DISCOVER?', 10, [29, 78, 216], 'bold');
  y += 4;
  addWrappedText(story.insight, 10.5, [30, 41, 59], 'normal', 1.45);
  y += 14;

  // Recommendations
  ensureSpace(44);
  addWrappedText('D. RECOMMENDED ACTION – WHAT SHOULD HR DO?', 10, [29, 78, 216], 'bold');
  y += 6;

  story.recommendations.forEach((rec, i) => {
    ensureSpace(58);
    addWrappedText(`${i + 1}. ${rec.title} (${rec.focusArea})`, 10.5, [15, 23, 42], 'bold');
    addWrappedText(rec.action, 10, [51, 65, 85], 'normal', 1.42);
    addWrappedText(`Supporting metric: ${rec.metricBasis}`, 9, [100, 116, 139], 'normal');
    y += 10;
  });

  // Footer note
  ensureSpace(30);
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'AttritionLens – HR Attrition Story Desk  |  Observed workforce associations; does not imply single-factor causation.',
    margin,
    pageHeight - 22
  );

  doc.save(`AttritionLens_Executive_Story_${new Date().toISOString().slice(0, 10)}.pdf`);
}
