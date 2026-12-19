import React, { useState } from 'react';
import {
  Search,
  BookOpen,
  Sliders,
  Sparkles,
  FlaskConical,
  Layers,
  Code2,
  Check,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
  RotateCcw
} from 'lucide-react';
import { MICRO_ICONS } from '../data/microIcons';
import { PROTOCOL_TEMPLATES } from '../data/templates';
import { ProtocolSchema, StepNode, IconCategory } from '../types/diagram';

interface SidebarLeftProps {
  selectedStep: StepNode | null;
  onSelectIconForStep: (iconId: string) => void;
  onAddStepWithIcon: (iconId: string) => void;
  onLoadTemplate: (templateKey: string) => void;
  onAddConditionPreset: (label: string, value: string) => void;
  onImportCustomSvg: (name: string, svg: string) => void;
  onReset: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({
  selectedStep,
  onSelectIconForStep,
  onAddStepWithIcon,
  onLoadTemplate,
  onAddConditionPreset,
  onImportCustomSvg,
  onReset,
  isCollapsed: propIsCollapsed,
  onToggleCollapse
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = propIsCollapsed !== undefined ? propIsCollapsed : internalCollapsed;
  const toggleCollapse = onToggleCollapse || (() => setInternalCollapsed(prev => !prev));

  const [activeTab, setActiveTab] = useState<'icons' | 'templates' | 'conditions' | 'nanobanana'>('icons');
  const [iconSearch, setIconSearch] = useState('');
  const [iconCategory, setIconCategory] = useState<'all' | IconCategory>('all');
  const [customSvgName, setCustomSvgName] = useState('');
  const [customSvgCode, setCustomSvgCode] = useState('');
  const [customSvgSuccess, setCustomSvgSuccess] = useState(false);

  const filteredIcons = Object.values(MICRO_ICONS).filter(icon => {
    const matchesCategory = iconCategory === 'all' || icon.category === iconCategory;
    const query = iconSearch.toLowerCase().trim();
    const matchesSearch = !query ||
      icon.name.toLowerCase().includes(query) ||
      icon.keywords.some(k => k.toLowerCase().includes(query));
    return matchesCategory && matchesSearch;
  });

  const handleCustomSvgSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSvgCode.trim()) return;
    const name = customSvgName.trim() || 'Custom Lab Icon';
    onImportCustomSvg(name, customSvgCode.trim());
    setCustomSvgSuccess(true);
    setTimeout(() => setCustomSvgSuccess(false), 2500);
    setCustomSvgCode('');
    setCustomSvgName('');
  };

