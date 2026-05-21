const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { minio } = require('../config/vars');

const s3Client = new S3Client({
  endpoint: minio.endpoint,
  region: minio.region,
  credentials: {
    accessKeyId: minio.accessKey,
    secretAccessKey: minio.secretKey,
  },
  forcePathStyle: true // Required for MinIO custom endpoints
});

const uploadFile = async (file, req) => {
  if (!file) return null;

  try {
    const fileExtension = file.originalname.split('.').pop() || 'jpg';
    const uniqueKey = `${Date.now()}-${Math.floor(100000 + Math.random() * 900000)}.${fileExtension}`;

    const uploadParams = {
      Bucket: minio.bucket,
      Key: `posts/${uniqueKey}`,
      Body: file.buffer,
      ContentType: file.mimetype,
    };

    await s3Client.send(new PutObjectCommand(uploadParams));
    console.log('✅ Uploaded to MinIO successfully:', uniqueKey);

    // Return backend proxy URL so private bucket files load perfectly on the mobile app
    const host = req.get('host') || 'localhost:4000';
    const protocol = req.protocol || 'http';
    return `${protocol}://${host}/api/v1/posts/image/${uniqueKey}`;
  } catch (error) {
    console.error('Error uploading file to MinIO:', error);
    throw new Error('MinIO upload failed: ' + error.message);
  }
};

module.exports = {
  uploadFile,
  s3Client
};
