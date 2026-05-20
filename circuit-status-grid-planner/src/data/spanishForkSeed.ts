import type { Circuit, Device, GridNode, RevisionEntry, SwitchingOrder, SwitchingStep } from '../types/grid';

// Public-data-informed seed model. This is NOT the City's real feeder model.
// It provides a safe sandbox topology with 14 distribution circuits because the public 2009 Electrical Master Plan snippet identifies fourteen circuits.

export const circuits: Circuit[] = Array.from({ length: 14 }, (_, i) => {
  const n = i + 1;
  return {
    id: `SF-${String(n).padStart(2, '0')}`,
    name: `Spanish Fork Sandbox Feeder ${n}`,
    voltageKv: 12.47,
    sourceNodeId: `SUB-${n <= 7 ? 'NORTH' : 'SOUTH'}`,
    baseLoadKw: 1800 + n * 180,
    maxLoadKw: 4200 + n * 250,
    notes: 'Synthetic feeder used for switching practice and load-impact what-if review.'
  };
});

export const nodes: GridNode[] = [
  { id: 'SUB-NORTH', label: 'North Source / Substation Proxy', type: 'SOURCE', x: 16, y: 22, loadKw: 0, critical: true },
  { id: 'SUB-SOUTH', label: 'South Source / Substation Proxy', type: 'SOURCE', x: 18, y: 76, loadKw: 0, critical: true },
  ...Array.from({ length: 14 }, (_, i) => {
    const n = i + 1;
    return { id: `LOAD-${String(n).padStart(2, '0')}`, label: `Load Zone ${n}`, type: 'LOAD' as const, x: 34 + (i % 7) * 8, y: i < 7 ? 22 + (i % 3) * 12 : 66 + (i % 3) * 10, loadKw: 900 + n * 80, critical: [3, 5, 9, 12].includes(n) };
  }),
  { id: 'TIE-EAST', label: 'East Tie Bus', type: 'TIE', x: 88, y: 48, loadKw: 0, critical: false },
  { id: 'TIE-WEST', label: 'West Tie Bus', type: 'TIE', x: 42, y: 50, loadKw: 0, critical: false }
];

export const devices: Device[] = [
  ...circuits.map((c, i) => {
    const n = i + 1;
    return {
      id: `BRK-${String(n).padStart(2, '0')}`,
      label: `${c.id} Source Breaker`,
      circuitId: c.id,
      fromNodeId: c.sourceNodeId,
      toNodeId: `LOAD-${String(n).padStart(2, '0')}`,
      type: 'BREAKER' as const,
      normalState: 'CLOSED' as const,
      currentState: 'CLOSED' as const,
      ampRating: 600,
      notes: 'Synthetic source breaker.'
    };
  }),
  { id: 'TIE-03-04', label: 'Tie SF-03 to SF-04', circuitId: 'SF-03', fromNodeId: 'LOAD-03', toNodeId: 'LOAD-04', type: 'TIE', normalState: 'OPEN', currentState: 'OPEN', ampRating: 600, notes: 'Normally open sandbox tie.' },
  { id: 'TIE-07-08', label: 'Tie SF-07 to SF-08', circuitId: 'SF-07', fromNodeId: 'LOAD-07', toNodeId: 'LOAD-08', type: 'TIE', normalState: 'OPEN', currentState: 'OPEN', ampRating: 600, notes: 'Normally open north/south sandbox tie.' },
  { id: 'TIE-11-12', label: 'Tie SF-11 to SF-12', circuitId: 'SF-11', fromNodeId: 'LOAD-11', toNodeId: 'LOAD-12', type: 'TIE', normalState: 'OPEN', currentState: 'OPEN', ampRating: 600, notes: 'Normally open sandbox tie.' },
  { id: 'SEC-05-A', label: 'SF-05 Midline Sectionalizer', circuitId: 'SF-05', fromNodeId: 'LOAD-05', toNodeId: 'TIE-WEST', type: 'SECTIONALIZER', normalState: 'CLOSED', currentState: 'CLOSED', ampRating: 200, notes: 'Synthetic sectionalizer for training.' },
  { id: 'PAD-09-A', label: 'SF-09 Pad Switch', circuitId: 'SF-09', fromNodeId: 'LOAD-09', toNodeId: 'TIE-EAST', type: 'PAD_SWITCH', normalState: 'CLOSED', currentState: 'CLOSED', ampRating: 600, notes: 'Synthetic switch for project isolation.' }
];

export const orders: SwitchingOrder[] = [
  {
    id: 'SO-2026-001',
    title: 'Sandbox: isolate SF-05 midline for project work',
    status: 'DRAFT',
    purpose: 'Practice switching sequence planning and load transfer review.',
    project: 'Training / Sandbox',
    affectedCircuits: ['SF-05', 'SF-07', 'SF-08'],
    revision: 1,
    createdBy: 'system',
    notes: 'Draft only. Not approved for field use.'
  }
];

export const steps: SwitchingStep[] = [
  { id: 'STEP-1', orderId: 'SO-2026-001', stepNo: 1, action: 'OPEN', deviceId: 'SEC-05-A', targetState: 'OPEN', instruction: 'Open SF-05 midline sectionalizer.', completed: false },
  { id: 'STEP-2', orderId: 'SO-2026-001', stepNo: 2, action: 'TAG_OPEN', deviceId: 'SEC-05-A', targetState: 'TAGGED_OPEN', instruction: 'Apply hold/tag in sandbox.', completed: false },
  { id: 'STEP-3', orderId: 'SO-2026-001', stepNo: 3, action: 'CLOSE', deviceId: 'TIE-07-08', targetState: 'CLOSED', instruction: 'Close normally open tie for simulated backfeed.', completed: false }
];

export const revisions: RevisionEntry[] = [
  { id: 'REV-1', recordType: 'SWITCHING_ORDER', recordId: 'SO-2026-001', revision: 1, changedAt: new Date().toISOString(), changedBy: 'system', changeSummary: 'Initial sandbox switching order created.' }
];
