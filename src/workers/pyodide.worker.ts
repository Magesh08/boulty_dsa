/// <reference lib="webworker" />

import type {
  ExecutionResult,
  TestCase,
  TraceResult,
} from '../types/dsa';

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.8/full/';

interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (name: string, value: unknown) => void;
    get: (name: string) => unknown;
    delete: (name: string) => void;
  };
}

let pyodide: PyodideInterface | null = null;
let initPromise: Promise<PyodideInterface> | null = null;

async function ensurePyodide(): Promise<PyodideInterface> {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading', message: 'Downloading Python WASM runtime (Pyodide)...' });
    const mod = await import(/* @vite-ignore */ `${PYODIDE_INDEX_URL}pyodide.mjs`);
    self.postMessage({ type: 'status', status: 'loading', message: 'Initializing Python 3.12 standard library...' });
    const instance: PyodideInterface = await mod.loadPyodide({
      indexURL: PYODIDE_INDEX_URL,
    });
    await instance.runPythonAsync(PYTHON_RUNTIME_HELPERS);
    pyodide = instance;
    self.postMessage({ type: 'status', status: 'ready', message: 'Python 3.12 (Pyodide WASM) ready' });
    return instance;
  })();

  return initPromise;
}

const PYTHON_RUNTIME_HELPERS = `
import sys
import io
import json
import time
import inspect
import traceback
import collections
import heapq
import bisect
import math
import itertools
import functools
import typing
import re
import dataclasses

class _TraceLimitExceeded(Exception):
    pass

def _safe_repr(val, max_len=120):
    try:
        r = repr(val)
        if len(r) > max_len:
            return r[:max_len - 3] + "..."
        return r
    except Exception:
        return f"<{type(val).__name__}>"

def _is_user_var(name, val):
    if name.startswith("__") and name.endswith("__"):
        return False
    if name.startswith("_pydsa_"):
        return False
    if inspect.ismodule(val) or inspect.isfunction(val) or inspect.isclass(val) or inspect.isbuiltin(val):
        return False
    return True

def _serialize_val(val, heap, seen, depth=0):
    if val is None:
        return {"kind": "primitive", "type": "NoneType", "repr": "None", "value": None}
    if isinstance(val, bool):
        return {"kind": "primitive", "type": "bool", "repr": repr(val), "value": val}
    if isinstance(val, (int, float)):
        return {"kind": "primitive", "type": type(val).__name__, "repr": repr(val), "value": val}
    if isinstance(val, str):
        r = _safe_repr(val, 80)
        v = val if len(val) <= 80 else val[:77] + "..."
        return {"kind": "primitive", "type": "str", "repr": r, "value": v}

    obj_id = id(val)
    type_name = type(val).__name__

    if depth > 14:
        return {"kind": "ref", "type": type_name, "id": obj_id, "className": type_name, "repr": _safe_repr(val, 60)}

    if obj_id in seen:
        return {"kind": "ref", "type": type_name, "id": obj_id, "className": type_name, "repr": _safe_repr(val, 60)}

    if str(obj_id) in heap:
        return {"kind": "ref", "type": type_name, "id": obj_id, "className": type_name, "repr": _safe_repr(val, 60)}

    seen.add(obj_id)

    try:
        if isinstance(val, collections.Counter):
            entries = [
                {"key": str(k), "value": _serialize_val(v, heap, seen, depth + 1)}
                for k, v in list(val.items())[:40]
            ]
            heap[str(obj_id)] = {
                "id": obj_id,
                "kind": "counter",
                "className": "Counter",
                "repr": _safe_repr(val),
                "entries": entries,
            }
            return {"kind": "counter", "type": "Counter", "id": obj_id, "repr": _safe_repr(val), "entries": entries}

        if isinstance(val, dict):
            entries = [
                {"key": _safe_repr(k, 40) if not isinstance(k, str) else k, "value": _serialize_val(v, heap, seen, depth + 1)}
                for k, v in list(val.items())[:40]
            ]
            heap[str(obj_id)] = {
                "id": obj_id,
                "kind": "dict",
                "className": type_name,
                "repr": _safe_repr(val),
                "entries": entries,
            }
            return {"kind": "dict", "type": type_name, "id": obj_id, "repr": _safe_repr(val), "entries": entries}

        if isinstance(val, collections.deque):
            items = [_serialize_val(x, heap, seen, depth + 1) for x in list(val)[:40]]
            heap[str(obj_id)] = {
                "id": obj_id,
                "kind": "deque",
                "className": "deque",
                "repr": _safe_repr(val),
                "items": items,
            }
            return {"kind": "deque", "type": "deque", "id": obj_id, "repr": _safe_repr(val), "items": items}

        if isinstance(val, list):
            items = [_serialize_val(x, heap, seen, depth + 1) for x in val[:50]]
            heap[str(obj_id)] = {
                "id": obj_id,
                "kind": "list",
                "repr": _safe_repr(val),
                "items": items,
            }
            return {"kind": "list", "type": "list", "id": obj_id, "repr": _safe_repr(val), "items": items}

        if isinstance(val, tuple):
            items = [_serialize_val(x, heap, seen, depth + 1) for x in val[:40]]
            heap[str(obj_id)] = {
                "id": obj_id,
                "kind": "tuple",
                "repr": _safe_repr(val),
                "items": items,
            }
            return {"kind": "tuple", "type": "tuple", "id": obj_id, "repr": _safe_repr(val), "items": items}

        if isinstance(val, (set, frozenset)):
            items = [_serialize_val(x, heap, seen, depth + 1) for x in list(val)[:40]]
            heap[str(obj_id)] = {
                "id": obj_id,
                "kind": "set",
                "className": type_name,
                "repr": _safe_repr(val),
                "items": items,
            }
            return {"kind": "set", "type": type_name, "id": obj_id, "repr": _safe_repr(val), "items": items}

        if hasattr(val, "__dict__"):
            attrs = {}
            for ak, av in list(vars(val).items())[:20]:
                if not ak.startswith("__"):
                    attrs[str(ak)] = _serialize_val(av, heap, seen, depth + 1)
            heap[str(obj_id)] = {
                "id": obj_id,
                "kind": "object",
                "className": type_name,
                "repr": _safe_repr(val),
                "attrs": attrs,
            }
            return {
                "kind": "object",
                "type": type_name,
                "id": obj_id,
                "className": type_name,
                "repr": _safe_repr(val),
                "attrs": attrs,
            }

        return {"kind": "primitive", "type": type_name, "repr": _safe_repr(val), "value": _safe_repr(val)}
    finally:
        seen.discard(obj_id)

def _serialize_locals(f_locals, heap):
    out = {}
    for k, v in f_locals.items():
        if not _is_user_var(k, v):
            continue
        ser = _serialize_val(v, heap, set(), 0)
        entry = {
            "name": str(k),
            "type": type(v).__name__,
            "repr": _safe_repr(v),
            "value": ser,
        }
        if "id" in ser:
            entry["refId"] = ser["id"]
        out[str(k)] = entry
    return out

def _pydsa_run(code, stdin_text=""):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    old_out, old_err, old_in = sys.stdout, sys.stderr, sys.stdin
    sys.stdout = stdout_buf
    sys.stderr = stderr_buf
    sys.stdin = io.StringIO(stdin_text or "")
    ns = {"__name__": "__main__"}
    t0 = time.perf_counter()
    try:
        compiled = compile(code, "<user_code>", "exec")
        exec(compiled, ns)
        elapsed = (time.perf_counter() - t0) * 1000.0
        return json.dumps({
            "ok": True,
            "stdout": stdout_buf.getvalue(),
            "stderr": stderr_buf.getvalue(),
            "elapsedMs": round(elapsed, 2),
        })
    except SyntaxError as e:
        elapsed = (time.perf_counter() - t0) * 1000.0
        tb = traceback.format_exc()
        return json.dumps({
            "ok": False,
            "stdout": stdout_buf.getvalue(),
            "stderr": stderr_buf.getvalue(),
            "error": f"SyntaxError on line {e.lineno}: {e.msg}",
            "traceback": tb,
            "elapsedMs": round(elapsed, 2),
        })
    except Exception as e:
        elapsed = (time.perf_counter() - t0) * 1000.0
        tb = traceback.format_exc()
        return json.dumps({
            "ok": False,
            "stdout": stdout_buf.getvalue(),
            "stderr": stderr_buf.getvalue(),
            "error": f"{type(e).__name__}: {e}",
            "traceback": tb,
            "elapsedMs": round(elapsed, 2),
        })
    finally:
        sys.stdout, sys.stderr, sys.stdin = old_out, old_err, old_in

def _pydsa_run_tests(code, tests_json):
    tests = json.loads(tests_json)
    results = []
    total_stdout = []
    total_elapsed = 0.0
    all_ok = True

    try:
        compiled = compile(code, "<user_code>", "exec")
    except SyntaxError as e:
        return json.dumps({
            "ok": False,
            "stdout": "",
            "stderr": "",
            "error": f"SyntaxError on line {e.lineno}: {e.msg}",
            "traceback": traceback.format_exc(),
            "elapsedMs": 0,
            "testResults": [],
        })

    for tc in tests:
        stdout_buf = io.StringIO()
        stderr_buf = io.StringIO()
        old_out, old_err = sys.stdout, sys.stderr
        sys.stdout = stdout_buf
        sys.stderr = stderr_buf
        ns = {"__name__": "__main__"}
        t0 = time.perf_counter()
        try:
            exec(compiled, ns)
            actual = eval(tc["pythonCall"], ns)
            expected = eval(tc["expectedPython"], ns)
            if tc.get("customCompare"):
                cmp_ns = dict(ns)
                cmp_ns["actual"] = actual
                cmp_ns["expected"] = expected
                passed = bool(eval(tc["customCompare"], cmp_ns))
            else:
                passed = (actual == expected)
            elapsed = (time.perf_counter() - t0) * 1000.0
            total_elapsed += elapsed
            if not passed:
                all_ok = False
            out_s = stdout_buf.getvalue()
            if out_s:
                total_stdout.append(f"[{tc['name']}]\\n{out_s}")
            results.append({
                "id": tc["id"],
                "name": tc["name"],
                "passed": passed,
                "inputDisplay": tc["inputDisplay"],
                "expected": _safe_repr(expected, 200),
                "actual": _safe_repr(actual, 200),
                "stdout": out_s,
                "elapsedMs": round(elapsed, 2),
                "isHidden": bool(tc.get("isHidden", False)),
            })
        except Exception as e:
            elapsed = (time.perf_counter() - t0) * 1000.0
            total_elapsed += elapsed
            all_ok = False
            out_s = stdout_buf.getvalue()
            results.append({
                "id": tc["id"],
                "name": tc["name"],
                "passed": False,
                "inputDisplay": tc["inputDisplay"],
                "expected": tc["expectedPython"],
                "actual": "Runtime Error",
                "stdout": out_s,
                "error": f"{type(e).__name__}: {e}\\n{traceback.format_exc()}",
                "elapsedMs": round(elapsed, 2),
                "isHidden": bool(tc.get("isHidden", False)),
            })
        finally:
            sys.stdout, sys.stderr = old_out, old_err

    return json.dumps({
        "ok": all_ok,
        "stdout": "\\n".join(total_stdout),
        "stderr": "",
        "elapsedMs": round(total_elapsed, 2),
        "testResults": results,
    })

def _pydsa_trace(code, stdin_text="", max_steps=650):
    lines = code.splitlines()
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    old_out, old_err, old_in = sys.stdout, sys.stderr, sys.stdin
    sys.stdout = stdout_buf
    sys.stderr = stderr_buf
    sys.stdin = io.StringIO(stdin_text or "")

    steps = []
    truncated = False
    error_info = None
    tb_str = None
    t0 = time.perf_counter()

    try:
        compiled = compile(code, "<user_code>", "exec")
    except SyntaxError as e:
        sys.stdout, sys.stderr, sys.stdin = old_out, old_err, old_in
        return json.dumps({
            "ok": False,
            "steps": [],
            "stdout": "",
            "stderr": "",
            "error": f"SyntaxError on line {e.lineno}: {e.msg}",
            "traceback": traceback.format_exc(),
            "elapsedMs": 0,
        })

    skip_names = {"<listcomp>", "<dictcomp>", "<setcomp>", "<genexpr>"}

    def tracer(frame, event, arg):
        nonlocal truncated
        if frame.f_code.co_filename != "<user_code>":
            return None
        if frame.f_code.co_name in skip_names:
            return tracer
        if event not in ("call", "line", "return", "exception"):
            return tracer
        if len(steps) >= max_steps:
            truncated = True
            raise _TraceLimitExceeded(f"Debug trace reached {max_steps} steps limit")

        stack_frames = []
        cur = frame
        while cur is not None:
            if cur.f_code.co_filename == "<user_code>" and cur.f_code.co_name not in skip_names:
                stack_frames.append(cur)
            cur = cur.f_back
        stack_frames.reverse()

        heap = {}
        call_stack_data = []
        for idx, sf in enumerate(stack_frames):
            call_stack_data.append({
                "frameId": id(sf),
                "funcName": sf.f_code.co_name,
                "line": sf.f_lineno,
                "depth": idx,
                "locals": _serialize_locals(sf.f_locals, heap),
            })

        top_locals = call_stack_data[-1]["locals"] if call_stack_data else {}
        lineno = frame.f_lineno
        line_text = lines[lineno - 1] if 1 <= lineno <= len(lines) else ""

        step_obj = {
            "stepIndex": len(steps),
            "event": event,
            "line": lineno,
            "lineText": line_text,
            "funcName": frame.f_code.co_name,
            "recursionDepth": max(0, len(stack_frames) - 1),
            "callStack": call_stack_data,
            "locals": top_locals,
            "heapObjects": heap,
            "stdout": stdout_buf.getvalue(),
        }

        if event == "return":
            step_obj["returnValue"] = _serialize_val(arg, heap, set(), 0)
        elif event == "exception":
            exc_type, exc_val, _ = arg
            step_obj["error"] = {
                "type": exc_type.__name__,
                "message": str(exc_val),
                "line": lineno,
            }

        steps.append(step_obj)
        return tracer

    ns = {"__name__": "__main__"}
    old_trace = sys.gettrace()
    try:
        sys.settrace(tracer)
        exec(compiled, ns)
    except _TraceLimitExceeded:
        truncated = True
    except Exception as e:
        error_info = f"{type(e).__name__}: {e}"
        tb_str = traceback.format_exc()
    finally:
        sys.settrace(old_trace)
        sys.stdout, sys.stderr, sys.stdin = old_out, old_err, old_in

    elapsed = (time.perf_counter() - t0) * 1000.0
    return json.dumps({
        "ok": error_info is None,
        "steps": steps,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "error": error_info,
        "traceback": tb_str,
        "elapsedMs": round(elapsed, 2),
        "truncated": truncated,
    })
`;

