import React, { useState } from 'react';
import {
  X,
  Download,
  Image as ImageIcon,
  FileCheck,
  Sparkles,
  Info
} from 'lucide-react';
import { ProtocolSchema } from '../types/diagram';
import { exportDiagram, ExportOptions } from '../utils/exportImage';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  schema: ProtocolSchema;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  schema
}) => {
  const [format, setFormat] = useState<'jpeg' | 'png' | 'json'>('jpeg');
  const [dpiScale, setDpiScale] = useState<number>(3); // Default 3x = 300 DPI
  const [filename, setFilename] = useState<string>(
    schema.title
      ? schema.title.toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 36)
      : 'microbiology_schematic'
  );
  const [includeHeader, setIncludeHeader] = useState<boolean>(true);
  const [includeFigureLegend, setIncludeFigureLegend] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = async () => {
    try {
      setIsExporting(true);
      setErrorMessage(null);

      const options: ExportOptions = {
        format,
        dpiScale,
        filename: filename.trim() || 'microbiology_schematic',
        includeHeader,
        includeFigureLegend,
        backgroundColor: '#ffffff'
      };

      await exportDiagram(schema, options);
      setIsExporting(false);
      onClose();
    } catch (err: any) {
      setIsExporting(false);
      setErrorMessage(err.message || 'Failed to export diagram.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Export Scientific Diagram</h3>
              <p className="text-[11px] text-slate-500">Journal-ready vector rasterization</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-4 text-xs">
          {/* Publication Quality Note */}
          <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3 flex gap-2.5 text-blue-900">
            <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div className="leading-relaxed text-[11px]">
              <strong className="block text-blue-950 font-bold mb-0.5">
                300 DPI Publication-Grade JPEG Standard
              </strong>
              Diagrams are rasterized onto a high-density canvas using crisp vector paths, proper typography, and white background compliant with <i>Nature Protocols</i>, <i>ASM Journals</i>, and doctoral theses.
            </div>
          </div>

          {/* Filename */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">File Name</label>
            <div className="flex items-center">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-l-lg text-xs font-mono text-slate-800 outline-hidden focus:border-blue-500 focus:bg-white"
              />
              <span className="px-3 py-2 bg-slate-100 border border-l-0 border-slate-200 rounded-r-lg font-mono text-slate-500 text-xs">
                .{format}
              </span>
            </div>
          </div>

          {/* Format Selection */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">Export Format</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFormat('jpeg')}
                className={`py-2 px-3 rounded-lg border text-center transition-all ${
                  format === 'jpeg'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold ring-2 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="font-bold">JPEG Image</div>
                <div className="text-[10px] text-slate-500">Publication standard</div>
              </button>

              <button
                type="button"
                onClick={() => setFormat('png')}
                className={`py-2 px-3 rounded-lg border text-center transition-all ${
                  format === 'png'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold ring-2 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="font-bold">PNG Image</div>
                <div className="text-[10px] text-slate-500">Lossless graphic</div>
              </button>

              <button
                type="button"
                onClick={() => setFormat('json')}
                className={`py-2 px-3 rounded-lg border text-center transition-all ${
                  format === 'json'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold ring-2 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="font-bold">JSON Project</div>
                <div className="text-[10px] text-slate-500">Editable backup</div>
              </button>
            </div>
          </div>

          {/* DPI Resolution Multiplier (only for raster images) */}
          {format !== 'json' && (
            <div>
              <label className="font-bold text-slate-700 block mb-1">Resolution / Print DPI</label>
              <select
                value={dpiScale}
                onChange={(e) => setDpiScale(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-hidden focus:border-blue-500"
              >
                <option value={3}>Publication Grade (3x — ~300 DPI for Academic Journals)</option>
                <option value={2}>High Resolution (2x — ~150 DPI for PowerPoint & Posters)</option>
                <option value={4}>Ultra Hi-Res (4x — ~600 DPI for Large Print / Vector clarity)</option>
                <option value={1}>Standard Web Preview (1x — 72 DPI)</option>
              </select>
            </div>
          )}

          {/* Options Checkboxes */}
          {format !== 'json' && (
            <div className="flex flex-col gap-2 pt-1 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeHeader}
                  onChange={(e) => setIncludeHeader(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-700 font-medium">Include Protocol Title Banner at top</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeFigureLegend}
                  onChange={(e) => setIncludeFigureLegend(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-700 font-medium">Include Figure Legend & Caption at bottom</span>
              </label>
            </div>
          )}

          {errorMessage && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-[11px]">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={handleExport}
            className="px-5 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-sm shadow-blue-700/20 flex items-center gap-2"
          >
            {isExporting ? (
              <span>Rendering 300 DPI...</span>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download {format.toUpperCase()}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
