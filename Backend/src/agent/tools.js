export const tools = [
  {
    toolSpec: {
      name: "make_bucket_name",
      description: "Generate a globally-unique S3 bucket name using a prefix and environment.",
      inputSchema: {
        json: {
          type: "object",
          properties: {
            prefix: { type: "string", description: "Short project prefix, lowercase" },
            env: { type: "string", description: "Environment name like dev/stage/prod" }
          },
          required: ["prefix", "env"]
        }
      }
    }
  },
  {
    toolSpec: {
      name: "generate_terraform_s3_cloudfront_oac",
      description:
        "Generate best-practice Terraform for private S3 + CloudFront (OAC) static website hosting.",
      inputSchema: {
        json: {
          type: "object",
          properties: {
            bucket_name: { type: "string", description: "Globally unique S3 bucket name" },
            region: { type: "string", description: "AWS region, default us-east-1" }
          },
          required: ["bucket_name"]
        }
      }
    }
  },
  {
    toolSpec: {
      name: "explain_iam_policy",
      description: "Explain an IAM policy JSON in plain English and highlight risks.",
      inputSchema: {
        json: {
          type: "object",
          properties: {
            policy_json: { type: "string", description: "IAM policy JSON as string" }
          },
          required: ["policy_json"]
        }
      }
    }
  }
];