self.onmessage = async (event: MessageEvent) => {
  const { id, action, payload } = event.data as {
    id: string;
    action: 'init' | 'run' | 'runTests' | 'trace';
    payload?: {
      code?: string;
      stdinText?: string;
      tests?: TestCase[];
      maxSteps?: number;
    };
  };

  try {
    const py = await ensurePyodide();

    if (action === 'init') {
      self.postMessage({ id, ok: true });
      return;
    }

    if (action === 'run') {
      py.globals.set('_pydsa_arg_code', payload?.code ?? '');
      py.globals.set('_pydsa_arg_stdin', payload?.stdinText ?? '');
      const raw = (await py.runPythonAsync('_pydsa_run(_pydsa_arg_code, _pydsa_arg_stdin)')) as string;
      const parsed: ExecutionResult = JSON.parse(raw);
      self.postMessage({ id, result: parsed });
      return;
    }

    if (action === 'runTests') {
      py.globals.set('_pydsa_arg_code', payload?.code ?? '');
      py.globals.set('_pydsa_arg_tests', JSON.stringify(payload?.tests ?? []));
      const raw = (await py.runPythonAsync('_pydsa_run_tests(_pydsa_arg_code, _pydsa_arg_tests)')) as string;
      const parsed: ExecutionResult = JSON.parse(raw);
      self.postMessage({ id, result: parsed });
      return;
    }

    if (action === 'trace') {
      py.globals.set('_pydsa_arg_code', payload?.code ?? '');
      py.globals.set('_pydsa_arg_stdin', payload?.stdinText ?? '');
      py.globals.set('_pydsa_arg_max_steps', payload?.maxSteps ?? 650);
      const raw = (await py.runPythonAsync(
        '_pydsa_trace(_pydsa_arg_code, _pydsa_arg_stdin, _pydsa_arg_max_steps)'
      )) as string;
      const parsed: TraceResult = JSON.parse(raw);
      self.postMessage({ id, result: parsed });
      return;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    self.postMessage({
      id,
      error: message,
      result: {
        ok: false,
        stdout: '',
        stderr: '',
        error: `Worker Error: ${message}`,
        elapsedMs: 0,
      },
    });
  }
};
