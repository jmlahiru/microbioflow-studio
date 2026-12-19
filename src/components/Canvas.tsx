import React, { useRef, useState, useEffect, useLayoutEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Plus,
  GitBranch,
  ArrowRight,
  Copy,
  Trash2,
  MoveUpRight,
  CircleHelp,
  Type
} from 'lucide-react';
import { DiagramMode, ProtocolSchema, StepNode } from '../types/diagram';
import { MICRO_ICONS } from '../data/microIcons';
import {
  calculateArrowPath, calculateIllustrationArrow, getCardHeight, getIconCenter,
  CARD_WIDTH, ILLUSTRATION_ICON_SIZE, ILLUSTRATION_TEXT_WIDTH
} from '../utils/layout';
import { THEME_PALETTES } from '../utils/exportImage';

interface CanvasProps {
  schema: ProtocolSchema;
  diagramMode: DiagramMode;
  onChangeMode: (mode: DiagramMode) => void;
  onChangeFontScale: (scale: number) => void;
  onOpenGuide: () => void;
  workspaceMenu: React.ReactNode;
  onDrawArrow: (fromId: string, toId: string) => void;
  selectedStepId: string | null;
  onSelectStep: (stepId: string | null) => void;
  onUpdateStep: (stepId: string, partial: Partial<StepNode>) => void;
  onAddNextStep: (parentStepId: string) => void;
  onAddBranchOption: (parentStepId: string) => void;
  onDuplicateStep: (stepId: string) => void;
  onDeleteStep: (stepId: string) => void;
  onQuickAddCondition: (stepId: string) => void;
  onAddRootStep?: () => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  schema,
  diagramMode,
  onChangeMode,
  onChangeFontScale,
  onOpenGuide,
  workspaceMenu,
  onDrawArrow,
  selectedStepId,
  onSelectStep,
  onUpdateStep,
  onAddNextStep,
  onAddBranchOption,
  onDuplicateStep,
  onDeleteStep,
  onQuickAddCondition,
  onAddRootStep
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const fittedSchema = useRef<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Dragging cards state
  const [draggingStepId, setDraggingStepId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const illustration = diagramMode === 'illustration';
  const fontScale = schema.fontScale ?? 1;
  const [arrowTool, setArrowTool] = useState(false);
  const [arrowSource, setArrowSource] = useState<string | null>(null);
  const [arrowPreview, setArrowPreview] = useState<{ from: string; x: number; y: number } | null>(null);
  const arrowGesture = useRef<{ stepId: string; x: number; y: number } | null>(null);

  const resetArrow = () => {
    arrowGesture.current = null;
    setArrowSource(null);
    setArrowPreview(null);
  };

  const pickArrowPoint = (stepId: string) => {
    if (arrowSource && arrowSource !== stepId && schema.steps.some(step => step.id === arrowSource)) {
      onDrawArrow(arrowSource, stepId);
      setArrowSource(null);
    } else {
      setArrowSource(stepId);
    }
  };

  const startArrow = (event: React.PointerEvent, stepId: string) => {
    if (!arrowTool || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    arrowGesture.current = { stepId, x: event.clientX, y: event.clientY };
    containerRef.current?.setPointerCapture(event.pointerId);
  };

  const moveArrow = (event: React.PointerEvent<HTMLDivElement>) => {
    const gesture = arrowGesture.current;
    if (!event.isPrimary || !gesture || Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 5) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setArrowPreview({
      from: gesture.stepId,
      x: (event.clientX - bounds.left - pan.x) / zoom,
      y: (event.clientY - bounds.top - pan.y) / zoom
    });
  };

  const finishArrow = (event: React.PointerEvent<HTMLDivElement>) => {
    const gesture = arrowGesture.current;
    if (!event.isPrimary || !gesture) return;
    arrowGesture.current = null;
    setArrowPreview(null);
    if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 5) {
      pickArrowPoint(gesture.stepId);
      return;
    }
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-arrow-point]');
    if (target && event.currentTarget.contains(target)) {
      const targetId = target.dataset.arrowPoint;
      if (targetId && targetId !== gesture.stepId) onDrawArrow(gesture.stepId, targetId);
    }
    setArrowSource(null);
  };

  const palette = THEME_PALETTES[schema.theme] || THEME_PALETTES['nature-blue'];

  // Fit the starter or newly opened project before painting.
  useLayoutEffect(() => {
    handleFitView(fittedSchema.current === null);
    fittedSchema.current = schema.id;
  }, [schema.id]);

