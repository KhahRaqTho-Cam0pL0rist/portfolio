import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../config/env.js';
import {
  type MediaStorageProvider,
  type StoredMediaResult,
  type UploadedImageInput,
} from './media-storage.interface.js';

export class LocalStorageProvider implements MediaStorageProvider {
  private readonly baseDir: string;
  private readonly publicBaseUrl: string;

  constructor() {
    this.baseDir = path.resolve(process.cwd(), env.LOCAL_MEDIA_DIR);
    this.publicBaseUrl = env.PUBLIC_BACKEND_URL.replace(/\/+$/, '');
  }

  async uploadImage(file: UploadedImageInput): Promise<StoredMediaResult> {
    await fs.mkdir(this.baseDir, { recursive: true });
    const safeKey = `${crypto.randomUUID()}.${file.ext}`;
    const targetPath = path.join(this.baseDir, safeKey);

    await fs.writeFile(targetPath, file.buffer);

    return {
      storageProvider: 'local',
      storageKey: safeKey,
      publicUrl: this.getPublicUrl(safeKey),
      mimeType: file.mimeType,
      fileSizeBytes: file.sizeBytes,
    };
  }

  async delete(storageKey: string): Promise<void> {
    const safeName = path.basename(storageKey);
    const targetPath = path.join(this.baseDir, safeName);
    try {
      await fs.unlink(targetPath);
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
        throw err;
      }
    }
  }

  getPublicUrl(storageKey: string): string {
    const safeName = path.basename(storageKey);
    return `${this.publicBaseUrl}/uploads/${safeName}`;
  }
}
