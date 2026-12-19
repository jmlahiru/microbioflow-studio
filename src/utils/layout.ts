import { StepNode, ArrowStyle } from '../types/diagram';

export const CARD_WIDTH = 270;
export const CARD_BASE_HEIGHT = 220;
export const ILLUSTRATION_ICON_SIZE = 110;
export const ILLUSTRATION_TEXT_WIDTH = 190;

export function getIconCenter(step: StepNode) {
  return { x: step.x + CARD_WIDTH / 2, y: step.y + ILLUSTRATION_ICON_SIZE / 2 };
}

export function calculateIllustrationArrow(from: StepNode, to: StepNode, style: ArrowStyle) {
  const source = getIconCenter(from);
  const target = getIconCenter(to);
  const iconRadius = ILLUSTRATION_ICON_SIZE / 2;
  const direction = target.x < source.x ? -1 : 1;
  const detour = Math.abs(target.x - source.x) < ILLUSTRATION_ICON_SIZE + 20;
  const startX = source.x + iconRadius * (detour ? 1 : direction);
  const endX = target.x + iconRadius * (detour ? 1 : -direction);
  const startY = source.y;
  const endY = target.y;
  const midX = detour
    ? Math.max(source.x, target.x) + ILLUSTRATION_TEXT_WIDTH / 2 + 16
    : (startX + endX) / 2;
  const midY = (startY + endY) / 2 - 10;
  if (style === 'orthogonal' || detour) {
    return {
      pathData: `M ${startX} ${startY} H ${midX} V ${endY} H ${endX}`,
      midX, midY, endX, endY, endAngle: (detour || direction < 0) ? Math.PI : 0
    };
  }
  const pathData = style === 'straight'
    ? `M ${startX} ${startY} L ${endX} ${endY}`
    : `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
  const endAngle = style === 'straight'
    ? Math.atan2(endY - startY, endX - startX)
    : direction < 0 ? Math.PI : 0;
  return { pathData, midX, midY, endX, endY, endAngle };
}

export function getCardHeight(step: StepNode): number {
  const condCount = step.conditions?.length || 0;
  return Math.max(CARD_BASE_HEIGHT, 150 + (condCount * 26));
}

/**
 * Clean Hierarchical Tree Layout Algorithm
 * Organizes root steps and parallel branches into publication-aligned columns & rows.
 */
export function autoLayoutHierarchy(steps: StepNode[], rowHeight = 240): StepNode[] {
  if (steps.length === 0) return [];

  // Identify roots (nodes with no incoming arrows)
  const incoming = new Set<string>();
  steps.forEach(s => {
    s.next?.forEach(id => incoming.add(id));
  });

  const roots = steps.filter(s => !incoming.has(s.id));
  if (roots.length === 0 && steps.length > 0) {
    roots.push(steps[0]);
  }

  const columnWidth = 350;
  const newPositions = new Map<string, { x: number; y: number }>();
  const visited = new Set<string>();

  let globalY = 120;

  function traverse(stepId: string, depth: number, currentYOffset: number): number {
    const node = steps.find(s => s.id === stepId);
    if (!node || visited.has(stepId)) return currentYOffset;
    visited.add(stepId);

    const x = 80 + depth * columnWidth;
    let localY = currentYOffset;

    if (!node.next || node.next.length === 0) {
      newPositions.set(stepId, { x, y: localY });
      return localY + rowHeight;
    }

    if (node.next.length === 1) {
      newPositions.set(stepId, { x, y: localY });
      const nextY = traverse(node.next[0], depth + 1, localY);
      return Math.max(nextY, localY + rowHeight);
    }

    // Multi-branching: spread out children evenly
    let branchTrackerY = localY;
    const branchStarts: number[] = [];

    node.next.forEach((childId, idx) => {
      if (idx > 0) {
        branchTrackerY += 30;
      }
      const childStart = branchTrackerY;
      branchStarts.push(childStart);
      branchTrackerY = traverse(childId, depth + 1, childStart);
    });

    // Center parent relative to its branches
    const avgChildY = branchStarts.reduce((a, b) => a + b, 0) / branchStarts.length;
    newPositions.set(stepId, { x, y: Math.max(localY, avgChildY) });

    return Math.max(branchTrackerY, localY + rowHeight);
  }

  roots.forEach(root => {
    globalY = traverse(root.id, 0, globalY);
    globalY += 40;
  });
  steps.forEach(step => {
    if (!visited.has(step.id)) {
      globalY = traverse(step.id, 0, globalY) + 40;
    }
  });

  return steps.map(s => {
    const pos = newPositions.get(s.id);
    if (pos) {
      return { ...s, x: pos.x, y: pos.y };
    }
    return s;
  });
}

/**
 * Calculates SVG Bezier / Orthogonal Path between source and target step
 */
export function calculateArrowPath(
  from: StepNode,
  to: StepNode,
  style: ArrowStyle = 'smooth'
): { pathData: string; midX: number; midY: number; startX: number; startY: number; endX: number; endY: number } {
  const fromH = getCardHeight(from);
  const toH = getCardHeight(to);

  const startX = from.x + CARD_WIDTH;
  const startY = from.y + (fromH / 2);

  const endX = to.x;
  const endY = to.y + (toH / 2);

  const deltaX = endX - startX;
  const controlDist = Math.max(Math.abs(deltaX) * 0.45, 50);

  let pathData = '';

  if (style === 'orthogonal') {
    const midX = (startX + endX) / 2;
    pathData = `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`;
  } else if (style === 'straight') {
    pathData = `M ${startX} ${startY} L ${endX} ${endY}`;
  } else {
    // Smooth Bezier (default for scientific diagrams)
    pathData = `M ${startX} ${startY} C ${startX + controlDist} ${startY}, ${endX - controlDist} ${endY}, ${endX} ${endY}`;
  }

  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2 - 10;

  return { pathData, midX, midY, startX, startY, endX, endY };
}
