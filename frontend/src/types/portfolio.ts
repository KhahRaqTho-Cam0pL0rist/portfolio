export type TemplateKey = 'editorial-mint' | 'cinematic-dark' | 'creative-grid';
export type ThemeKey = 'editorial-mint' | 'cinematic-dark' | 'warm-neutral' | 'bold-creative';
export type PublicationStatus = 'draft' | 'published';

export type SectionKey =
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'workflow'
  | 'contact';

export type HeroVariant = 'split' | 'centered' | 'editorial';
export type AboutVariant = 'text-portrait' | 'editorial-block' | 'split-facts';
export type SkillsVariant = 'categorized' | 'icon-grid' | 'list';
export type ProjectsVariant = 'featured-plus-grid' | 'three-column' | 'two-column' | 'horizontal';
export type ExperienceVariant = 'timeline' | 'cards';
export type ContactVariant = 'split' | 'centered';

export type ParticipationType = 'personal' | 'team' | 'commercial' | 'academic' | 'other';
export type VideoProvider = 'youtube' | 'vimeo' | 'google_drive' | 'other';
export type SocialPlatform =
  | 'email'
  | 'phone'
  | 'facebook'
  | 'linkedin'
  | 'behance'
  | 'instagram'
  | 'github'
  | 'website'
  | 'other';

export interface MediaAsset {
  id: string;
  media_type: 'image' | 'video' | 'document' | 'audio';
  source_type: 'upload' | 'external';
  url: string;
  external_url?: string | null;
  provider?: VideoProvider | null;
  provider_media_id?: string | null;
  embed_url?: string | null;
  thumbnail_url?: string | null;
  alt_text?: string | null;
  width?: number | null;
  height?: number | null;
  focal_point?: string | null;
}

export interface ProfileData {
  display_name: string;
  full_name?: string | null;
  eyebrow_label?: string | null;
  headline?: string | null;
  /** Canonical free-text attribute stored on users.career_direction */
  career_direction?: string | null;
  /** Opt-in visibility flag stored on user_profiles.show_career_direction */
  show_career_direction: boolean;
  short_bio?: string | null;
  about_content?: string | null;
  creative_quote?: string | null;
  university?: string | null;
  major?: string | null;
  academic_year?: string | null;
  location?: string | null;
  availability_label?: string | null;
  floating_labels?: string[];
  avatar_media?: MediaAsset | null;
  hero_media?: MediaAsset | null;
  is_public: boolean;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label?: string | null;
  url: string;
  is_visible: boolean;
  sort_order: number;
}

export interface SkillGroup {
  id: string;
  name: string;
  description?: string | null;
  sort_order: number;
  is_visible: boolean;
}

export interface Skill {
  id: string;
  group_id?: string | null;
  name: string;
  description?: string | null;
  proficiency_label?: string | null;
  icon_name?: string | null;
  sort_order: number;
  is_visible: boolean;
  publication_status: PublicationStatus;
}

export interface ProjectTag {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  color?: string | null;
}

export interface ProjectMediaItem {
  id: string;
  media_asset: MediaAsset;
  display_role: 'gallery' | 'trailer' | 'supporting' | 'thumbnail';
  caption?: string | null;
  sort_order: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  short_description?: string | null;
  description?: string | null;
  participation_type?: ParticipationType | null;
  role?: string | null;
  tools: string[];
  cover_media?: MediaAsset | null;
  media_items: ProjectMediaItem[];
  tags: ProjectTag[];
  start_date?: string | null;
  end_date?: string | null;
  year?: number;
  external_url?: string | null;
  external_link_label?: string | null;
  is_featured: boolean;
  sort_order: number;
  publication_status: PublicationStatus;
}

export interface ExperienceItem {
  id: string;
  position: string;
  organization?: string | null;
  description?: string | null;
  achievements?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_current: boolean;
  sort_order: number;
  publication_status: PublicationStatus;
}

export interface EducationItem {
  id: string;
  institution: string;
  major?: string | null;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  achievement?: string | null;
  sort_order: number;
  publication_status: PublicationStatus;
}

export interface WorkflowStep {
  id: string;
  title: string;
  description?: string | null;
  icon_name?: string | null;
  sort_order: number;
  is_visible: boolean;
}

export interface PortfolioSectionConfig {
  id: string;
  section_key: SectionKey;
  title_override?: string | null;
  description_override?: string | null;
  is_enabled: boolean;
  sort_order: number;
}

export interface ColorConfig {
  background?: string;
  surface?: string;
  primary?: string;
  heading?: string;
  body?: string;
  muted?: string;
  border?: string;
}

export interface ComponentConfig {
  hero?: HeroVariant;
  about?: AboutVariant;
  skills?: SkillsVariant;
  projects?: ProjectsVariant;
  experience?: ExperienceVariant;
  contact?: ContactVariant;
}

export interface PortfolioSettings {
  template_key: TemplateKey;
  theme_key: ThemeKey;
  color_config: ColorConfig;
  component_config: ComponentConfig;
}

export interface PublicProjectsPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface AvailableYearSummary {
  year: number;
  count: number;
}

export interface PublicProjectsResponse {
  items: Project[];
  pagination: PublicProjectsPagination;
  filters: {
    year: number | null;
    tag: string | null;
    q: string | null;
    available_years: AvailableYearSummary[];
  };
}

export interface PublicPortfolioPayload {
  is_demo?: boolean;
  profile: ProfileData;
  social_links: SocialLink[];
  skill_groups: SkillGroup[];
  skills: Skill[];
  projects: Project[];
  project_tags: ProjectTag[];
  experiences: ExperienceItem[];
  educations: EducationItem[];
  workflow_steps: WorkflowStep[];
  sections: PortfolioSectionConfig[];
  settings: PortfolioSettings;
}
