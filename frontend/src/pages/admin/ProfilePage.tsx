import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Compass, Plus, Trash } from '@phosphor-icons/react';
import { apiClient, ApiClientError } from '@/services/api-client';
import { type MediaAsset, type SocialLink, type SocialPlatform } from '@/types/portfolio';

interface AdminProfileDTO {
  user_id: string;
  email: string | null;
  career_direction: string | null;
  display_name: string;
  full_name: string | null;
  headline: string | null;
  short_bio: string | null;
  about_content: string | null;
  university: string | null;
  major: string | null;
  academic_year: string | null;
  show_career_direction: boolean;
  location: string | null;
  availability_label: string | null;
  avatar_media_id: string | null;
  hero_media_id: string | null;
  avatar_media: MediaAsset | null;
  hero_media: MediaAsset | null;
  is_public: boolean;
}

const CAREER_SUGGESTIONS = [
  'Video Editor',
  'Film Director',
  'Cinematographer',
  'Motion Graphics Designer',
  'Multimedia Designer',
  'Content Creator',
];

export function ProfilePage() {
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['admin', 'profile'],
    queryFn: () => apiClient.get<AdminProfileDTO>('/admin/profile'),
  });

  const { data: mediaList = [] } = useQuery({
    queryKey: ['admin', 'media', 'image'],
    queryFn: () => apiClient.get<MediaAsset[]>('/admin/media?media_type=image'),
  });

  const { data: socialLinks = [] } = useQuery({
    queryKey: ['admin', 'social-links'],
    queryFn: () => apiClient.get<SocialLink[]>('/admin/social-links'),
  });

  const [form, setForm] = useState({
    display_name: '',
    full_name: '',
    headline: '',
    career_direction: '',
    show_career_direction: false,
    short_bio: '',
    about_content: '',
    university: '',
    major: '',
    academic_year: '',
    location: '',
    availability_label: '',
    avatar_media_id: '',
    hero_media_id: '',
    is_public: false,
  });

  const [newLink, setNewLink] = useState<{
    platform: SocialPlatform;
    label: string;
    url: string;
  }>({ platform: 'email', label: '', url: '' });

  useEffect(() => {
    if (!profile) return;
    setForm({
      display_name: profile.display_name || '',
      full_name: profile.full_name || '',
      headline: profile.headline || '',
      career_direction: profile.career_direction || '',
      show_career_direction: profile.show_career_direction,
      short_bio: profile.short_bio || '',
      about_content: profile.about_content || '',
      university: profile.university || '',
      major: profile.major || '',
      academic_year: profile.academic_year || '',
      location: profile.location || '',
      availability_label: profile.availability_label || '',
      avatar_media_id: profile.avatar_media_id || '',
      hero_media_id: profile.hero_media_id || '',
      is_public: profile.is_public,
    });
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: () =>
      apiClient.patch<AdminProfileDTO>('/admin/profile', {
        display_name: form.display_name,
        full_name: form.full_name || null,
        headline: form.headline || null,
        career_direction: form.career_direction || null,
        show_career_direction: form.show_career_direction,
        short_bio: form.short_bio || null,
        about_content: form.about_content || null,
        university: form.university || null,
        major: form.major || null,
        academic_year: form.academic_year || null,
        location: form.location || null,
        availability_label: form.availability_label || null,
        avatar_media_id: form.avatar_media_id || null,
        hero_media_id: form.hero_media_id || null,
        is_public: form.is_public,
      }),
    onSuccess: () => {
      setNotice({ type: 'success', text: 'Đã lưu hồ sơ và định hướng nghề nghiệp thành công.' });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'profile'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
    onError: (err) => {
      setNotice({
        type: 'error',
        text: err instanceof ApiClientError ? err.message : 'Lưu hồ sơ thất bại.',
      });
    },
  });

  const addLinkMutation = useMutation({
    mutationFn: () =>
      apiClient.post('/admin/social-links', {
        platform: newLink.platform,
        label: newLink.label || null,
        url: newLink.url,
        is_visible: true,
        sort_order: socialLinks.length + 1,
      }),
    onSuccess: () => {
      setNewLink({ platform: 'email', label: '', url: '' });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'social-links'] });
    },
  });

  const deleteLinkMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/social-links/${id}`),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin', 'social-links'] }),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    saveMutation.mutate();
  };

  if (isLoading) return <div className="py-12 text-[14px] text-[#52605C]">Đang tải hồ sơ...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] font-bold text-[#18201E]">
            Hồ sơ cá nhân & Định hướng nghề nghiệp
          </h1>
          <p className="text-[14px] text-[#52605C]">
            Cập nhật thông tin công khai, ảnh đại diện, ảnh Hero và thuộc tính{' '}
            <code className="rounded bg-[#EEF2F0] px-1.5 py-0.5 text-[12px]">users.career_direction</code>.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/experience"
            className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-[13px] font-medium text-[#344054] hover:border-[#1E7A69]"
          >
            Quản lý Kinh nghiệm
          </Link>
          <Link
            to="/admin/education"
            className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-[13px] font-medium text-[#344054] hover:border-[#1E7A69]"
          >
            Quản lý Học vấn
          </Link>
        </div>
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

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Identity */}
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 space-y-4">
            <h2 className="font-display text-[17px] font-bold text-[#18201E]">Thông tin cơ bản</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="display_name" className="mb-1 block text-[13px] font-medium text-[#344054]">
                  Tên hiển thị *
                </label>
                <input
                  id="display_name"
                  required
                  maxLength={150}
                  value={form.display_name}
                  onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="full_name" className="mb-1 block text-[13px] font-medium text-[#344054]">
                  Họ tên đầy đủ
                </label>
                <input
                  id="full_name"
                  maxLength={150}
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="headline" className="mb-1 block text-[13px] font-medium text-[#344054]">
                Headline (Tuyên ngôn định vị ngắn)
              </label>
              <input
                id="headline"
                maxLength={255}
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              />
            </div>

            <div>
              <label htmlFor="short_bio" className="mb-1 block text-[13px] font-medium text-[#344054]">
                Giới thiệu ngắn ({form.short_bio.length}/500)
              </label>
              <textarea
                id="short_bio"
                rows={3}
                maxLength={500}
                value={form.short_bio}
                onChange={(e) => setForm({ ...form, short_bio: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              />
            </div>

            <div>
              <label htmlFor="about_content" className="mb-1 block text-[13px] font-medium text-[#344054]">
                Giới thiệu chi tiết (About)
              </label>
              <textarea
                id="about_content"
                rows={5}
                value={form.about_content}
                onChange={(e) => setForm({ ...form, about_content: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              />
            </div>
          </div>

          {/* Dedicated Career Direction Card (users.career_direction) */}
          <div className="rounded-xl border border-[#B8DCD3] bg-[#F4FAF8] p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#176254]">
              <Compass size={20} aria-hidden="true" />
              <h2 className="font-display text-[17px] font-bold">
                Định hướng nghề nghiệp (users.career_direction)
              </h2>
            </div>
            <p className="text-[13px] text-[#465752]">
              Văn bản tự do mô tả con đường nghề nghiệp bạn muốn theo đuổi (độc lập với Headline và
              Kỹ năng). Bạn có thể chọn gợi ý bên dưới hoặc tự nhập bất kỳ định hướng nào.
            </p>

            <div>
              <label
                htmlFor="career_direction"
                className="mb-1 block text-[13px] font-medium text-[#18201E]"
              >
                Định hướng nghề nghiệp (tối đa 255 ký tự)
              </label>
              <input
                id="career_direction"
                maxLength={255}
                value={form.career_direction}
                onChange={(e) => setForm({ ...form, career_direction: e.target.value })}
                placeholder="Ví dụ: Đạo diễn hình ảnh & Biên tập Video..."
                className="w-full rounded-lg border border-[#A5CFC4] bg-white px-3.5 py-2.5 text-[14px]"
              />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {CAREER_SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setForm({ ...form, career_direction: item })}
                    className="rounded-md border border-[#C6DFD8] bg-white px-2.5 py-1 text-[12px] font-medium text-[#176254] hover:border-[#1E7A69] cursor-pointer"
                  >
                    + {item}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 rounded-lg border border-[#C6DFD8] bg-white px-4 py-3 cursor-pointer">
              <div>
                <p className="text-[13px] font-semibold text-[#18201E]">
                  Hiển thị công khai trên Public Portfolio
                </p>
                <p className="text-[12px] text-[#52605C]">
                  Tắt mặc định để bảo vệ dữ liệu riêng tư cho đến khi bạn chủ động công khai.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.show_career_direction}
                onChange={(e) => setForm({ ...form, show_career_direction: e.target.checked })}
                className="h-5 w-5 accent-[#1E7A69]"
              />
            </label>
          </div>

          {/* Study & Location */}
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 space-y-4">
            <h2 className="font-display text-[17px] font-bold text-[#18201E]">
              Học tập & Trạng thái kết nối
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="university" className="mb-1 block text-[13px] font-medium text-[#344054]">
                  Trường đại học
                </label>
                <input
                  id="university"
                  value={form.university}
                  onChange={(e) => setForm({ ...form, university: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="major" className="mb-1 block text-[13px] font-medium text-[#344054]">
                  Chuyên ngành
                </label>
                <input
                  id="major"
                  value={form.major}
                  onChange={(e) => setForm({ ...form, major: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="academic_year" className="mb-1 block text-[13px] font-medium text-[#344054]">
                  Năm học
                </label>
                <input
                  id="academic_year"
                  value={form.academic_year}
                  onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="location" className="mb-1 block text-[13px] font-medium text-[#344054]">
                  Địa điểm
                </label>
                <input
                  id="location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="availability_label" className="mb-1 block text-[13px] font-medium text-[#344054]">
                Trạng thái sẵn sàng kết nối
              </label>
              <input
                id="availability_label"
                value={form.availability_label}
                onChange={(e) => setForm({ ...form, availability_label: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3.5 py-2 text-[14px]"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Visibility & Media Selection */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4">
            <h2 className="font-display text-[16px] font-bold text-[#18201E]">Trạng thái công khai</h2>
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[13px] font-medium text-[#344054]">
                Công khai Portfolio (`is_public`)
              </span>
              <input
                type="checkbox"
                checked={form.is_public}
                onChange={(e) => setForm({ ...form, is_public: e.target.checked })}
                className="h-5 w-5 accent-[#1E7A69]"
              />
            </label>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="min-h-[44px] w-full rounded-lg bg-[#1E7A69] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#176254] cursor-pointer disabled:opacity-60"
            >
              {saveMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ'}
            </button>
          </div>

          <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4">
            <h2 className="font-display text-[16px] font-bold text-[#18201E]">Ảnh đại diện & Ảnh Hero</h2>
            <div>
              <label htmlFor="hero_media_id" className="mb-1 block text-[12px] font-medium text-[#344054]">
                Ảnh Hero (chọn từ Media Library)
              </label>
              <select
                id="hero_media_id"
                value={form.hero_media_id}
                onChange={(e) => setForm({ ...form, hero_media_id: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
              >
                <option value="">— Không chọn —</option>
                {mediaList.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.alt_text || m.url.slice(0, 40)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="avatar_media_id" className="mb-1 block text-[12px] font-medium text-[#344054]">
                Ảnh đại diện (Avatar)
              </label>
              <select
                id="avatar_media_id"
                value={form.avatar_media_id}
                onChange={(e) => setForm({ ...form, avatar_media_id: e.target.value })}
                className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
              >
                <option value="">— Không chọn —</option>
                {mediaList.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.alt_text || m.url.slice(0, 40)}
                  </option>
                ))}
              </select>
            </div>
            <Link
              to="/admin/media"
              className="block text-center text-[12px] font-semibold text-[#1E7A69] hover:underline"
            >
              + Tải ảnh mới trong Media Library
            </Link>
          </div>
        </div>
      </form>

      {/* Social / Contact Links Manager */}
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 space-y-4">
        <h2 className="font-display text-[17px] font-bold text-[#18201E]">Liên kết liên hệ & Mạng xã hội</h2>
        <div className="divide-y divide-[#E4E7EC] border-y border-[#E4E7EC]">
          {socialLinks.map((l) => (
            <div key={l.id} className="flex items-center justify-between gap-4 py-3 text-[14px]">
              <div>
                <span className="font-semibold uppercase text-[11px] text-[#1E7A69] mr-2">
                  {l.platform}
                </span>
                <span className="font-medium text-[#18201E]">{l.label || l.url}</span>
                <span className="ml-2 text-[12px] text-[#667085]">({l.url})</span>
              </div>
              <button
                type="button"
                onClick={() => deleteLinkMutation.mutate(l.id)}
                aria-label="Xóa liên kết"
                className="rounded p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
              >
                <Trash size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <select
            value={newLink.platform}
            onChange={(e) => setNewLink({ ...newLink, platform: e.target.value as SocialPlatform })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
          >
            <option value="email">Email</option>
            <option value="behance">Behance</option>
            <option value="linkedin">LinkedIn</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
            <option value="github">GitHub</option>
            <option value="website">Website</option>
            <option value="phone">Phone</option>
          </select>
          <input
            placeholder="Nhãn hiển thị"
            value={newLink.label}
            onChange={(e) => setNewLink({ ...newLink, label: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
          />
          <input
            placeholder="URL hoặc địa chỉ email"
            value={newLink.url}
            onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
          />
          <button
            type="button"
            onClick={() => newLink.url.trim() && addLinkMutation.mutate()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#18201E] px-3 py-2 text-[13px] font-semibold text-white hover:bg-[#1E7A69] cursor-pointer"
          >
            <Plus size={15} />
            <span>Thêm liên kết</span>
          </button>
        </div>
      </div>
    </div>
  );
}
