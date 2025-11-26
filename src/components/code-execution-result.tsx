"use client";

import { CheckIcon, XIcon, TerminalIcon } from "lucide-react";
import { cn } from "lib/utils";

interface CodeExecutionResultProps {
  code?: string;
  language?: string;
  output?: string;
  error?: string;
  success?: boolean;
}

export function CodeExecutionResult({
  code,
  language,
  output,
  error,
  success,
}: CodeExecutionResultProps) {
  return (
    <div className="space-y-3">
      {/* Code Block */}
      {code && (
        <div className="rounded-lg overflow-hidden border">
          <div className="bg-muted px-3 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TerminalIcon className="size-3.5" />
              <span className="text-xs font-medium">
                {language === "python" ? "Python" : "JavaScript"}
              </span>
            </div>
          </div>
          <pre className="bg-card p-4 overflow-x-auto">
            <code className="text-sm">{code}</code>
          </pre>
        </div>
      )}

      {/* Output/Error */}
      {(output || error) && (
        <div
          className={cn(
            "rounded-lg border p-4",
            success
              ? "bg-green-500/5 border-green-500/20"
              : "bg-destructive/5 border-destructive/20",
          )}
        >
          <div className="flex items-center gap-2 mb-2">
            {success ? (
              <CheckIcon className="size-4 text-green-500" />
            ) : (
              <XIcon className="size-4 text-destructive" />
            )}
            <span className="text-sm font-medium">
              {success ? "Output" : "Error"}
            </span>
          </div>
          <pre className="text-sm whitespace-pre-wrap break-words">
            {output || error}
          </pre>
        </div>
      )}
    </div>
  );
}
