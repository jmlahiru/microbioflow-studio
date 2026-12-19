import { useRef, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import type { ProtocolSchema } from '../types/diagram';
import { isWorkspace, parseWorkspace, type Workspaces } from '../utils/workspaces';

interface WorkspaceMenuProps {
  schema: ProtocolSchema;
  named: Workspaces['named'];
  onChangeNamed: (named: Workspaces['named']) => void;
  onOpen: (schema: ProtocolSchema) => void;
  storageAvailable: boolean;
}

export function WorkspaceMenu({ schema, named, onChangeNamed, onOpen, storageAvailable }: WorkspaceMenuProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const chooser = useRef<HTMLInputElement>(null);
  const savedName = Object.hasOwn(named, name) && isWorkspace(named[name]) ? name : '';

  function save() {
    const key = name.trim() || schema.title.trim() || 'Untitled';
    if (Object.hasOwn(named, key) && !window.confirm(`Replace saved workspace ${key}?`)) return;
    onChangeNamed({ ...named, [key]: schema });
    setName(key);
    setError('');
  }

  function remove() {
    if (!savedName || !window.confirm(`Delete saved workspace ${savedName}?`)) return;
    const remaining = { ...named };
    delete remaining[savedName];
    onChangeNamed(remaining);
    setName('');
  }

  function download() {
    const project = JSON.stringify({ format: 'microbioflow-workspace', version: 1, schema }, null, 2);
    const url = URL.createObjectURL(new Blob([project], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${schema.title.replace(/[^a-z0-9_-]/gi, '_') || 'workspace'}.microbioflow.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importFile(file: File) {
    try {
      if (file.size > 10_000_000) throw new Error('Choose a project under 10 MB');
      const imported = parseWorkspace(await file.text());
      onOpen(imported);
      setName(imported.title);
      setError('');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not import the project');
    }
  }

  const control = 'rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50';
  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
        <FolderOpen className="size-3.5" aria-hidden="true" />
        Workspace
      </summary>
      <div className="absolute left-0 mt-2 grid w-64 gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
        <div className="flex gap-2">
          <input aria-label="Workspace name" placeholder="Workspace name" value={name}
            onChange={event => setName(event.target.value)} className={`min-w-0 flex-1 ${control}`} />
          <button type="button" onClick={save} className="rounded-md bg-blue-700 px-2 py-1.5 text-xs font-semibold text-white">Save</button>
        </div>
        <select aria-label="Saved workspaces" value={savedName} className={control} onChange={event => {
          const key = event.target.value;
          if (Object.hasOwn(named, key) && isWorkspace(named[key])) {
            onOpen(named[key]);
            setName(key);
            setError('');
          }
        }}>
          <option value="">Open saved workspace</option>
          {Object.entries(named).filter(([, workspace]) => isWorkspace(workspace)).map(([key]) => (
            <option key={key} value={key}>{key}</option>
          ))}
        </select>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={download} className={control}>Download project</button>
          <button type="button" onClick={() => chooser.current?.click()} className={control}>Import project</button>
          <button type="button" onClick={remove} disabled={!savedName} className={`${control} disabled:opacity-40`}>Delete saved</button>
          <input ref={chooser} type="file" accept=".json,application/json" hidden onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void importFile(file);
          }} />
        </div>
        <p role="status" className="text-[11px] text-slate-600">
          {storageAvailable ? 'Draft saved in this browser' : 'Browser storage unavailable. Download a project backup.'}
        </p>
        {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
        <a href="/tools/" className="text-xs font-semibold text-blue-700 hover:underline">Return to research tools</a>
      </div>
    </details>
  );
}
