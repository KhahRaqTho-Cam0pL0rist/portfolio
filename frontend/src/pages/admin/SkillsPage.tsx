import { type FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash } from '@phosphor-icons/react';
import { apiClient } from '@/services/api-client';
import { type Skill, type SkillGroup } from '@/types/portfolio';

export function SkillsPage() {
  const qc = useQueryClient();
  const [groupName, setGroupName] = useState('');
  const [skillForm, setSkillForm] = useState({
    name: '',
    group_id: '',
    description: '',
    proficiency_label: '',
    publication_status: 'published' as 'draft' | 'published',
  });

  const { data: groups = [] } = useQuery({
    queryKey: ['admin', 'skill-groups'],
    queryFn: () => apiClient.get<SkillGroup[]>('/admin/skill-groups'),
  });

  const { data: skills = [] } = useQuery({
    queryKey: ['admin', 'skills'],
    queryFn: () => apiClient.get<Skill[]>('/admin/skills'),
  });

  const createGroup = useMutation({
    mutationFn: () => apiClient.post('/admin/skill-groups', { name: groupName, sort_order: groups.length + 1 }),
    onSuccess: () => {
      setGroupName('');
      void qc.invalidateQueries({ queryKey: ['admin', 'skill-groups'] });
    },
  });

  const createSkill = useMutation({
    mutationFn: () =>
      apiClient.post('/admin/skills', {
        name: skillForm.name,
        group_id: skillForm.group_id || null,
        description: skillForm.description || null,
        proficiency_label: skillForm.proficiency_label || null,
        publication_status: skillForm.publication_status,
        sort_order: skills.length + 1,
      }),
    onSuccess: () => {
      setSkillForm({
        name: '',
        group_id: '',
        description: '',
        proficiency_label: '',
        publication_status: 'published',
      });
      void qc.invalidateQueries({ queryKey: ['admin', 'skills'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });

  const toggleSkillStatus = useMutation({
    mutationFn: (s: Skill) =>
      apiClient.patch(`/admin/skills/${s.id}`, {
        publication_status: s.publication_status === 'published' ? 'draft' : 'published',
      }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin', 'skills'] }),
  });

  const deleteSkill = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/skills/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'skills'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });

  const handleAddSkill = (e: FormEvent) => {
    e.preventDefault();
    if (!skillForm.name.trim()) return;
    createSkill.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[24px] font-bold text-[#18201E]">Quản lý Kỹ năng</h1>
        <p className="text-[14px] text-[#52605C]">
          Thêm, chỉnh trạng thái công khai/nháp và sắp xếp kỹ năng theo nhóm chuyên môn.
        </p>
      </div>

      {/* Add Group & Skill Forms */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddSkill}
          className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-3 lg:col-span-8"
        >
          <h2 className="font-display text-[16px] font-bold">Thêm kỹ năng mới</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Tên kỹ năng (VD: Premiere Pro)"
              value={skillForm.name}
              onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
              className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
            />
            <select
              value={skillForm.group_id}
              onChange={(e) => setSkillForm({ ...skillForm, group_id: e.target.value })}
              className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
            >
              <option value="">— Chọn nhóm kỹ năng —</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <input
              placeholder="Nhãn mức độ tự mô tả (tùy chọn)"
              value={skillForm.proficiency_label}
              onChange={(e) => setSkillForm({ ...skillForm, proficiency_label: e.target.value })}
              className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
            />
            <select
              value={skillForm.publication_status}
              onChange={(e) =>
                setSkillForm({
                  ...skillForm,
                  publication_status: e.target.value as 'draft' | 'published',
                })
              }
              className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
            >
              <option value="published">Công khai (Published)</option>
              <option value="draft">Bản nháp (Draft)</option>
            </select>
          </div>
          <input
            placeholder="Mô tả ngắn (tùy chọn)"
            value={skillForm.description}
            onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
            className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-[14px]"
          />
          <button
            type="submit"
            disabled={createSkill.isPending}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E7A69] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#176254] cursor-pointer"
          >
            <Plus size={16} />
            <span>Thêm kỹ năng</span>
          </button>
        </form>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-3 lg:col-span-4">
          <h2 className="font-display text-[16px] font-bold">Nhóm kỹ năng ({groups.length})</h2>
          <div className="flex gap-2">
            <input
              placeholder="Tên nhóm mới..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="flex-1 rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
            />
            <button
              type="button"
              onClick={() => groupName.trim() && createGroup.mutate()}
              className="rounded-lg bg-[#18201E] px-3 py-2 text-[13px] font-semibold text-white cursor-pointer"
            >
              Tạo
            </button>
          </div>
          <ul className="divide-y divide-[#E4E7EC] text-[13px]">
            {groups.map((g) => (
              <li key={g.id} className="py-2 font-medium text-[#344054]">
                {g.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Skills Table */}
      <div className="rounded-xl border border-[#E4E7EC] bg-white overflow-hidden">
        <div className="divide-y divide-[#E4E7EC]">
          {skills.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5"
            >
              <div>
                <p className="font-semibold text-[14px] text-[#18201E]">{s.name}</p>
                <p className="text-[12px] text-[#667085]">
                  {groups.find((g) => g.id === s.group_id)?.name || 'Chưa phân nhóm'}
                  {s.proficiency_label ? ` · ${s.proficiency_label}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleSkillStatus.mutate(s)}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                    s.publication_status === 'published'
                      ? 'bg-[#ECFDF3] text-[#15803D]'
                      : 'bg-[#FFFBEB] text-[#B45309]'
                  }`}
                >
                  {s.publication_status === 'published' ? 'Published' : 'Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Xóa kỹ năng "${s.name}"?`)) {
                      deleteSkill.mutate(s.id);
                    }
                  }}
                  aria-label={`Xóa ${s.name}`}
                  className="rounded p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <Trash size={16} />
                </button>
              </div>
            </div>
          ))}
          {skills.length === 0 && (
            <p className="p-6 text-center text-[13px] text-[#667085]">Chưa có kỹ năng nào.</p>
          )}
        </div>
      </div>
    </div>
  );
}