  // Compact Icon-Only View
  if (isCollapsed) {
    return (
      <aside className="w-14 bg-white border-r border-slate-200 flex flex-col items-center justify-between py-2 z-10 shrink-0 select-none transition-all duration-200 ease-in-out">
        {/* Top: Expand Toggle & Tab Icons */}
        <div className="flex flex-col items-center gap-2 w-full">
          <button
            onClick={toggleCollapse}
            className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-xl transition-all shadow-2xs border border-transparent hover:border-blue-200 cursor-pointer"
            title="Expand Icon Library & Panels (Click to expand)"
          >
            <PanelLeftOpen className="w-4 h-4 text-blue-700" />
          </button>

          <div className="w-8 h-px bg-slate-200" />

          {/* Tab 1: Icons */}
          <button
            data-guide="icons"
            onClick={() => {
              setActiveTab('icons');
              toggleCollapse();
            }}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'icons'
                ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-600/30'
                : 'text-slate-600 hover:text-blue-700 hover:bg-slate-100'
            }`}
            title="Microbiology Icons Library (246 icons) - Click to open"
          >
            <FlaskConical className="w-4 h-4" />
          </button>

          {/* Tab 2: Templates */}
          <button
            onClick={() => {
              setActiveTab('templates');
              toggleCollapse();
            }}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'templates'
                ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-600/30'
                : 'text-slate-600 hover:text-blue-700 hover:bg-slate-100'
            }`}
            title="Standard Protocols & Blank Canvas - Click to open"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Tab 3: Presets */}
          <button
            onClick={() => {
              setActiveTab('conditions');
              toggleCollapse();
            }}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'conditions'
                ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-600/30'
                : 'text-slate-600 hover:text-blue-700 hover:bg-slate-100'
            }`}
            title="Experimental Conditions & Parameters - Click to open"
          >
            <Sliders className="w-4 h-4" />
          </button>

          {/* Tab 4: Custom SVG */}
          <button
            onClick={() => {
              setActiveTab('nanobanana');
              toggleCollapse();
            }}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'nanobanana'
                ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-600/30'
                : 'text-slate-600 hover:text-blue-700 hover:bg-slate-100'
            }`}
            title="Import Custom SVG Icon - Click to open"
          >
            <Code2 className="w-4 h-4" />
          </button>

          <div className="w-8 h-px bg-slate-200 my-1" />

          {/* Quick-Access Top Icons in Rail */}
          <div className="flex flex-col gap-1.5 items-center w-full">
            {[
              { id: 'petri-streak', label: 'Agar Plate' },
              { id: 'microcentrifuge-15', label: 'Eppendorf Tube' },
              { id: 'spectrophotometer', label: 'Spectrophotometer' },
              { id: 'centrifuge', label: 'Centrifuge' }
            ].map(item => {
              const def = MICRO_ICONS[item.id];
              if (!def) return null;
              return (
                <button
                  key={item.id}
                  data-guide={item.id === 'microcentrifuge-15' ? 'quick-icon' : undefined}
                  onClick={() => {
                    if (selectedStep) {
                      onSelectIconForStep(item.id);
                    } else {
                      onAddStepWithIcon(item.id);
                    }
                  }}
                  className="w-10 h-10 p-1 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 bg-white flex items-center justify-center transition-all cursor-pointer group shadow-2xs"
                  title={`Quick Add: ${def.name}`}
                >
                  <div
                    className="w-7 h-7 flex items-center justify-center text-slate-800 transition-transform group-hover:scale-110"
                    dangerouslySetInnerHTML={{ __html: def.svg }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom: Clear Canvas Action */}
        <div className="w-full flex flex-col items-center pt-2 border-t border-slate-200">
          <button
            onClick={onReset}
            className="w-10 h-10 flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
            title="Clear Canvas / Blank Template"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </aside>
    );
  }

  // Expanded View (w-80)
  return (
    <aside className="w-80 bg-white border-r border-slate-200 flex flex-col z-10 shrink-0 select-none overflow-hidden transition-all duration-200 ease-in-out">
      {/* Tab Switcher & Collapse Toggle */}
      <div className="flex items-center border-b border-slate-200 bg-slate-50/70 p-1 gap-1">
        <button
          data-guide="icons"
          onClick={() => setActiveTab('icons')}
          className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'icons'
              ? 'bg-white text-blue-700 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Icons</span>
        </button>

        <button
          onClick={() => setActiveTab('templates')}
          className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'templates'
              ? 'bg-white text-blue-700 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Templates</span>
        </button>

        <button
          onClick={() => setActiveTab('conditions')}
          className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'conditions'
              ? 'bg-white text-blue-700 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Presets</span>
        </button>

        <button
          onClick={() => setActiveTab('nanobanana')}
          className={`py-1.5 px-2.5 rounded-md text-xs font-semibold flex items-center justify-center gap-1 transition-all ${
            activeTab === 'nanobanana'
              ? 'bg-white text-blue-700 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Import Custom SVG Icon"
        >
          <Code2 className="w-3.5 h-3.5 text-blue-600" />
          <span>Import</span>
        </button>

        {/* Collapse to Compact View Button */}
        <button
          onClick={toggleCollapse}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-md transition-colors shrink-0 ml-0.5 cursor-pointer"
          title="Collapse sidebar to icon-only view"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* TAB CONTENT */}
      <div className="flex-1 overflow-y-auto p-3">
        {/* TAB 1: ICONS */}
        {activeTab === 'icons' && (
          <div className="flex flex-col gap-3">
            {/* Context Banner */}
            <div className="bg-blue-50/70 border border-blue-100 rounded-lg p-2.5 text-[11px] text-blue-900 leading-relaxed">
              {selectedStep ? (
                <span>
                  Click any icon below to set it for <b>Step {selectedStep.stepNum}</b> ({selectedStep.title}).
                </span>
              ) : (
                <span>Click an icon to add it as a new step to your diagram.</span>
              )}
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search labware, instruments, bacteria..."
                value={iconSearch}
                onChange={(e) => setIconSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 outline-hidden transition-all"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all' as const, label: 'All' },
                  { id: 'labware' as const, label: 'Labware' },
                  { id: 'pipetting' as const, label: 'Pipetting' },
                  { id: 'tools' as const, label: 'Tools' },
                  { id: 'equipment' as const, label: 'Instruments' },
                  { id: 'analytical' as const, label: 'Analytical' },
                  { id: 'microscopy' as const, label: 'Microscopy' },
                  { id: 'microbes' as const, label: 'Microbes' },
                  { id: 'molecular' as const, label: 'Molecular' },
                  { id: 'assays' as const, label: 'Assays' },
                  { id: 'safety' as const, label: 'Safety' }
                ]
              ).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setIconCategory(cat.id)}
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full transition-colors ${
                    iconCategory === cat.id
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Icon Grid */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {filteredIcons.map(icon => {
                const isSelected = selectedStep?.icon === icon.id;
                return (
                  <button
                    key={icon.id}
                    onClick={() => {
                      if (selectedStep) {
                        onSelectIconForStep(icon.id);
                      } else {
                        onAddStepWithIcon(icon.id);
                      }
                    }}
                    className={`group flex flex-col items-center p-2 rounded-xl border text-center transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 bg-white'
                    }`}
                    title={`Click to use ${icon.name}`}
                  >
                    <div
                      className="w-10 h-10 flex items-center justify-center text-slate-800 transition-transform group-hover:scale-105"
                      dangerouslySetInnerHTML={{ __html: icon.svg }}
                    />
                    <span className="text-[10px] font-medium text-slate-700 leading-tight mt-1 line-clamp-2">
                      {icon.name}
                    </span>
                    {isSelected && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {filteredIcons.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-400">
                No matching icons found for "{iconSearch}".
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TEMPLATES */}
        {activeTab === 'templates' && (
          <div className="flex flex-col gap-2.5">
            <p className="text-[11px] text-slate-500 leading-relaxed mb-1">
              Select a standardized publication protocol or start with a fresh blank canvas:
            </p>

            {/* Clear / Blank Canvas Template Card */}
            <div
              onClick={onReset}
              className="group p-3 rounded-xl border-2 border-dashed border-rose-300 hover:border-rose-500 hover:bg-rose-50/60 bg-white transition-all cursor-pointer shadow-2xs hover:shadow-xs"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs">
                    ∅
                  </span>
                  <h4 className="text-xs font-bold text-rose-900 group-hover:text-rose-700 transition-colors">
                    Blank Canvas (Clear All)
                  </h4>
                </div>
                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
                  Clean Slate
                </span>
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                Clear everything and reset the canvas to a clean slate for custom experimental diagrams.
              </p>
              <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-rose-100">
                <span className="text-[10px] font-bold text-rose-700 group-hover:underline flex items-center gap-1">
                  Start Blank Canvas &rarr;
                </span>
              </div>
            </div>

            {Object.entries(PROTOCOL_TEMPLATES).map(([key, tpl]) => (
              <div
                key={key}
                onClick={() => onLoadTemplate(key)}
                className="group p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 bg-white transition-all cursor-pointer shadow-2xs hover:shadow-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {tpl.title}
                  </h4>
                  <span className="text-[10px] font-semibold text-slate-400 group-hover:text-blue-600">
                    {tpl.steps.length} steps
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                  {tpl.figureCaption}
                </p>
                <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-medium text-blue-600 group-hover:underline flex items-center gap-1">
                    Load Schema &rarr;
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: CONDITION PRESETS */}
        {activeTab === 'conditions' && (
          <div className="flex flex-col gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-[11px] text-slate-600 leading-relaxed">
              Click any experimental parameter below to attach it directly to{' '}
              <b className="text-slate-900">{selectedStep ? `Step ${selectedStep.stepNum}` : 'the canvas'}</b>.
            </div>

            {/* Temperature Presets */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Incubation & Thermal
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { l: 'Temp', v: '37 °C' },
                  { l: 'Temp', v: '30 °C' },
                  { l: 'Temp', v: '25 °C' },
                  { l: 'Temp', v: '4 °C (Ice-cold)' },
                  { l: 'Temp', v: '42 °C (Heat Shock)' },
                  { l: 'Storage', v: '-80 °C (Cryo)' },
                  { l: 'Sterilize', v: '121 °C, 15 psi, 20 min' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => onAddConditionPreset(item.l, item.v)}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-blue-100 hover:text-blue-800 text-slate-700 rounded-md border border-slate-200/80 transition-colors"
                  >
                    + {item.v}
                  </button>
                ))}
              </div>
            </div>

            {/* Agitation / RPM */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Shaking & Agitation (RPM)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { l: 'Speed', v: '220 rpm' },
                  { l: 'Speed', v: '180 rpm' },
                  { l: 'Speed', v: '250 rpm' },
                  { l: 'Agitation', v: 'Static (0 rpm)' },
                  { l: 'Vortex', v: 'Max Speed, 15 sec' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => onAddConditionPreset(item.l, item.v)}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-blue-100 hover:text-blue-800 text-slate-700 rounded-md border border-slate-200/80 transition-colors"
                  >
                    + {item.v}
                  </button>
                ))}
              </div>
            </div>

            {/* OD600 & Optical Density */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Turbidity & OD₆₀₀
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { l: 'OD₆₀₀ Target', v: '0.6 - 0.8 (Mid-log)' },
                  { l: 'OD₆₀₀ Target', v: '0.2 - 0.4 (Early-log)' },
                  { l: 'OD₆₀₀ Target', v: '1.2 - 1.5 (Stationary)' },
                  { l: 'Standard', v: '0.5 McFarland' },
                  { l: 'Wavelength', v: 'λ = 600 nm' },
                  { l: 'A260/A280', v: '1.80 - 1.95 (Pure DNA)' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => onAddConditionPreset(item.l, item.v)}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-blue-100 hover:text-blue-800 text-slate-700 rounded-md border border-slate-200/80 transition-colors"
                  >
                    + {item.v}
                  </button>
                ))}
              </div>
            </div>

            {/* Centrifugation */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Centrifugation Parameters
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { l: 'Spin', v: '12,000 × g, 5 min, 4 °C' },
                  { l: 'Spin', v: '14,000 rpm, 1 min' },
                  { l: 'Spin', v: '4,000 × g, 10 min' },
                  { l: 'Harvest', v: 'Pellet cells, discard sup.' },
                  { l: 'Clarification', v: 'Retain supernatant' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => onAddConditionPreset(item.l, item.v)}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-blue-100 hover:text-blue-800 text-slate-700 rounded-md border border-slate-200/80 transition-colors"
                  >
                    + {item.v}
                  </button>
                ))}
              </div>
            </div>

            {/* Antibiotics & Media */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Media & Selection Reagents
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { l: 'Antibiotic', v: 'Ampicillin (100 µg/mL)' },
                  { l: 'Antibiotic', v: 'Kanamycin (50 µg/mL)' },
                  { l: 'Antibiotic', v: 'Chloramphenicol (25 µg/mL)' },
                  { l: 'Inducer', v: '0.5 mM IPTG' },
                  { l: 'Medium', v: 'LB Broth (Miller)' },
                  { l: 'Medium', v: 'Mueller-Hinton Agar' },
                  { l: 'Buffer', v: '1× Phosphate-Buffered Saline (PBS)' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => onAddConditionPreset(item.l, item.v)}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-blue-100 hover:text-blue-800 text-slate-700 rounded-md border border-slate-200/80 transition-colors"
                  >
                    + {item.v}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CUSTOM SVG IMPORTER */}
        {activeTab === 'nanobanana' && (
          <div className="flex flex-col gap-3">
            {/* Custom SVG Importer */}
            <form onSubmit={handleCustomSvgSubmit} className="flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-900">Import Custom SVG Icon</span>
              <p className="text-[11px] text-slate-500">
                Paste any external SVG code to add it as a usable vector icon in your workflow:
              </p>

              <input
                type="text"
                placeholder="Icon Name (e.g., Anaerobic Chamber)"
                value={customSvgName}
                onChange={(e) => setCustomSvgName(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-blue-500"
              />

              <textarea
                placeholder="<svg viewBox='0 0 48 48'>...</svg>"
                value={customSvgCode}
                onChange={(e) => setCustomSvgCode(e.target.value)}
                rows={4}
                className="w-full px-2.5 py-1.5 text-[11px] font-mono bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-blue-500"
              />

              <button
                type="submit"
                disabled={!customSvgCode.trim()}
                className="w-full py-1.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
              >
                + Add Custom SVG to Library
              </button>

              {customSvgSuccess && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 p-2 rounded-lg">
                  <Check className="w-3.5 h-3.5" />
                  <span>Custom SVG imported and selected successfully!</span>
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </aside>
  );
};
