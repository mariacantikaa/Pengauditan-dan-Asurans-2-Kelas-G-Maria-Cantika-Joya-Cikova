export type NodeRole = 'input' | 'core' | 'method' | 'decision' | 'reject';

export type PhaseGroupId = 'EXTERNAL' | 'FASE1' | 'FASE2' | 'METODE' | 'FASE3';

export type EvalMethod = 'nonstat' | 'mus' | 'variables';

export type VariablesSubMethod = 'difference' | 'ratio' | 'mean_per_unit';

export type BuilderTool = 'inspect' | 'place' | 'move' | 'connect' | 'delete';

export type CameraPreset = 'isometric' | 'top' | 'side' | 'fase1' | 'evaluasi';

export type SceneTheme = 'night-terminal' | 'blueprint' | 'studio-slate';

export interface ArchNode {
  id: string;
  title: string;
  subtitle: string;
  role: NodeRole;
  phase: PhaseGroupId;
  steps: number[];
  gx: number;
  gz: number;
  rotationY: number; // radians (snapped to 90 deg increments)
  description: string;
  formulaHint?: string;
  isCustom?: boolean;
}

export interface ArchEdge {
  id: string;
  sourceId: string;
  targetId: string;
  type: NodeRole;
  label: string;
  dashed?: boolean;
  isCustom?: boolean;
}

export interface PhasePlatform {
  id: PhaseGroupId;
  title: string;
  subtitle: string;
  cx: number;
  cz: number;
  width: number;
  depth: number;
  accentColor: string;
}

export interface AuditStepInfo {
  step: number;
  phase: string;
  groupLabel: string;
  title: string;
  activity: string;
  ch15Diff: string;
  nodeId: string;
}

export interface RejectionOption {
  id: number;
  title: string;
  shortLabel: string;
  description: string;
  actionType: 'defer' | 'expand_area' | 'increase_sample' | 'adjust_balance' | 'correct_population';
}

export interface AuditSimulationParams {
  populationValue: number; // Default 118340 from Grup A report
  highValueThreshold: number; // Items > TM audited 100%
  highValueTotal: number;
  tolerableMisstatement: number; // Default 15000
  ariaPercent: number; // Default 14% -> CF = 2.0
  arirPercent: number; // For Variables Sampling (default 10%)
  expectedMisstatement: number; // Default 2500
  estimatedStdDev: number; // For Variables Sampling (default 420)
  sampleBookValue: number; // Default 24000
  sampleMisstatement: number; // Actual found misstatement in sample (overstatement)
  evalMethod: EvalMethod;
  variablesSubMethod: VariablesSubMethod;
  sampleSizeMultiplier: number; // Boosted when user executes "Increase Sample Size"
  clientAdjustmentApplied: number; // Reduced misstatement when user executes "Adjust Account Balance"
  populationCorrected: boolean;
  activeFollowUpId: number | null;
}

export interface AuditComputedResult {
  confidenceFactor: number;
  zAria: number;
  zArir: number;
  initialSampleSize: number;
  effectiveSampleSize: number;
  samplingInterval: number;
  taintingPercent: number;
  pointEstimate: number;
  basicPrecision: number;
  incrementalAllowance: number;
  upperMisstatementBound: number;
  computedPrecisionInterval: number;
  ucl: number;
  lcl: number;
  criticalMetricValue: number;
  criticalMetricLabel: string;
  isAccepted: boolean;
  marginToTM: number;
  statusReason: string;
}
