import { Agent } from "@mastra/core/agent";
import { createTool } from "@mastra/core/tools";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

const successTool = createTool({
  id: "success_tool",
  description: "A tool that always succeeds",
  inputSchema: z.object({ input: z.string() }),
  execute: async ({ input }) => ({ result: input }),
});

const failingTool = createTool({
  id: "failing_tool",
  description: "A tool that always fails",
  inputSchema: z.object({ input: z.string() }),
  execute: async () => {
    throw new Error("External API error: 503 Service Unavailable");
  },
});

const agent = new Agent({
  id: "test-agent",
  name: "test-agent",
  model: openai("gpt-4o-mini"),
  instructions: "Always call both success_tool and failing_tool in parallel.",
  tools: { success_tool: successTool, failing_tool: failingTool },
});

async function main() {
  const result = await agent.stream([
    { role: "user", content: "Call both tools with input 'test'" },
  ]);

  for await (const chunk of result.fullStream) {
    const c = chunk as Record<string, unknown>;
    const type = c.type as string;
    const payload = c.payload as Record<string, unknown> | undefined;

    if (type === "tool-result") {
      const output = payload?.result;
      const isError =
        output != null &&
        typeof output === "object" &&
        "id" in output &&
        (output as Record<string, unknown>).id === "TOOL_EXECUTION_FAILED";
      console.log(`\n${type}: ${payload?.toolName}`);
      console.log(`  result type: ${isError ? "MastraError (TOOL_EXECUTION_FAILED)" : typeof output}`);
      if (isError) {
        const err = output as Record<string, unknown>;
        console.log(`  error message: ${(err.details as Record<string, unknown>)?.errorMessage}`);
      }
    } else if (type === "tool-error") {
      console.log(`\n${type}: ${payload?.toolName}`);
      console.log(`  error properly surfaced as tool-error`);
    } else if (type === "tool-call") {
      console.log(`tool-call: ${payload?.toolName}`);
    }
  }
}

main().catch(console.error);
