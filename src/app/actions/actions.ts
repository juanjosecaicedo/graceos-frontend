'use server'
import {S3Client, PutObjectCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';

const generateFileName = (bytes = 32) => crypto.randomBytes(bytes).toString('hex')

const s3 = new S3Client({
  region: process.env.AWS_BUCKET_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// Allow common types; optionally restrict via env
const acceptedTypes = process.env.ALLOW_ALL_UPLOAD_TYPES === 'true' ? [] : [
  'image/png', 'image/jpeg', 'image/jpg', 'application/pdf', 'application/zip',
  'application/json', 'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel'
];
const maxSize = 50 * 1024 * 1024; // 50MB

/**
 * Returns a presigned URL and key for uploading a file directly to S3.
 * "checksum" must be base64-encoded sha256 of the file contents.
 */
export async function getPresignedUrl(type: string, size: number, checksum: string) {
  if (size > maxSize) {
    throw new Error('File size exceeds the limit')
  }

  if (acceptedTypes.length > 0 && !acceptedTypes.includes(type)) {
    throw new Error('Invalid file type')
  }

  const key = generateFileName();
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME!,
    Key: key,
    ContentType: type,
    ContentLength: size,
    ChecksumSHA256: checksum,
  });

  const url = await getSignedUrl(s3, command, {
    expiresIn: 60,
  });

  return { success: true, url, key };
}