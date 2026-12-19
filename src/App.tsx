import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ProtocolSchema, StepNode, Condition, DiagramMode } from './types/diagram';
import { PROTOCOL_TEMPLATES } from './data/templates';
import { MICRO_ICONS } from './data/microIcons';
import { Header } from './components/Header';
import { SidebarLeft } from './components/SidebarLeft';
import { SidebarRight } from './components/SidebarRight';
import { Canvas } from './components/Canvas';
import { ExportModal } from './components/ExportModal';
import { IntroGuide, getInitialGuideStep } from './components/IntroGuide';
import { WorkspaceMenu } from './components/WorkspaceMenu';
import { readWorkspaces, WORKSPACE_STORAGE_KEY } from './utils/workspaces';
import { autoLayoutHierarchy } from './utils/layout';

export default function App() {
  // Schema State
  const [stored] = useState(readWorkspaces);
  const [schema, setSchema] = useState<ProtocolSchema>(() => stored.draft ?? PROTOCOL_TEMPLATES.growth_curve);
  const [namedWorkspaces, setNamedWorkspaces] = useState(stored.named);
  const [storageAvailable, setStorageAvailable] = useState(true);

  // History for Undo/Redo
  const [history, setHistory] = useState<ProtocolSchema[]>(() => [schema]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [diagramMode, setDiagramMode] = useState<DiagramMode>(() => schema.diagramMode ?? 'illustration');
  const workspaceRef = useRef<HTMLDivElement>(null);

  // Selected Step
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);

  // Retractable Sidebar States
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(true);
  const [isRightCollapsed, setIsRightCollapsed] = useState(true);
  const [guideStep, setGuideStep] = useState(getInitialGuideStep);

  // Export Modal
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify({
        draft: { ...schema, diagramMode },
        named: namedWorkspaces
      }));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [schema, diagramMode, namedWorkspaces]);

  // Push to history when modifying schema
  const commitSchema = useCallback((newSchema: ProtocolSchema) => {
    setHistory(prev => {
      const trimmed = prev.slice(0, historyIndex + 1);
      return [...trimmed, newSchema];
    });
    setHistoryIndex(prev => prev + 1);
    setSchema(newSchema);
  }, [historyIndex]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setSchema(history[prevIndex]);
    }
  }, [history, historyIndex]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setSchema(history[nextIndex]);
    }
  }, [history, historyIndex]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if inside input/textarea
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || document.activeElement?.getAttribute('contenteditable') === 'true') {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Escape') {
        setSelectedStepId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Update top-level schema properties
  const handleUpdateSchema = (partial: Partial<ProtocolSchema>) => {
    const updated = { ...schema, ...partial };
    commitSchema(updated);
  };

  // Auto Layout
  const handleAutoLayout = () => {
    const nodes = workspaceRef.current?.querySelectorAll<HTMLElement>('.step-card') ?? [];
    const rowHeight = Math.max(240, ...Array.from(nodes, node => node.offsetHeight + 24));
    const reorderedSteps = autoLayoutHierarchy(schema.steps, rowHeight);
    commitSchema({
      ...schema,
      steps: reorderedSteps
    });
  };

  // Add Initial Root Step
  const handleAddRootStep = () => {
    const newId = `step-${Date.now()}`;
    const nextNum = `${schema.steps.length + 1}`;

    const newStep: StepNode = {
      id: newId,
      stepNum: nextNum,
      title: 'New Microbial Process',
      subtitle: 'Define protocol action and lab technique',
      icon: 'petri-streak',
      x: 80 + (schema.steps.length * 40),
      y: 140 + (schema.steps.length * 30),
      conditions: [
        { id: `c-${Date.now()}-1`, label: 'Temp', value: '37 °C' },
        { id: `c-${Date.now()}-2`, label: 'Medium', value: 'LB Broth' }
      ],
      next: []
    };

    const newSteps = [...schema.steps, newStep];
    commitSchema({
      ...schema,
      steps: autoLayoutHierarchy(newSteps)
    });
    setSelectedStepId(newId);
  };

  // Add Sequential Step (1 to 1) with Automatic Arrow Connection
  const handleAddNextStep = (parentStepId: string) => {
    const parent = schema.steps.find(s => s.id === parentStepId);
    if (!parent) return;

    const newId = `step-${Date.now()}`;
    const parentBaseNum = parseInt(parent.stepNum.replace(/\D/g, '')) || schema.steps.length;
    const nextNum = `${parentBaseNum + 1}`;

    const newStep: StepNode = {
      id: newId,
      stepNum: nextNum,
      title: 'Subsequent Laboratory Process',
      subtitle: 'Specify next analytical step or harvest technique',
      icon: 'microcentrifuge-tube',
      x: parent.x + 340,
      y: parent.y,
      conditions: [
        { id: `c-${Date.now()}-1`, label: 'Duration', value: '2 h' }
      ],
      next: []
    };

    const updatedSteps = schema.steps.map(s => {
      if (s.id === parentStepId) {
        return {
          ...s,
          next: [...(s.next || []), newId]
        };
      }
      return s;
    });

    updatedSteps.push(newStep);

    commitSchema({
      ...schema,
      steps: autoLayoutHierarchy(updatedSteps)
    });
    setSelectedStepId(newId);
  };

  // Add Branching Option (1 to N Parallel Options)
  const handleAddBranchOption = (parentStepId: string) => {
    const parent = schema.steps.find(s => s.id === parentStepId);
    if (!parent) return;

    const newId = `step-${Date.now()}`;
    const currentBranchCount = parent.next?.length || 0;
    const branchLetter = String.fromCharCode(65 + currentBranchCount); // A, B, C...

    const parentBaseNum = parseInt(parent.stepNum.replace(/\D/g, '')) || schema.steps.length;
    const branchStepNum = `${parentBaseNum + 1}${branchLetter}`;

    const newStep: StepNode = {
      id: newId,
      stepNum: branchStepNum,
      branchLabel: `Option ${branchLetter}`,
      title: `Branch Option ${branchLetter}`,
      subtitle: 'Experimental variant or control condition',
      icon: parent.icon,
      x: parent.x + 340,
      y: parent.y + (currentBranchCount * 220),
      conditions: [
        { id: `c-${Date.now()}-1`, label: 'Condition', value: `Option ${branchLetter} Parameter` }
      ],
      next: []
    };

    const updatedSteps = schema.steps.map(s => {
      if (s.id === parentStepId) {
        return {
          ...s,
          next: [...(s.next || []), newId]
        };
      }
      return s;
    });

    updatedSteps.push(newStep);

    commitSchema({
      ...schema,
      steps: autoLayoutHierarchy(updatedSteps)
    });
    setSelectedStepId(newId);
  };

  // Update specific step node
  const handleUpdateStep = (stepId: string, partial: Partial<StepNode>) => {
    const updatedSteps = schema.steps.map(s => {
      if (s.id === stepId) {
        return { ...s, ...partial };
      }
      return s;
    });
    commitSchema({
      ...schema,
      steps: updatedSteps
    });
  };

  // Duplicate Step
  const handleDuplicateStep = (stepId: string) => {
    const step = schema.steps.find(s => s.id === stepId);
    if (!step) return;

    const newId = `step-${Date.now()}`;
    const duplicated: StepNode = {
      ...step,
      id: newId,
      stepNum: `${step.stepNum} (Copy)`,
      x: step.x + 40,
      y: step.y + 40,
      conditions: (step.conditions || []).map(c => ({
        ...c,
        id: `c-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
      })),
      next: []
    };

    commitSchema({
      ...schema,
      steps: [...schema.steps, duplicated]
    });
    setSelectedStepId(newId);
  };

  // Delete Step
  const handleDeleteStep = (stepId: string) => {
    const filteredSteps = schema.steps
      .filter(s => s.id !== stepId)
      .map(s => ({
        ...s,
        next: (s.next || []).filter(id => id !== stepId)
      }));

    if (selectedStepId === stepId) {
      setSelectedStepId(null);
    }

    commitSchema({
      ...schema,
      steps: filteredSteps
    });
  };

  // Conditions Management
  const handleAddCondition = (stepId: string, label: string, value: string) => {
    const newCond: Condition = {
      id: `cond-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      label,
      value
    };

    const updatedSteps = schema.steps.map(s => {
      if (s.id === stepId) {
        return {
          ...s,
          conditions: [...(s.conditions || []), newCond]
        };
      }
      return s;
    });

    commitSchema({
      ...schema,
      steps: updatedSteps
    });
  };

  const handleUpdateCondition = (stepId: string, condId: string, field: 'label' | 'value', value: string) => {
    const updatedSteps = schema.steps.map(s => {
      if (s.id === stepId) {
        return {
          ...s,
          conditions: (s.conditions || []).map(c => {
            if (c.id === condId) {
              return { ...c, [field]: value };
            }
            return c;
          })
        };
      }
      return s;
    });

    commitSchema({
      ...schema,
      steps: updatedSteps
    });
  };

  const handleDeleteCondition = (stepId: string, condId: string) => {
    const updatedSteps = schema.steps.map(s => {
      if (s.id === stepId) {
        return {
          ...s,
          conditions: (s.conditions || []).filter(c => c.id !== condId)
        };
      }
      return s;
    });

    commitSchema({
      ...schema,
      steps: updatedSteps
    });
  };

  // Toggle connection between two steps
  const handleToggleConnection = (fromId: string, toId: string) => {
    const updatedSteps = schema.steps.map(s => {
      if (s.id === fromId) {
        const nextList = s.next || [];
        const isConnected = nextList.includes(toId);
        return {
          ...s,
          next: isConnected ? nextList.filter(id => id !== toId) : [...nextList, toId]
        };
      }
      return s;
    });

    commitSchema({
      ...schema,
      steps: updatedSteps
    });
  };

  // Template Loading
  const handleLoadTemplate = (templateKey: string) => {
    const tpl = PROTOCOL_TEMPLATES[templateKey];
    if (!tpl) return;

    const populated: ProtocolSchema = {
      ...tpl,
      steps: autoLayoutHierarchy(tpl.steps)
    };

    commitSchema(populated);
    if (populated.steps.length > 0) {
      setSelectedStepId(populated.steps[0].id);
    }
  };

  // Import Custom SVG
  const handleImportCustomSvg = (name: string, svg: string) => {
    const customId = `custom-${Date.now()}`;
    MICRO_ICONS[customId] = {
      id: customId,
      name,
      category: 'equipment',
      keywords: ['custom', name.toLowerCase()],
      svg
    };

    if (selectedStepId) {
      handleUpdateStep(selectedStepId, { icon: customId });
    }
  };

  // Reset Canvas to a completely clean blank slate
  const handleReset = () => {
    const blank: ProtocolSchema = {
      id: `schema-${Date.now()}`,
      title: 'Microbiology Experimental Protocol',
      figureCaption: 'Schematic workflow of microbiological experiment and parameters.',
      theme: 'nature-blue',
      arrowStyle: 'smooth',
      steps: []
    };
    commitSchema(blank);
    setSelectedStepId(null);
  };

  const selectedStep = schema.steps.find(s => s.id === selectedStepId) || null;

  return (
    <div className="flex flex-col h-full w-full min-h-screen overflow-hidden bg-slate-100 font-sans">
      {/* Top Header */}
      <Header
        schema={schema}
        onUpdateSchema={handleUpdateSchema}
        onAutoLayout={handleAutoLayout}
        onAddRootStep={handleAddRootStep}
        onOpenExport={() => setIsExportModalOpen(true)}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onReset={handleReset}
        isLeftCollapsed={isLeftCollapsed}
        onToggleLeftCollapse={() => setIsLeftCollapsed(prev => !prev)}
        isRightCollapsed={isRightCollapsed}
        onToggleRightCollapse={() => setIsRightCollapsed(prev => !prev)}
      />

      {/* Main Workspace: Left Sidebar, Canvas, Right Inspector */}
      <div ref={workspaceRef} className="flex flex-1 overflow-hidden relative">
        <SidebarLeft
          selectedStep={selectedStep}
          onSelectIconForStep={(iconId) => {
            if (selectedStepId) handleUpdateStep(selectedStepId, { icon: iconId });
          }}
          onAddStepWithIcon={(iconId) => {
            const newId = `step-${Date.now()}`;
            const newStep: StepNode = {
              id: newId,
              stepNum: `${schema.steps.length + 1}`,
              title: MICRO_ICONS[iconId]?.name || 'Microbial Process',
              subtitle: 'Define protocol action and conditions',
              icon: iconId,
              x: 100 + schema.steps.length * 30,
              y: 120 + schema.steps.length * 30,
              conditions: [{ id: `c-${Date.now()}`, label: 'Temp', value: '37 °C' }],
              next: []
            };
            commitSchema({
              ...schema,
              steps: [...schema.steps, newStep]
            });
            setSelectedStepId(newId);
          }}
          onLoadTemplate={handleLoadTemplate}
          onAddConditionPreset={(label, value) => {
            if (selectedStepId) {
              handleAddCondition(selectedStepId, label, value);
            }
          }}
          onImportCustomSvg={handleImportCustomSvg}
          onReset={handleReset}
          isCollapsed={isLeftCollapsed}
          onToggleCollapse={() => setIsLeftCollapsed(prev => !prev)}
        />

        <Canvas
          schema={schema}
          diagramMode={diagramMode}
          onChangeMode={setDiagramMode}
          onChangeFontScale={fontScale => handleUpdateSchema({ fontScale })}
          onOpenGuide={() => setGuideStep(0)}
          workspaceMenu={(
            <WorkspaceMenu
              schema={{ ...schema, diagramMode }}
              named={namedWorkspaces}
              onChangeNamed={setNamedWorkspaces}
              onOpen={workspace => {
                commitSchema(workspace);
                setDiagramMode(workspace.diagramMode ?? 'illustration');
                setSelectedStepId(null);
              }}
              storageAvailable={storageAvailable}
            />
          )}
          onDrawArrow={(fromId, toId) => {
            const source = schema.steps.find(step => step.id === fromId);
            if (source && !source.next?.includes(toId)) {
              handleToggleConnection(fromId, toId);
            }
          }}
          selectedStepId={selectedStepId}
          onSelectStep={setSelectedStepId}
          onUpdateStep={handleUpdateStep}
          onAddNextStep={handleAddNextStep}
          onAddBranchOption={handleAddBranchOption}
          onDuplicateStep={handleDuplicateStep}
          onDeleteStep={handleDeleteStep}
          onQuickAddCondition={(stepId) => {
            setSelectedStepId(stepId);
            handleAddCondition(stepId, 'Temp', '37 °C');
          }}
          onAddRootStep={handleAddRootStep}
        />

        <SidebarRight
          selectedStep={selectedStep}
          allSteps={schema.steps}
          onUpdateStep={handleUpdateStep}
          onAddCondition={handleAddCondition}
          onUpdateCondition={handleUpdateCondition}
          onDeleteCondition={handleDeleteCondition}
          onAddNextStep={handleAddNextStep}
          onAddBranchOption={handleAddBranchOption}
          onDuplicateStep={handleDuplicateStep}
          onDeleteStep={handleDeleteStep}
          onToggleConnection={handleToggleConnection}
          isCollapsed={isRightCollapsed}
          onToggleCollapse={() => setIsRightCollapsed(prev => !prev)}
        />
      </div>

      {/* High-Resolution 300 DPI Export Dialog */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        schema={{ ...schema, diagramMode }}
      />
      {guideStep !== null && (
        <IntroGuide step={guideStep} onStepChange={setGuideStep} />
      )}
    </div>
  );
}
