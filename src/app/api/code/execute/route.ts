import { NextRequest, NextResponse } from "next/server";
import { getSession } from "auth/server";
import { spawn } from "child_process";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { code, language } = await request.json();

    if (!code || !language) {
      return NextResponse.json(
        { error: "Code and language are required" },
        { status: 400 },
      );
    }

    let result: { success: boolean; output?: string; error?: string };

    if (language === "python") {
      try {
        const pythonProcess = spawn("python3", ["-c", code]);
        let output = "";
        let errorOutput = "";

        pythonProcess.stdout.on("data", (data) => {
          output += data.toString();
        });

        pythonProcess.stderr.on("data", (data) => {
          errorOutput += data.toString();
        });

        await new Promise((resolve, reject) => {
          pythonProcess.on("close", (exitCode) => {
            if (exitCode === 0) {
              resolve(output);
            } else {
              reject(
                new Error(
                  errorOutput || `Process exited with code ${exitCode}`,
                ),
              );
            }
          });

          pythonProcess.on("error", reject);
        });

        result = { success: true, output: output.trim() };
      } catch (error) {
        result = {
          success: false,
          error:
            error instanceof Error ? error.message : "Python execution failed",
        };
      }
    } else if (language === "javascript") {
      try {
        const nodeProcess = spawn("node", ["-e", code]);
        let output = "";
        let errorOutput = "";

        nodeProcess.stdout.on("data", (data) => {
          output += data.toString();
        });

        nodeProcess.stderr.on("data", (data) => {
          errorOutput += data.toString();
        });

        await new Promise((resolve, reject) => {
          nodeProcess.on("close", (exitCode) => {
            if (exitCode === 0) {
              resolve(output);
            } else {
              reject(
                new Error(
                  errorOutput || `Process exited with code ${exitCode}`,
                ),
              );
            }
          });

          nodeProcess.on("error", reject);
        });

        result = { success: true, output: output.trim() };
      } catch (error) {
        result = {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "JavaScript execution failed",
        };
      }
    } else {
      return NextResponse.json(
        { success: false, error: "Unsupported language" },
        { status: 400 },
      );
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Code execution error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to execute code" },
      { status: 500 },
    );
  }
}
