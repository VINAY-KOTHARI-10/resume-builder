import { createContext, useContext, useEffect, useState } from 'react';

// TYPES
import type {
  ThemeColorKeys,
  ThemeColorValues,
  ThemeFontKeys,
  ThemeFontValues,
} from '../types/theme';

// CONFIGS
import {
  themeColorsReadOnly,
  themeFontsReadOnly,
  resumeTemplates,
  TEMPLATE_STORAGE_KEY,
  type TemplateLayout,
} from '../config/theme-config';

interface ResumeThemeContextType {
  color: ThemeColorValues;
  changeThemeColor: (colorKey: ThemeColorKeys) => void;
  font: ThemeFontValues;
  changeThemeFont: (fontKey: ThemeFontKeys) => void;
  layout: TemplateLayout;
  changeTemplate: (templateId: string) => void;
}

export const ResumeThemeContext = createContext<ResumeThemeContextType>({
  color: themeColorsReadOnly.black,
  changeThemeColor: (_colorKey: ThemeColorKeys) => {},
  font: themeFontsReadOnly.timesNewRoman,
  changeThemeFont: (_fontKey: ThemeFontKeys) => {},
  layout: 'classic',
  changeTemplate: (_templateId: string) => {},
});

export const ResumeThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [color, updateThemeColor] = useState<ThemeColorValues>(
    themeColorsReadOnly.black,
  );
  const [font, updateThemeFont] = useState<ThemeFontValues>(
    themeFontsReadOnly.timesNewRoman,
  );

  const [layout, updateLayout] = useState<TemplateLayout>('classic');

  const changeTemplate = (templateId: string) => {
    const t = resumeTemplates.find((x) => x.id === templateId);
    if (!t) return;
    updateThemeColor(themeColorsReadOnly[t.color]);
    updateThemeFont(themeFontsReadOnly[t.font]);
    updateLayout(t.layout);
    try {
      window.localStorage.setItem(TEMPLATE_STORAGE_KEY, t.id);
    } catch {
      // localStorage unavailable
    }
  };

  // Apply the template chosen in the gallery (if any).
  useEffect(() => {
    try {
      const id = window.localStorage.getItem(TEMPLATE_STORAGE_KEY);
      const t = resumeTemplates.find((x) => x.id === id);
      if (t) {
        updateThemeColor(themeColorsReadOnly[t.color]);
        updateThemeFont(themeFontsReadOnly[t.font]);
        updateLayout(t.layout);
      }
    } catch {
      // localStorage unavailable
    }
  }, []);

  const changeThemeColor = (colorKey: ThemeColorKeys) => {
    updateThemeColor(themeColorsReadOnly[colorKey]);
  };

  const changeThemeFont = (fontKey: ThemeFontKeys) => {
    updateThemeFont(themeFontsReadOnly[fontKey]);
  };

  return (
    <ResumeThemeContext.Provider
      value={{
        color,
        changeThemeColor,
        font,
        changeThemeFont,
        layout,
        changeTemplate,
      }}
    >
      {children}
    </ResumeThemeContext.Provider>
  );
};

export const useResumeTheme = () => {
  const context = useContext(ResumeThemeContext);

  if (!context) {
    throw new Error('useResumeTheme must be used within a ThemeProvider');
  }

  return context;
};
