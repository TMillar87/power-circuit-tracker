import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertTriangle, GitBranch, History, Map, PlayCircle, ShieldCheck } from 'lucide-react';
import { circuits as seedCircuits, devices as seedDevices, nodes, orders, revisions as seedRevisions, steps as seedSteps } from './data/spanishForkSeed';
import type { Device, RevisionEntry, SwitchingStep } from './types/grid';
import { simulateGrid } from './lib/simulation';
import './styles/app.css';

function App() {
  const [devices, setDevices] = useState<Device[]>(seedDevices);
  const [steps, setSteps] = useState<SwitchingStep[]>(seedSteps);
  const [revisions, setRevisions] = useState<RevisionEntry[]>(seedRevisions);
  const [loadMultiplier, setLoadMultiplier] = useState(1);

  const scaledNodes = useMemo(() => nodes.map((n) => ({ ...n, loadKw: Math.round(n.loadKw * loadMultiplier) })), [loadMultiplier]);
  const result = useMemo(() => simulateGrid(seedCircuits, scaledNodes, devices), [devices, scaledNodes]);
  const abnormal = devices.filter((d) => d.normalState !== d.currentState || d.currentState.includes('TAGGED') || d.currentState === 'UNKNOWN');

  const changeDevice = (deviceId: string, newState: Device['currentState']) => {
    const before = devices.find((d) => d.id === deviceId);
    setDevices((current) => current.map((d) => d.id === deviceId ? { ...d, currentState: newState } : d));
    setRevisions((current) => [{
      id: crypto.randomUUID(),
      recordType: 'DEVICE',
      recordId: deviceId,
      revision: current.filter((r) => r.recordId === deviceId).length + 1,
      changedAt: new Date().toISOString(),
      changedBy: 'sandbox-user',
      changeSummary: `Changed ${deviceId} to ${newState}`,
      previousValue: JSON.stringify(before),
      newValue: JSON.stringify({ ...before, currentState: newState })
    }, ...current]);
  };

  const toggleStep = (stepId: string) => {
    setSteps((current) => current.map((s) => s.id === stepId ? { ...s, completed: !s.completed, completedBy: !s.completed ? 'sandbox-user' : undefined, completedAt: !s.completed ? new Date().toISOString() : undefined } : s));
  };

  const applyStepToDevice = (step: SwitchingStep) => {
    changeDevice(step.deviceId, step.targetState);
  };

  return (
    <main>
      <header className="hero">
        <div>
          <p className="eyebrow">Municipal power sandbox</p>
          <h1>Circuit Status Grid Planner</h1>
          <p className="lede">Track open/closed points, draft switching procedures, review abnormal configurations, and simulate load-transfer outcomes before the field work begins.</p>
        </div>
        <div className="hero-card">
          <ShieldCheck size={34} />
          <strong>Safety note</strong>
          <span>Planning and tracking aid only. It does not replace approved switching orders, SCADA, field verification, or utility clearance rules.</span>
        </div>
      </header>

      <section className="metrics">
        <Metric label="Circuits" value={seedCircuits.length} icon={<GitBranch />} />
        <Metric label="Devices" value={devices.length} icon={<Map />} />
        <Metric label="Abnormal points" value={abnormal.length} icon={<AlertTriangle />} />
        <Metric label="Revision records" value={revisions.length} icon={<History />} />
      </section>

      <section className="panel two-col">
        <div>
          <h2>Sandbox load scenario</h2>
          <p>Adjust customer load to test switching outcomes. This model uses synthetic feeders and public-data-informed assumptions.</p>
          <label className="slider-label">Load multiplier: {loadMultiplier.toFixed(2)}x</label>
          <input type="range" min="0.6" max="1.6" step="0.05" value={loadMultiplier} onChange={(e) => setLoadMultiplier(Number(e.target.value))} />
          <div className="warning-box">
            {result.warnings.slice(0, 7).map((w) => <p key={w}>⚠ {w}</p>)}
            {result.warnings.length === 0 && <p>No warnings in current simulation.</p>}
          </div>
        </div>
        <GridMap devices={devices} energized={result.energizedNodeIds} />
      </section>

      <section className="panel">
        <h2>Device status board</h2>
        <table>
          <thead><tr><th>Device</th><th>Circuit</th><th>Type</th><th>Normal</th><th>Current</th><th>Action</th></tr></thead>
          <tbody>
            {devices.map((d) => (
              <tr key={d.id} className={d.normalState !== d.currentState ? 'abnormal' : ''}>
                <td><strong>{d.id}</strong><br /><span>{d.label}</span></td>
                <td>{d.circuitId}</td><td>{d.type}</td><td>{d.normalState}</td><td>{d.currentState}</td>
                <td>
                  <select value={d.currentState} onChange={(e) => changeDevice(d.id, e.target.value as Device['currentState'])}>
                    {['OPEN','CLOSED','TAGGED_OPEN','TAGGED_CLOSED','GROUNDED','UNKNOWN','PENDING'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel two-col">
        <div>
          <h2>Draft switching template</h2>
          <h3>{orders[0].id}: {orders[0].title}</h3>
          <p>Status: <strong>{orders[0].status}</strong> · Revision {orders[0].revision}</p>
          {steps.map((s) => <div key={s.id} className="step">
            <input type="checkbox" checked={s.completed} onChange={() => toggleStep(s.id)} />
            <div><strong>Step {s.stepNo}: {s.action} {s.deviceId}</strong><br /><span>{s.instruction}</span></div>
            <button onClick={() => applyStepToDevice(s)}><PlayCircle size={16} /> Apply</button>
          </div>)}
        </div>
        <div>
          <h2>Circuit loading</h2>
          <div className="load-list">
            {Object.entries(result.circuitLoads).map(([id, l]) => <div key={id} className="load-row">
              <span>{id}</span><progress max="120" value={Math.min(120, l.percentLoaded)}></progress><strong>{l.percentLoaded}%</strong>
            </div>)}
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Revision tracking</h2>
        <table>
          <thead><tr><th>Revision</th><th>Record</th><th>Changed</th><th>By</th><th>Summary</th></tr></thead>
          <tbody>{revisions.map((r) => <tr key={r.id}><td>{r.revision}</td><td>{r.recordType} / {r.recordId}</td><td>{new Date(r.changedAt).toLocaleString()}</td><td>{r.changedBy}</td><td>{r.changeSummary}</td></tr>)}</tbody>
        </table>
      </section>
    </main>
  );
}

function Metric({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return <div className="metric">{icon}<span>{label}</span><strong>{value}</strong></div>;
}

function GridMap({ devices, energized }: { devices: Device[]; energized: string[] }) {
  const energizedSet = new Set(energized);
  return <div className="map-card">
    <h2>One-line / grid proxy</h2>
    <svg viewBox="0 0 100 100" role="img" aria-label="Synthetic grid map">
      {devices.map((d) => {
        const from = nodes.find((n) => n.id === d.fromNodeId)!;
        const to = nodes.find((n) => n.id === d.toNodeId)!;
        const active = d.currentState === 'CLOSED' || d.currentState === 'TAGGED_CLOSED';
        return <line key={d.id} x1={from.x} y1={from.y} x2={to.x} y2={to.y} className={active ? 'line-on' : 'line-off'} />;
      })}
      {nodes.map((n) => <g key={n.id}><circle cx={n.x} cy={n.y} r={n.type === 'SOURCE' ? 2.8 : 2} className={energizedSet.has(n.id) ? 'node-on' : 'node-off'} /><text x={n.x + 2} y={n.y - 1}>{n.id.replace('LOAD-','L')}</text></g>)}
    </svg>
  </div>;
}

createRoot(document.getElementById('root')!).render(<App />);
