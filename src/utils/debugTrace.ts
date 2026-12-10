import type { DebugStep } from '../types/dsa';

export function computeReferenceRelationships(
  step: DebugStep
): Array<{ label: string; detail: string }> {
  const rels: Array<{ label: string; detail: string }> = [];
  const byRefId = new Map<number, string[]>();

  for (const b of Object.values(step.locals)) {
    if (b.refId !== undefined) {
      const arr = byRefId.get(b.refId) ?? [];
      arr.push(b.name);
      byRefId.set(b.refId, arr);
    }
  }

  for (const [refId, names] of byRefId.entries()) {
    if (names.length > 1) {
      const heapObj = step.heapObjects[refId];
      rels.push({
        label: names.join(' == '),
        detail: `alias same ${heapObj?.className ?? heapObj?.kind ?? 'object'} (${heapObj?.repr ?? ''})`,
      });
    }
  }

  for (const b of Object.values(step.locals)) {
    if (b.refId === undefined) continue;
    const obj = step.heapObjects[b.refId];
    if (!obj || obj.kind !== 'object' || !obj.attrs) continue;
    for (const [attrName, attrVal] of Object.entries(obj.attrs)) {
      if (attrVal.kind === 'ref' || attrVal.kind === 'object') {
        const target = attrVal.id !== undefined ? step.heapObjects[attrVal.id] : undefined;
        rels.push({
          label: `${b.name}.${attrName}`,
          detail: `→ ${target?.repr ?? attrVal.repr}`,
        });
      } else if (
        attrVal.kind === 'primitive' &&
        attrVal.value === null &&
        ['next', 'left', 'right'].includes(attrName)
      ) {
        rels.push({
          label: `${b.name}.${attrName}`,
          detail: '→ None',
        });
      }
    }
  }

  return rels;
}

export function computeStepDiff(step: DebugStep | null, prevStep: DebugStep | null) {
  const changedVars = new Set<string>();
  const newVars = new Set<string>();
  const notes: string[] = [];

  if (!step) return { changedVars, newVars, notes };

  if (step.event === 'call') {
    notes.push(`Entered ${step.funcName}() at depth ${step.recursionDepth}.`);
  } else if (step.event === 'return') {
    notes.push(`Exiting ${step.funcName}() returning ${step.returnValue?.repr ?? 'None'}.`);
  } else if (step.event === 'exception' && step.error) {
    notes.push(`Exception ${step.error.type}: ${step.error.message}`);
  }

  if (
    prevStep &&
    prevStep.funcName === step.funcName &&
    prevStep.recursionDepth === step.recursionDepth
  ) {
    for (const [k, b] of Object.entries(step.locals)) {
      const old = prevStep.locals[k];
      if (!old) {
        newVars.add(k);
        changedVars.add(k);
        notes.push(`Created ${k} = ${b.repr}`);
      } else if (old.repr !== b.repr) {
        changedVars.add(k);
        notes.push(`Updated ${k}: ${old.repr} → ${b.repr}`);
      }
    }
  } else if (!prevStep) {
    for (const [k, b] of Object.entries(step.locals)) {
      newVars.add(k);
      changedVars.add(k);
      notes.push(`Initialized ${k} = ${b.repr}`);
    }
  }

  if (prevStep && step.stdout.length > prevStep.stdout.length) {
    const newOut = step.stdout.slice(prevStep.stdout.length).trim();
    if (newOut) notes.push(`Printed output: "${newOut}"`);
  }

  if (notes.length === 0) {
    notes.push(`Executing line ${step.line}: ${step.lineText.trim() || '(statement)'}`);
  }

  return { changedVars, newVars, notes };
}
