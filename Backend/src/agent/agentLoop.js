import { callBedrock } from "./bedrockClient.js";
import { tools } from "./tools.js";
import { runTool } from "./toolRunner.js";
import { systemPrompt } from "../prompts/systemPrompt.js";

export async function runAgent(userMessage) {
  let messages = [
    {
      role: "user",
      content: [{ text: userMessage }]
    }
  ];

  // ---------- FIRST MODEL CALL ----------
  const response = await callBedrock({
    systemPrompt,
    messages,
    tools
  });

  const content = response.output.message.content || [];
  const toolUse = content.find(c => c.toolUse);

  // ---------- NO TOOL NEEDED ----------
  if (!toolUse) {
    const text = content
      .filter(c => c.text)
      .map(c => c.text)
      .join("");
    return { finalText: text };
  }

  // ---------- TOOL EXECUTION ----------
  const { toolUseId, name, input } = toolUse.toolUse;
  const toolResult = await runTool(name, input);

  // Add assistant toolUse message
  messages.push(response.output.message);

  // Add user toolResult message
  messages.push({
    role: "user",
    content: [
      {
        toolResult: {
          toolUseId,
          content: [{ json: toolResult }]
        }
      }
    ]
  });

  // ---------- FINAL MODEL CALL ----------
  const finalResponse = await callBedrock({
    systemPrompt,
    messages,
    tools
  });

  const finalContent = finalResponse.output.message.content || [];
  const finalText = finalContent
    .filter(c => c.text)
    .map(c => c.text)
    .join("");

  return { finalText };
}
