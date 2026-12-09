import React from 'react';
import { Layers } from 'lucide-react';
import type {
  DebugStep,
  DsaLesson,
  HeapObject,
  SerializedValue,
  VariableBinding,
} from '../types/dsa';

export type View3DMode = 'iso' | 'deep' | 'flat';

interface DsaVisualizerProps {
  lesson: DsaLesson;
  step: DebugStep | null;
  prevStep?: DebugStep | null;
  changedVars?: Set<string>;
  view3D?: View3DMode;
}

const POINTER_COLORS = [
  'bg-blue-600 text-white border-blue-300',
  'bg-amber-500 text-slate-950 border-amber-200',
  'bg-emerald-600 text-white border-emerald-300',
  'bg-violet-600 text-white border-violet-300',
  'bg-rose-600 text-white border-rose-300',
];

function getSceneTransform(view3D: View3DMode): React.CSSProperties {
  if (view3D === 'deep') {
    return { transform: 'rotateX(20deg) rotateY(-8deg)' };
  }
  if (view3D === 'iso') {
    return { transform: 'rotateX(10deg) rotateY(-3deg)' };
  }
  return { transform: 'none' };
}

function resolveValue(
  val: SerializedValue | undefined,
  heap: Record<number, HeapObject>
): SerializedValue | undefined {
  if (!val) return undefined;
  if (val.kind === 'ref' && val.id !== undefined) {
    const h = heap[val.id];
    if (!h) return val;
    return {
      kind: h.kind as SerializedValue['kind'],
      type: h.className ?? h.kind,
      repr: h.repr,
      id: h.id,
      items: h.items,
      entries: h.entries,
      className: h.className,
      attrs: h.attrs,
    };
  }
  return val;
}

function getIntPointers(
  locals: Record<string, VariableBinding>,
  pointerNames: string[] = []
): Array<{ name: string; index: number; colorClass: string }> {
  const result: Array<{ name: string; index: number; colorClass: string }> = [];
  const candidates =
    pointerNames.length > 0 ? pointerNames : ['i', 'j', 'l', 'r', 'left', 'right', 'mid', 'idx', 'freq'];
  candidates.forEach((name, idx) => {
    const b = locals[name];
    if (b && b.value.kind === 'primitive' && typeof b.value.value === 'number') {
      result.push({
        name,
        index: b.value.value,
        colorClass: POINTER_COLORS[idx % POINTER_COLORS.length],
      });
    }
  });
  return result;
}

function findSequenceVariables(
  locals: Record<string, VariableBinding>,
  preferred: string[] = []
): Array<{ name: string; items: SerializedValue[]; type: string }> {
  const out: Array<{ name: string; items: SerializedValue[]; type: string }> = [];
  const seen = new Set<string>();
  const orderedKeys = [
    ...preferred.filter((k) => k in locals),
    ...Object.keys(locals).filter((k) => !preferred.includes(k)),
  ];

  for (const key of orderedKeys) {
    if (seen.has(key)) continue;
    seen.add(key);
    const b = locals[key];
    if (!b) continue;
    if (
      (b.value.kind === 'list' || b.value.kind === 'tuple' || b.value.kind === 'deque') &&
      b.value.items
    ) {
      out.push({ name: key, items: b.value.items, type: b.type });
    } else if (
      b.value.kind === 'primitive' &&
      b.type === 'str' &&
      typeof b.value.value === 'string' &&
      b.value.value.length <= 36
    ) {
      out.push({
        name: key,
        items: b.value.value.split('').map((ch) => ({
          kind: 'primitive',
          type: 'str',
          repr: `'${ch}'`,
          value: ch,
        })),
        type: 'str',
      });
    }
  }
  return out;
}

const Svg3DDefs: React.FC = () => (
  <defs>
    <radialGradient id="orb-default" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
      <stop offset="45%" stopColor="#94a3b8" stopOpacity="0.95" />
      <stop offset="100%" stopColor="#334155" stopOpacity="1" />
    </radialGradient>
    <radialGradient id="orb-accent" cx="35%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#bae6fd" />
      <stop offset="45%" stopColor="#0284c7" />
      <stop offset="100%" stopColor="#1e3a8a" />
    </radialGradient>
    <radialGradient id="orb-warn" cx="35%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#fef3c7" />
      <stop offset="45%" stopColor="#f59e0b" />
      <stop offset="100%" stopColor="#92400e" />
    </radialGradient>
    <radialGradient id="orb-success" cx="35%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#d1fae5" />
      <stop offset="45%" stopColor="#10b981" />
      <stop offset="100%" stopColor="#065f46" />
    </radialGradient>
    <pattern id="iso-stripe-idle" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="6" height="6" fill="#e2e8f0" />
      <line x1="0" y1="0" x2="0" y2="6" stroke="#ea580c" strokeOpacity="0.55" strokeWidth="2.4" />
    </pattern>
    <pattern id="iso-stripe-active" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="6" height="6" fill="#fdba74" />
      <line x1="0" y1="0" x2="0" y2="6" stroke="#c2410c" strokeOpacity="0.85" strokeWidth="2.5" />
    </pattern>
    <pattern id="iso-stripe-success" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="6" height="6" fill="#a7f3d0" />
      <line x1="0" y1="0" x2="0" y2="6" stroke="#047857" strokeOpacity="0.85" strokeWidth="2.5" />
    </pattern>
    <filter id="shadow-3d" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="2" dy="6" stdDeviation="3.5" floodColor="#0f172a" floodOpacity="0.35" />
    </filter>
  </defs>
);

