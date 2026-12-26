import { type FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash } from '@phosphor-icons/react';
import { apiClient } from '@/services/api-client';
import { type EducationItem, type ExperienceItem, type WorkflowStep } from '@/types/portfolio';

export function ExperiencePage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    position: '',
    organization: '',
    description: '',
    achievements: '',
    start_date: '',
    end_date: '',
    is_current: false,
    publication_status: 'published' as 'draft' | 'published',
  });

  const { data: items = [] } = useQuery({
    queryKey: ['admin', 'experiences'],
    queryFn: () => apiClient.get<ExperienceItem[]>('/admin/experiences'),
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiClient.post('/admin/experiences', {
        ...form,
        organization: form.organization || null,
        description: form.description || null,
        achievements: form.achievements || null,
        start_date: form.start_date || null,
        end_date: form.is_current ? null : form.end_date || null,
        sort_order: items.length + 1,
      }),
    onSuccess: () => {
      setForm({
        position: '',
        organization: '',
        description: '',
        achievements: '',
        start_date: '',
        end_date: '',
        is_current: false,
        publication_status: 'published',
      });
      void qc.invalidateQueries({ queryKey: ['admin', 'experiences'] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/experiences/${id}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin', 'experiences'] }),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.position.trim()) createMut.mutate();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-[24px] font-bold">Quản lý Kinh nghiệm</h1>
      <form onSubmit={handleSubmit} className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Vị trí / Vai trò *"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
          />
          <input
            placeholder="Tổ chức / CLB / Studio"
            value={form.organization}
            onChange={(e) => setForm({ ...form, organization: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
          />
          <input
            type="date"
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
          />
          <input
            type="date"
            disabled={form.is_current}
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px] disabled:bg-[#F2F4F7]"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Mô tả công việc..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
        />
        <input
          placeholder="Thành tựu nổi bật (tùy chọn)"
          value={form.achievements}
          onChange={(e) => setForm({ ...form, achievements: e.target.value })}
          className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={form.is_current}
              onChange={(e) => setForm({ ...form, is_current: e.target.checked })}
              className="accent-[#1E7A69]"
            />
            <span>Đang tiếp tục</span>
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E7A69] px-4 py-2 text-[13px] font-semibold text-white cursor-pointer"
          >
            <Plus size={15} /> Thêm kinh nghiệm
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-[#E4E7EC] bg-white divide-y divide-[#E4E7EC]">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-semibold text-[15px]">{item.position}</p>
              <p className="text-[12px] text-[#667085]">{item.organization}</p>
            </div>
            <button
              type="button"
              onClick={() => window.confirm('Xóa mục này?') && deleteMut.mutate(item.id)}
              className="rounded p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
            >
              <Trash size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducationPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    institution: '',
    major: '',
    description: '',
    achievement: '',
    start_date: '',
    end_date: '',
    publication_status: 'published' as 'draft' | 'published',
  });

  const { data: items = [] } = useQuery({
    queryKey: ['admin', 'educations'],
    queryFn: () => apiClient.get<EducationItem[]>('/admin/educations'),
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiClient.post('/admin/educations', {
        ...form,
        major: form.major || null,
        description: form.description || null,
        achievement: form.achievement || null,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        sort_order: items.length + 1,
      }),
    onSuccess: () => {
      setForm({
        institution: '',
        major: '',
        description: '',
        achievement: '',
        start_date: '',
        end_date: '',
        publication_status: 'published',
      });
      void qc.invalidateQueries({ queryKey: ['admin', 'educations'] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/educations/${id}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin', 'educations'] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-[24px] font-bold">Quản lý Học vấn</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (form.institution.trim()) createMut.mutate();
        }}
        className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-3"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Tên trường *"
            value={form.institution}
            onChange={(e) => setForm({ ...form, institution: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
          />
          <input
            placeholder="Chuyên ngành"
            value={form.major}
            onChange={(e) => setForm({ ...form, major: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
          />
          <input
            type="date"
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
          />
          <input
            type="date"
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
          />
        </div>
        <input
          placeholder="Thành tích / Chứng chỉ (tùy chọn)"
          value={form.achievement}
          onChange={(e) => setForm({ ...form, achievement: e.target.value })}
          className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E7A69] px-4 py-2 text-[13px] font-semibold text-white cursor-pointer"
        >
          <Plus size={15} /> Thêm học vấn
        </button>
      </form>

      <div className="rounded-xl border border-[#E4E7EC] bg-white divide-y divide-[#E4E7EC]">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-semibold text-[15px]">{item.institution}</p>
              <p className="text-[12px] text-[#667085]">{item.major}</p>
            </div>
            <button
              type="button"
              onClick={() => window.confirm('Xóa mục học vấn này?') && deleteMut.mutate(item.id)}
              className="rounded p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
            >
              <Trash size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WorkflowPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const { data: steps = [] } = useQuery({
    queryKey: ['admin', 'workflow-steps'],
    queryFn: () => apiClient.get<WorkflowStep[]>('/admin/workflow-steps'),
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiClient.post('/admin/workflow-steps', {
        title,
        description: description || null,
        sort_order: steps.length + 1,
        is_visible: true,
      }),
    onSuccess: () => {
      setTitle('');
      setDescription('');
      void qc.invalidateQueries({ queryKey: ['admin', 'workflow-steps'] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/workflow-steps/${id}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin', 'workflow-steps'] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-[24px] font-bold">Quản lý Quy trình sáng tạo</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) createMut.mutate();
        }}
        className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-3"
      >
        <input
          required
          placeholder="Tên bước (VD: Tiền kỳ & Storyboard)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
        />
        <textarea
          rows={2}
          placeholder="Mô tả bước thực hiện..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E7A69] px-4 py-2 text-[13px] font-semibold text-white cursor-pointer"
        >
          <Plus size={15} /> Thêm bước quy trình
        </button>
      </form>

      <div className="rounded-xl border border-[#E4E7EC] bg-white divide-y divide-[#E4E7EC]">
        {steps.map((s, idx) => (
          <div key={s.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-semibold text-[15px]">
                {String(idx + 1).padStart(2, '0')}. {s.title}
              </p>
              <p className="text-[12px] text-[#667085]">{s.description}</p>
            </div>
            <button
              type="button"
              onClick={() => window.confirm('Xóa bước này?') && deleteMut.mutate(s.id)}
              className="rounded p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
            >
              <Trash size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
