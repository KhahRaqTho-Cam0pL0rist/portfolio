import {
  Camera,
  FilmStrip,
  Layout,
  Sliders,
  Sparkle,
  VideoCamera,
  Waveform,
} from '@phosphor-icons/react';
import { type Skill, type SkillGroup, type SkillsVariant } from '@/types/portfolio';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Badge } from '@/components/ui/Badge';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

interface SkillsSectionProps {
  groups: SkillGroup[];
  skills: Skill[];
  title?: string | null;
  description?: string | null;
  variant?: SkillsVariant;
}

function renderSkillIcon(iconName?: string | null) {
  const props = { size: 18, weight: 'regular' as const, 'aria-hidden': true as const };
  switch (iconName) {
    case 'film-strip':
      return <FilmStrip {...props} />;
    case 'sliders':
      return <Sliders {...props} />;
    case 'waveform':
      return <Waveform {...props} />;
    case 'video-camera':
      return <VideoCamera {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'sparkle':
      return <Sparkle {...props} />;
    case 'layout':
      return <Layout {...props} />;
    default:
      return <Sparkle {...props} />;
  }
}

export function SkillsSection({
  groups,
  skills,
  title,
  description,
  variant = 'categorized',
}: SkillsSectionProps) {
  const publishedSkills = skills
    .filter((s) => s.publication_status === 'published' && s.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order);

  if (publishedSkills.length === 0) return null;

  const visibleGroups = groups
    .filter((g) => g.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order);

  const groupedEntries = visibleGroups
    .map((group) => ({
      group,
      items: publishedSkills.filter((s) => s.group_id === group.id),
    }))
    .filter((entry) => entry.items.length > 0);

  const ungrouped = publishedSkills.filter(
    (s) => !s.group_id || !visibleGroups.some((g) => g.id === s.group_id)
  );

  return (
    <section id="skills" className="portfolio-section border-t border-[var(--color-border)]">
      <div className="portfolio-container">
        <ScrollReveal>
          <SectionHeading
            title={title || 'Kỹ năng & Công cụ'}
            description={description}
            variant="split-intro"
          />
        </ScrollReveal>

        {variant === 'icon-grid' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publishedSkills.map((skill, idx) => (
              <ScrollReveal key={skill.id} delayMs={idx * 50}>
                <div className="flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-soft)] text-[var(--color-primary)]">
                      {renderSkillIcon(skill.icon_name)}
                    </span>
                    {skill.proficiency_label && (
                      <Badge variant="outline">{skill.proficiency_label}</Badge>
                    )}
                  </div>
                  <div className="mt-4 space-y-1.5">
                    <h3 className="font-display text-[17px] font-semibold text-[var(--color-heading)]">
                      {skill.name}
                    </h3>
                    {skill.description && (
                      <p className="text-[length:var(--text-sm)] leading-[var(--leading-sm)] text-[var(--color-muted)]">
                        {skill.description}
                      </p>
                    )}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          /* Default Categorized Editorial Index (Hairline-separated columns, not generic card grid) */
          <div className="grid gap-10 lg:grid-cols-3">
            {groupedEntries.map(({ group, items }, gIdx) => (
              <ScrollReveal key={group.id} delayMs={gIdx * 70}>
                <div className="border-t-2 border-[var(--color-heading)] pt-5">
                  <h3 className="font-display text-[length:var(--text-h3)] font-bold text-[var(--color-heading)]">
                    {group.name}
                  </h3>
                  {group.description && (
                    <p className="mt-1.5 text-[length:var(--text-sm)] text-[var(--color-muted)]">
                      {group.description}
                    </p>
                  )}

                  <ul className="mt-6 divide-y divide-[var(--color-border)]">
                    {items.map((skill) => (
                      <li key={skill.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 text-[var(--color-heading)]">
                            <span className="text-[var(--color-primary)]">
                              {renderSkillIcon(skill.icon_name)}
                            </span>
                            <span className="font-semibold text-[length:var(--text-body)]">
                              {skill.name}
                            </span>
                          </div>
                          {skill.proficiency_label && (
                            <span className="shrink-0 text-[length:var(--text-xs)] font-medium text-[var(--color-primary)]">
                              {skill.proficiency_label}
                            </span>
                          )}
                        </div>
                        {skill.description && (
                          <p className="mt-1.5 pl-7 text-[length:var(--text-sm)] leading-[var(--leading-sm)] text-[var(--color-muted)]">
                            {skill.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            ))}

            {ungrouped.length > 0 && (
              <ScrollReveal delayMs={groupedEntries.length * 70}>
                <div className="border-t-2 border-[var(--color-heading)] pt-5">
                  <h3 className="font-display text-[length:var(--text-h3)] font-bold text-[var(--color-heading)]">
                    Kỹ năng khác
                  </h3>
                  <ul className="mt-6 divide-y divide-[var(--color-border)]">
                    {ungrouped.map((skill) => (
                      <li key={skill.id} className="py-3.5 first:pt-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--color-heading)]">
                            {skill.name}
                          </span>
                          {skill.proficiency_label && (
                            <span className="text-[length:var(--text-xs)] text-[var(--color-primary)]">
                              {skill.proficiency_label}
                            </span>
                          )}
                        </div>
                        {skill.description && (
                          <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-muted)]">
                            {skill.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
