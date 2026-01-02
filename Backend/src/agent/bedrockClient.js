import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

const region = process.env.AWS_REGION || "us-east-1";
export const MODEL_ID =
  process.env.BEDROCK_MODEL_ID || "anthropic.claude-3-sonnet-20240229-v1:0";

export const bedrock = new BedrockRuntimeClient({ region });

export async function converse({ messages, system, toolConfig }) {
  const cmd = new ConverseCommand({
    modelId: MODEL_ID,
    system: system ? [{ text: system }] : undefined,
    messages,
    toolConfig
  });

  return bedrock.send(cmd);
}
