# Media Storage & External Video Specification

**Version:** 1.0 (Phase E Preparation)  
**Sources:** `SOFTWARE_ARCHITECTURE_v1.0.md` §7, `Portfolio_SRS_v1.0.md` FR-18..FR-21, `Portfolio_DATABASE_DESIGN_v1.0.md` §4.10  

---

## 1. Pluggable Storage Adapter (`backend/src/integrations/media/`)

Business services (`media.service.ts`, `profile.service.ts`, `projects.service.ts`) MUST depend only on the `MediaStorageProvider` interface—never directly on Cloudinary SDK or `fs` calls:

```ts
export interface UploadedFileInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface StoredMediaResult {
  storageProvider: 'local' | 'cloudinary';
  storageKey: string;
  publicUrl: string;
  width?: number;
  height?: number;
  mimeType: string;
  fileSizeBytes: number;
}

export interface MediaStorageProvider {
  uploadImage(file: UploadedFileInput, folder?: string): Promise<StoredMediaResult>;
  delete(storageKey: string): Promise<void>;
  getPublicUrl(storageKey: string): string;
}
```

### Provider Implementations
1. **`LocalStorageProvider` (`MEDIA_STORAGE_PROVIDER=local` — Development Default):**
   - Writes sanitized UUID filenames (`<uuid>.<ext>`) into `LOCAL_MEDIA_DIR` (mounted as Docker named volume `media_uploads:/app/uploads`).
   - Served via Express static middleware on `/uploads` with `X-Content-Type-Options: nosniff` and `Content-Disposition: inline` for verified image MIME types only.
   - Never trusts client-provided paths (`path.basename` + generated UUID prevents path traversal).
2. **`CloudinaryStorageProvider` (`MEDIA_STORAGE_PROVIDER=cloudinary` — Deployable Option):**
   - Uses server-side `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` strictly on Backend (never exposed to browser or `VITE_*`).
   - Uploads buffer stream to `portfolio/<userId>/...`, stores `public_id` as `storage_key`, returns `secure_url`, `width`, `height`.

---

## 2. Server-Side Image Upload Validation Pipeline
1. **Multer Memory Storage** with hard size limit `MAX_IMAGE_SIZE_MB` (default `10MB`).
2. **Allowlisted MIME Types:** `image/jpeg`, `image/png`, `image/webp` (no SVG upload in MVP to avoid stored XSS; no executable files).
3. **Actual File Content Verification:** Inspect magic bytes (`file-type` or header signature check) to verify the binary payload genuinely matches JPEG (`FF D8 FF`), PNG (`89 50 4E 47`), or WebP (`52 49 46 46 ... 57 45 42 50`) — never rely on file extension or client `Content-Type` header alone.
4. **Orphan Cleanup:** If `storage.uploadImage()` succeeds but Prisma `media_assets.create()` throws, immediately invoke `storage.delete(storageKey)` and log any cleanup failure.
5. **Reference-Safe Deletion (`BR-07`):** Before deleting a `media_assets` row and physical file, query references in `user_profiles`, `projects`, `project_media`, `skills`, `experiences`, and `workflow_steps`. If any reference exists, abort with `409 MEDIA_IN_USE` and return the referencing items.

---

## 3. External Video URL Parsing & Normalization (`video-url.parser.ts`)

MVP does **not** accept direct large video uploads or arbitrary `<iframe>` HTML.

| Provider | Accepted Input Patterns | Normalized `embed_url` | Rendering Policy |
|---|---|---|---|
| **YouTube** | `youtube.com/watch?v=ID`, `youtu.be/ID`, `youtube.com/shorts/ID` | `https://www.youtube-nocookie.com/embed/<ID>?rel=0` | Thumbnail-first card; iframe mounts only on user click; no autoplay with sound |
| **Vimeo** | `vimeo.com/<numeric_id>`, `player.vimeo.com/video/<numeric_id>` | `https://player.vimeo.com/video/<ID>?dnt=1` | Thumbnail-first card; iframe mounts only on user click |
| **Google Drive** | `drive.google.com/file/d/<FILE_ID>/view...` | `null` (or optional verified preview link, never forced raw `<video src>`) | Rendered as safe external link card (`Mở trên Google Drive`, `rel="noopener noreferrer"`) with optional custom thumbnail |
| **All Other URLs** | Any unknown domain, `javascript:`, `data:`, raw HTML | Rejected (`400 UNSUPPORTED_VIDEO_URL`) | Never rendered as iframe |
