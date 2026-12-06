// Safe client-side code execution inside isolated Web Workers (no backend execution)

const JS_WORKER_SOURCE = `
self.onmessage = function(e) {
  const { code, testCases } = e.data;
  const results = [];
  let fn;
  try {
    fn = new Function(code + "\\nreturn typeof solve === 'function' ? solve : null;")();
  } catch (err) {
    self.postMessage({ error: "Syntax / Compile Error: " + err.message });
    return;
  }
  if (typeof fn !== "function") {
    self.postMessage({ error: "Please define a function named solve(input)." });
    return;
  }

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const start = performance.now();
    try {
      const clonedInput = JSON.parse(JSON.stringify(tc.input));
      const actual = fn(clonedInput);
      const elapsedMs = Math.round((performance.now() - start) * 100) / 100;
      const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
      results.push({
        index: i + 1,
        input: tc.input,
        expected: tc.expected,
        actual,
        passed,
        elapsedMs,
        error: null,
      });
    } catch (err) {
      results.push({
        index: i + 1,
        input: tc.input,
        expected: tc.expected,
        actual: null,
        passed: false,
        elapsedMs: 0,
        error: err.message,
      });
    }
  }
  self.postMessage({ results });
};
`;

const PYODIDE_WORKER_SOURCE = `
let pyodideReady = null;
async function initPyodide() {
  if (!pyodideReady) {
    importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
    pyodideReady = loadPyodide();
  }
  return pyodideReady;
}

self.onmessage = async function(e) {
  const { code, testCases } = e.data;
  try {
    const pyodide = await initPyodide();
    pyodide.globals.set("USER_CODE", code);
    pyodide.globals.set("TEST_CASES_JSON", JSON.stringify(testCases));
    const raw = await pyodide.runPythonAsync(\`
import json, time
ns = {}
exec(USER_CODE, ns)
if "solve" not in ns or not callable(ns["solve"]):
    raise ValueError("Please define a function named solve(data).")
fn = ns["solve"]
cases = json.loads(TEST_CASES_JSON)
out = []
for idx, tc in enumerate(cases, start=1):
    t0 = time.perf_counter()
    try:
        actual = fn(tc["input"])
        dt = round((time.perf_counter() - t0) * 1000, 2)
        passed = json.dumps(actual, sort_keys=True) == json.dumps(tc["expected"], sort_keys=True)
        out.append({
            "index": idx,
            "input": tc["input"],
            "expected": tc["expected"],
            "actual": actual,
            "passed": passed,
            "elapsedMs": dt,
            "error": None,
        })
    except Exception as exc:
        out.append({
            "index": idx,
            "input": tc["input"],
            "expected": tc["expected"],
            "actual": None,
            "passed": False,
            "elapsedMs": 0,
            "error": str(exc),
        })
json.dumps(out)
\`);
    self.postMessage({ results: JSON.parse(raw) });
  } catch (err) {
    self.postMessage({ error: err.message || String(err) });
  }
};
`;

let pyodideWorkerInstance = null;

export function runJavaScriptInSandbox(code, testCases, timeoutMs = 2500) {
  return new Promise((resolve) => {
    const blob = new Blob([JS_WORKER_SOURCE], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        error: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
        results: [],
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(event.data);
    };

    worker.onerror = (err) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ error: err.message || "Worker execution error.", results: [] });
    };

    worker.postMessage({ code, testCases });
  });
}

export function runPythonInSandbox(code, testCases, timeoutMs = 25000) {
  return new Promise((resolve) => {
    if (!pyodideWorkerInstance) {
      const blob = new Blob([PYODIDE_WORKER_SOURCE], {
        type: "application/javascript",
      });
      const url = URL.createObjectURL(blob);
      pyodideWorkerInstance = new Worker(url);
    }

    const worker = pyodideWorkerInstance;
    const timer = setTimeout(() => {
      worker.terminate();
      pyodideWorkerInstance = null;
      resolve({
        error:
          "Python sandbox timed out (or Pyodide runtime could not load). You can still submit for AI evaluation or test in JavaScript.",
        results: [],
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      clearTimeout(timer);
      resolve(event.data);
    };

    worker.onerror = (err) => {
      clearTimeout(timer);
      worker.terminate();
      pyodideWorkerInstance = null;
      resolve({ error: err.message || "Python worker error.", results: [] });
    };

    worker.postMessage({ code, testCases });
  });
}
