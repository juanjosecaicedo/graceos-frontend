import { S3Client, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const bucketName = process.env.AWS_BUCKET_NAME as string || "";

if (!bucketName) {
  // Do not throw at module load in production; some routes may not use S3
  // eslint-disable-next-line no-console
  console.warn("[s3] AWS_BUCKET_NAME is not set. Upload routes will fail until it's provided.");
}

export const s3 = new S3Client({
  region: process.env.AWS_BUCKET_REGION || process.env.AWS_REGION || "us-east-1",
  credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY ? {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  } : undefined,
});

/**
 * Build a namespaced object key using date folders and a random suffix to avoid collisions.
 * Example: uploads/2025/11/05/hex64-filename.ext
 */
export function buildObjectKey(originalName: string) {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2);
  const safeName = sanitizeFileName(originalName || 'file');
  return `uploads/${yyyy}/${mm}/${dd}/${rand}-${safeName}`;
}



function sanitizeFileName(name: string) {
  // Basic sanitization: remove path separators and control chars
  return name.replace(/[\r\n\\/\u0000-\u001F\u007F]+/g, '_');
}

export async function getSignedDownloadUrl(key: string, expiresIn = 3600) {
  if (!key) return null;
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  });
  try {
    return await getSignedUrl(s3, command, { expiresIn });
  } catch (error) {
    console.error("Error signing URL:", error);
    return null;
  }
}


export async function deleteFile(key: string) {
  if (!key) return;
  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key,
  });
  try {
    await s3.send(command);
  } catch (error) {
    console.error("Error deleting file from S3:", error);
    // We might want to throw or just log. Logging is safer for now to avoid blocking DB delete if S3 fails (orphan file vs inconsistent state).
  }
}
