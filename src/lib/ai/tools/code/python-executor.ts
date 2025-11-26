/**
 * Execute Python code in the browser using Pyodide
 * This is a client-side executor for voice chat
 */

type LogEntry = {
  type: "log" | "error";
  args: Array<{ type: "data" | "image"; value: string }>;
};

export async function executePythonCode(code: string): Promise<{
  success: boolean;
  output?: string;
  logs?: LogEntry[];
  error?: string;
}> {
  try {
    // Check if Pyodide is available
    if (typeof window === "undefined") {
      return {
        success: false,
        error: "Python execution is only available in the browser",
      };
    }

    // Dynamically load Pyodide if not already loaded
    const pyodide = await loadPyodide();

    const logs: LogEntry[] = [];

    // Check if code needs micropip and load it
    if (code.includes("micropip") || code.includes("import ")) {
      try {
        await pyodide.loadPackage("micropip");
      } catch (_e) {
        // micropip might already be loaded, continue
      }
    }

    // Set up stdout capture
    pyodide.setStdout({
      batched: (output: string) => {
        const type = output.startsWith("data:image/png;base64")
          ? "image"
          : "data";
        logs.push({ type: "log", args: [{ type, value: output }] });
      },
    });

    pyodide.setStderr({
      batched: (output: string) => {
        logs.push({ type: "error", args: [{ type: "data", value: output }] });
      },
    });

    // Execute the code
    const result = await pyodide.runPythonAsync(code);

    // Collect all log outputs
    const output = logs
      .map((log) => log.args.map((arg) => arg.value).join(" "))
      .join("\n");

    return {
      success: true,
      output: output || (result !== undefined ? String(result) : ""),
      logs,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Python execution failed",
    };
  }
}

async function loadPyodide(): Promise<any> {
  // Check if already loaded
  if ((window as any).pyodide) {
    return (window as any).pyodide;
  }

  // Load Pyodide from CDN
  const script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js";

  await new Promise((resolve, reject) => {
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });

  // Initialize Pyodide
  const pyodide = await (window as any).loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/",
  });

  // Cache for future use
  (window as any).pyodide = pyodide;

  return pyodide;
}