const IsoCubeNode: React.FC<{
  x: number;
  y: number;
  val: string;
  tone?: 'idle' | 'active' | 'success';
  callout?: string;
}> = ({ x, y, val, tone = 'idle', callout }) => {
  const rx = 22;
  const ry = 10;
  const h = 24;

  const topFill =
    tone === 'active' ? '#ea580c' : tone === 'success' ? '#10b981' : '#f8fafc';
  const leftFill =
    tone === 'active' ? '#fff7ed' : tone === 'success' ? '#ecfdf5' : '#f1f5f9';
  const rightFill =
    tone === 'active'
      ? 'url(#iso-stripe-active)'
      : tone === 'success'
        ? 'url(#iso-stripe-success)'
        : 'url(#iso-stripe-idle)';
  const strokeCol =
    tone === 'active' ? '#fb923c' : tone === 'success' ? '#34d399' : '#64748b';
  const displayVal = val.length > 5 ? `${val.slice(0, 4)}…` : val;

  return (
    <g filter="url(#shadow-3d)">
      {callout && (
        <g>
          <line
            x1={x}
            y1={y - ry - 4}
            x2={x}
            y2={y - ry - 26}
            stroke="#ea580c"
            strokeWidth={2}
          />
          <rect
            x={x - Math.max(42, callout.length * 4 + 14)}
            y={y - ry - 48}
            width={Math.max(84, callout.length * 8 + 28)}
            height={22}
            rx={6}
            fill="#ea580c"
          />
          <text
            x={x}
            y={y - ry - 33}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="11"
            fontFamily="Inter, system-ui, sans-serif"
            fontWeight="700"
          >
            {callout}
          </text>
        </g>
      )}
      {/* Top diamond face */}
      <polygon
        points={`${x},${y - ry} ${x + rx},${y} ${x},${y + ry} ${x - rx},${y}`}
        fill={topFill}
        stroke={strokeCol}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {/* Left front face (value label) */}
      <polygon
        points={`${x - rx},${y} ${x},${y + ry} ${x},${y + ry + h} ${x - rx},${y + h}`}
        fill={leftFill}
        stroke={strokeCol}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {/* Right side face (striped 3D depth) */}
      <polygon
        points={`${x},${y + ry} ${x + rx},${y} ${x + rx},${y + h} ${x},${y + ry + h}`}
        fill={rightFill}
        stroke={strokeCol}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <text
        x={x - rx / 2}
        y={y + ry / 2 + h / 2 + 4}
        textAnchor="middle"
        fill="#0f172a"
        fontSize={displayVal.length > 3 ? '10' : '13'}
        fontFamily="JetBrains Mono, monospace"
        fontWeight="800"
      >
        {displayVal}
      </text>
    </g>
  );
};

