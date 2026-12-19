import type { ProtocolSchema } from '../types/diagram';

export const WORKSPACE_STORAGE_KEY = 'microbioflow.workspaces.v1';

export interface Workspaces {
  draft?: ProtocolSchema;
  named: Record<string, ProtocolSchema>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasStrings(value: unknown, keys: string[]): value is Record<string, string> {
  return isRecord(value) && keys.every(key => typeof value[key] === 'string');
}

export function isWorkspace(value: unknown): value is ProtocolSchema {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string'
    && typeof value.title === 'string'
    && ['nature-blue', 'asm-emerald', 'cell-slate', 'crisp-monochrome', 'vibrant-purple', 'amber-warm'].includes(String(value.theme))
    && ['smooth', 'orthogonal', 'straight'].includes(String(value.arrowStyle))
    && (value.diagramMode === undefined || value.diagramMode === 'flow' || value.diagramMode === 'illustration')
    && (value.fontScale === undefined || (
      typeof value.fontScale === 'number' && [0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75].includes(value.fontScale)
    ))
    && (value.figureCaption === undefined || typeof value.figureCaption === 'string')
    && Array.isArray(value.steps) && value.steps.length <= 1000
    && value.steps.every(step =>
      isRecord(step)
      && ['id', 'stepNum', 'title', 'subtitle', 'icon'].every(key => typeof step[key] === 'string')
      && Number.isFinite(step.x) && Number.isFinite(step.y)
      && (step.branchLabel === undefined || typeof step.branchLabel === 'string')
      && Array.isArray(step.next) && step.next.every(id => typeof id === 'string')
      && Array.isArray(step.conditions) && step.conditions.every(condition => hasStrings(condition, ['id', 'label', 'value']))
    );
}

export function readWorkspaces(): Workspaces {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(WORKSPACE_STORAGE_KEY) ?? '{}');
    if (isRecord(stored)) {
      return {
        draft: isWorkspace(stored.draft) ? stored.draft : undefined,
        named: isRecord(stored.named) ? (stored.named as Workspaces['named']) : {}
      };
    }
  } catch {
    // A missing or unreadable browser cache can start with the example diagram.
  }
  return { named: {} };
}

export function parseWorkspace(text: string) {
  const data: unknown = JSON.parse(text);
  const schema = isRecord(data) && 'schema' in data ? data.schema : data;
  if (!isWorkspace(schema)) throw new Error('Invalid MicroBioFlow project');
  return schema;
}
