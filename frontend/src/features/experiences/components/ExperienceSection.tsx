import { CheckCircle } from '@phosphor-icons/react';
import { type ExperienceItem } from '@/types/portfolio';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

interface ExperienceSectionProps {
  items: ExperienceItem[];
  title?: string | null;
  description?: string | null;
}

function formatPeriod(start?: string | null, end?: string | null, isCurrent?: boolean): string {
  const fmt = (dateStr?: string | null) => {
    if (!dateStr) return '';
    const [year, month] = dateStr.split('-');
    return month ? `${month}/${year}` : year;
  };
  const s = fmt(start);
  const e = isCurrent ? 'Hiện tại' : fmt(end);
  if (s && e) return `${s} — ${e}`;
  return s || e || '';
}

export function ExperienceSection({ items, title }: ExperienceSectionProps) {
  const published = items
    .filter((i) => i.publication_status === 'published')
    .sort((a, b) => a.sort_order - b.sort_order);

  if (published.length === 0) return null;

  return (
    <section id="experience" className="scroll-mt-[var(--scroll-offset)] border-t border-[var(--color-border)] py-14 md:py-16">
      <div className="portfolio-container">
        <div className="grid gap-8 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-4">
            <h2 className="font-display text-[length:var(--text-h2)] font-bold tracking-[var(--tracking-h2)] text-[var(--color-heading)]">
              {title || 'Kinh nghiệm & Cộng tác'}
            </h2>
          </ScrollReveal>

          <ol className="lg:col-span-8 divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] lg:border-t-0">
            {published.map((item, idx) => {
              const period = formatPeriod(item.start_date, item.end_date, item.is_current);
              return (
                <ScrollReveal as="li" key={item.id} delayMs={idx * 60} className="py-6 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-[length:var(--text-h3)] font-bold text-[var(--color-heading)]">
                      {item.position}
                    </h3>
                    {period && (
                      <span className="font-mono tabular-nums text-[length:var(--text-xs)] font-semibold text-[var(--color-primary)]">
                        {period}
                      </span>
                    )}
                  </div>
                  {item.organization && (
                    <p className="mt-1 text-[length:var(--text-sm)] font-medium text-[var(--color-muted)]">
                      {item.organization}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-2.5 max-w-[var(--measure-prose)] text-[length:var(--text-sm)] leading-[var(--leading-sm)] text-[var(--color-body)]">
                      {item.description}
                    </p>
                  )}
                  {item.achievements && (
                    <p className="mt-2.5 flex items-start gap-2 text-[length:var(--text-xs)] font-medium text-[var(--color-heading)]">
                      <CheckCircle
                        size={15}
                        weight="regular"
                        className="mt-0.5 shrink-0 text-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                      <span>{item.achievements}</span>
                    </p>
                  )}
                </ScrollReveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