const ArrayVisualizer: React.FC<{
  step: DebugStep;
  prevStep?: DebugStep | null;
  lesson: DsaLesson;
  view3D: View3DMode;
}> = ({ step, prevStep, lesson, view3D }) => {
  const seqs = findSequenceVariables(step.locals, lesson.interactiveDebug.primaryVars);
  const prevSeqs = prevStep
    ? findSequenceVariables(prevStep.locals, lesson.interactiveDebug.primaryVars)
    : [];
  const pointers = getIntPointers(step.locals, lesson.interactiveDebug.pointerNames);

  if (seqs.length === 0) {
    return (
      <div className="ui-text-muted flex h-full items-center justify-center py-4 text-sm">
        Executing setup lines — 3D array cubes will appear once initialized.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {seqs.slice(0, 3).map((seq, seqIdx) => {
        const showPointers =
          seqIdx === 0 ||
          seq.name === 'nums' ||
          seq.name === 'chars' ||
          seq.name === 'dp' ||
          seq.name === 'ordered';
        const prevSeq = prevSeqs.find((p) => p.name === seq.name);
        return (
          <div
            key={seq.name}
            className="stage-3d grid-floor-3d ui-elevated ui-border overflow-x-auto rounded-xl border p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="font-mono text-sm font-bold"
                  style={{ color: 'var(--accent-text)' }}
                >
                  {seq.name}
                </span>
                <span className="ui-surface ui-border ui-text-muted rounded border px-2 py-0.5 font-mono text-xs">
                  {seq.type} (len={seq.items.length})
                </span>
              </div>
              {showPointers && pointers.length > 0 && (
                <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                  {pointers.map((p) => (
                    <span
                      key={p.name}
                      className={`rounded border px-2 py-0.5 font-bold ${p.colorClass}`}
                    >
                      {p.name}={p.index}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div
              className="scene-3d flex flex-wrap gap-3 pb-3 pt-2"
              style={getSceneTransform(view3D)}
            >
              {seq.items.length === 0 && (
                <span className="ui-text-muted font-mono text-xs italic">[] (empty)</span>
              )}
              {seq.items.map((item, idx) => {
                const activePtrs = showPointers
                  ? pointers.filter((p) => p.index === idx)
                  : [];
                const isHighlighted = activePtrs.length > 0;
                const prevItem = prevSeq?.items[idx];
                const didChange =
                  prevSeq !== undefined && (prevItem === undefined || prevItem.repr !== item.repr);

                return (
                  <div key={idx} className="flex flex-col items-center">
                    {/* Floating Pointer Callout Pin */}
                    <div className="mb-1.5 flex min-h-[28px] flex-col items-center justify-end">
                      {activePtrs.length > 0 && (
                        <>
                          <div className="flex flex-wrap justify-center gap-1">
                            {activePtrs.map((p) => (
                              <span
                                key={p.name}
                                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold shadow ${p.colorClass}`}
                              >
                                {p.name}
                              </span>
                            ))}
                          </div>
                          <div
                            className="h-2.5 w-0.5"
                            style={{ backgroundColor: 'var(--accent)' }}
                          />
                        </>
                      )}
                    </div>

                    {/* 3D Extruded Cube */}
                    <div
                      className={`cube-3d flex min-w-[54px] flex-col items-center justify-center rounded-xl border-2 px-3.5 py-2.5 font-mono ${isHighlighted
                          ? 'cube-3d-lifted'
                          : didChange
                            ? 'cube-3d-changed'
                            : ''
                        }`}
                      style={
                        isHighlighted
                          ? {
                            backgroundColor: 'var(--accent-soft)',
                            borderColor: 'var(--accent)',
                            color: 'var(--text-primary)',
                          }
                          : didChange
                            ? {
                              backgroundColor: 'var(--success-soft)',
                              borderColor: 'var(--success)',
                              color: 'var(--text-primary)',
                            }
                            : {
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-strong)',
                              color: 'var(--text-primary)',
                            }
                      }
                    >
                      {didChange && (
                        <span
                          className="mb-0.5 rounded px-1 text-[9px] font-bold uppercase text-white"
                          style={{ backgroundColor: 'var(--success)' }}
                        >
                          upd
                        </span>
                      )}
                      <span className="text-sm font-bold">
                        {item.kind === 'primitive' && item.type === 'str'
                          ? String(item.value)
                          : item.repr}
                      </span>
                    </div>

                    {/* Index label */}
                    <span className="ui-text-muted mt-2 font-mono text-xs font-semibold">
                      [{idx}]
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const DictSetVisualizer: React.FC<{
  step: DebugStep;
  prevStep?: DebugStep | null;
  lesson: DsaLesson;
  view3D: View3DMode;
}> = ({ step, prevStep, lesson, view3D }) => {
  const dictVars = Object.values(step.locals).filter(
    (b) => b.value.kind === 'dict' || b.value.kind === 'counter' || b.value.kind === 'set'
  );

  return (
    <div className="space-y-4">
      {dictVars.map((b) => {
        const prevBinding = prevStep?.locals[b.name];
        const prevEntriesMap = new Map(
          (prevBinding?.value.entries ?? []).map((e) => [e.key, e.value.repr])
        );
        const prevSetItems = new Set(
          (prevBinding?.value.items ?? []).map((it) => it.repr)
        );

        return (
          <div
            key={b.name}
            className="stage-3d grid-floor-3d ui-elevated ui-border rounded-xl border p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-sm font-bold" style={{ color: 'var(--warn-text)' }}>
                {b.name}
              </span>
              <span className="ui-surface ui-border ui-text-muted rounded border px-2 py-0.5 font-mono text-xs">
                {b.type}
              </span>
            </div>

            <div className="scene-3d" style={getSceneTransform(view3D)}>
              {b.value.kind === 'set' ? (
                <div className="flex flex-wrap gap-2.5 pb-2">
                  {(b.value.items ?? []).length === 0 ? (
                    <span className="ui-text-muted font-mono text-xs italic">set()</span>
                  ) : (
                    b.value.items?.map((item, i) => {
                      const isNew = prevBinding !== undefined && !prevSetItems.has(item.repr);
                      return (
                        <span
                          key={i}
                          className={`cube-3d rounded-xl border-2 px-3 py-1.5 font-mono text-xs font-bold ${isNew ? 'cube-3d-changed' : ''
                            }`}
                          style={{
                            backgroundColor: 'var(--success-soft)',
                            borderColor: 'var(--success)',
                            color: 'var(--success-text)',
                          }}
                        >
                          {isNew && '★ '}
                          {item.repr}
                        </span>
                      );
                    })
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 pb-2 sm:grid-cols-2 lg:grid-cols-3">
                  {(b.value.entries ?? []).length === 0 ? (
                    <span className="ui-text-muted font-mono text-xs italic">{'{}'} (empty)</span>
                  ) : (
                    b.value.entries?.map((entry, i) => {
                      const prevVal = prevEntriesMap.get(entry.key);
                      const isChanged =
                        prevBinding !== undefined && prevVal !== entry.value.repr;
                      return (
                        <div
                          key={i}
                          className={`cube-3d flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 font-mono text-xs ${isChanged ? 'cube-3d-changed' : ''
                            }`}
                          style={
                            isChanged
                              ? {
                                backgroundColor: 'var(--success-soft)',
                                borderColor: 'var(--success)',
                              }
                              : {
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-strong)',
                              }
                          }
                        >
                          <span
                            className="truncate font-bold"
                            style={{ color: 'var(--accent-text)' }}
                          >
                            {entry.key}
                          </span>
                          <span className="ui-text-muted">→</span>
                          <span
                            className="truncate font-bold"
                            style={{ color: 'var(--success-text)' }}
                          >
                            {entry.value.repr}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
      <ArrayVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />
    </div>
  );
};

const StackQueueVisualizer: React.FC<{
  step: DebugStep;
  prevStep?: DebugStep | null;
  lesson: DsaLesson;
  view3D: View3DMode;
}> = ({ step, prevStep, lesson, view3D }) => {
  const stackOrDeque = Object.values(step.locals).filter(
    (b) =>
      b.name === 'stack' || b.name === 'dq' || b.name === 'queue' || b.value.kind === 'deque'
  );

  return (
    <div className="space-y-4">
      {stackOrDeque.map((b) => {
        const items = b.value.items ?? [];
        const prevLen = prevStep?.locals[b.name]?.value.items?.length ?? items.length;
        const isDeque = b.value.kind === 'deque' || b.name === 'dq' || b.name === 'queue';
        return (
          <div
            key={b.name}
            className="stage-3d grid-floor-3d ui-elevated ui-border rounded-xl border p-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="font-mono text-sm font-bold"
                  style={{ color: 'var(--purple-text)' }}
                >
                  {b.name}
                </span>
                <span className="ui-surface ui-border ui-text-muted rounded border px-2 py-0.5 font-mono text-xs">
                  {isDeque ? '3D FIFO Deque' : '3D LIFO Stack'} (size={items.length})
                </span>
                {items.length > prevLen && (
                  <span
                    className="rounded px-2 py-0.5 text-[11px] font-bold text-white"
                    style={{ backgroundColor: 'var(--success)' }}
                  >
                    + PUSHED
                  </span>
                )}
                {items.length < prevLen && (
                  <span
                    className="rounded px-2 py-0.5 text-[11px] font-bold text-white"
                    style={{ backgroundColor: 'var(--warn)' }}
                  >
                    - POPPED
                  </span>
                )}
              </div>
              <div className="flex gap-2 font-mono text-xs font-semibold">
                {isDeque ? (
                  <>
                    <span style={{ color: 'var(--success-text)' }}>← popleft()</span>
                    <span style={{ color: 'var(--accent-text)' }}>append() →</span>
                  </>
                ) : (
                  <span style={{ color: 'var(--accent-text)' }}>append() / pop() at TOP</span>
                )}
              </div>
            </div>

            <div className="scene-3d" style={getSceneTransform(view3D)}>
              {isDeque ? (
                <div className="ui-surface ui-border flex min-h-[72px] items-center gap-2.5 overflow-x-auto rounded-xl border-2 border-dashed p-3">
                  {items.length === 0 ? (
                    <span className="ui-text-muted font-mono text-xs italic">empty</span>
                  ) : (
                    items.map((item, idx) => {
                      const isFront = idx === 0;
                      const isRear = idx === items.length - 1;
                      return (
                        <div
                          key={idx}
                          className={`cube-3d flex min-w-[54px] flex-col items-center rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold ${isRear ? 'cube-3d-lifted' : ''
                            }`}
                          style={
                            isRear
                              ? {
                                backgroundColor: 'var(--accent-soft)',
                                borderColor: 'var(--accent)',
                                color: 'var(--accent-text)',
                              }
                              : isFront
                                ? {
                                  backgroundColor: 'var(--success-soft)',
                                  borderColor: 'var(--success)',
                                  color: 'var(--success-text)',
                                }
                                : {
                                  backgroundColor: 'var(--bg-elevated)',
                                  borderColor: 'var(--border-strong)',
                                  color: 'var(--text-primary)',
                                }
                          }
                        >
                          <span className="text-sm">{item.repr}</span>
                          {(isFront || isRear) && (
                            <span className="ui-text-muted mt-0.5 text-[10px] uppercase">
                              {isFront && isRear ? 'front/rear' : isFront ? 'front' : 'rear'}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                /* Vertical 3D Stack Tower */
                <div className="ui-surface ui-border mx-auto flex min-h-[110px] max-w-xs flex-col-reverse items-center gap-2 rounded-b-2xl border-2 border-t-0 p-3">
                  {items.length === 0 ? (
                    <span className="ui-text-muted my-auto font-mono text-xs italic">
                      empty stack
                    </span>
                  ) : (
                    items.map((item, idx) => {
                      const isTop = idx === items.length - 1;
                      return (
                        <div
                          key={idx}
                          className={`cube-3d flex w-full items-center justify-between rounded-xl border-2 px-4 py-2 font-mono text-sm font-bold ${isTop ? 'cube-3d-lifted' : ''
                            }`}
                          style={
                            isTop
                              ? {
                                backgroundColor: 'var(--accent-soft)',
                                borderColor: 'var(--accent)',
                                color: 'var(--accent-text)',
                              }
                              : {
                                backgroundColor: 'var(--bg-elevated)',
                                borderColor: 'var(--border-strong)',
                                color: 'var(--text-primary)',
                              }
                          }
                        >
                          <span className="ui-text-muted text-xs">#{idx}</span>
                          <span>{item.repr}</span>
                          <span className="text-[10px] uppercase">
                            {isTop ? 'TOP ◀' : ''}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
      <ArrayVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />
    </div>
  );
};

const LinkedListVisualizer: React.FC<{ step: DebugStep; view3D: View3DMode }> = ({
  step,
  view3D,
}) => {
  const nodeObjects = Object.values(step.heapObjects).filter(
    (obj) => obj.kind === 'object' && obj.attrs && 'val' in obj.attrs && 'next' in obj.attrs
  );

  const ptrMap = new Map<number, string[]>();
  const nonePtrs: string[] = [];
  for (const b of Object.values(step.locals)) {
    if (b.refId !== undefined && step.heapObjects[b.refId]) {
      const arr = ptrMap.get(b.refId) ?? [];
      arr.push(b.name);
      ptrMap.set(b.refId, arr);
    } else if (b.value.kind === 'primitive' && b.value.value === null) {
      nonePtrs.push(b.name);
    }
  }

  if (nodeObjects.length === 0) {
    return (
      <div className="ui-text-muted flex h-full items-center justify-center py-4 text-sm">
        Step forward to instantiate 3D `ListNode` blocks and inspect `.next` links.
      </div>
    );
  }

  const orderedIds: number[] = [];
  const visited = new Set<number>();
  const seeds = ['head', 'new_head', 'prev', 'curr', 'nxt']
    .map((n) => step.locals[n]?.refId)
    .filter((id): id is number => id !== undefined);
  for (const s of [...seeds, ...nodeObjects.map((o) => o.id)]) {
    let cur: number | undefined = s;
    let guard = 0;
    while (cur !== undefined && !visited.has(cur) && guard < 30) {
      guard++;
      const obj: HeapObject | undefined = step.heapObjects[cur];
      if (!obj || !obj.attrs) break;
      visited.add(cur);
      orderedIds.push(cur);
      const nxtAttr: SerializedValue | undefined = obj.attrs.next;
      cur =
        nxtAttr && (nxtAttr.kind === 'ref' || nxtAttr.kind === 'object') ? nxtAttr.id : undefined;
    }
  }

  return (
    <div className="stage-3d grid-floor-3d ui-elevated ui-border rounded-xl border p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold" style={{ color: 'var(--accent-text)' }}>
          3D Heap Objects (`ListNode` Pointer Graph)
        </span>
        {nonePtrs.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs">
            <span className="ui-text-muted">Pointing to None:</span>
            {nonePtrs.map((np) => (
              <span
                key={np}
                className="ui-surface ui-border ui-text rounded border px-2 py-0.5 font-mono text-[11px] font-semibold"
              >
                {np}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="scene-3d flex flex-wrap items-center gap-4 pb-3" style={getSceneTransform(view3D)}>
        {orderedIds.map((id) => {
          const node = step.heapObjects[id];
          const valStr = node?.attrs?.val?.repr ?? '?';
          const nxt = node?.attrs?.next;
          const nxtId = nxt && (nxt.kind === 'ref' || nxt.kind === 'object') ? nxt.id : undefined;
          const nxtNode = nxtId !== undefined ? step.heapObjects[nxtId] : undefined;
          const ptrs = ptrMap.get(id) ?? [];

          return (
            <div key={id} className="flex flex-col items-center">
              <div className="mb-1.5 flex min-h-[24px] flex-wrap justify-center gap-1">
                {ptrs.map((pName, idx) => (
                  <span
                    key={pName}
                    className={`rounded border px-2 py-0.5 font-mono text-[11px] font-bold shadow ${POINTER_COLORS[idx % POINTER_COLORS.length]
                      }`}
                  >
                    {pName}
                  </span>
                ))}
              </div>
              <div
                className={`cube-3d flex overflow-hidden rounded-xl border-2 ${ptrs.length > 0 ? 'cube-3d-lifted' : ''
                  }`}
                style={
                  ptrs.length > 0
                    ? {
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent)',
                    }
                    : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                    }
                }
              >
                <div className="flex min-w-[52px] flex-col items-center justify-center px-3 py-2.5">
                  <span className="ui-text font-mono text-base font-bold">{valStr}</span>
                  <span className="ui-text-muted font-mono text-[10px]">
                    #{String(id).slice(-4)}
                  </span>
                </div>
                <div className="ui-subtle ui-border ui-text-2 flex items-center border-l px-2.5 font-mono text-xs font-semibold">
                  {nxtNode ? `→ ${nxtNode.attrs?.val?.repr}` : '→ None'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface TreeLayoutNode {
  id: number;
  val: string;
  x: number;
  y: number;
  leftId?: number;
  rightId?: number;
}

const TreeVisualizer: React.FC<{ step: DebugStep; view3D: View3DMode }> = ({ step, view3D }) => {
  const rootId = step.locals['root']?.refId;
  const activeNodeId = step.locals['node']?.refId ?? step.locals['cur']?.refId;

  if (rootId === undefined || !step.heapObjects[rootId]) {
    return (
      <div className="ui-text-muted flex h-full items-center justify-center py-4 text-sm">
        Step forward until `root` (`TreeNode`) is constructed to view the 3D tree.
      </div>
    );
  }

  const nodes: TreeLayoutNode[] = [];
  const edges: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  const posMap = new Map<number, { x: number; y: number }>();

  let xCounter = 0;
  const seen = new Set<number>();

  function assignPositions(id: number | undefined, depth: number) {
    if (id === undefined || seen.has(id) || depth > 6) return;
    const obj = step.heapObjects[id];
    if (!obj || !obj.attrs) return;
    seen.add(id);

    const leftAttr = obj.attrs.left;
    const rightAttr = obj.attrs.right;
    const leftId =
      leftAttr && (leftAttr.kind === 'ref' || leftAttr.kind === 'object') ? leftAttr.id : undefined;
    const rightId =
      rightAttr && (rightAttr.kind === 'ref' || rightAttr.kind === 'object')
        ? rightAttr.id
        : undefined;

    assignPositions(leftId, depth + 1);
    const x = 52 + xCounter * 62;
    const y = 42 + depth * 68;
    xCounter++;
    posMap.set(id, { x, y });
    nodes.push({
      id,
      val: obj.attrs.val?.repr ?? '?',
      x,
      y,
      leftId,
      rightId,
    });
    assignPositions(rightId, depth + 1);
  }

  assignPositions(rootId, 0);

  for (const n of nodes) {
    if (n.leftId !== undefined && posMap.has(n.leftId)) {
      const p = posMap.get(n.leftId)!;
      edges.push({ x1: n.x, y1: n.y, x2: p.x, y2: p.y });
    }
    if (n.rightId !== undefined && posMap.has(n.rightId)) {
      const p = posMap.get(n.rightId)!;
      edges.push({ x1: n.x, y1: n.y, x2: p.x, y2: p.y });
    }
  }

  const width = Math.max(420, xCounter * 74 + 72);
  const maxY = Math.max(...nodes.map((n) => n.y), 120);
  const height = maxY + 72;

  return (
        <div className="stage-3d grid-floor-3d ui-elevated ui-border overflow-x-auto rounded-xl border p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold" style={{ color: 'var(--accent-text)' }}>
              3D Isometric Binary Tree (`TreeNode`)
            </span>
            <div className="ui-text-2 flex gap-3 font-mono text-xs font-semibold">
              {step.locals['low'] && <span>low={step.locals['low'].repr}</span>}
              {step.locals['high'] && <span>high={step.locals['high'].repr}</span>}
            </div>
          </div>
          <div className="scene-3d" style={getSceneTransform(view3D)}>
            <svg width={width} height={height} className="mx-auto block">
              <Svg3DDefs />
              {edges.map((e, i) => (
                <line
                  key={i}
                  x1={e.x1}
                  y1={e.y1 + 16}
                  x2={e.x2}
                  y2={e.y2 + 6}
                  stroke="var(--svg-edge)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              ))}
              {nodes.map((n) => {
                const isActive = n.id === activeNodeId;
                return (
              <IsoCubeNode
                key={n.id}
                x={n.x}
                y={n.y + 24}
                val={n.val}
                tone={isActive ? 'active' : 'idle'}
                callout={isActive ? 'current' : undefined}
              />
                );
              })}
            </svg>
          </div>
        </div>
        );
};

        const HeapVisualizer: React.FC<{
  step: DebugStep;
        prevStep?: DebugStep | null;
        lesson: DsaLesson;
        view3D: View3DMode;
}> = ({step, prevStep, lesson, view3D}) => {
  const heapVar =
        step.locals['heap'] ??
        step.locals['min_heap'] ??
        step.locals['max_heap'] ??
        step.locals['h'];
        const items = heapVar?.value.items ?? [];

        const nodes: Array<{ idx: number; val: string; x: number; y: number }> = [];
        const edges: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
        const width = 500;

  items.slice(0, 15).forEach((item, idx) => {
    const level = Math.floor(Math.log2(idx + 1));
        const levelCount = 2 ** level;
        const posInLevel = idx - (levelCount - 1);
        const x = ((posInLevel + 0.5) / levelCount) * width;
        const y = 64 + level * 78;
        nodes.push({idx, val: item.repr, x, y });
    if (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
        const p = nodes[parentIdx];
        if (p) edges.push({x1: p.x, y1: p.y + 18, x2: x, y2: y + 4 });
    }
  });

        const height = Math.max(165, (nodes[nodes.length - 1]?.y ?? 68) + 64);

        return (
        <div className="space-y-4">
                <div className="stage-3d grid-floor-3d ui-elevated ui-border rounded-xl border p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold" style={{ color: 'var(--warn-text)' }}>
                      3D Isometric Binary Heap (`heapq`)
                    </span>
                    <span className="ui-text-2 font-mono text-xs font-semibold">
                      Root heap[0]: {items[0]?.repr ?? 'empty'}
                    </span>
                  </div>
                  {items.length === 0 ? (
                    <div className="ui-text-muted py-6 text-center font-mono text-xs">heap = []</div>
                  ) : (
                    <div className="scene-3d" style={getSceneTransform(view3D)}>
                      <svg width={width} height={height} className="mx-auto block max-w-full">
                        <Svg3DDefs />
                        {edges.map((e, i) => (
                          <line
                            key={i}
                            x1={e.x1}
                            y1={e.y1}
                            x2={e.x2}
                            y2={e.y2}
                            stroke="var(--svg-edge)"
                            strokeWidth={2.5}
                            strokeLinecap="round"
                          />
                        ))}
                        {nodes.map((n) => (
                <IsoCubeNode
                  key={n.idx}
                  x={n.x}
                  y={n.y}
                  val={n.val}
                  tone={n.idx === 0 ? 'active' : 'idle'}
                  callout={n.idx === 0 ? 'root heap[0]' : undefined}
                />
                        ))}
                      </svg>
                    </div>
                  )}
                </div>
                <ArrayVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />
            </div>
            );
};

            const GraphVisualizer: React.FC<{ step: DebugStep; view3D: View3DMode }> = ({step, view3D}) => {
  const adjVar = step.locals['adj'];
            const entries = adjVar?.value.entries ?? [];
            const visitedSet = new Set(
            (step.locals['visited']?.value.items ?? step.locals['vis']?.value.items ?? []).map(
      (i) => i.repr
            )
            );
            const currentNode = step.locals['node']?.repr ?? step.locals['u']?.repr;
            const currentNei = step.locals['nei']?.repr ?? step.locals['v']?.repr;

            const verticesSet = new Set<string>();
              const edgePairs: Array<[string, string]> = [];
              const seenEdge = new Set<string>();

                for (const e of entries) {
                  verticesSet.add(e.key);
                const resolved = resolveValue(e.value, step.heapObjects);
                for (const neighbor of resolved?.items ?? []) {
                  verticesSet.add(neighbor.repr);
                const sig = [e.key, neighbor.repr].sort().join('--');
                if (!seenEdge.has(sig)) {
                  seenEdge.add(sig);
                edgePairs.push([e.key, neighbor.repr]);
      }
    }
  }

                const vertices = Array.from(verticesSet).sort();
                if (vertices.length === 0) {
    return (
                <div className="ui-text-muted flex h-full items-center justify-center py-4 text-sm">
                  Step forward to build `adj` (`defaultdict(list)`) and animate the 3D graph.
                </div>
                );
  }

                const cx = 200;
                const cy = 125;
                const r = 88;
                const pos = new Map<string, {x: number; y: number }>();
  vertices.forEach((v, i) => {
    const angle = (2 * Math.PI * i) / vertices.length - Math.PI / 2;
                pos.set(v, {
                  x: cx + r * Math.cos(angle),
                y: cy + r * Math.sin(angle),
    });
  });

                return (
                <div className="stage-3d grid-floor-3d ui-elevated ui-border rounded-xl border p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold" style={{ color: 'var(--accent-text)' }}>
                      3D Adjacency Graph & BFS State
                    </span>
                    <div className="flex gap-2 text-xs font-semibold">
                      <span
                        className="rounded px-2 py-0.5"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                      >
                        current
                      </span>
                      <span
                        className="rounded px-2 py-0.5"
                        style={{ backgroundColor: 'var(--warn-soft)', color: 'var(--warn-text)' }}
                      >
                        neighbor
                      </span>
                      <span
                        className="rounded px-2 py-0.5"
                        style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success-text)' }}
                      >
                        visited
                      </span>
                    </div>
                  </div>
                  <div className="scene-3d" style={getSceneTransform(view3D)}>
                    <svg width={400} height={250} className="mx-auto block max-w-full">
                      <Svg3DDefs />
                      {edgePairs.map(([u, v], i) => {
                        const p1 = pos.get(u)!;
                        const p2 = pos.get(v)!;
                        const isActiveEdge =
                          (u === currentNode && v === currentNei) || (v === currentNode && u === currentNei);
                        return (
                          <line
                            key={i}
                            x1={p1.x}
                            y1={p1.y}
                            x2={p2.x}
                            y2={p2.y}
                            stroke={isActiveEdge ? '#f59e0b' : 'var(--svg-edge)'}
                            strokeWidth={isActiveEdge ? 4.5 : 2.5}
                            strokeLinecap="round"
                          />
                        );
                      })}
                      {vertices.map((v) => {
                        const p = pos.get(v)!;
                        const isCurr = v === currentNode;
                        const isNei = v === currentNei;
                        const isVis = visitedSet.has(v);
                        const fill = isCurr
                          ? 'url(#orb-accent)'
                          : isNei
                            ? 'url(#orb-warn)'
                            : isVis
                              ? 'url(#orb-success)'
                              : 'url(#orb-default)';
                        const textFill = isCurr || isNei || isVis ? '#ffffff' : '#0f172a';
                        return (
                          <g key={v} filter="url(#shadow-3d)">
                            {isCurr && (
                              <circle
                                cx={p.x}
                                cy={p.y}
                                r={28}
                                fill="none"
                                stroke="#38bdf8"
                                strokeWidth={3}
                                strokeDasharray="4 3"
                              />
                            )}
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={22}
                              fill={fill}
                              stroke={isCurr ? '#38bdf8' : isNei ? '#fbbf24' : 'var(--svg-node-border)'}
                              strokeWidth={2}
                            />
                            <text
                              x={p.x}
                              y={p.y + 5}
                              textAnchor="middle"
                              fill={textFill}
                              fontSize="13"
                              fontFamily="JetBrains Mono, monospace"
                              fontWeight="800"
                            >
                              {v}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
                );
};

                const RecursionVisualizer: React.FC<{
  step: DebugStep;
                prevStep?: DebugStep | null;
                lesson: DsaLesson;
                view3D: View3DMode;
}> = ({step, prevStep, lesson, view3D}) => {
  const pathVar = step.locals['path'];
                const resVar = step.locals['res'];

                return (
                <div className="space-y-4">
                  <div className="stage-3d grid-floor-3d ui-elevated ui-border rounded-xl border p-4">
                    <div className="mb-3 flex items-center justify-between text-xs">
                      <span className="font-bold" style={{ color: 'var(--purple-text)' }}>
                        3D Cascading Recursion Stack
                      </span>
                      <span
                        className="rounded-md border px-2.5 py-0.5 font-mono text-xs font-bold"
                        style={{
                          backgroundColor: 'var(--purple-soft)',
                          borderColor: 'var(--purple-border)',
                          color: 'var(--purple-text)',
                        }}
                      >
                        Depth: {step.recursionDepth}
                      </span>
                    </div>

                    <div className="scene-3d space-y-2.5 pb-2" style={getSceneTransform(view3D)}>
                      {step.callStack.map((frame, i) => {
                        const isTop = i === step.callStack.length - 1;
                        const localSummary = Object.entries(frame.locals)
                          .filter(([k]) => !['res', 'path', 'nums'].includes(k))
                          .map(([k, v]) => `${k}=${v.repr}`)
                          .join(', ');
                        return (
                          <div
                            key={frame.frameId}
                            style={{
                              marginLeft: `${Math.min(frame.depth, 6) * 18}px`,
                              backgroundColor: isTop ? 'var(--purple-soft)' : 'var(--bg-surface)',
                              borderColor: isTop ? 'var(--accent)' : 'var(--border-strong)',
                            }}
                            className={`cube-3d flex items-center justify-between rounded-xl border-2 px-3.5 py-2 font-mono text-xs ${isTop ? 'cube-3d-lifted' : ''
                              }`}
                          >
                            <span className="font-bold" style={{ color: 'var(--accent-text)' }}>
                              Depth {frame.depth}: {frame.funcName}({localSummary})
                            </span>
                            <span className="ui-text-muted font-semibold">line {frame.line}</span>
                          </div>
                        );
                      })}
                    </div>

                    {(pathVar || resVar) && (
                      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {pathVar && (
                          <div
                            className="cube-3d rounded-xl border-2 p-3 font-mono text-xs"
                            style={{
                              backgroundColor: 'var(--warn-soft)',
                              borderColor: 'var(--warn-border)',
                              color: 'var(--warn-text)',
                            }}
                          >
                            <div className="text-[11px] font-bold uppercase">Current path</div>
                            <div className="mt-1 text-sm font-bold">{pathVar.repr}</div>
                          </div>
                        )}
                        {resVar && (
                          <div
                            className="cube-3d rounded-xl border-2 p-3 font-mono text-xs"
                            style={{
                              backgroundColor: 'var(--success-soft)',
                              borderColor: 'var(--success-border)',
                              color: 'var(--success-text)',
                            }}
                          >
                            <div className="text-[11px] font-bold uppercase">Collected results (res)</div>
                            <div className="mt-1 break-all text-sm font-bold">{resVar.repr}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <ArrayVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />
                </div>
                );
};

                const BitsVisualizer: React.FC<{
  step: DebugStep;
                prevStep?: DebugStep | null;
                lesson: DsaLesson;
                view3D: View3DMode;
}> = ({step, prevStep, lesson, view3D}) => {
  const intVars = Object.values(step.locals).filter(
    (b) =>
                b.value.kind === 'primitive' &&
                b.type === 'int' &&
                typeof b.value.value === 'number' &&
                b.name !== 'idx'
                );

  const to8Bits = (n: number) => {
    const unsigned = n & 0xff;
                return unsigned.toString(2).padStart(8, '0').split('');
  };

                return (
                <div className="space-y-4">
                  <div className="stage-3d grid-floor-3d ui-elevated ui-border rounded-xl border p-4">
                    <div className="mb-3 text-xs font-bold" style={{ color: 'var(--accent-text)' }}>
                      3D 8-Bit Binary Flip-Cubes (Bit Weights: 128 → 1)
                    </div>
                    {intVars.length === 0 ? (
                      <span className="ui-text-muted font-mono text-xs">No integer registers yet.</span>
                    ) : (
                      <div className="scene-3d space-y-3" style={getSceneTransform(view3D)}>
                        {intVars.map((b) => {
                          const numVal = b.value.value as number;
                          const bits = to8Bits(numVal);
                          const prevNum = prevStep?.locals[b.name]?.value.value;
                          const prevBits = typeof prevNum === 'number' ? to8Bits(prevNum) : null;
                          return (
                            <div
                              key={b.name}
                              className="ui-surface ui-border flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-3"
                            >
                              <div className="flex items-center gap-2 font-mono text-sm">
                                <span className="font-bold" style={{ color: 'var(--warn-text)' }}>
                                  {b.name}
                                </span>
                                <span className="ui-text font-bold">= {numVal}</span>
                              </div>
                              <div className="flex gap-1.5">
                                {bits.map((bit, i) => {
                                  const flipped = prevBits !== null && prevBits[i] !== bit;
                                  const weight = 1 << (7 - i);
                                  return (
                                    <div key={i} className="flex flex-col items-center">
                                      <span
                                        className={`cube-3d flex h-8 w-8 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold ${flipped ? 'cube-3d-changed' : bit === '1' ? 'cube-3d-lifted' : ''
                                          }`}
                                        style={
                                          bit === '1'
                                            ? {
                                              backgroundColor: 'var(--accent-soft)',
                                              borderColor: 'var(--accent)',
                                              color: 'var(--accent-text)',
                                            }
                                            : {
                                              backgroundColor: 'var(--bg-subtle)',
                                              borderColor: 'var(--border-color)',
                                              color: 'var(--text-muted)',
                                            }
                                        }
                                      >
                                        {bit}
                                      </span>
                                      <span className="ui-text-muted mt-1 font-mono text-[9px]">{weight}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <ArrayVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />
                </div>
                );
};

                export const DsaVisualizer: React.FC<DsaVisualizerProps> = ({
                  lesson,
                  step,
                  prevStep = null,
                  view3D = 'iso',
}) => {
  if (!step) {
    return (
                  <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
                    <Layers className="ui-text-muted h-8 w-8 opacity-60" />
                    <p className="ui-text text-sm font-semibold">
                      3D Visual animation synchronized with Python execution
                    </p>
                    <p className="ui-text-muted max-w-sm text-xs leading-relaxed">
                      Click <strong style={{ color: 'var(--warn-text)' }}>Step-by-Step Visual Debug</strong> or{' '}
                      <strong style={{ color: 'var(--warn-text)' }}>Debug</strong> to trace real Python states
                      slowly in 3D.
                    </p>
                  </div>
                  );
  }

                  switch (lesson.interactiveDebug.visualizer) {
    case 'dict-set':
                  return <DictSetVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />;
                  case 'stack-queue':
                  return (
                  <StackQueueVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />
                  );
                  case 'linked-list':
                  return <LinkedListVisualizer step={step} view3D={view3D} />;
                  case 'tree':
                  return <TreeVisualizer step={step} view3D={view3D} />;
                  case 'heap':
                  return <HeapVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />;
                  case 'graph':
                  return <GraphVisualizer step={step} view3D={view3D} />;
                  case 'recursion':
                  return (
                  <RecursionVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />
                  );
                  case 'bits':
                  return <BitsVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />;
                  case 'array':
                  case 'dp-table':
                  default:
                  return <ArrayVisualizer step={step} prevStep={prevStep} lesson={lesson} view3D={view3D} />;
  }
};
