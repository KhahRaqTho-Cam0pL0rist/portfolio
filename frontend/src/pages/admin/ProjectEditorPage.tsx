import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Trash } from '@phosphor-icons/react';
import { apiClient, ApiClientError } from '@/services/api-client';
import {
  type MediaAsset,
  type ParticipationType,
  type Project,
  type ProjectTag,
} from '@/types/portfolio';

export function ProjectEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [activeTab, setActiveTab] = useState<'basic' | 'tags' | 'media'>('basic');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [videoUrlInput, setVideoUrlInput] = useState('');

  const { data: existing } = useQuery({
    queryKey: ['admin', 'project', id],
    queryFn: () => apiClient.get<Project>(`/admin/projects/${id}`),
    enabled: isEdit,
  });

  const { data: allTags = [] } = useQuery({
    queryKey: ['admin', 'project-tags'],
    queryFn: () => apiClient.get<ProjectTag[]>('/admin/project-tags'),
  });

  const { data: mediaList = [] } = useQuery({
    queryKey: ['admin', 'media'],
    queryFn: () => apiClient.get<MediaAsset[]>('/admin/media'),
  });

  const [form, setForm] = useState({
    title: '',
    slug: '',
    short_description: '',
    description: '',
    participation_type: '' as ParticipationType | '',
    role: '',
    toolsText: '',
    cover_media_id: '',
    start_date: '',
    end_date: '',
    external_url: '',
    is_featured: false,
    sort_order: 0,
    publication_status: 'draft' as 'draft' | 'published',
    tag_ids: [] as string[],
    gallery_ids: [] as string[],
  });

  useEffect(() => {
    if (!existing) return;
    setForm({
      title: existing.title,
      slug: existing.slug,
      short_description: existing.short_description || '',
      description: existing.description || '',
      participation_type: existing.participation_type || '',
      role: existing.role || '',
      toolsText: existing.tools.join(', '),
      cover_media_id: existing.cover_media?.id || '',
      start_date: existing.start_date || '',
      end_date: existing.end_date || '',
      external_url: existing.external_url || '',
      is_featured: existing.is_featured,
      sort_order: existing.sort_order,
      publication_status: existing.publication_status,
      tag_ids: existing.tags.map((t) => t.id),
      gallery_ids: existing.media_items
        .filter((m) => m.display_role === 'gallery')
        .map((m) => m.media_asset.id),
    });
  }, [existing]);

  const registerVideoMutation = useMutation({
    mutationFn: () => apiClient.post<MediaAsset>('/admin/media/external', { url: videoUrlInput }),
    onSuccess: (created) => {
      setVideoUrlInput('');
      setForm((prev) => ({ ...prev, cover_media_id: created.id }));
      void qc.invalidateQueries({ queryKey: ['admin', 'media'] });
      setErrorMsg(null);
    },
    onError: (err) => {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'URL video không hợp lệ');
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      let coverMediaId = form.cover_media_id || null;

      // Auto-register videoUrlInput if user pasted a video URL and clicked Save directly
      if (videoUrlInput.trim()) {
        const registered = await apiClient.post<MediaAsset>('/admin/media/external', {
          url: videoUrlInput.trim(),
        });
        coverMediaId = registered.id;
        setVideoUrlInput('');
      }

      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        short_description: form.short_description || null,
        description: form.description || null,
        participation_type: form.participation_type || null,
        role: form.role || null,
        tools: form.toolsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        cover_media_id: coverMediaId,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        external_url: form.external_url || null,
        is_featured: form.is_featured,
        sort_order: Number(form.sort_order) || 0,
        publication_status: form.publication_status,
        tag_ids: form.tag_ids,
        media_items: form.gallery_ids.map((mediaId, idx) => ({
          media_asset_id: mediaId,
          display_role: 'gallery',
          sort_order: idx + 1,
        })),
      };
      return isEdit
        ? apiClient.patch(`/admin/projects/${id}`, payload)
        : apiClient.post('/admin/projects', payload);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'projects'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'media'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      void qc.invalidateQueries({ queryKey: ['public', 'portfolio'] });
      void qc.invalidateQueries({ queryKey: ['public', 'projects'] });
      navigate('/admin/projects');
    },
    onError: (err) => {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Không thể lưu dự án');
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    saveMutation.mutate();
  };

  const toggleTag = (tagId: string) => {
    setForm((prev) => ({
      ...prev,
      tag_ids: prev.tag_ids.includes(tagId)
        ? prev.tag_ids.filter((t) => t !== tagId)
        : [...prev.tag_ids, tagId],
    }));
  };

  const toggleGallery = (mediaId: string) => {
    setForm((prev) => ({
      ...prev,
      gallery_ids: prev.gallery_ids.includes(mediaId)
        ? prev.gallery_ids.filter((m) => m !== mediaId)
        : [...prev.gallery_ids, mediaId],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52605C] hover:text-[#1E7A69]"
          >
            <ArrowLeft size={15} />
            <span>Quay lại danh sách dự án</span>
          </Link>
          <h1 className="mt-1 font-display text-[24px] font-bold text-[#18201E]">
            {isEdit ? 'Chỉnh sửa dự án' : 'Tạo dự án mới'}
          </h1>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#B91C1C]">
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#E4E7EC]">
        {(
          [
            ['basic', '1. Thông tin & Vai trò'],
            ['tags', `2. Tags (${form.tag_ids.length})`],
            ['media', `3. Ảnh bìa, Video & Gallery (${form.gallery_ids.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2.5 text-[13px] font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === key
                ? 'border-[#1E7A69] text-[#1E7A69]'
                : 'border-transparent text-[#52605C] hover:text-[#18201E]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {activeTab === 'basic' && (
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[13px] font-medium">Tên dự án *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium">Slug (tự sinh nếu bỏ trống)</label>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium">Vai trò của bạn</label>
                <input
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="VD: Đạo diễn hình ảnh & Biên tập"
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium">Loại hình tham gia</label>
                <select
                  value={form.participation_type}
                  onChange={(e) =>
                    setForm({ ...form, participation_type: e.target.value as ParticipationType | '' })
                  }
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                >
                  <option value="">— Chọn —</option>
                  <option value="personal">Cá nhân</option>
                  <option value="team">Cộng tác nhóm</option>
                  <option value="commercial">Thương mại / Khách hàng</option>
                  <option value="academic">Đồ án học thuật</option>
                  <option value="other">Khác</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium">Ngày bắt đầu</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium">Ngày kết thúc</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[13px] font-medium">
                Công cụ sử dụng (phân cách bằng dấu phẩy)
              </label>
              <input
                value={form.toolsText}
                onChange={(e) => setForm({ ...form, toolsText: e.target.value })}
                placeholder="Premiere Pro, DaVinci Resolve, After Effects"
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[13px] font-medium">Mô tả ngắn</label>
              <textarea
                rows={2}
                maxLength={500}
                value={form.short_description}
                onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[13px] font-medium">Mô tả chi tiết</label>
              <textarea
                rows={5}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[13px] font-medium">Liên kết sản phẩm ngoài (URL)</label>
              <input
                type="url"
                value={form.external_url}
                onChange={(e) => setForm({ ...form, external_url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-[#E4E7EC] pt-4">
              <label className="flex items-center gap-2 text-[13px] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="h-4 w-4 accent-[#1E7A69]"
                />
                <span>Đánh dấu dự án nổi bật (Featured)</span>
              </label>

              <div className="flex items-center gap-2">
                <label className="text-[13px] font-medium">Trạng thái:</label>
                <select
                  value={form.publication_status}
                  onChange={(e) =>
                    setForm({ ...form, publication_status: e.target.value as 'draft' | 'published' })
                  }
                  className="rounded-lg border border-[#D0D5DD] px-3 py-1.5 text-[13px]"
                >
                  <option value="draft">Bản nháp (Draft)</option>
                  <option value="published">Công khai (Published)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tags' && (
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 space-y-4">
            <h2 className="font-display text-[16px] font-bold">Chọn nhiều Tag cho dự án</h2>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const selected = form.tag_ids.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    aria-pressed={selected}
                    className={`rounded-lg px-3.5 py-2 text-[13px] font-medium cursor-pointer ${
                      selected
                        ? 'bg-[#1E7A69] text-white'
                        : 'border border-[#D0D5DD] bg-[#F8F9FA] text-[#344054]'
                    }`}
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 space-y-6">
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold">
                Ảnh bìa / Video Cover chính
              </label>
              <select
                value={form.cover_media_id}
                onChange={(e) => setForm({ ...form, cover_media_id: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              >
                <option value="">— Chưa chọn —</option>
                {mediaList.map((m) => (
                  <option key={m.id} value={m.id}>
                    [{m.media_type.toUpperCase()}] {m.alt_text || m.external_url || m.url}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-lg border border-[#E4E7EC] bg-[#F8F9FA] p-4 space-y-2.5">
              <p className="text-[13px] font-semibold">
                Hoặc dán URL Video ngoài (YouTube, Vimeo, Google Drive)
              </p>
              <div className="flex gap-2">
                <input
                  value={videoUrlInput}
                  onChange={(e) => setVideoUrlInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... hoặc https://vimeo.com/..."
                  className="flex-1 rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-[13px]"
                />
                <button
                  type="button"
                  disabled={registerVideoMutation.isPending}
                  onClick={() => videoUrlInput.trim() && registerVideoMutation.mutate()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#18201E] px-4 py-2 text-[13px] font-semibold text-white cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Xác thực & Gắn</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[13px] font-semibold">
                Ảnh trong Gallery ({form.gallery_ids.length} ảnh đã chọn)
              </p>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {mediaList
                  .filter((m) => m.media_type === 'image')
                  .map((m) => {
                    const checked = form.gallery_ids.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleGallery(m.id)}
                        className={`overflow-hidden rounded-lg border-2 text-left cursor-pointer ${
                          checked ? 'border-[#1E7A69]' : 'border-[#E4E7EC]'
                        }`}
                      >
                        <img
                          src={m.url}
                          alt={m.alt_text || 'Gallery image'}
                          className="aspect-video w-full object-cover"
                        />
                        <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px]">
                          <span className="truncate">{m.alt_text || 'Hình ảnh'}</span>
                          {checked && <Trash size={12} className="text-[#1E7A69]" />}
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link
            to="/admin/projects"
            className="rounded-lg border border-[#D0D5DD] bg-white px-4 py-2.5 text-[14px] font-medium text-[#344054]"
          >
            Hủy
          </Link>
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="min-h-[44px] rounded-lg bg-[#1E7A69] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#176254] cursor-pointer disabled:opacity-60"
          >
            {saveMutation.isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo dự án'}
          </button>
        </div>
      </form>
    </div>
  );
}
