import { describe, expect, it } from 'vitest';
import { circuits, devices, nodes } from '../src/data/spanishForkSeed';
import { simulateGrid } from '../src/lib/simulation';

describe('simulateGrid', () => {
  it('returns circuit loading and warnings', () => {
    const result = simulateGrid(circuits, nodes, devices);
    expect(Object.keys(result.circuitLoads)).toHaveLength(14);
    expect(result.energizedNodeIds.length).toBeGreaterThan(0);
  });
});
