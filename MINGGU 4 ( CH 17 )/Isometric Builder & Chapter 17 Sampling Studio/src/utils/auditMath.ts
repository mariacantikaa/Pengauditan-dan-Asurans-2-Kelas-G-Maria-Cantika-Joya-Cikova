import {
  ArchEdge,
  ArchNode,
  AuditComputedResult,
  AuditSimulationParams,
} from '../types/auditArch';

// Confidence Factor lookup derived from Arens Chapter 17 / AICPA Table
// Matches Grup A report: ARIA 14% -> CF = 2.00; ARIA 5% -> CF = 3.00; ARIA 10% -> CF = 2.31
export function getConfidenceFactor(ariaPercent: number): number {
  const table: Array<[number, number]> = [
    [5, 3.0],
    [10, 2.31],
    [14, 2.0],
    [15, 1.9],
    [20, 1.61],
    [25, 1.39],
    [30, 1.2],
    [35, 1.05],
    [40, 0.92],
    [50, 0.7],
  ];
  // Linear interpolation across table points
  if (ariaPercent <= table[0][0]) return table[0][1];
  if (ariaPercent >= table[table.length - 1][0]) return table[table.length - 1][1];
  for (let i = 0; i < table.length - 1; i++) {
    const [a1, cf1] = table[i];
    const [a2, cf2] = table[i + 1];
    if (ariaPercent >= a1 && ariaPercent <= a2) {
      const t = (ariaPercent - a1) / (a2 - a1);
      return Number((cf1 + (cf2 - cf1) * t).toFixed(2));
    }
  }
  return 2.0;
}

// Normal Z coefficient for Variables Sampling (one-sided ARIA, two-sided ARIR)
export function getZAria(ariaPercent: number): number {
  if (ariaPercent <= 5) return 1.64;
  if (ariaPercent <= 10) return 1.28;
  if (ariaPercent <= 14) return 1.08;
  if (ariaPercent <= 20) return 0.84;
  if (ariaPercent <= 25) return 0.67;
  return 0.52;
}

export function getZArir(arirPercent: number): number {
  if (arirPercent <= 5) return 1.96;
  if (arirPercent <= 10) return 1.64;
  if (arirPercent <= 15) return 1.44;
  if (arirPercent <= 20) return 1.28;
  return 1.04;
}

