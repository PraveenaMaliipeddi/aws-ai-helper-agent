import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1"
});

export async function callBedrock({ systemPrompt, messages, tools }) {
  const command = new ConverseCommand({
    modelId: process.env.BEDROCK_MODEL_ID,

    // ✅ System prompt MUST be here
    system: systemPrompt ? [{ text: systemPrompt }] : undefined,

    // ✅ Only user / assistant allowed here
    messages,

    toolConfig: tools ? { tools } : undefined
  });

  return await client.send(command);
}
