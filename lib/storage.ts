import { Client } from "minio";
import { Readable } from "node:stream";
import { getStorageEnv } from "./env";

function normalizeBaseUrl(base: string): string {
  return base.endsWith("/") ? base.slice(0, -1) : base;
}

function parseEndpoint(endpoint: string): {
  endPoint: string;
  port?: number;
  useSSL: boolean;
} {
  const url = endpoint.includes("://") ? new URL(endpoint) : new URL(`https://${endpoint}`);
  const useSSL = url.protocol === "https:";
  const port = url.port ? Number(url.port) : undefined;
  return { endPoint: url.hostname, port, useSSL };
}

function getClient(): Client {
  const env = getStorageEnv();
  const { endPoint, port, useSSL } = parseEndpoint(env.S3_ENDPOINT);

  return new Client({
    endPoint,
    port,
    useSSL: env.S3_USE_SSL ?? useSSL,
    accessKey: env.S3_ACCESS_KEY,
    secretKey: env.S3_SECRET_KEY,
    region: env.S3_REGION,
  });
}

export function publicUrlForKey(key: string): string {
  const env = getStorageEnv();
  return `${normalizeBaseUrl(env.S3_PUBLIC_BASE_URL)}/${key}`;
}

export async function uploadJpegObject(args: {
  key: string;
  body: Buffer;
}): Promise<{ key: string; url: string }> {
  const env = getStorageEnv();
  const s3 = getClient();

  await s3.putObject(env.S3_BUCKET, args.key, args.body, args.body.length, {
    "Content-Type": "image/jpeg",
    "Cache-Control": "public, max-age=31536000, immutable",
  });

  return { key: args.key, url: publicUrlForKey(args.key) };
}

export async function downloadObjectStream(key: string): Promise<Readable> {
  const env = getStorageEnv();
  const s3 = getClient();
  const stream = await s3.getObject(env.S3_BUCKET, key);
  return stream as Readable;
}
