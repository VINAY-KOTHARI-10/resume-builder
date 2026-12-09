import React from 'react';

// HOOKS
import { useResumeTheme } from '../../context/ResumeThemeContext';
import { useSubscription } from '@resume-builder/hooks/useSubscription';

// TYPES
import type { ThemeColorKeys, ThemeFontKeys } from '../../types/theme';

// CONFIGS
import {
  themeColorsReadOnly,
  themeFontsReadOnly,
} from '../../config/theme-config';

/**
 *
 * @returns React.FC
 * This function is the controller of theme color and font of Resume Builder Application.
 * This React component supplies application with a small navbar containing color pallet and font options.
 */
export const ThemeChangingNavbar: React.FC = () => {
  const { color, changeThemeColor, font, changeThemeFont } = useResumeTheme();
  const { isPremium } = useSubscription();
  const FREE_COLORS = ['black', 'darkBlue'];

  return (
    <div className={'flex flex-col gap-3'}>
      {/* Font Selection */}
      <div className={'flex flex-wrap gap-2'}>
        {Object.entries(themeFontsReadOnly).map(([fontKey, fontName]) => (
          <button
            key={`${fontKey}_${fontName}`}
            className={`flex-none whitespace-nowrap px-3 py-2 rounded-md cursor-pointer transition-all duration-300 ease-in-out hover:shadow-md ${
              font === fontName
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
            onClick={() => changeThemeFont(fontKey as ThemeFontKeys)}
          >
            {fontName}
          </button>
        ))}
      </div>

      {/* Color Selection */}
      <div className={'flex gap-2'}>
        {Object.entries(themeColorsReadOnly).map(([colorName, colorCode]) => (
          <div
            key={`${colorName}_${colorCode}`}
            title={
              !isPremium && !FREE_COLORS.includes(colorName)
                ? 'Premium colour'
                : colorName
            }
            className={`w-5 h-5 rounded-full ${!isPremium && !FREE_COLORS.includes(colorName) ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'} transition-shadow duration-300 ease-in-out hover:shadow-lg transition-colors duration-300 ease-in-out ${color === colorCode ? 'border-2 border-blue-500 shadow-md' : 'border border-gray-300'}`}
            style={{ backgroundColor: colorCode }}
            onClick={() => {
              if (!isPremium && !FREE_COLORS.includes(colorName)) return;
              changeThemeColor(colorName as ThemeColorKeys);
            }}
          />
        ))}
      </div>
    </div>
  );
};
