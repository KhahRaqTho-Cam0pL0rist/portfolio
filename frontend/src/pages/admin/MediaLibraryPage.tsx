import { type ChangeEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash, UploadSimple, VideoCamera } from '@phosphor-icons/react';
import { apiClient, ApiClientError } from '@/services/api-client';
import { type MediaAsset } from '@/types/portfolio';

type AdminMediaItem = MediaAsset & { reference_count: number };

export function MediaLibraryPage() {
  const qc = useQueryClient();
  const [videoUrl, setVideoUrl] = useState('');
  const [altText, setAltText] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin', 'media'],
    queryFn: () => apiClient.get<AdminMediaItem[]>('/admin/media'),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append('file', file);
      if (altText.trim()) fd.append('alt_text', altText.trim());
      return apiClient.upload<AdminMediaItem>('/admin/media/upload', fd);
    },
    onSuccess: () => {
      setAltText('');
      setNotice({ type: 'success', text: 'Tải hình ảnh lên thành công.' });
      void qc.invalidateQueries({ queryKey: ['admin', 'media'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
    onError: (err) => {
      setNotice({
        type: 'error',
        text: err instanceof ApiClientError ? err.message : 'Tải hình ảnh thất bại.',
      });
    },
  });

  const externalVideoMutation = useMutation({
    mutationFn: () =>
      apiClient.post<AdminMediaItem>('/admin/media/external', {
        url: videoUrl,
        alt_text: altText || null,
      }),
    onSuccess: () => {
      setVideoUrl('');
      setAltText('');
      setNotice({ type: 'success', text: 'Đã xác thực và lưu liên kết video ngoài.' });
      void qc.invalidateQueries({ queryKey: ['admin', 'media'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
    onError: (err) => {
      setNotice({
        type: 'error',
        text: err instanceof ApiClientError ? err.message : 'URL video không hợp lệ.',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/media/${id}`),
    onSuccess: () => {
      setNotice({ type: 'success', text: 'Đã xóa tài nguyên media.' });
      void qc.invalidateQueries({ queryKey: ['admin', 'media'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
    onError: (err) => {
      const refs =
        err instanceof ApiClientError && Array.isArray(err.details?.references)
          ? ` (${(err.details.references as string[]).join(', ')})`
          : '';
      setNotice({
        type: 'error',
        text: (err instanceof ApiClientError ? err.message : 'Không thể xóa media.') + refs,
      });
    },
  });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    uploadMutation.mutate(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[24px] font-bold text-[#18201E]">Media Library</h1>
        <p className="text-[14px] text-[#52605C]">
          Tải ảnh lên (JPEG, PNG, WebP — xác thực magic bytes phía server) và quản lý liên kết video ngoài (YouTube, Vimeo, Google Drive).
        </p>
      </div>

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`rounded-lg border px-4 py-3 text-[13px] font-medium ${
            notice.type === 'success'
              ? 'border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Upload Image */}
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-[15px]">
            <UploadSimple size={18} className="text-[#1E7A69]" />
            <span>Tải hình ảnh lên</span>
          </div>
          <input
            placeholder="Mô tả ảnh (Alt text, tùy chọn)"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
          />
          <label className="flex min-h-[88px] flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#C6DFD8] bg-[#F4FAF8] p-4 text-center cursor-pointer hover:border-[#1E7A69]">
            <span className="text-[13px] font-semibold text-[#176254]">
              {uploadMutation.isPending ? 'Đang tải ảnh lên...' : 'Chọn ảnh JPEG, PNG hoặc WebP (≤ 10MB)'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {/* Register External Video */}
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-[15px]">
            <VideoCamera size={18} className="text-[#1E7A69]" />
            <span>Thêm liên kết Video ngoài (MVP)</span>
          </div>
          <p className="text-[12px] text-[#52605C]">
            Hỗ trợ YouTube, Vimeo và Google Drive. Backend sẽ tự chuẩn hóa URL an toàn.
          </p>
          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
          />
          <button
            type="button"
            disabled={externalVideoMutation.isPending}
            onClick={() => videoUrl.trim() && externalVideoMutation.mutate()}
            className="min-h-[40px] rounded-lg bg-[#18201E] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1E7A69] cursor-pointer"
          >
            {externalVideoMutation.isPending ? 'Đang xác thực...' : 'Xác thực & Lưu Video'}
          </button>
        </div>
      </div>

      {/* Media Grid */}
      {isLoading ? (
        <p className="text-[14px] text-[#52605C]">Đang tải thư viện media...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white flex flex-col justify-between"
            >
              <div className="aspect-video bg-[#F2F4F7] overflow-hidden relative">
                {item.thumbnail_url || item.url ? (
                  <img
                    src={item.thumbnail_url || item.url}
                    alt={item.alt_text || 'Media asset'}
                    className="h-full w-full object-cover"
                  />
                ) : null}
                <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                  {item.provider || item.media_type}
                </span>
              </div>
              <div className="p-3 space-y-2">
                <p className="truncate text-[13px] font-medium text-[#18201E]">
                  {item.alt_text || item.external_url || item.url}
                </p>
                <div className="flex items-center justify-between text-[11px] text-[#667085]">
                  <span>Đang dùng: {item.reference_count}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Xác nhận xóa tài nguyên media này?')) {
                        deleteMutation.mutate(item.id);
                      }
                    }}
                    aria-label="Xóa media"
                    className="rounded p-1 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
