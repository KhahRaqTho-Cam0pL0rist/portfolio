import { type MediaAsset } from '@/types/portfolio';

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d{5,15}$/;
const GDRIVE_ID_RE = /^[a-zA-Z0-9_-]{15,80}$/;

/**
 * Safely derives an allowlisted YouTube/Vimeo MediaAsset from a project's external_url
 * when cover_media was not separately attached in Tab 3.
 */
export function deriveVideoMediaFromUrl(
  rawUrl?: string | null,
  title?: string
): MediaAsset | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.includes('<') || trimmed.includes('>')) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    let videoId: string | null = null;
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
    } else if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v');
    } else if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/').filter(Boolean)[1] ?? null;
    }

    if (videoId && YOUTUBE_ID_RE.test(videoId)) {
      return {
        id: `derived-yt-${videoId}`,
        media_type: 'video',
        source_type: 'external',
        url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        thumbnail_url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        external_url: `https://www.youtube.com/watch?v=${videoId}`,
        provider: 'youtube',
        provider_media_id: videoId,
        embed_url: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        alt_text: title ? `Video YouTube: ${title}` : 'Video YouTube',
      };
    }
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const candidate =
      host === 'player.vimeo.com' && segments[0] === 'video' ? segments[1] : segments[0];
    if (candidate && VIMEO_ID_RE.test(candidate)) {
      return {
        id: `derived-vimeo-${candidate}`,
        media_type: 'video',
        source_type: 'external',
        url: '',
        thumbnail_url: null,
        external_url: `https://vimeo.com/${candidate}`,
        provider: 'vimeo',
        provider_media_id: candidate,
        embed_url: `https://player.vimeo.com/video/${candidate}?dnt=1`,
        alt_text: title ? `Video Vimeo: ${title}` : 'Video Vimeo',
      };
    }
  }

  if (host === 'drive.google.com') {
    const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    const fileId = match?.[1] ?? parsed.searchParams.get('id');
    if (fileId && GDRIVE_ID_RE.test(fileId)) {
      return {
        id: `derived-gdrive-${fileId}`,
        media_type: 'video',
        source_type: 'external',
        url: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1280`,
        thumbnail_url: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1280`,
        external_url: `https://drive.google.com/file/d/${fileId}/view`,
        provider: 'google_drive',
        provider_media_id: fileId,
        embed_url: `https://drive.google.com/file/d/${fileId}/preview`,
        alt_text: title ? `Video Google Drive: ${title}` : 'Video Google Drive',
      };
    }
  }

  return null;
}

/**
 * Resolves the best displayable image/thumbnail URL for any MediaAsset,
 * including older Google Drive / YouTube records stored without thumbnail_url.
 */
export function resolveMediaPosterUrl(media?: MediaAsset | null): string | null {
  if (!media) return null;
  if (media.thumbnail_url) return media.thumbnail_url;

  if (media.provider === 'google_drive') {
    const fileId =
      media.provider_media_id ||
      media.external_url?.match(/\/file\/d\/([^/]+)/)?.[1] ||
      media.url?.match(/\/file\/d\/([^/]+)/)?.[1];
    if (fileId && GDRIVE_ID_RE.test(fileId)) {
      return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1280`;
    }
  }

  if (media.provider === 'youtube' && media.provider_media_id && YOUTUBE_ID_RE.test(media.provider_media_id)) {
    return `https://img.youtube.com/vi/${media.provider_media_id}/maxresdefault.jpg`;
  }

  if (media.media_type === 'image' && media.url) {
    return media.url;
  }

  // Avoid passing non-image webpage URLs (like drive.google.com/.../view or youtube.com/watch) to <img>
  if (media.url && !media.url.includes('drive.google.com/file/') && !media.url.includes('youtube.com/watch')) {
    return media.url;
  }

  return null;
}
