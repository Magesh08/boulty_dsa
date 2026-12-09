import type { ExecutionResult, TestCase, TraceResult } from '../types/dsa';

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'executing' | 'error';

export interface RuntimeStatusEvent {
  status: RuntimeStatus;
  message: string;
}

type StatusListener = (event: RuntimeStatusEvent) => void;

interface PendingRequest<T> {
  resolve: (value: T) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout> | null;
  action: 'init' | 'run' | 'runTests' | 'trace';
}

class PythonRunnerService {
  private worker: Worker | null = null;
  private pending = new Map<string, PendingRequest<unknown>>();
  private listeners = new Set<StatusListener>();
  private status: RuntimeStatusEvent = {
    status: 'idle',
    message: 'Python WASM runtime not started',
  };
  private isRuntimeReady = false;
  private reqCounter = 0;

  private emitStatus(status: RuntimeStatus, message: string) {
    this.status = { status, message };
    if (status === 'ready') {
      this.isRuntimeReady = true;
    }
    this.listeners.forEach((fn) => fn(this.status));
  }

  public getStatus(): RuntimeStatusEvent {
    return this.status;
  }

  public subscribeStatus(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;

    this.isRuntimeReady = false;
    const worker = new Worker(
      new URL('../workers/pyodide.worker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (event: MessageEvent) => {
      const data = event.data as {
        type?: string;
        status?: RuntimeStatus;
        message?: string;
        id?: string;
        ok?: boolean;
        result?: unknown;
        error?: string;
      };

      if (data.type === 'status' && data.status) {
        this.emitStatus(data.status, data.message ?? '');
        return;
      }

      if (data.id && this.pending.has(data.id)) {
        const req = this.pending.get(data.id)!;
        this.pending.delete(data.id);
        if (req.timer) clearTimeout(req.timer);

        if (this.isRuntimeReady) {
          this.emitStatus('ready', 'Python 3.12 (Pyodide WASM) ready');
        }

        if (data.ok === true && req.action === 'init') {
          req.resolve(true);
          return;
        }

        if (data.result !== undefined) {
          req.resolve(data.result);
        } else if (data.error) {
          req.reject(new Error(data.error));
        } else {
          req.resolve(data.ok ?? true);
        }
      }
    };

    worker.onerror = (err) => {
      this.emitStatus('error', `Worker error: ${err.message}`);
      this.rejectAllPending(new Error(`Python worker crashed: ${err.message}`));
      this.resetWorker();
    };

    this.worker = worker;
    return worker;
  }

  private rejectAllPending(err: Error) {
    this.pending.forEach((req) => {
      if (req.timer) clearTimeout(req.timer);
      req.reject(err);
    });
    this.pending.clear();
  }

  private resetWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.isRuntimeReady = false;
  }

  private send<T>(
    action: 'init' | 'run' | 'runTests' | 'trace',
    payload?: Record<string, unknown>,
    timeoutMs = 4000
  ): Promise<T> {
    const worker = this.ensureWorker();
    const id = `req_${++this.reqCounter}_${Date.now()}`;

    if (this.isRuntimeReady && action !== 'init') {
      this.emitStatus('executing', 'Executing Python in isolated Web Worker...');
    }

    // Give generous timeout when Pyodide WASM hasn't finished downloading/booting yet
    const effectiveTimeout = this.isRuntimeReady ? timeoutMs : Math.max(timeoutMs, 45000);

    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        if (!this.pending.has(id)) return;
        this.pending.delete(id);
        // Terminate hung worker to stop infinite loops immediately
        this.resetWorker();
        this.emitStatus('loading', 'Worker terminated after timeout; restarting Python runtime...');
        // Warm up fresh worker in background
        void this.init().catch(() => {});

        if (action === 'trace') {
          resolve({
            ok: false,
            steps: [],
            stdout: '',
            stderr: '',
            error: `Time Limit Exceeded (${(timeoutMs / 1000).toFixed(1)}s): Infinite loop or excessive computation terminated in isolated Web Worker.`,
            elapsedMs: timeoutMs,
            timedOut: true,
          } as unknown as T);
        } else {
          resolve({
            ok: false,
            stdout: '',
            stderr: '',
            error: `Time Limit Exceeded (${(timeoutMs / 1000).toFixed(1)}s): Infinite loop or excessive computation terminated in isolated Web Worker.`,
            elapsedMs: timeoutMs,
            timedOut: true,
          } as unknown as T);
        }
      }, effectiveTimeout);

      this.pending.set(id, {
        resolve: resolve as (v: unknown) => void,
        reject,
        timer,
        action,
      });

      worker.postMessage({ id, action, payload });
    });
  }

  public async init(): Promise<void> {
    if (this.isRuntimeReady && this.worker) return;
    await this.send<boolean>('init', {}, 45000);
  }

  public async runCode(code: string, stdinText = '', timeoutMs = 4000): Promise<ExecutionResult> {
    return this.send<ExecutionResult>('run', { code, stdinText }, timeoutMs);
  }

  public async runTests(code: string, tests: TestCase[], timeoutMs = 6000): Promise<ExecutionResult> {
    return this.send<ExecutionResult>('runTests', { code, tests }, timeoutMs);
  }

  public async traceCode(
    code: string,
    stdinText = '',
    maxSteps = 650,
    timeoutMs = 5000
  ): Promise<TraceResult> {
    return this.send<TraceResult>('trace', { code, stdinText, maxSteps }, timeoutMs);
  }
}

export const pythonRunner = new PythonRunnerService();
