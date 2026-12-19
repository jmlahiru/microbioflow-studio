import React from 'react';
import {
  Download,
  LayoutGrid,
  Plus,
  Undo2,
  Redo2,
  Palette,
  FileCode,
  Sparkles,
  GitFork,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen
} from 'lucide-react';
import { ProtocolSchema, ThemeStyle, ArrowStyle } from '../types/diagram';
import { THEME_PALETTES } from '../utils/exportImage';

interface HeaderProps {
  schema: ProtocolSchema;
  onUpdateSchema: (partial: Partial<ProtocolSchema>) => void;
  onAutoLayout: () => void;
  onAddRootStep: () => void;
  onOpenExport: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  isLeftCollapsed?: boolean;
  onToggleLeftCollapse?: () => void;
  isRightCollapsed?: boolean;
  onToggleRightCollapse?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  schema,
  onUpdateSchema,
  onAutoLayout,
  onAddRootStep,
  onOpenExport,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  isLeftCollapsed = false,
  onToggleLeftCollapse,
  isRightCollapsed = false,
  onToggleRightCollapse
}) => {
  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between z-20 shrink-0 shadow-xs select-none">
      {/* Brand & Diagram Title */}
      <div className="flex items-center gap-2.5">
        {onToggleLeftCollapse && (
          <button
            onClick={onToggleLeftCollapse}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              isLeftCollapsed
                ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
            title={isLeftCollapsed ? "Expand Icon Library Panel" : "Collapse Icon Library to Icon-Only"}
          >
            {isLeftCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}

        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-700 via-indigo-700 to-teal-600 flex items-center justify-center text-white shadow-xs shrink-0">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3a13 13 0 0 0 0 18" />
            <path d="M3 12h18" />
            <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.4" />
          </svg>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight text-slate-900">MicroBioFlow</span>
              <span className="text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded-full">
                Publication Studio
              </span>
            </div>
            <input
              type="text"
              value={schema.title}
              onChange={(e) => onUpdateSchema({ title: e.target.value })}
              placeholder="Protocol Title..."
              className="text-xs text-slate-600 font-medium hover:text-slate-900 border border-transparent hover:border-slate-300 focus:border-blue-500 rounded px-1 -ml-1 py-0.5 max-w-[280px] truncate outline-hidden transition-colors"
              title="Click to rename protocol title"
            />
          </div>
        </div>
      </div>

      {/* Middle Controls: Auto-Layout, Add Step, Arrow Style, Theme */}
      <div className="flex items-center gap-1.5">
        {/* Undo / Redo */}
        <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50 mr-1">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:hover:text-slate-600 rounded hover:bg-white transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:hover:text-slate-600 rounded hover:bg-white transition-colors"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Auto Layout */}
        <button
          data-guide="layout"
          onClick={onAutoLayout}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-lg shadow-2xs transition-all active:scale-95"
          title="Neatly align steps & branches in hierarchical publication flow"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
          <span>Auto-Layout</span>
        </button>

        {/* Add Initial Step */}
        <button
          data-guide="new-step"
          onClick={onAddRootStep}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-lg shadow-2xs transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5 text-emerald-600" />
          <span>New Step</span>
        </button>

        {/* Arrow Style Toggle */}
        <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50 text-xs">
          <button
            onClick={() => onUpdateSchema({ arrowStyle: 'smooth' })}
            className={`px-2 py-1 rounded font-medium transition-all ${
              schema.arrowStyle === 'smooth'
                ? 'bg-white text-blue-700 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Curved Bezier Arrows (Nature / BioRender style)"
          >
            Curved
          </button>
          <button
            onClick={() => onUpdateSchema({ arrowStyle: 'orthogonal' })}
            className={`px-2 py-1 rounded font-medium transition-all ${
              schema.arrowStyle === 'orthogonal'
                ? 'bg-white text-blue-700 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Orthogonal Elbow Arrows"
          >
            Elbow
          </button>
        </div>

        {/* Journal Palette Theme */}
        <div className="relative group">
          <select
            value={schema.theme}
            onChange={(e) => onUpdateSchema({ theme: e.target.value as ThemeStyle })}
            className="text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 pr-6 appearance-none cursor-pointer outline-hidden shadow-2xs"
            title="Color Palette Theme"
          >
            <option value="nature-blue">Nature Blue</option>
            <option value="asm-emerald">ASM Emerald</option>
            <option value="cell-slate">Cell Press Slate</option>
            <option value="vibrant-purple">Genetics Purple</option>
            <option value="amber-warm">Warm Amber</option>
            <option value="crisp-monochrome">Monochrome</option>
          </select>
          <Palette className="w-3 h-3 text-slate-400 absolute right-2 top-2.5 pointer-events-none" />
        </div>
      </div>

      {/* Right Controls: Clear & Primary Export */}
      <div className="flex items-center gap-2">
        {/* Clear / Blank Canvas Button */}
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 hover:text-rose-800 border border-rose-200 rounded-lg shadow-2xs transition-all active:scale-95 cursor-pointer"
          title="Clear canvas to start with a blank template"
        >
          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
          <span>Clear / Blank Canvas</span>
        </button>

        {/* Primary Export Button */}
        <button
          data-guide="export"
          onClick={onOpenExport}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm shadow-blue-700/20 active:scale-95 transition-all cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export (JPEG / 300 DPI)</span>
        </button>

        {/* Right Inspector Toggle */}
        {onToggleRightCollapse && (
          <button
            onClick={onToggleRightCollapse}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ml-1 ${
              isRightCollapsed
                ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
            title={isRightCollapsed ? "Expand Step Inspector Panel" : "Collapse Step Inspector to Icon-Only"}
          >
            {isRightCollapsed ? <PanelRightOpen className="w-4 h-4" /> : <PanelRightClose className="w-4 h-4" />}
          </button>
        )}
      </div>
    </header>
  );
};
