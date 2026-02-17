# mastra-tool-error-type-repro

Minimal reproduction for [mastra-ai/mastra#XXXX](https://github.com/mastra-ai/mastra/issues/XXXX) — tool execution errors emitted as `tool-result` instead of `tool-error`.

## Setup

```bash
npm install
```

## Reproduce

```bash
OPENAI_API_KEY=sk-... npx tsx src/index.ts
```

## Expected

`failing_tool` (which throws) should emit a `tool-error` chunk in `fullStream`.

## Actual

`failing_tool` emits a `tool-result` chunk where the result is a `MastraError` object with `id: "TOOL_EXECUTION_FAILED"`. No `tool-error` chunk is ever emitted.

```
tool-result: success_tool
  result type: object

tool-result: failing_tool
  result type: MastraError (TOOL_EXECUTION_FAILED)
  error message: Error: External API error: 503 Service Unavailable
```
