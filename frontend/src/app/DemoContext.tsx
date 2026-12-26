import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  type PortfolioSettings,
  type PublicPortfolioPayload,
  type TemplateKey,
  type ThemeKey,
} from '@/types/portfolio';
import { DEMO_PORTFOLIO_DATA } from '@/data/demoPortfolio';

interface DemoContextValue {
  portfolio: PublicPortfolioPayload;
  setTemplate: (template: TemplateKey) => void;
  setTheme: (theme: ThemeKey) => void;
  toggleCareerDirection: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoPortfolioProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<PortfolioSettings>(DEMO_PORTFOLIO_DATA.settings);
  const [showCareerDirection, setShowCareerDirection] = useState<boolean>(
    DEMO_PORTFOLIO_DATA.profile.show_career_direction
  );

  const setTemplate = (template_key: TemplateKey) => {
    setSettings((prev) => ({
      ...prev,
      template_key,
      component_config: {
        ...prev.component_config,
        hero:
          template_key === 'cinematic-dark'
            ? 'editorial'
            : template_key === 'creative-grid'
              ? 'centered'
              : 'split',
        projects:
          template_key === 'cinematic-dark'
            ? 'two-column'
            : template_key === 'creative-grid'
              ? 'three-column'
              : 'featured-plus-grid',
      },
    }));
  };

  const setTheme = (theme_key: ThemeKey) => {
    setSettings((prev) => ({ ...prev, theme_key }));
  };

  const toggleCareerDirection = () => {
    setShowCareerDirection((prev) => !prev);
  };

  const portfolio: PublicPortfolioPayload = {
    ...DEMO_PORTFOLIO_DATA,
    profile: {
      ...DEMO_PORTFOLIO_DATA.profile,
      show_career_direction: showCareerDirection,
    },
    settings,
  };

  return (
    <DemoContext.Provider
      value={{ portfolio, setTemplate, setTheme, toggleCareerDirection }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemoPortfolio() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemoPortfolio must be used inside DemoPortfolioProvider');
  return ctx;
}
