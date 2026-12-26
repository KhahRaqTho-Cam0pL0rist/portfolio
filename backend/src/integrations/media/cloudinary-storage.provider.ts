import { v2 as cloudinary } from 'cloudinary';
import { env } from '../../config/env.js';
import { AppError } from '../../shared/errors/app-error.js';
import {
  type MediaStorageProvider,
  type StoredMediaResult,
  type UploadedImageInput,
} from './media-storage.interface.js';

export class CloudinaryStorageProvider implements MediaStorageProvider {
  constructor() {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new AppError(
        'Cloudinary credentials are not configured',
        500,
        'STORAGE_CONFIG_ERROR'
      );
    }
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }

  async uploadImage(file: UploadedImageInput, folder = 'portfolio'): Promise<StoredMediaResult> {
    const result = await new Promise<{
      public_id: string;
      secure_url: string;
      width?: number;
      height?: number;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
        },
        (error, uploaded) => {
          if (error || !uploaded) {
            return reject(error ?? new Error('Cloudinary upload failed'));
          }
          resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      storageProvider: 'cloudinary',
      storageKey: result.public_id,
      publicUrl: result.secure_url,
      width: result.width,
      height: result.height,
      mimeType: file.mimeType,
      fileSizeBytes: file.sizeBytes,
    };
  }

  async delete(storageKey: string): Promise<void> {
    await cloudinary.uploader.destroy(storageKey, { resource_type: 'image' });
  }

  getPublicUrl(storageKey: string): string {
    return cloudinary.url(storageKey, { secure: true });
  }
}
