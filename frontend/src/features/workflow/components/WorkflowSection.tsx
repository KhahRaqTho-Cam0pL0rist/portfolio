import { type WorkflowStep } from '@/types/portfolio';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

interface WorkflowSectionProps {
  steps: WorkflowStep[];
  title?: string | null;
  description?: string | null;
}

export function WorkflowSection({ steps, title, description }: WorkflowSectionProps) {
  const visible = steps
    .filter((s) => s.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order);

  if (visible.length === 0) return null;

  return (
    <section
      id="workflow"
      className="portfolio-section border-t border-[var(--color-border)] bg-[var(--color-surface-soft)]"
    >
      <div className="portfolio-container">
        <ScrollReveal>
          <SectionHeading
            title={title || 'Quy trình sáng tạo'}
            description={description}
            variant="split-intro"
          />
        </ScrollReveal>

        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((step, idx) => (
            <ScrollReveal as="li" key={step.id} delayMs={Math.min(idx * 65, 220)}>
              <div className="flex h-full flex-col border-t-2 border-[var(--color-primary)] pt-5">
                <span className="tabular-nums font-display text-[length:var(--text-xs)] font-bold tracking-[0.12em] text-[var(--color-primary)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-display text-[18px] font-bold text-[var(--color-heading)]">
                  {step.title}
                </h3>
                {step.description && (
                  <p className="mt-2.5 text-[length:var(--text-sm)] leading-[var(--leading-sm)] text-[var(--color-body)]">
                    {step.description}
                  </p>
                )}
              </div>
            </ScrollReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
