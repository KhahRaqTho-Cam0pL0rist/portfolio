import { GraduationCap } from '@phosphor-icons/react';
import { type EducationItem } from '@/types/portfolio';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

interface EducationSectionProps {
  items: EducationItem[];
  title?: string | null;
  description?: string | null;
}

function formatYearRange(start?: string | null, end?: string | null): string {
  const s = start?.slice(0, 4) || '';
  const e = end?.slice(0, 4) || '';
  if (s && e) return `${s} — ${e}`;
  return s || e || '';
}

export function EducationSection({ items, title }: EducationSectionProps) {
  const published = items
    .filter((i) => i.publication_status === 'published')
    .sort((a, b) => a.sort_order - b.sort_order);

  if (published.length === 0) return null;

  return (
    <section id="education" className="scroll-mt-[var(--scroll-offset)] border-t border-[var(--color-border)] py-14 md:py-16">
      <div className="portfolio-container">
        <div className="grid gap-8 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-4">
            <h2 className="font-display text-[length:var(--text-h2)] font-bold tracking-[var(--tracking-h2)] text-[var(--color-heading)]">
              {title || 'Học vấn'}
            </h2>
          </ScrollReveal>

          <ol className="lg:col-span-8 divide-y divide-[var(--color-border)]">
            {published.map((item, idx) => {
              const years = formatYearRange(item.start_date, item.end_date);
              return (
                <ScrollReveal as="li" key={item.id} delayMs={idx * 60} className="py-5 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-[length:var(--text-h3)] font-bold text-[var(--color-heading)]">
                      {item.institution}
                    </h3>
                    {years && (
                      <span className="font-mono tabular-nums text-[length:var(--text-xs)] font-semibold text-[var(--color-primary)]">
                        {years}
                      </span>
                    )}
                  </div>
                  {item.major && (
                    <p className="mt-1 inline-flex items-center gap-1.5 text-[length:var(--text-sm)] font-medium text-[var(--color-heading)]">
                      <GraduationCap size={16} weight="regular" className="text-[var(--color-primary)]" aria-hidden="true" />
                      <span>{item.major}</span>
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-2 max-w-[var(--measure-prose)] text-[length:var(--text-sm)] text-[var(--color-body)]">
                      {item.description}
                    </p>
                  )}
                  {item.achievement && (
                    <p className="mt-2 text-[length:var(--text-xs)] font-medium text-[var(--color-muted)]">
                      Ghi nhận: {item.achievement}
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
