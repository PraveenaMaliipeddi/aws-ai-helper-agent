export const tools = [
  {
    toolSpec: {
      name: "generate_s3_bucket_name",
      description: "Generate a globally unique S3 bucket name",
      inputSchema: {
        json: {
          type: "object",
          properties: {
            project: { type: "string" },
            environment: { type: "string" }
          },
          required: ["project"]
        }
      }
    }
  }
];
