import type { RevisionEntry } from '../types/grid';

export function nextRevision(entries: RevisionEntry[], recordId: string): number {
  const max = entries.filter((e) => e.recordId === recordId).reduce((m, e) => Math.max(m, e.revision), 0);
  return max + 1;
}

export function createRevision(recordType: RevisionEntry['recordType'], recordId: string, changedBy: string, changeSummary: string, entries: RevisionEntry[], previousValue?: unknown, newValue?: unknown): RevisionEntry {
  return {
    id: crypto.randomUUID(),
    recordType,
    recordId,
    revision: nextRevision(entries, recordId),
    changedAt: new Date().toISOString(),
    changedBy,
    changeSummary,
    previousValue: previousValue ? JSON.stringify(previousValue) : undefined,
    newValue: newValue ? JSON.stringify(newValue) : undefined
  };
}
