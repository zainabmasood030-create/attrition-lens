import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileSpreadsheet, RotateCcw, Upload } from 'lucide-react';
import { DatasetMeta, EmployeeRecord } from '../types/hr';
import { parseUploadedDataset } from '../utils/datasetParser';

interface DatasetUploadBarProps {
  meta: DatasetMeta;
  onDatasetLoaded: (records: EmployeeRecord[], fileName: string, skippedRows: number) => void;
  onResetDefault: () => void;
}

export function DatasetUploadBar({
  meta,
  onDatasetLoaded,
  onResetDefault,
}: DatasetUploadBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setErrorMsg(null);
    setStatusMsg(null);

    const result = await parseUploadedDataset(file);
    setIsLoading(false);

    if (!result.success) {
      setErrorMsg(result.error ?? 'Failed to import file.');
    } else {
      onDatasetLoaded(result.records, file.name, result.skippedRows);
      setStatusMsg(
        `Imported ${result.records.length.toLocaleString('en-IN')} employee records from "${file.name}"${
          result.skippedRows > 0 ? ` (${result.skippedRows} empty/duplicate rows skipped)` : ''
        }.`
      );
    }

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleReset = () => {
    setErrorMsg(null);
    setStatusMsg(null);
    onResetDefault();
  };

  return (
    <div className="no-print space-y-3">
      <div className="clean-card px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3ED] text-[#245B45]">
            <FileSpreadsheet className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-sm font-semibold text-[#29352F] truncate">
                {meta.fileName}
              </span>
              <span className="text-xs text-[#7D8981]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-medium text-[#245B45] tabular-nums">
                {meta.totalImported.toLocaleString('en-IN')} records
              </span>
              {meta.skippedRows > 0 && (
                <>
                  <span className="text-xs text-[#7D8981]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs text-[#A3A878] tabular-nums">
                    {meta.skippedRows} skipped
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[#7D8981] mt-0.5">
              Supports Excel (.xlsx, .xls) and CSV (.csv) files with the 21 standard HR fields.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
            id="dataset-file-input"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isLoading}
            className="inline-flex items-center gap-2 h-9.5 px-4 rounded-xl bg-[#245B45] text-white text-xs font-medium hover:bg-[#1D4B38] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#245B45] disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{isLoading ? 'Importing...' : 'Upload Dataset'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={meta.isDefault}
            className={`inline-flex items-center gap-2 h-9.5 px-4 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#8BAE9A] ${
              meta.isDefault
                ? 'border border-[#E3EAE5] bg-[#F1F5F0] text-[#7D8981]/60 cursor-not-allowed'
                : 'bg-[#8BAE9A] text-[#29352F] hover:bg-[#7A9F8A] cursor-pointer'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Reset to Default</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#A3A878]/50 bg-[#F1F5F0] px-4 py-3 text-xs text-[#29352F]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#245B45]" strokeWidth={1.75} />
          <span className="leading-relaxed">{errorMsg}</span>
        </div>
      )}

      {statusMsg && !errorMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#8BAE9A]/50 bg-[#EAF3ED] px-4 py-3 text-xs text-[#29352F]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#245B45]" strokeWidth={1.75} />
          <span className="leading-relaxed">{statusMsg}</span>
        </div>
      )}
    </div>
  );
}
