import React, { useState } from 'react';
import {
  Trash2,
  Plus,
  GitBranch,
  ArrowRight,
  Copy,
  Sparkles,
  Layers,
  ChevronRight,
  ExternalLink,
  Tag,
  PanelRightClose,
  PanelRightOpen,
  Sliders
} from 'lucide-react';
import { StepNode, Condition } from '../types/diagram';
import { MICRO_ICONS } from '../data/microIcons';

interface SidebarRightProps {
  selectedStep: StepNode | null;
  allSteps: StepNode[];
  onUpdateStep: (stepId: string, partial: Partial<StepNode>) => void;
  onAddCondition: (stepId: string, label: string, value: string) => void;
  onUpdateCondition: (stepId: string, condId: string, field: 'label' | 'value', value: string) => void;
  onDeleteCondition: (stepId: string, condId: string) => void;
  onAddNextStep: (parentStepId: string) => void;
  onAddBranchOption: (parentStepId: string) => void;
  onDuplicateStep: (stepId: string) => void;
  onDeleteStep: (stepId: string) => void;
  onToggleConnection: (fromId: string, toId: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const SidebarRight: React.FC<SidebarRightProps> = ({
  selectedStep,
  allSteps,
  onUpdateStep,
  onAddCondition,
  onUpdateCondition,
  onDeleteCondition,
  onAddNextStep,
  onAddBranchOption,
  onDuplicateStep,
  onDeleteStep,
  onToggleConnection,
  isCollapsed: propIsCollapsed,
  onToggleCollapse
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = propIsCollapsed !== undefined ? propIsCollapsed : internalCollapsed;
  const toggleCollapse = onToggleCollapse || (() => setInternalCollapsed(prev => !prev));

  const iconDef = MICRO_ICONS[selectedStep?.icon || ''] || MICRO_ICONS['petri-streak'];

  // Compact Icon-Only View
  if (isCollapsed) {
    return (
      <aside className="w-14 bg-white border-l border-slate-200 flex flex-col items-center justify-between py-2 z-10 shrink-0 select-none transition-all duration-200 ease-in-out">
        {/* Top: Expand Button */}
        <div className="flex flex-col items-center gap-2 w-full">
          <button
            onClick={toggleCollapse}
            className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-xl transition-all shadow-2xs border border-transparent hover:border-blue-200 cursor-pointer"
            title="Expand Step Inspector (Click to expand)"
          >
            <PanelRightOpen className="w-4 h-4 text-blue-700" />
          </button>

          <div className="w-8 h-px bg-slate-200" />

          {selectedStep ? (
            <div className="flex flex-col items-center gap-1.5 w-full">
              {/* Step Thumbnail Icon */}
              <button
                onClick={toggleCollapse}
                className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center p-1 text-slate-800 hover:ring-2 hover:ring-blue-500 transition-all cursor-pointer relative shadow-2xs group"
                title={`Step ${selectedStep.stepNum}: ${selectedStep.title} (Click to open full inspector)`}
              >
                {iconDef && (
                  <div
                    className="w-6 h-6 flex items-center justify-center pointer-events-none group-hover:scale-110 transition-transform"
                    dangerouslySetInnerHTML={{ __html: iconDef.svg }}
                  />
                )}
                <span className="absolute -bottom-1 -right-1 bg-blue-700 text-white font-bold text-[9px] px-1 rounded-full shadow-xs">
                  {selectedStep.stepNum}
                </span>
              </button>

              <div className="w-8 h-px bg-slate-200 my-1" />

              {/* Action: Add Next Sequential Step */}
              <button
                onClick={() => onAddNextStep(selectedStep.id)}
                className="w-10 h-10 flex items-center justify-center text-blue-700 hover:bg-blue-50 rounded-xl transition-all cursor-pointer"
                title="Add Next Sequential Step (Auto-connect arrow)"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Action: Add Branch Option */}
              <button
                onClick={() => onAddBranchOption(selectedStep.id)}
                className="w-10 h-10 flex items-center justify-center text-teal-700 hover:bg-teal-50 rounded-xl transition-all cursor-pointer"
                title="Add Parallel Branch (e.g. Treatment vs Control)"
              >
                <GitBranch className="w-4 h-4" />
              </button>

              {/* Action: Quick Add Parameter */}
              <button
                onClick={() => onAddCondition(selectedStep.id, 'Temp', '37 °C')}
                className="w-10 h-10 flex items-center justify-center text-indigo-700 hover:bg-indigo-50 rounded-xl transition-all cursor-pointer"
                title="Add Experimental Condition Parameter"
              >
                <Sliders className="w-4 h-4" />
              </button>

              {/* Action: Duplicate Step */}
              <button
                onClick={() => onDuplicateStep(selectedStep.id)}
                className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                title="Duplicate Step"
              >
                <Copy className="w-4 h-4" />
              </button>

              {/* Action: Delete Step */}
              <button
                onClick={() => onDeleteStep(selectedStep.id)}
                className="w-10 h-10 flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                title="Delete Step"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 p-1 text-center">
              <button
                onClick={toggleCollapse}
                className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                title="No step selected. Click to expand Inspector."
              >
                <Layers className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom Expand Indicator */}
        <div className="w-full flex justify-center pt-2 border-t border-slate-200">
          <button
            onClick={toggleCollapse}
            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg text-[10px] font-semibold"
            title="Expand Inspector"
          >
            &larr;
          </button>
        </div>
      </aside>
    );
  }

  // Expanded View when no step is selected
  if (!selectedStep) {
    return (
      <aside className="w-80 bg-white border-l border-slate-200 flex flex-col p-4 z-10 shrink-0 text-slate-500 text-xs transition-all duration-200 ease-in-out">
        <div className="flex items-center justify-between font-bold text-slate-900 text-sm mb-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-400" />
            <span>Step Inspector</span>
          </div>

          <button
            onClick={toggleCollapse}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            title="Collapse inspector to icon-only view"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>
        <p className="leading-relaxed">
          Select any process card on the canvas to configure its title, associated vector icon, experimental conditions ribbon, and branching flows.
        </p>

        <div className="mt-6 border border-dashed border-slate-200 rounded-xl p-4 bg-slate-50/70 text-center">
          <span className="text-[11px] font-semibold text-slate-400 block mb-1">PRO-TIP FOR MICROBIOLOGISTS</span>
          <p className="text-[11px] text-slate-500 leading-normal">
            Click <b>+ Next</b> on a card to automatically connect linear steps, or <b>+ Branch</b> to test experimental treatments vs controls simultaneously.
          </p>
        </div>
      </aside>
    );
  }

  // Expanded View with Selected Step
  return (
    <aside className="w-80 bg-white border-l border-slate-200 flex flex-col z-10 shrink-0 select-none overflow-y-auto transition-all duration-200 ease-in-out">
      {/* Top Header */}
      <div className="p-3 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold text-[11px]">
            Step {selectedStep.stepNum}
          </span>
          <span className="text-xs font-bold text-slate-900 truncate max-w-[110px]">
            {selectedStep.title}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onDuplicateStep(selectedStep.id)}
            className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded cursor-pointer"
            title="Duplicate this step"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDeleteStep(selectedStep.id)}
            className="p-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
            title="Delete step"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={toggleCollapse}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded ml-1 cursor-pointer"
            title="Collapse inspector to icon-only view"
          >
            <PanelRightClose className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-3.5 flex flex-col gap-4">
        {/* Step Identification */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Step Number / ID</label>
            <input
              type="text"
              value={selectedStep.stepNum}
              onChange={(e) => onUpdateStep(selectedStep.id, { stepNum: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:bg-white focus:border-blue-500 font-semibold"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              Branch Condition Label
            </label>
            <input
              type="text"
              placeholder="e.g. +IPTG, Control"
              value={selectedStep.branchLabel || ''}
              onChange={(e) => onUpdateStep(selectedStep.id, { branchLabel: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:bg-white focus:border-blue-500"
            />
          </div>
        </div>

        {/* Process Title */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1">Process Name (Schema Box)</label>
          <input
            type="text"
            value={selectedStep.title}
            onChange={(e) => onUpdateStep(selectedStep.id, { title: e.target.value })}
            placeholder="e.g., Starter Culture Inoculation"
            className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:bg-white focus:border-blue-500 font-medium"
          />
        </div>

        {/* Process Subtitle / Protocol Detail */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1">Protocol Action / Details</label>
          <textarea
            value={selectedStep.subtitle}
            onChange={(e) => onUpdateStep(selectedStep.id, { subtitle: e.target.value })}
            placeholder="Describe laboratory handling, reagents, or target..."
            rows={2}
            className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:bg-white focus:border-blue-500"
          />
        </div>

        {/* Current Vector Icon */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1">Microbiology Vector Icon</label>
          <div className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-lg">
            <div
              className="w-10 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center p-1"
              dangerouslySetInnerHTML={{ __html: iconDef.svg }}
            />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-900">{iconDef.name}</span>
              <span className="text-[10px] text-slate-500 capitalize">{iconDef.category} Category</span>
            </div>
          </div>
        </div>

        <hr className="border-slate-200" />

        {/* Conditions Ribbon Editor (under main process name) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <span>Conditions Under Process</span>
              <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded-full">
                {selectedStep.conditions?.length || 0}
              </span>
            </label>
            <button
              onClick={() => onAddCondition(selectedStep.id, 'Parameter', 'Value')}
              className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
            >
              <Plus className="w-3 h-3" />
              <span>Add Condition</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-500 mb-2 leading-tight">
            Define incubation parameters, shaking speed, OD₆₀₀, or reagents for this specific step:
          </p>

          {/* Quick chips */}
          <div className="flex flex-wrap gap-1 mb-2.5">
            {[
              { l: 'Temp', v: '37 °C' },
              { l: 'Speed', v: '220 rpm' },
              { l: 'OD₆₀₀', v: '0.6 - 0.8' },
              { l: 'Antibiotic', v: 'Ampicillin (100 µg/mL)' },
              { l: 'Duration', v: '16 h (Overnight)' },
              { l: 'Centrifuge', v: '12,000 × g, 5 min' }
            ].map((chip, idx) => (
              <button
                key={idx}
                onClick={() => onAddCondition(selectedStep.id, chip.l, chip.v)}
                className="text-[10px] font-medium bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200 transition-colors"
              >
                +{chip.l}
              </button>
            ))}
          </div>

          {/* Conditions Rows */}
          <div className="flex flex-col gap-1.5">
            {selectedStep.conditions?.map((c) => (
              <div key={c.id} className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                <input
                  type="text"
                  value={c.label}
                  onChange={(e) => onUpdateCondition(selectedStep.id, c.id, 'label', e.target.value)}
                  placeholder="Label"
                  className="w-24 px-1.5 py-1 text-[11px] font-bold text-slate-700 bg-white border border-slate-200 rounded outline-hidden focus:border-blue-500"
                />
                <input
                  type="text"
                  value={c.value}
                  onChange={(e) => onUpdateCondition(selectedStep.id, c.id, 'value', e.target.value)}
                  placeholder="Value / Unit"
                  className="flex-1 px-1.5 py-1 text-[11px] text-slate-900 bg-white border border-slate-200 rounded outline-hidden focus:border-blue-500"
                />
                <button
                  onClick={() => onDeleteCondition(selectedStep.id, c.id)}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                  title="Remove condition"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}

            {(!selectedStep.conditions || selectedStep.conditions.length === 0) && (
              <div className="text-[11px] text-slate-400 text-center py-2 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
                No conditions defined yet. Click +Add Condition or use quick chips above.
              </div>
            )}
          </div>
        </div>

        <hr className="border-slate-200" />

        {/* Step Flow & Branching Actions */}
        <div>
          <label className="text-xs font-bold text-slate-900 block mb-2">Process Step Branching</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onAddNextStep(selectedStep.id)}
              className="py-2 px-2.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>+ Next Step</span>
            </button>

            <button
              onClick={() => onAddBranchOption(selectedStep.id)}
              className="py-2 px-2.5 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>+ Branch Option</span>
            </button>
          </div>
        </div>

        {/* Forward Connection Links */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1.5">
            Connected Target Steps ({selectedStep.next?.length || 0})
          </label>
          <div className="flex flex-col gap-1">
            {allSteps
              .filter(s => s.id !== selectedStep.id)
              .map(target => {
                const isConnected = selectedStep.next?.includes(target.id);
                return (
                  <button
                    key={target.id}
                    onClick={() => onToggleConnection(selectedStep.id, target.id)}
                    className={`flex items-center justify-between p-1.5 rounded-lg border text-left text-xs transition-colors ${
                      isConnected
                        ? 'bg-blue-50 border-blue-300 text-blue-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">
                      Step {target.stepNum}: {target.title}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      isConnected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {isConnected ? 'Linked' : 'Connect'}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      </div>
    </aside>
  );
};
