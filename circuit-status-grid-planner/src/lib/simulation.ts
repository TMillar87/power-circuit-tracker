import type { Circuit, Device, DeviceState, GridNode, SimulationResult, SwitchingStep } from '../types/grid';

const conducts = (state: DeviceState) => state === 'CLOSED' || state === 'TAGGED_CLOSED';

export function stateAfterAction(state: DeviceState, action: SwitchingStep['action'], target: DeviceState): DeviceState {
  if (action === 'VERIFY' || action === 'NOTE') return state;
  return target;
}

export function applyCompletedSteps(devices: Device[], steps: SwitchingStep[]): Device[] {
  const next = devices.map((d) => ({ ...d }));
  for (const step of steps.filter((s) => s.completed)) {
    const device = next.find((d) => d.id === step.deviceId);
    if (!device) continue;
    device.currentState = stateAfterAction(device.currentState, step.action, step.targetState);
  }
  return next;
}

export function simulateGrid(circuits: Circuit[], nodes: GridNode[], devices: Device[]): SimulationResult {
  const adjacency = new Map<string, string[]>();
  for (const n of nodes) adjacency.set(n.id, []);
  for (const d of devices) {
    if (!conducts(d.currentState)) continue;
    adjacency.get(d.fromNodeId)?.push(d.toNodeId);
    adjacency.get(d.toNodeId)?.push(d.fromNodeId);
  }

  const sourceIds = nodes.filter((n) => n.type === 'SOURCE').map((n) => n.id);
  const energized = new Set<string>();
  const stack = [...sourceIds];
  while (stack.length) {
    const id = stack.pop()!;
    if (energized.has(id)) continue;
    energized.add(id);
    for (const neighbor of adjacency.get(id) ?? []) stack.push(neighbor);
  }

  const circuitLoads: SimulationResult['circuitLoads'] = {};
  for (const c of circuits) {
    const circuitDevices = devices.filter((d) => d.circuitId === c.id);
    const loadNodeIds = new Set(circuitDevices.flatMap((d) => [d.fromNodeId, d.toNodeId]));
    const loadKw = nodes
      .filter((n) => loadNodeIds.has(n.id) && energized.has(n.id))
      .reduce((sum, n) => sum + n.loadKw, 0) + c.baseLoadKw;
    circuitLoads[c.id] = {
      loadKw,
      maxLoadKw: c.maxLoadKw,
      percentLoaded: Math.round((loadKw / c.maxLoadKw) * 1000) / 10
    };
  }

  const warnings: string[] = [];
  for (const d of devices) {
    if (d.normalState !== d.currentState) warnings.push(`${d.id} is abnormal: normal ${d.normalState}, current ${d.currentState}.`);
    if (d.currentState === 'UNKNOWN') warnings.push(`${d.id} status is UNKNOWN and must be field verified.`);
    if (d.currentState === 'TAGGED_OPEN') warnings.push(`${d.id} is tagged open; block close actions until clearance release.`);
  }
  for (const [circuitId, load] of Object.entries(circuitLoads)) {
    if (load.percentLoaded > 100) warnings.push(`${circuitId} is overloaded at ${load.percentLoaded}%.`);
    else if (load.percentLoaded > 90) warnings.push(`${circuitId} is above 90% loading at ${load.percentLoaded}%.`);
  }
  for (const n of nodes.filter((n) => n.critical && !energized.has(n.id))) warnings.push(`Critical load node ${n.label} is de-energized.`);

  return {
    energizedNodeIds: [...energized],
    deenergizedNodeIds: nodes.filter((n) => !energized.has(n.id)).map((n) => n.id),
    circuitLoads,
    warnings
  };
}