  useEffect(() => {
    if (!arrowTool) return;
    const cancelArrow = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      resetArrow();
      setArrowTool(false);
    };
    window.addEventListener('keydown', cancelArrow);
    return () => window.removeEventListener('keydown', cancelArrow);
  }, [arrowTool]);

  // Handle Canvas Panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 || arrowGesture.current) return;
    const target = e.target as HTMLElement;
    // Allow panning if clicking on canvas background or SVG (not on a card or button)
    if (!target.closest('.step-card, button, input, select, [data-canvas-toolbar]')) {
      onSelectStep(null);
      setArrowSource(null);
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    } else if (draggingStepId) {
      const step = schema.steps.find(s => s.id === draggingStepId);
      if (step) {
        // Adjust coordinate for zoom scale
        const newX = Math.max(20, Math.round((e.clientX - dragOffset.x - pan.x) / zoom));
        const newY = Math.max(20, Math.round((e.clientY - dragOffset.y - pan.y) / zoom));
        onUpdateStep(draggingStepId, { x: newX, y: newY });
      }
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggingStepId(null);
  };

  // Card Drag initiation
  const handleCardMouseDown = (e: React.MouseEvent, step: StepNode) => {
    e.stopPropagation();
    if (e.button !== 0 || arrowGesture.current) return;
    onSelectStep(step.id);

    // Don't drag if clicking buttons or editable text
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, [contenteditable="true"]')) {
      return;
    }

    setDraggingStepId(step.id);
    setDragOffset({
      x: e.clientX - (step.x * zoom + pan.x),
      y: e.clientY - (step.y * zoom + pan.y)
    });
  };

  // Fit to screen view
  const handleFitView = (starterView = false) => {
    if (schema.steps.length === 0) {
      setPan({ x: 0, y: 0 });
      setZoom(1);
      return;
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const stepNodes = Array.from(containerRef.current?.querySelectorAll<HTMLElement>('.step-card') ?? []);
    schema.steps.forEach((s, index) => {
      const width = illustration ? ILLUSTRATION_TEXT_WIDTH : CARD_WIDTH;
      const left = s.x + (CARD_WIDTH - width) / 2;
      const height = stepNodes[index]?.offsetHeight ?? getCardHeight(s);
      if (left < minX) minX = left;
      if (s.y < minY) minY = s.y;
      if (left + width > maxX) maxX = left + width;
      if (s.y + height > maxY) maxY = s.y + height;
    });

    if (containerRef.current) {
      const cWidth = containerRef.current.clientWidth;
      const cHeight = containerRef.current.clientHeight;
      const leftInset = starterView ? Math.min(44, cWidth * 0.05) : 0;
      const topInset = starterView ? Math.min(48, cHeight * 0.10) : 0;
      const dWidth = maxX - minX + (starterView ? 180 : 120);
      const dHeight = maxY - minY + (starterView ? 68 : 120);

      const scale = Math.min(1.2, Math.max(0.25, Math.min((cWidth - leftInset) / dWidth, (cHeight - topInset) / dHeight)));
      setZoom(scale);
      setPan({
        x: (cWidth + leftInset - (maxX + minX) * scale) / 2,
        y: (cHeight + topInset - (maxY + minY) * scale) / 2
      });
    }
  };

  const previewStep = arrowPreview && schema.steps.find(step => step.id === arrowPreview.from);
  const previewOrigin = previewStep && getIconCenter(previewStep);

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onPointerMove={moveArrow}
      onPointerUp={finishArrow}
      onPointerCancel={resetArrow}
      className="flex-1 h-full relative overflow-hidden bg-slate-50 canvas-background select-none cursor-default"
      style={{
        backgroundImage: `radial-gradient(#cbd5e1 1.2px, transparent 1.2px)`,
        backgroundSize: '24px 24px',
        backgroundPosition: `${pan.x}px ${pan.y}px`
      }}
    >
      <div data-canvas-toolbar className="absolute top-3 left-3 z-30 flex max-w-[calc(100%-24px)] flex-wrap items-center gap-2">
        <div data-guide={illustration ? undefined : 'arrows'} role="group" aria-label="Diagram mode" className="flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm">
          {(['flow', 'illustration'] as const).map(mode => (
            <button
              key={mode}
              type="button"
              aria-pressed={diagramMode === mode}
              onClick={() => {
                if (diagramMode === mode) return;
                resetArrow();
                setArrowTool(false);
                onChangeMode(mode);
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${diagramMode === mode
                ? 'bg-blue-700 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
            >
              {mode === 'flow' ? 'Flow diagram' : 'Illustration'}
            </button>
          ))}
        </div>
        {illustration && (
          <button
            data-guide="arrows"
            type="button"
            aria-pressed={arrowTool}
            onClick={() => {
              resetArrow();
              setArrowTool(!arrowTool);
            }}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold shadow-sm ${arrowTool
              ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'}`}
          >
            <MoveUpRight className="size-3.5" />
            Draw arrow
          </button>
        )}
        <label data-guide="font" className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
          <Type className="size-3.5" aria-hidden="true" />
          Text size
          <select
            aria-label="Figure text size"
            value={fontScale}
            onChange={event => onChangeFontScale(Number(event.target.value))}
            className="cursor-pointer rounded border-l border-slate-200 bg-white pl-1 text-blue-700"
          >
            {[0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75].map(size => (
              <option key={size} value={size}>{Math.round(size * 100)}%</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          data-guide="replay"
          onClick={onOpenGuide}
          aria-label="Open quick tour"
          title="Open quick tour"
          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 shadow-sm hover:bg-blue-50 hover:text-blue-700"
        >
          <CircleHelp className="size-4" aria-hidden="true" />
        </button>
        {workspaceMenu}
        {arrowTool && (
          <span role="status" className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600">
            {arrowSource ? 'Choose the destination icon' : 'Drag between icons or select them in order'}
          </span>
        )}
      </div>
      {/* Zoom / Pan Controls Floating Toolbar */}
      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-xs border border-slate-200 shadow-md rounded-xl p-1 flex items-center gap-1 z-30">
        <button
          onClick={() => setZoom(prev => Math.min(2, Math.round((prev + 0.15) * 100) / 100))}
          className="p-1.5 text-slate-700 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <span className="text-[11px] font-semibold text-slate-600 px-1 min-w-[42px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom(prev => Math.max(0.25, Math.round((prev - 0.15) * 100) / 100))}
          className="p-1.5 text-slate-700 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <div className="w-px h-4 bg-slate-200" />
        <button
          onClick={() => handleFitView()}
          className="p-1.5 text-slate-700 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
          title="Fit View"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Scalable & Pannable World Layer */}
      <div
        className="absolute top-0 left-0 w-full h-full pointer-events-none"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0'
        }}
      >
        {/* SVG Arrow Connectors Layer */}
        <svg
          className="absolute top-0 left-0 w-[5000px] h-[4000px] pointer-events-none"
          style={{ overflow: 'visible' }}
        >
          <defs>
            <marker
              id="flow-arrowhead"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={palette.arrowColor} />
            </marker>
          </defs>

          {schema.steps.map(parent => {
            if (!parent.next || parent.next.length === 0) return null;

            return parent.next.map(childId => {
              const child = schema.steps.find(s => s.id === childId);
              if (!child) return null;

              const { pathData, midX, midY } = illustration
                ? calculateIllustrationArrow(parent, child, schema.arrowStyle)
                : calculateArrowPath(parent, child, schema.arrowStyle);
              const labelWidth = Math.max(72, (child.branchLabel?.length ?? 0) * 6 * fontScale + 14);
              const labelHeight = 10 * fontScale + 10;

              return (
                <g key={`${parent.id}->${child.id}`}>
                  {/* Arrow Path */}
                  <path
                    d={pathData}
                    fill="none"
                    stroke={palette.arrowColor}
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    markerEnd="url(#flow-arrowhead)"
                    className="transition-all"
                  />

                  {/* Branch Tag Text on Arrow */}
                  {child.branchLabel && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x={-labelWidth / 2}
                        y={-labelHeight / 2}
                        width={labelWidth}
                        height={labelHeight}
                        rx="10"
                        fill={palette.branchBg}
                        stroke={palette.cardBorder}
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="0"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={palette.branchText}
                        fontSize={10 * fontScale}
                        fontWeight="bold"
                        fontFamily="sans-serif"
                      >
                        {child.branchLabel}
                      </text>
                    </g>
                  )}
                </g>
              );
            });
          })}
          {arrowPreview && previewOrigin && (
            <line
              x1={previewOrigin.x}
              y1={previewOrigin.y}
              x2={arrowPreview.x}
              y2={arrowPreview.y}
              stroke={palette.arrowColor}
              strokeWidth={2.8}
              strokeDasharray="6 5"
              markerEnd="url(#flow-arrowhead)"
            />
          )}
        </svg>

        {/* STEP NODES CARDS */}
        {schema.steps.map(step => {
          const isSelected = selectedStepId === step.id;
          const isDragging = draggingStepId === step.id;
          const iconDef = MICRO_ICONS[step.icon] || MICRO_ICONS['petri-streak'];

          if (illustration) {
            const icon = (
              <span
                className="block size-full [&>svg]:size-full [&>img]:size-full [&>img]:object-contain"
                dangerouslySetInnerHTML={{ __html: iconDef.svg }}
              />
            );
            const iconStyle = { width: ILLUSTRATION_ICON_SIZE, height: ILLUSTRATION_ICON_SIZE };
            return (
              <div
                key={step.id}
                data-illustration-step
                onMouseDown={event => handleCardMouseDown(event, step)}
                className={`step-card pointer-events-auto absolute flex flex-col items-center text-center ${isSelected ? 'z-20' : 'z-10'}`}
                style={{ left: step.x + (CARD_WIDTH - ILLUSTRATION_TEXT_WIDTH) / 2, top: step.y, width: ILLUSTRATION_TEXT_WIDTH }}
              >
                {arrowTool ? (
                  <button
                    type="button"
                    data-arrow-point={step.id}
                    aria-label={`Connect step ${step.stepNum}, ${step.title}`}
                    aria-pressed={arrowSource === step.id}
                    onPointerDown={event => startArrow(event, step.id)}
                    onClick={event => {
                      if (event.detail === 0) pickArrowPoint(step.id);
                    }}
                    className="touch-none cursor-crosshair rounded-full hover:ring-2 hover:ring-blue-400 aria-pressed:ring-2 aria-pressed:ring-blue-700"
                    style={iconStyle}
                  >
                    {icon}
                  </button>
                ) : (
                  <div
                    title={`${iconDef.name} · Step ${step.stepNum}`}
                    className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
                    style={iconStyle}
                  >
                    {icon}
                  </div>
                )}
                <div className="mt-2 grid w-full gap-1">
                  <textarea
                    aria-label={`Step ${step.stepNum} title`}
                    rows={1}
                    className="w-full resize-none rounded-md border border-slate-200 bg-white px-2 py-1 text-center font-bold leading-[1.35] text-slate-900 focus:border-blue-500 focus:outline-none [field-sizing:content]"
                    style={{ fontSize: 12 * fontScale }}
                    value={step.title}
                    onChange={event => onUpdateStep(step.id, { title: event.target.value })}
                    placeholder="Step title"
                  />
                  <textarea
                    data-guide="labels"
                    aria-label={`Step ${step.stepNum} details`}
                    rows={1}
                    className="w-full resize-none rounded-md border border-slate-200 bg-white px-2 py-1 text-center leading-[1.4] text-slate-700 focus:border-blue-500 focus:outline-none [field-sizing:content]"
                    style={{ fontSize: 11 * fontScale }}
                    value={step.subtitle}
                    onChange={event => onUpdateStep(step.id, { subtitle: event.target.value })}
                    placeholder="Add step details"
                  />
                  {step.conditions?.map(condition => (
                    <span key={condition.id} style={{ fontSize: 9 * fontScale }} className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 wrap-anywhere">
                      <strong>{condition.label}:</strong> {condition.value}
                    </span>
                  ))}
                </div>
              </div>
            );
          }

          return (
            <div
              key={step.id}
              onMouseDown={(e) => handleCardMouseDown(e, step)}
              className={`step-card absolute pointer-events-auto rounded-xl bg-white border-2 transition-shadow select-none group ${
                isSelected
                  ? 'border-blue-600 shadow-xl ring-4 ring-blue-600/15 z-20'
                  : 'border-slate-300 hover:border-blue-400 shadow-md hover:shadow-lg z-10'
              } ${isDragging ? 'cursor-grabbing opacity-95' : 'cursor-grab'}`}
              style={{
                width: `${CARD_WIDTH}px`,
                left: `${step.x}px`,
                top: `${step.y}px`
              }}
            >
              {/* Card Header Strip */}
              <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200 rounded-t-lg">
                <span style={{ fontSize: 11 * fontScale }} className="px-2 py-0.5 rounded-full bg-blue-700 text-white font-bold shadow-2xs">
                  Step {step.stepNum}
                </span>

                {step.branchLabel ? (
                  <span style={{ fontSize: 10 * fontScale }} className="font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 uppercase tracking-tight">
                    {step.branchLabel}
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-slate-400">Linear Process</span>
                )}
              </div>

              {/* Card Main Body */}
              <div className="p-3 flex flex-col items-center text-center">
                {/* Vector Icon Badge */}
                <div
                  className="w-14 h-14 rounded-xl bg-slate-100/90 border border-slate-200 flex items-center justify-center p-1.5 mb-2.5 text-slate-900 group-hover:scale-105 transition-transform"
                  dangerouslySetInnerHTML={{ __html: iconDef.svg }}
                  title={`Assigned Icon: ${iconDef.name}`}
                />

                {/* Process Name / Schema Box */}
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const text = e.currentTarget.innerText.trim();
                    if (text && text !== step.title) {
                      onUpdateStep(step.id, { title: text });
                    }
                  }}
                  style={{ fontSize: 12 * fontScale }}
                  className="font-bold text-slate-900 px-1 py-0.5 rounded hover:bg-slate-100 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden w-full transition-colors whitespace-pre-wrap wrap-anywhere"
                >
                  {step.title}
                </div>

                {/* Process Subtitle / Protocol Detail */}
                <div
                  data-guide="labels"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const text = e.currentTarget.innerText.trim();
                    if (text !== step.subtitle) {
                      onUpdateStep(step.id, { subtitle: text });
                    }
                  }}
                  style={{ fontSize: 11 * fontScale }}
                  className="text-slate-500 leading-snug px-1 py-0.5 rounded hover:bg-slate-100 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden w-full mt-0.5 transition-colors whitespace-pre-wrap wrap-anywhere"
                >
                  {step.subtitle}
                </div>

                {/* Experimental Conditions Ribbon (Under the main process name) */}
                <div className="w-full mt-2.5 pt-2 border-t border-slate-100 flex flex-col gap-1 text-left">
                  {step.conditions?.map((c) => (
                    <div
                      key={c.id}
                      style={{ fontSize: 10 * fontScale }}
                      className="flex items-center justify-between gap-1 px-2 py-1 bg-slate-50 border border-slate-200/80 rounded-md wrap-anywhere"
                    >
                      <span className="font-bold text-slate-600 max-w-[35%]">
                        {c.label}:
                      </span>
                      <span className="font-semibold text-slate-900 text-right">
                        {c.value}
                      </span>
                    </div>
                  ))}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAddCondition(step.id);
                    }}
                    className="w-full py-1 text-[10px] font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded border border-dashed border-blue-200 transition-colors flex items-center justify-center gap-1 mt-0.5"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Parameter</span>
                  </button>
                </div>
              </div>

              {/* Card Footer Quick Action Toolbar */}
              <div className="flex border-t border-slate-200 bg-slate-50/80 rounded-b-lg divide-x divide-slate-200">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddNextStep(step.id);
                  }}
                  className="flex-1 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100/60 flex items-center justify-center gap-1 transition-colors"
                  title="Add sequential step and automatically connect arrow"
                >
                  <ArrowRight className="w-3 h-3" />
                  <span>Next</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddBranchOption(step.id);
                  }}
                  className="flex-1 py-1.5 text-[11px] font-bold text-teal-800 hover:bg-teal-100/60 flex items-center justify-center gap-1 transition-colors"
                  title="Add parallel branch option (treatment, control, dilution)"
                >
                  <GitBranch className="w-3 h-3" />
                  <span>Branch</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicateStep(step.id);
                  }}
                  className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors"
                  title="Duplicate Step"
                >
                  <Copy className="w-3 h-3" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteStep(step.id);
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Delete Step"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}

        {/* Empty Canvas Placeholder */}
        {schema.steps.length === 0 && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center p-8 bg-white/95 backdrop-blur-xs border-2 border-dashed border-slate-300 rounded-2xl shadow-lg text-center max-w-sm pointer-events-auto z-30">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-3 shadow-xs">
              <Plus className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">Canvas is Blank</h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Start your microbiology schematic by adding your initial step or selecting an icon from the library.
            </p>
            {onAddRootStep && (
              <button
                onClick={onAddRootStep}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm shadow-blue-700/20 active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Initial Step 1</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
