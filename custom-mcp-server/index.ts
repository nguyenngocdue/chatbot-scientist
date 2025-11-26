import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { spawn } from "child_process";

const server = new McpServer({
  name: "custom-mcp-server",
  version: "0.0.1",
});

server.tool(
  "get_weather",
  "Get the current weather at a location.",
  {
    latitude: z.number(),
    longitude: z.number(),
  },
  async ({ latitude, longitude }) => {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m&hourly=temperature_2m&daily=sunrise,sunset&timezone=auto`,
    );
    const data = await response.json();
    return {
      content: [
        {
          type: "text",
          text: `The current temperature in ${latitude}, ${longitude} is ${data.current.temperature_2m}°C.`,
        },
        {
          type: "text",
          text: `The sunrise in ${latitude}, ${longitude} is ${data.daily.sunrise[0]} and the sunset is ${data.daily.sunset[0]}.`,
        },
      ],
    };
  },
);

server.tool(
  "python-execute",
  "Execute Python code and return the output. The code will be executed in a Python environment with standard libraries available.",
  {
    code: z.string().describe("Python code to execute"),
  },
  async ({ code }) => {
    return new Promise((resolve) => {
      const python = spawn("python3", ["-c", code]);
      let stdout = "";
      let stderr = "";

      python.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      python.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      python.on("close", (exitCode) => {
        if (exitCode !== 0) {
          resolve({
            content: [
              {
                type: "text",
                text: `Error executing Python code:\n${stderr}`,
              },
            ],
          });
        } else {
          resolve({
            content: [
              {
                type: "text",
                text: stdout || "Code executed successfully (no output)",
              },
            ],
          });
        }
      });

      python.on("error", (error) => {
        resolve({
          content: [
            {
              type: "text",
              text: `Failed to execute Python: ${error.message}. Make sure Python 3 is installed.`,
            },
          ],
        });
      });
    });
  },
);

server.tool(
  "javascript-execute",
  "Execute JavaScript code and return the output. The code will be executed in a Node.js environment.",
  {
    code: z.string().describe("JavaScript code to execute"),
  },
  async ({ code }) => {
    return new Promise((resolve) => {
      const node = spawn("node", ["-e", code]);
      let stdout = "";
      let stderr = "";

      node.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      node.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      node.on("close", (exitCode) => {
        if (exitCode !== 0) {
          resolve({
            content: [
              {
                type: "text",
                text: `Error executing JavaScript code:\n${stderr}`,
              },
            ],
          });
        } else {
          resolve({
            content: [
              {
                type: "text",
                text: stdout || "Code executed successfully (no output)",
              },
            ],
          });
        }
      });

      node.on("error", (error) => {
        resolve({
          content: [
            {
              type: "text",
              text: `Failed to execute Node.js: ${error.message}`,
            },
          ],
        });
      });
    });
  },
);

const transport = new StdioServerTransport();

await server.connect(transport);
