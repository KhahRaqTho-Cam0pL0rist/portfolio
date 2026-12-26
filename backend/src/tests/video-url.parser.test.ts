import { describe, expect, it } from 'vitest';
import { parseExternalVideoUrl } from '../integrations/video/video-url.parser.js';

describe('parseExternalVideoUrl', () => {
  it('normalizes YouTube watch and short URLs to youtube-nocookie embed', () => {
    const res1 = parseExternalVideoUrl('https://www.youtube.com/watch?v=aqz-KE-bpKQ');
    expect(res1.provider).toBe('youtube');
    expect(res1.providerMediaId).toBe('aqz-KE-bpKQ');
    expect(res1.embedUrl).toBe('https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0');

    const res2 = parseExternalVideoUrl('https://youtu.be/aqz-KE-bpKQ');
    expect(res2.provider).toBe('youtube');
    expect(res2.providerMediaId).toBe('aqz-KE-bpKQ');
  });

  it('normalizes Vimeo URLs to player.vimeo.com embed', () => {
    const res = parseExternalVideoUrl('https://vimeo.com/76979871');
    expect(res.provider).toBe('vimeo');
    expect(res.providerMediaId).toBe('76979871');
    expect(res.embedUrl).toBe('https://player.vimeo.com/video/76979871?dnt=1');
  });

  it('parses Google Drive share link to official preview embed and thumbnail URL', () => {
    const res = parseExternalVideoUrl(
      'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view?usp=sharing'
    );
    expect(res.provider).toBe('google_drive');
    expect(res.embedUrl).toBe('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/preview');
    expect(res.thumbnailUrl).toBe(
      'https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOpQrStUvWx&sz=w1280'
    );
    expect(res.externalUrl).toContain('drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view');
  });

  it('rejects arbitrary iframe HTML and unsupported domains', () => {
    expect(() =>
      parseExternalVideoUrl('<iframe src="https://evil.example/embed"></iframe>')
    ).toThrow();
    expect(() => parseExternalVideoUrl('https://evil.example.com/video/123')).toThrow();
    expect(() => parseExternalVideoUrl('javascript:alert(1)')).toThrow();
  });
});
