import React, { createContext, useContext } from 'react';
import {
  Text as RNText,
  TextInput as RNTextInput,
  TextProps as RNTextProps,
  TextInputProps as RNTextInputProps,
} from 'react-native';
import { useSettingsStore } from '../../features/settings/stores/settingsStore';
import {
  AppFontId,
  FontWeightToken,
  resolveFontStyle,
  TypographyVariant,
} from '../../theme/typography';

export const AppFontContext = createContext<AppFontId>('plus_jakarta');

/**
 * Single root subscription to appFont so 100+ text nodes never attach 100+ Zustand
 * listeners during unrelated settings updates or 120 FPS interactions.
 */
export const AppFontProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const appFont = useSettingsStore((s) => s.appFont);
  return <AppFontContext.Provider value={appFont}>{children}</AppFontContext.Provider>;
};

export interface ThemedTextProps extends RNTextProps {
  variant?: TypographyVariant;
  weight?: FontWeightToken;
  fontOverride?: AppFontId;
}

export interface ThemedTextInputProps extends RNTextInputProps {
  variant?: TypographyVariant;
  weight?: FontWeightToken;
  fontOverride?: AppFontId;
}

/** Zero-context leaf for static typeface previews (never re-renders on global font switches) */
const StaticFontText: React.FC<ThemedTextProps & { fontOverride: AppFontId }> = React.memo(({
  style,
  variant,
  weight,
  fontOverride,
  ...rest
}) => {
  const resolvedStyle = resolveFontStyle(fontOverride, style, variant, weight);
  return <RNText style={resolvedStyle} {...rest} />;
});

const DynamicFontText: React.FC<ThemedTextProps> = React.memo(({
  style,
  variant,
  weight,
  ...rest
}) => {
  const activeFont = useContext(AppFontContext);
  const resolvedStyle = resolveFontStyle(activeFont, style, variant, weight);
  return <RNText style={resolvedStyle} {...rest} />;
});

export const Text: React.FC<ThemedTextProps> = React.memo(({ fontOverride, ...props }) => {
  if (fontOverride !== undefined) {
    return <StaticFontText fontOverride={fontOverride} {...props} />;
  }
  return <DynamicFontText {...props} />;
});

export const AppText = Text;

export const TextInput: React.FC<ThemedTextInputProps> = React.memo(({
  style,
  variant,
  weight,
  fontOverride,
  ...rest
}) => {
  const contextFont = useContext(AppFontContext);
  const activeFont = fontOverride ?? contextFont;
  const resolvedStyle = resolveFontStyle(activeFont, style, variant ?? 'bodyMedium', weight);
  return <RNTextInput style={resolvedStyle} {...rest} />;
});

export const AppTextInput = TextInput;