export function computeAuditSampling(params: AuditSimulationParams): AuditComputedResult {
  const cf = getConfidenceFactor(params.ariaPercent);
  const zAria = getZAria(params.ariaPercent);
  const zArir = getZArir(params.arirPercent);

  const tm = Math.max(1000, params.tolerableMisstatement);
  const pop = Math.max(10000, params.populationValue);
  const netSampleMisstatement = Math.max(
    0,
    params.sampleMisstatement - params.clientAdjustmentApplied
  );

  // Base AICPA / MUS sample size formula from Grup A report (Langkah 9):
  // Initial Sample Size = (Remaining Population * Confidence Factor) / Tolerable Misstatement
  let baseInitialN = Math.max(1, Math.ceil((pop * cf) / tm));

  if (params.evalMethod === 'mus') {
    // MUS incorporates expected misstatement ratio adjustment
    const emRatio = Math.min(0.8, params.expectedMisstatement / tm);
    const adjustedCf = cf * (1 + emRatio * 0.65);
    baseInitialN = Math.max(1, Math.ceil((pop * adjustedCf) / tm));
  } else if (params.evalMethod === 'variables') {
    // Variables Sampling normal distribution sample size formula
    const nEst = 200; // Assumed account count in remaining strata
    const sd = Math.max(50, params.estimatedStdDev);
    const numerator = nEst * (zAria + zArir) * sd;
    const denom = Math.max(1, tm - params.expectedMisstatement);
    const varN = Math.ceil(Math.pow(numerator / denom, 2));
    baseInitialN = Math.max(8, Math.min(nEst, varN));
  }

  const effectiveSampleSize = Math.max(
    baseInitialN,
    Math.round(baseInitialN * params.sampleSizeMultiplier)
  );

  const samplingInterval = pop / Math.max(1, effectiveSampleSize);
  const effectiveSampleBook = Math.max(1000, params.sampleBookValue);
  const taintingPercent = Math.min(1, netSampleMisstatement / effectiveSampleBook);

  // Method-specific evaluation (Langkah 12 & 14)
  let pointEstimate = 0;
  let basicPrecision = 0;
  let incrementalAllowance = 0;
  let upperMisstatementBound = 0;
  let computedPrecisionInterval = 0;
  let ucl = 0;
  let lcl = 0;
  let criticalMetricValue = 0;
  let criticalMetricLabel = 'Proyeksi Salah Saji';
  let isAccepted = true;
  let statusReason = '';

  if (params.evalMethod === 'nonstat') {
    // Nonstatistical Sampling: Weighted point estimate + subjective allowance
    pointEstimate = Math.round((netSampleMisstatement / effectiveSampleBook) * pop);
    // Sampling risk allowance shrinks as sample size grows
    const riskAllowance = Math.round((tm * 0.25) / Math.sqrt(params.sampleSizeMultiplier));
    upperMisstatementBound = pointEstimate + riskAllowance;
    criticalMetricValue = upperMisstatementBound;
    criticalMetricLabel = 'Point Estimate + Risiko Sampling';
    isAccepted = upperMisstatementBound <= tm;
    statusReason = isAccepted
      ? `Point estimate ($${pointEstimate.toLocaleString()}) dan cadangan risiko sampling berada di bawah TM ($${tm.toLocaleString()}). Saldo akun wajar.`
      : `Point estimate ($${pointEstimate.toLocaleString()}) + risiko sampling melebihi TM ($${tm.toLocaleString()}). Populasi ditolak.`;
  } else if (params.evalMethod === 'mus') {
    // Monetary Unit Sampling (MUS): PPS tainting projection + basic precision + incremental allowance
    const projectedPerItem = taintingPercent * samplingInterval * (netSampleMisstatement > 0 ? 1.5 : 0);
    pointEstimate = Math.round(projectedPerItem);
    basicPrecision = Math.round(cf * samplingInterval);
    incrementalAllowance =
      netSampleMisstatement > 0 ? Math.round(projectedPerItem * 0.35) : 0;
    upperMisstatementBound = pointEstimate + basicPrecision + incrementalAllowance;
    criticalMetricValue = upperMisstatementBound;
    criticalMetricLabel = 'Upper Misstatement Bound (MUS)';
    isAccepted = upperMisstatementBound <= tm;
    statusReason = isAccepted
      ? `Upper Misstatement Bound ($${upperMisstatementBound.toLocaleString()}) <= Tolerable Misstatement ($${tm.toLocaleString()}).`
      : `Upper Misstatement Bound ($${upperMisstatementBound.toLocaleString()}) > Tolerable Misstatement ($${tm.toLocaleString()}). Memicu Error Loop.`;
  } else {
    // Variables Sampling: Difference / Ratio / Mean-per-Unit Estimation -> UCL / LCL
    const subFactor =
      params.variablesSubMethod === 'difference'
        ? 1.0
        : params.variablesSubMethod === 'ratio'
          ? 1.08
          : 1.18;
    pointEstimate = Math.round((netSampleMisstatement / effectiveSampleBook) * pop * subFactor);
    const nPop = 200;
    const se = (params.estimatedStdDev / Math.sqrt(effectiveSampleSize)) * Math.sqrt(Math.max(0.1, (nPop - effectiveSampleSize) / nPop));
    computedPrecisionInterval = Math.round(nPop * zAria * se * subFactor);
    ucl = pointEstimate + computedPrecisionInterval;
    lcl = pointEstimate - computedPrecisionInterval;
    criticalMetricValue = Math.max(Math.abs(ucl), Math.abs(lcl));
    criticalMetricLabel = 'Batas Keyakinan Atas (UCL)';
    isAccepted = criticalMetricValue <= tm;
    statusReason = isAccepted
      ? `Rentang keyakinan [LCL $${lcl.toLocaleString()}, UCL $${ucl.toLocaleString()}] sepenuhnya berada dalam batas ±TM ($${tm.toLocaleString()}).`
      : `Batas keyakinan UCL ($${ucl.toLocaleString()}) melampaui batas TM ($${tm.toLocaleString()}). Populasi ditolak.`;
  }

  if (params.populationCorrected) {
    pointEstimate = 0;
    upperMisstatementBound = Math.round(basicPrecision * 0.45);
    criticalMetricValue = upperMisstatementBound;
    isAccepted = true;
    statusReason = 'Populasi telah diperbaiki klien dan diaudit ulang; salah saji material tereliminasi.';
  }

  return {
    confidenceFactor: cf,
    zAria,
    zArir,
    initialSampleSize: baseInitialN,
    effectiveSampleSize,
    samplingInterval: Math.round(samplingInterval),
    taintingPercent: Number((taintingPercent * 100).toFixed(1)),
    pointEstimate,
    basicPrecision,
    incrementalAllowance,
    upperMisstatementBound,
    computedPrecisionInterval,
    ucl,
    lcl,
    criticalMetricValue,
    criticalMetricLabel,
    isAccepted,
    marginToTM: tm - criticalMetricValue,
    statusReason,
  };
}

