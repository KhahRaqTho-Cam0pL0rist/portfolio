import { BadRequestError } from '../../shared/errors/app-error.js';

export type SupportedVideoProvider = 'youtube' | 'vimeo' | 'google_drive';

export interface ParsedExternalVideo {
  provider: SupportedVideoProvider;
  providerMediaId: string;
  externalUrl: string;
  embedUrl: string | null;
  thumbnailUrl: string | null;
}

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d{5,15}$/;
const GDRIVE_ID_RE = /^[a-zA-Z0-9_-]{15,80}$/;

/**
 * Parses and normalizes supported external video URLs server-side.
 * Never accepts arbitrary iframe HTML, javascript:/data: schemes, or unknown domains.
 */
export function parseExternalVideoUrl(rawInput: string): ParsedExternalVideo {
  const trimmed = rawInput.trim();
  if (trimmed.includes('<') || trimmed.includes('>')) {
    throw new BadRequestError(
      'Không chấp nhận mã HTML/iframe tùy ý. Vui lòng nhập URL video hợp lệ.',
      'UNSUPPORTED_VIDEO_URL'
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new BadRequestError('Đường dẫn video không đúng định dạng URL.', 'UNSUPPORTED_VIDEO_URL');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new BadRequestError('Chỉ hỗ trợ đường dẫn http/https.', 'UNSUPPORTED_VIDEO_URL');
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  // 1. YouTube
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    let videoId: string | null = null;
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
    } else if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v');
    } else if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/').filter(Boolean)[1] ?? null;
    }

    if (!videoId || !YOUTUBE_ID_RE.test(videoId)) {
      throw new BadRequestError('Không nhận diện được mã video YouTube hợp lệ.', 'UNSUPPORTED_VIDEO_URL');
    }

    return {
      provider: 'youtube',
      providerMediaId: videoId,
      externalUrl: `https://www.youtube.com/watch?v=${videoId}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    };
  }

  // 2. Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const candidate =
      host === 'player.vimeo.com' && segments[0] === 'video' ? segments[1] : segments[0];

    if (!candidate || !VIMEO_ID_RE.test(candidate)) {
      throw new BadRequestError('Không nhận diện được mã video Vimeo hợp lệ.', 'UNSUPPORTED_VIDEO_URL');
    }

    return {
      provider: 'vimeo',
      providerMediaId: candidate,
      externalUrl: `https://vimeo.com/${candidate}`,
      embedUrl: `https://player.vimeo.com/video/${candidate}?dnt=1`,
      thumbnailUrl: null,
    };
  }

  // 3. Google Drive (Safe external link handling — never forced raw <video src>)
  if (host === 'drive.google.com') {
    const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    const fileId = match?.[1] ?? parsed.searchParams.get('id');

    if (!fileId || !GDRIVE_ID_RE.test(fileId)) {
      throw new BadRequestError(
        'Liên kết Google Drive không hợp lệ. Vui lòng dùng link chia sẻ file Google Drive.',
        'UNSUPPORTED_VIDEO_URL'
      );
    }

    return {
      provider: 'google_drive',
      providerMediaId: fileId,
      externalUrl: `https://drive.google.com/file/d/${fileId}/view`,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1280`,
    };
  }

  throw new BadRequestError(
    'Nền tảng video chưa được hỗ trợ trong MVP. Hiện hỗ trợ YouTube, Vimeo và Google Drive.',
    'UNSUPPORTED_VIDEO_URL'
  );
}
