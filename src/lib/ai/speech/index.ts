import { UIMessage } from "ai";
import { ChatMention } from "app-types/chat";

export type UIMessageWithCompleted = UIMessage & { completed: boolean };

export interface VoiceChatSession {
  isActive: boolean;
  isListening: boolean;
  isUserSpeaking: boolean;
  isAssistantSpeaking: boolean;
  isLoading: boolean;
  messages: UIMessageWithCompleted[];
  error: Error | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
}

export type VoiceChatOptions = {
  toolMentions?: ChatMention[];
  agentId?: string;
  model?: string;
  voice?: string;
};

export type VoiceChatHook = (props?: {
  [key: string]: any;
}) => VoiceChatSession;

export const DEFAULT_VOICE_TOOLS = [
  {
    type: "function",
    name: "changeBrowserTheme",
    description: "Change the browser theme",
    parameters: {
      type: "object",
      properties: {
        theme: {
          type: "string",
          enum: ["light", "dark"],
        },
      },
      required: ["theme"],
    },
  },
  {
    type: "function",
    name: "endConversation",
    description:
      "End the current voice conversation, similar to hanging up a call. This tool should be invoked when the user clearly expresses a desire to finish, exit, or end the dialogue.",
    parameters: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    type: "function",
    name: "listAvailableMcpTools",
    description:
      "List all available MCP (Model Context Protocol) tools that can be executed. Use this to discover what MCP tools are available before calling them.",
    parameters: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    type: "function",
    name: "executeCode",
    description:
      "Execute JavaScript or Python code and return the result. Use this when the user asks to generate, run, or test code. The code will be executed in a secure environment and the output will be returned.",
    parameters: {
      type: "object",
      properties: {
        code: {
          type: "string",
          description: "The code to execute",
        },
        language: {
          type: "string",
          enum: ["javascript", "python"],
          description: "The programming language of the code",
        },
      },
      required: ["code", "language"],
    },
  },
  {
    type: "function",
    name: "createDataVisualization",
    description:
      "Create a data visualization (chart/graph) for the user. Use this when analyzing data, showing trends, or when the user asks for visual representation. Supports various chart types including bar, line, pie, scatter, and area charts.",
    parameters: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "Title of the chart",
        },
        chartType: {
          type: "string",
          enum: ["bar", "line", "pie", "scatter", "area", "radar"],
          description: "Type of chart to create",
        },
        data: {
          type: "object",
          description:
            "Chart data in format: { labels: string[], datasets: [{ label: string, data: number[] }] }",
          properties: {
            labels: {
              type: "array",
              items: { type: "string" },
              description: "X-axis labels or categories",
            },
            datasets: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  label: { type: "string" },
                  data: {
                    type: "array",
                    items: { type: "number" },
                  },
                },
              },
              description: "Array of datasets to plot",
            },
          },
        },
        options: {
          type: "object",
          description:
            "Optional chart configuration (axes labels, legends, etc.)",
        },
      },
      required: ["title", "chartType", "data"],
    },
  },
];
