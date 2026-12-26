import { env } from '../../config/env.js';
import { type MediaStorageProvider } from './media-storage.interface.js';
import { LocalStorageProvider } from './local-storage.provider.js';
import { CloudinaryStorageProvider } from './cloudinary-storage.provider.js';

let cachedProvider: MediaStorageProvider | null = null;

export function getMediaStorageProvider(): MediaStorageProvider {
  if (cachedProvider) return cachedProvider;
  if (env.MEDIA_STORAGE_PROVIDER === 'cloudinary') {
    cachedProvider = new CloudinaryStorageProvider();
  } else {
    cachedProvider = new LocalStorageProvider();
  }
  return cachedProvider;
}