export function generateMermaidCode(nodes: ArchNode[], edges: ArchEdge[]): string {
  const lines: string[] = [
    'flowchart LR',
    '  classDef input fill:#0f2942,stroke:#3b82f6,color:#dbeafe,stroke-width:2px',
    '  classDef core fill:#0c2d36,stroke:#06b6d4,color:#cffafe,stroke-width:2px',
    '  classDef method fill:#0d3326,stroke:#10b981,color:#d1fae5,stroke-width:2px',
    '  classDef decision fill:#3b2606,stroke:#f59e0b,color:#fef3c7,stroke-width:2px',
    '  classDef reject fill:#3f1215,stroke:#ef4444,color:#fee2e2,stroke-width:2px,stroke-dasharray: 5 5',
    '',
  ];

  const phases: Array<{ id: string; title: string }> = [
    { id: 'FASE1', title: 'Fase 1: Plan the Sample (Langkah 1-9)' },
    { id: 'FASE2', title: 'Fase 2: Select & Perform (Langkah 10-11)' },
    { id: 'METODE', title: '3 Metode Evaluasi Dolar (Langkah 12)' },
    { id: 'FASE3', title: 'Fase 3: Evaluate Results (Langkah 13-14)' },
  ];

  const externalNodes = nodes.filter((n) => n.phase === 'EXTERNAL');
  for (const n of externalNodes) {
    lines.push(`  ${n.id}["<b>${n.title}</b><br/>${n.subtitle}"]:::${n.role}`);
  }
  lines.push('');

  for (const p of phases) {
    const groupNodes = nodes.filter((n) => n.phase === p.id);
    if (groupNodes.length === 0) continue;
    lines.push(`  subgraph ${p.id}["${p.title}"]`);
    lines.push('    direction TB');
    for (const n of groupNodes) {
      lines.push(`    ${n.id}["<b>${n.title}</b><br/>${n.subtitle}"]:::${n.role}`);
    }
    lines.push('  end');
    lines.push('');
  }

  edges.forEach((e, idx) => {
    const arrow = e.dashed ? '-.->' : '-->';
    lines.push(`  ${e.sourceId} ${arrow}|"${e.label}"| ${e.targetId}`);
    const strokeColor =
      e.type === 'input'
        ? '#3b82f6'
        : e.type === 'core'
          ? '#06b6d4'
          : e.type === 'method'
            ? '#10b981'
            : e.type === 'decision'
              ? '#f59e0b'
              : '#ef4444';
    const dash = e.dashed ? ',stroke-dasharray: 5 5' : '';
    lines.push(`  linkStyle ${idx} stroke:${strokeColor},stroke-width:2px${dash}`);
  });

  return lines.join('\n');
}
