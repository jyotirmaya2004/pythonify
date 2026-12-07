"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Play, RotateCcw, Terminal, Trash2, X } from "lucide-react";
import { tokenizePython } from "@/lib/python-highlight";
import { useLearning } from "./LearningProvider";
import { LottieVector } from "./LottieVector";

declare global {
  interface Window {
    loadPyodide?: (config?: { indexURL?: string }) => Promise<{
      runPythonAsync: (code: string) => Promise<unknown>;
      setStdout: (opts: { batched: (msg: string) => void }) => void;
      setStderr: (opts: { batched: (msg: string) => void }) => void;
    }>;
  }
}

const SNIPPETS: Array<{ label: string; code: string }> = [
  {
    label: "Match / Case",
    code: `def http_status(status: int) -> str:
    match status:
        case 200 | 201:
            return "Success"
        case 400 | 404:
            return "Client Error"
        case code if 500 <= code < 600:
            return f"Server Error ({code})"
        case _:
            return "Unknown"

for s in [200, 404, 503]:
    print(s, "->", http_status(s))`,
  },
  {
    label: "Comprehensions",
    code: `squares = [x ** 2 for x in range(1, 8) if x % 2 == 1]
lookup = {n: n ** 3 for n in range(1, 5)}
print("Odd squares:", squares)
print("Cubes:", lookup)`,
  },
  {
    label: "Decorators",
    code: `def trace(fn):
    def wrapper(*args, **kwargs):
        print(f"Calling {fn.__name__}{args}")
        return fn(*args, **kwargs)
    return wrapper

@trace
def add(a: int, b: int) -> int:
    return a + b

print("Result:", add(19, 23))`,
  },
];

export function PlaygroundDrawer() {
  const { playgroundOpen, setPlaygroundOpen, playgroundCode, openPlaygroundWithCode } =
    useLearning();
  const [code, setCode] = useState(playgroundCode);
  const [output, setOutput] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [pyodideStatus, setPyodideStatus] = useState<"idle" | "loading" | "ready">("idle");
  const pyodideRef = useRef<Awaited<ReturnType<NonNullable<typeof window.loadPyodide>>> | null>(
    null
  );
  const preRef = useRef<HTMLPreElement>(null);
  const tokens = useMemo(() => tokenizePython(code), [code]);

  useEffect(() => {
    setCode(playgroundCode);
  }, [playgroundCode]);

  const ensurePyodide = async () => {
    if (pyodideRef.current) return pyodideRef.current;
    setPyodideStatus("loading");

    if (!window.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js";
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Pyodide runtime from CDN."));
        document.head.appendChild(script);
      });
    }

    const pyodide = await window.loadPyodide!({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/",
    });
    pyodideRef.current = pyodide;
    setPyodideStatus("ready");
    return pyodide;
  };

  const runCode = async () => {
    setRunning(true);
    setError(null);
    const logs: string[] = [];
    setOutput([]);

    try {
      const pyodide = await ensurePyodide();
      pyodide.setStdout({
        batched: (msg: string) => {
          logs.push(msg);
        },
      });
      pyodide.setStderr({
        batched: (msg: string) => {
          logs.push(`[stderr] ${msg}`);
        },
      });

      const result = await pyodide.runPythonAsync(code);
      if (result !== undefined && result !== null && logs.length === 0) {
        logs.push(String(result));
      }
      setOutput(logs.length > 0 ? logs : ["(Executed with no output)"]);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      if (logs.length > 0) setOutput(logs);
    } finally {
      setRunning(false);
    }
  };

  if (!playgroundOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80">
      <div className="w-full max-w-2xl h-full bg-black text-white flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-14 bg-[#0a0a0a]">
          <div className="flex items-center gap-2.5">
            {running || pyodideStatus === "loading" ? (
              <LottieVector variant="pulse" className="w-5 h-5 shrink-0" />
            ) : (
              <Terminal className="w-4 h-4 text-purple-400" />
            )}
            <span className="font-semibold text-sm text-white">Interactive Python Playground</span>
            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-neutral-900 text-purple-300">
              {pyodideStatus === "loading"
                ? "Loading Python WASM..."
                : pyodideStatus === "ready"
                  ? "Python Ready"
                  : "WebAssembly"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPlaygroundOpen(false)}
            className="p-1.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-900"
            aria-label="Close playground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Snippets Bar */}
        <div className="px-4 py-2 bg-[#050505] flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] text-neutral-400 shrink-0">Examples:</span>
          {SNIPPETS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                openPlaygroundWithCode(s.code);
                setCode(s.code);
              }}
              className="px-2.5 py-1 rounded-md text-xs bg-neutral-900 hover:bg-neutral-800 text-purple-300 hover:text-white shrink-0 transition-colors"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Colorful Syntax-Highlighted Code Editor */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="relative flex-1 min-h-0 bg-black overflow-hidden">
            <pre
              ref={preRef}
              aria-hidden="true"
              className="absolute inset-0 m-0 p-4 font-mono text-sm leading-6 whitespace-pre overflow-auto pointer-events-none select-none"
            >
              <code>
                {tokens.map((tok, i) => (
                  <span key={i} className={tok.className}>
                    {tok.text}
                  </span>
                ))}
                {code.endsWith("\n") ? " " : ""}
              </code>
            </pre>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onScroll={(e) => {
                if (preRef.current) {
                  preRef.current.scrollTop = e.currentTarget.scrollTop;
                  preRef.current.scrollLeft = e.currentTarget.scrollLeft;
                }
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  runCode();
                } else if (e.key === "Tab") {
                  e.preventDefault();
                  const el = e.currentTarget;
                  const start = el.selectionStart;
                  const end = el.selectionEnd;
                  const next = code.slice(0, start) + "    " + code.slice(end);
                  setCode(next);
                  requestAnimationFrame(() => {
                    el.selectionStart = el.selectionEnd = start + 4;
                  });
                }
              }}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
              className="relative z-10 w-full h-full p-4 bg-transparent text-transparent caret-purple-400 font-mono text-sm leading-6 whitespace-pre overflow-auto resize-none focus:outline-none selection:bg-purple-500/30"
              placeholder="Write Python code here..."
            />
          </div>

          {/* Action Toolbar */}
          <div className="px-4 py-2.5 bg-[#0a0a0a] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={runCode}
                disabled={running}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-500 disabled:opacity-60 text-white text-xs font-medium transition-colors"
              >
                {running ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                <span>{running ? "Running..." : "Run Code (⌘Enter)"}</span>
              </button>

              <button
                type="button"
                onClick={() => setCode(playgroundCode)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-neutral-300 hover:text-white hover:bg-neutral-900"
                title="Reset to snippet"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setOutput([]);
                setError(null);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-neutral-400 hover:text-white hover:bg-neutral-900"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Output</span>
            </button>
          </div>

          {/* Console Output */}
          <div className="h-56 overflow-y-auto p-4 bg-[#050505] font-mono text-xs space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-purple-400 mb-2">
              Output Console
            </div>
            {output.map((line, i) => (
              <div key={i} className="text-white whitespace-pre-wrap break-words">
                {line}
              </div>
            ))}
            {error && (
              <pre className="text-fuchsia-400 whitespace-pre-wrap break-words mt-2">{error}</pre>
            )}
            {output.length === 0 && !error && (
              <div className="text-neutral-500">Click &ldquo;Run Code&rdquo; to execute Python in your browser.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
