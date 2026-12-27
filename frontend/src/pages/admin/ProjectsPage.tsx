import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PencilSimple, Plus, Star, Tag, Trash } from '@phosphor-icons/react';
import { apiClient } from '@/services/api-client';
import { type Project, type ProjectTag } from '@/types/portfolio';

export function ProjectsPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [newTagName, setNewTagName] = useState('');

  const { data: allProjects = [] } = useQuery({
    queryKey: ['admin', 'projects', 'all-years'],
    queryFn: () => apiClient.get<Project[]>('/admin/projects'),
  });

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    for (const p of allProjects) {
      if (typeof p.year === 'number') {
        years.add(p.year);
      } else if (p.start_date && p.start_date.length >= 4) {
        const y = Number(p.start_date.slice(0, 4));
        if (Number.isInteger(y)) years.add(y);
      }
    }
    return [...years].sort((a, b) => b - a);
  }, [allProjects]);

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['admin', 'projects', statusFilter, yearFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (yearFilter !== 'all') params.set('year', yearFilter);
      const qs = params.toString();
      return apiClient.get<Project[]>(qs ? `/admin/projects?${qs}` : '/admin/projects');
    },
  });

  const { data: tags = [] } = useQuery({
    queryKey: ['admin', 'project-tags'],
    queryFn: () => apiClient.get<(ProjectTag & { project_count: number })[]>('/admin/project-tags'),
  });

  const createTag = useMutation({
    mutationFn: () => apiClient.post('/admin/project-tags', { name: newTagName }),
    onSuccess: () => {
      setNewTagName('');
      void qc.invalidateQueries({ queryKey: ['admin', 'project-tags'] });
    },
  });

  const deleteTag = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/project-tags/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'project-tags'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'projects'] });
    },
  });

  const deleteProject = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/projects/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'projects'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      void qc.invalidateQueries({ queryKey: ['public', 'projects'] });
      void qc.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });

  const togglePublish = useMutation({
    mutationFn: (p: Project) =>
      apiClient.patch(`/admin/projects/${p.id}`, {
        publication_status: p.publication_status === 'published' ? 'draft' : 'published',
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'projects'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      void qc.invalidateQueries({ queryKey: ['public', 'projects'] });
      void qc.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] font-bold text-[#18201E]">Quản lý Dự án & Tags</h1>
          <p className="text-[14px] text-[#52605C]">
            Tạo dự án mới, gắn nhiều thể loại (many-to-many), quản lý ảnh bìa, video và trạng thái công khai.
          </p>
        </div>
        <Link
          to="/admin/projects/new"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#1E7A69] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#176254]"
        >
          <Plus size={18} />
          <span>Thêm dự án mới</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#18201E] text-white'
                  : 'border border-[#D0D5DD] bg-white text-[#344054]'
              }`}
            >
              {st === 'all' ? 'Tất cả' : st === 'published' ? 'Đã công khai' : 'Bản nháp'}
            </button>
          ))}
        </div>

        {availableYears.length > 0 && (
          <div className="flex items-center gap-2">
            <label htmlFor="admin-project-year-filter" className="text-[13px] font-medium text-[#52605C]">
              Lọc theo năm:
            </label>
            <select
              id="admin-project-year-filter"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-[13px] font-medium text-[#18201E]"
            >
              <option value="all">Tất cả năm</option>
              {availableYears.map((y) => (
                <option key={y} value={String(y)}>
                  Năm {y}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Projects List */}
      <div className="rounded-xl border border-[#E4E7EC] bg-white divide-y divide-[#E4E7EC]">
        {isLoading ? (
          <p className="p-6 text-[14px] text-[#52605C]">Đang tải danh sách dự án...</p>
        ) : projects.length === 0 ? (
          <p className="p-6 text-center text-[14px] text-[#667085]">Chưa có dự án nào.</p>
        ) : (
          projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3.5">
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E4E7EC] bg-[#F2F4F7]">
                  {p.cover_media?.thumbnail_url || p.cover_media?.url ? (
                    <img
                      src={p.cover_media.thumbnail_url || p.cover_media.url}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[16px] font-bold text-[#18201E]">{p.title}</h2>
                    {p.is_featured && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                        <Star size={12} weight="fill" /> Nổi bật
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-[#52605C]">
                    /{p.slug} {p.role ? `· ${p.role}` : ''}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span
                        key={t.id}
                        className="rounded bg-[#E8F2EC] px-2 py-0.5 text-[11px] font-medium text-[#176254]"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => togglePublish.mutate(p)}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                    p.publication_status === 'published'
                      ? 'bg-[#ECFDF3] text-[#15803D]'
                      : 'bg-[#FFFBEB] text-[#B45309]'
                  }`}
                >
                  {p.publication_status === 'published' ? 'Published' : 'Draft'}
                </button>
                <Link
                  to={`/admin/projects/${p.id}/edit`}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D0D5DD] px-3 py-1.5 text-[13px] font-medium text-[#344054] hover:border-[#1E7A69]"
                >
                  <PencilSimple size={15} />
                  <span>Sửa</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Xóa dự án "${p.title}"?`)) {
                      deleteProject.mutate(p.id);
                    }
                  }}
                  aria-label={`Xóa ${p.title}`}
                  className="rounded-lg p-2 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <Trash size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tags Management Panel */}
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Tag size={18} className="text-[#1E7A69]" />
          <h2 className="font-display text-[16px] font-bold">Quản lý Project Tags ({tags.length})</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <span
              key={t.id}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E4E7EC] bg-[#F8F9FA] px-3 py-1.5 text-[13px] font-medium"
            >
              <span>
                {t.name} <span className="text-[#667085]">({t.project_count})</span>
              </span>
              <button
                type="button"
                onClick={() => deleteTag.mutate(t.id)}
                aria-label={`Xóa tag ${t.name}`}
                className="text-[#B91C1C] hover:opacity-75 cursor-pointer"
              >
                <Trash size={13} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex max-w-md gap-2">
          <input
            placeholder="Tên tag mới (VD: Commercial, Color Grading)..."
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            className="flex-1 rounded-lg border border-[#D0D5DD] px-3 py-2 text-[13px]"
          />
          <button
            type="button"
            onClick={() => newTagName.trim() && createTag.mutate()}
            className="rounded-lg bg-[#18201E] px-4 py-2 text-[13px] font-semibold text-white cursor-pointer"
          >
            Tạo Tag
          </button>
        </div>
      </div>
    </div>
  );
}
