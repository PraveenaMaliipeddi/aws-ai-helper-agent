export async function runTool(name, input) {
  if (name === "generate_s3_bucket_name") {
    const env = input.environment || "dev";
    return {
      bucketName: `${input.project}-${env}-${Date.now()}`
    };
  }

  return { error: "Unknown tool" };
}
