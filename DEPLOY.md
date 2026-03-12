# Deploying the Weather API to AWS Lambda

## Prerequisites
-   **AWS CLI** installed and configured (`aws configure`).
-   **AWS SAM CLI** installed (optional, but recommended for easier deployment).
-   **Node.js** and **pnpm** installed.

## 1. Build the Artifact

We use `esbuild` to bundle the TypeScript code and dependencies into a single file.

```bash
# Run the build script
npx tsx scripts/build-lambda.ts
```

This creates a `dist-lambda/index.js` file.

## 2. Deploy using AWS SAM

This `template.yaml` defines the Lambda function and an HTTP API Gateway.

### A. Guided Deployment (Recommended)
This command will walk you through setting up the stack, creating an S3 bucket for artifacts, and saving your preferences.

```bash
sam deploy --guided
```

**Prompts:**
-   **Stack Name**: `weather-api-stack`
-   **AWS Region**: Isolate to your preferred region (e.g., `us-east-1`).
-   **Confirm changes before deploy**: `y`
-   **Allow SAM CLI IAM role creation**: `y`
-   **Disable rollback**: `n`
-   **Save arguments to configuration file**: `y`

### B. Quick Deploy (After 1st time)
```bash
sam deploy
```

## 3. Test the Endpoint

After deployment, SAM will output the `WeatherApi` URL.

```bash
curl "https://<api-id>.execute-api.<region>.amazonaws.com/weather?timeIndex=3310"
```

## 4. Connecting to S3 Data (Future)

The current template gives the Lambda **Read Access** to *all* S3 buckets (`BucketName: '*'`).
When you update the code to read your Zarr files:
1.  Update `src/lib/weather.ts` to use `S3Client`.
2.  (Optional) Update `template.yaml` to restrict `Policies` to the specific bucket name where your Zarr data lives.
