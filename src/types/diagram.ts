export interface Condition {
  id: string;
  label: string;
  value: string;
}

export interface StepNode {
  id: string;
  stepNum: string;
  title: string;
  subtitle: string;
  icon: string;
  branchLabel?: string;
  conditions: Condition[];
  x: number;
  y: number;
  width?: number;
  height?: number;
  next: string[]; // IDs of children steps
  accentColor?: string;
  notes?: string;
}

export type ThemeStyle = 'nature-blue' | 'asm-emerald' | 'cell-slate' | 'crisp-monochrome' | 'vibrant-purple' | 'amber-warm';

export type ArrowStyle = 'smooth' | 'orthogonal' | 'straight';
export type DiagramMode = 'flow' | 'illustration';

export interface ProtocolSchema {
  id: string;
  title: string;
  figureCaption?: string;
  author?: string;
  date?: string;
  theme: ThemeStyle;
  arrowStyle: ArrowStyle;
  diagramMode?: DiagramMode;
  fontScale?: number;
  steps: StepNode[];
}

export type IconCategory =
  | 'labware'
  | 'pipetting'
  | 'tools'
  | 'equipment'
  | 'analytical'
  | 'microscopy'
  | 'microbes'
  | 'molecular'
  | 'assays'
  | 'safety';

export interface IconDefinition {
  id: string;
  name: string;
  category: IconCategory;
  keywords: string[];
  svg: string;
}
