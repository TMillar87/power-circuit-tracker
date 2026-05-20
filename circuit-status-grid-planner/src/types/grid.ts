export type DeviceState = 'OPEN' | 'CLOSED' | 'TAGGED_OPEN' | 'TAGGED_CLOSED' | 'GROUNDED' | 'UNKNOWN' | 'PENDING';
export type DeviceType = 'BREAKER' | 'RECLOSER' | 'SECTIONALIZER' | 'PAD_SWITCH' | 'FUSE' | 'TIE' | 'RISER' | 'CABINET' | 'SUBSTATION';

export interface Circuit {
  id: string;
  name: string;
  voltageKv: number;
  sourceNodeId: string;
  baseLoadKw: number;
  maxLoadKw: number;
  notes: string;
}

export interface GridNode {
  id: string;
  label: string;
  type: 'SOURCE' | 'LOAD' | 'JUNCTION' | 'TIE';
  x: number;
  y: number;
  loadKw: number;
  critical: boolean;
}

export interface Device {
  id: string;
  label: string;
  circuitId: string;
  fromNodeId: string;
  toNodeId: string;
  type: DeviceType;
  normalState: DeviceState;
  currentState: DeviceState;
  ampRating: number;
  notes: string;
}

export interface SwitchingStep {
  id: string;
  orderId: string;
  stepNo: number;
  action: 'OPEN' | 'CLOSE' | 'TAG_OPEN' | 'TAG_CLOSED' | 'GROUND' | 'VERIFY' | 'NOTE';
  deviceId: string;
  targetState: DeviceState;
  instruction: string;
  completed: boolean;
  completedBy?: string;
  completedAt?: string;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface SwitchingOrder {
  id: string;
  title: string;
  status: 'DRAFT' | 'UNDER_REVIEW' | 'APPROVED' | 'ACTIVE' | 'COMPLETE' | 'CANCELLED';
  purpose: string;
  project: string;
  affectedCircuits: string[];
  revision: number;
  createdBy: string;
  approvedBy?: string;
  notes: string;
}

export interface RevisionEntry {
  id: string;
  recordType: 'SWITCHING_ORDER' | 'DEVICE' | 'CIRCUIT' | 'SIMULATION';
  recordId: string;
  revision: number;
  changedAt: string;
  changedBy: string;
  changeSummary: string;
  previousValue?: string;
  newValue?: string;
}

export interface SimulationResult {
  energizedNodeIds: string[];
  deenergizedNodeIds: string[];
  circuitLoads: Record<string, { loadKw: number; maxLoadKw: number; percentLoaded: number }>;
  warnings: string[];
}
