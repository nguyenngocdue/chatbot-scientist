/**
 * Execute JavaScript code in the browser
 * This is a client-side executor for voice chat
 */

type LogEntry = {
  type: "log" | "error" | "warn";
  args: any[];
};

export async function executeJavaScriptCode(code: string): Promise<{
  success: boolean;
  output?: string;
  logs?: LogEntry[];
  error?: string;
}> {
  try {
    if (typeof window === "undefined") {
      return {
        success: false,
        error: "JavaScript execution is only available in the browser",
      };
    }

    const logs: LogEntry[] = [];

    // Capture console output
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    console.log = (...args: any[]) => {
      logs.push({ type: "log", args });
      originalLog(...args);
    };

    console.warn = (...args: any[]) => {
      logs.push({ type: "warn", args });
      originalWarn(...args);
    };

    console.error = (...args: any[]) => {
      logs.push({ type: "error", args });
      originalError(...args);
    };

    try {
      // Execute code in async context to allow await
      const AsyncFunction = Object.getPrototypeOf(
        async function () {},
      ).constructor;
      const fn = new AsyncFunction(code);
      const result = await fn();

      // Restore console
      console.log = originalLog;
      console.warn = originalWarn;
      console.error = originalError;

      // Collect all log outputs
      const output = logs
        .map((log) => {
          const prefix =
            log.type === "error"
              ? "ERROR: "
              : log.type === "warn"
                ? "WARN: "
                : "";
          return prefix + log.args.map((arg) => String(arg)).join(" ");
        })
        .join("\n");

      return {
        success: true,
        output: output || (result !== undefined ? String(result) : ""),
        logs,
      };
    } finally {
      // Always restore console
      console.log = originalLog;
      console.warn = originalWarn;
      console.error = originalError;
    }
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "JavaScript execution failed",
    };
  }
}
