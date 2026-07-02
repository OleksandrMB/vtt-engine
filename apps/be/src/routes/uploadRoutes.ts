import { FastifyInstance } from 'fastify';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';
import '@fastify/multipart';

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || '',
    secretAccessKey: process.env.S3_SECRET_KEY || '',
  },
  forcePathStyle: true,
});

export default async function uploadRoutes(fastify: FastifyInstance) {
  fastify.register(async (protectedRoutes) => {
    protectedRoutes.addHook('preHandler', fastify.authenticate);

    protectedRoutes.post('/api/upload', async (request, reply) => {
      const data = await request.file();
      if (!data) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'No file uploaded.',
        });
      }

      try {
        let fileBuffer = await data.toBuffer();
        let mimeType = data.mimetype;
        let extension = data.filename.includes('.')
          ? data.filename.split('.').pop()?.toLowerCase()
          : mimeType.split('/')[1] || 'jpg';

        if (mimeType.startsWith('image/') && mimeType !== 'image/gif') {
          fileBuffer = await sharp(fileBuffer).webp({ quality: 80, effort: 4 }).toBuffer();

          extension = 'webp';
          mimeType = 'image/webp';
        }

        const uniqueFileName = `${uuidv4()}.${extension}`;
        const bucketName = process.env.S3_BUCKET_NAME || 'vtt-uploads';

        await s3.send(
          new PutObjectCommand({
            Bucket: bucketName,
            Key: uniqueFileName,
            Body: fileBuffer,
            ContentType: mimeType,
          })
        );

        const endpoint = process.env.S3_ENDPOINT?.replace(/\/$/, '') || '';
        const publicUrl = `${endpoint}/${bucketName}/${uniqueFileName}`;

        return {
          success: true,
          url: publicUrl,
        };
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to upload asset.',
        });
      }
    });
  });
}
