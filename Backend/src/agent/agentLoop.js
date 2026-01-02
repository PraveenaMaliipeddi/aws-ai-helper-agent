import { converse } from "./bedrockClient.js";
import { tools } from "./tools.js";
import { runTool } from "./toolRunner.js";
import { SYSTEM_PROMPT } from "../prompts/systemPrompt.js";

function toUserMessage(text) {
  return { role: "user", content: [{ text }] };
}

export async function runChat(message) {
  // Simple chat: no tools
  const messages = [toUserMessage(message)];
  const resp = await converse({ messages, system: SYSTEM_PROMPT });
  const text = resp?.output?.message?.content?.map(c => c.text).filter(Boolean).join("\n") || "";
  return { finalText: text };
}

export async function runAgent(message) {
  const messages = [toUserMessage(message)];
  const toolLog = [];

  // 1) Ask model with tools available
  let resp = await converse({
    messages,
    system: SYSTEM_PROMPT,
    toolConfig: { tools }
  });

  // Keep looping while model requests tools
  for (let step = 0; step < 5; step++) {
    const assistantMsg = resp?.output?.message;
    const content = assistantMsg?.content || [];

    // Find toolUse blocks (if any)
    const toolUses = content.filter(c => c.toolUse);

    if (toolUses.length === 0) {
      // No tools requested → final
      const finalText = content.map(c => c.text).filter(Boolean).join("\n") || "";
      return { finalText, toolLog };
    }

    // 2) Execute each requested tool
    for (const block of toolUses) {
      const { name, toolUseId, input } = block.toolUse;
      const result = await runTool(name, input);

      toolLog.push({ name, input, result });

      // 3) Send tool result back to model
      messages.push(assistantMsg);

      messages.push({
        role: "user",
        content: [
          {
            toolResult: {
              toolUseId,
              content: [{ json: result }]
            }
          }
        ]
      });
    }

    // 4) Ask model again (now it has tool results)
    resp = await converse({
      messages,
      system: SYSTEM_PROMPT,
      toolConfig: { tools }
    });
  }

  // Safety fallback
  const fallback = resp?.output?.message?.content?.map(c => c.text).filter(Boolean).join("\n") || "";
  return { finalText: fallback || "Agent stopped after max steps.", toolLog };
}
