import { Ionicons } from '@expo/vector-icons';
import {
  HomeCardStyle,
  HeaderCollapseMode,
  NavBarStyle,
  NavBarCurve,
  NavBarCorners,
  FirstDayOfWeek,
  StatsCardStyleId,
  StatsCardWidth,
  StatsCardCorners,
} from '../stores/settingsStore';

export type PreferenceSheetType =
  | null
  | 'cardStyle'
  | 'headerCollapse'
  | 'navBarStyle'
  | 'navBarCurve'
  | 'navBarCorners'
  | 'firstDayOfWeek';

export interface RadioSheetOption<T extends string> {
  id: T;
  title: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export interface CardStylePreset {
  id: HomeCardStyle;
  title: string;
  subtitle: string;
  metaLayout: 'full' | 'chips' | 'schedule_only' | 'none';
}

/**
 * Ordered 13 Habit Card Style Presets matching Preferences -> Card style sheet.
 */
export const CARD_STYLE_PRESETS: CardStylePreset[] = [
  { id: 'classic', title: 'Classic', subtitle: 'The original card', metaLayout: 'full' },
  { id: 'liquid_glass', title: 'Liquid Glass', subtitle: 'Frosted sheen with a bright rim', metaLayout: 'full' },
  { id: 'aurora', title: 'Aurora', subtitle: 'Glass over drifting colour glows', metaLayout: 'full' },
  { id: 'halo', title: 'Halo', subtitle: 'Glass with the icon glowing', metaLayout: 'chips' },
  { id: 'crystal', title: 'Crystal', subtitle: 'Tinted glass, coloured rim', metaLayout: 'full' },
  { id: 'frost', title: 'Frost', subtitle: 'Quiet, heavily frosted glass', metaLayout: 'schedule_only' },
  { id: 'tinted', title: 'Tinted', subtitle: 'Soft wash of the habit colour', metaLayout: 'full' },
  { id: 'glow', title: 'Glow', subtitle: 'Colour gradient from the corner', metaLayout: 'full' },
  { id: 'ribbon', title: 'Ribbon', subtitle: 'Colour bar down the edge', metaLayout: 'full' },
  { id: 'chips', title: 'Chips', subtitle: 'Stats as soft pills', metaLayout: 'chips' },
  { id: 'outline', title: 'Outline', subtitle: 'Habit-colour outline', metaLayout: 'schedule_only' },
  { id: 'compact', title: 'Compact', subtitle: 'Tighter, schedule only', metaLayout: 'schedule_only' },
  { id: 'minimal', title: 'Minimal', subtitle: 'Borderless, title only', metaLayout: 'none' },
];

export const HEADER_COLLAPSE_OPTIONS: RadioSheetOption<HeaderCollapseMode>[] = [
  { id: 'liquid', title: 'Liquid', subtitle: 'Switcher rises into the bar, which morphs smoothly', icon: 'happy-outline' },
  { id: 'drop', title: 'Drop', subtitle: 'Bar drops down into a tab round the switcher', icon: 'happy-outline' },
  { id: 'notch', title: 'Notch', subtitle: 'Switcher rests in a notch under the collapsed bar', icon: 'happy-outline' },
];

export const NAV_BAR_STYLE_OPTIONS: RadioSheetOption<NavBarStyle>[] = [
  { id: 'notch', title: 'Notch', subtitle: 'Solid bar around a floating +', icon: 'sparkles-outline' },
  { id: 'liquid_glass', title: 'Liquid Glass', subtitle: 'Floating glass bar, as on iOS 26', icon: 'sparkles-outline' },
  { id: 'flat', title: 'Flat', subtitle: 'Full-width bar with an inline +', icon: 'sparkles-outline' },
];

export const NAV_BAR_CURVE_OPTIONS: RadioSheetOption<NavBarCurve>[] = [
  { id: 'straight', title: 'Straight', subtitle: 'Plain top edge, + inline', icon: 'sparkles-outline' },
  { id: 'dip', title: 'Dip', subtitle: 'Dips under the +, following its shape', icon: 'sparkles-outline' },
  { id: 'rise', title: 'Rise', subtitle: 'Rises around the +, following its shape', icon: 'sparkles-outline' },
];

export const NAV_BAR_CORNERS_OPTIONS: RadioSheetOption<NavBarCorners>[] = [
  { id: 'square', title: 'Square', subtitle: 'Sharp corners, edge to edge', icon: 'scan-outline' },
  { id: 'rounded', title: 'Rounded', subtitle: 'Softly rounded top corners', icon: 'scan-outline' },
  { id: 'extra_round', title: 'Extra round', subtitle: 'Deeply rounded top corners', icon: 'scan-outline' },
];

export const FIRST_DAY_OPTIONS: RadioSheetOption<FirstDayOfWeek>[] = [
  { id: 'monday', title: 'Monday', subtitle: 'Standard in most of the world', icon: 'calendar-outline' },
  { id: 'tuesday', title: 'Tuesday', icon: 'calendar-outline' },
  { id: 'wednesday', title: 'Wednesday', icon: 'calendar-outline' },
  { id: 'thursday', title: 'Thursday', icon: 'calendar-outline' },
  { id: 'friday', title: 'Friday', icon: 'calendar-outline' },
  { id: 'saturday', title: 'Saturday', subtitle: 'Common in the Middle East', icon: 'calendar-outline' },
  { id: 'sunday', title: 'Sunday', subtitle: 'Common in the US and Canada', icon: 'calendar-outline' },
];

export const WEEK_STARTS_ON_MAP: Record<FirstDayOfWeek, 0 | 1 | 2 | 3 | 4 | 5 | 6> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

/** Formats an hour (0..24, supporting 0.5 hr half-hour increments) cleanly into "6:00 AM" or "6:30 AM" */
export function formatHourLabel(hour: number): string {
  const halfStep = Math.round(hour * 2) / 2;
  const totalMins = ((Math.round(halfStep * 60) % (24 * 60)) + 24 * 60) % (24 * 60);
  const h24 = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const display = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${display}:${mins === 0 ? '00' : '30'} ${period}`;
}

export function formatCalendarHoursRange(startHour: number, endHour: number): string {
  return `${formatHourLabel(startHour)} – ${formatHourLabel(endHour)}`;
}

export interface StatsCardStyleMeta {
  id: StatsCardStyleId;
  title: string;
  subtitle: string;
}

export const STATS_CARD_STYLES: StatsCardStyleMeta[] = [
  { id: 'dots', title: 'Dots', subtitle: 'Today, week and streak as dotted rings' },
  { id: 'classic', title: 'Classic', subtitle: "Today's ring beside your streak and score" },
  { id: 'spotlight', title: 'Spotlight', subtitle: 'Bold card in the header colour, today up front' },
  { id: 'tiles', title: 'Tiles', subtitle: 'Three compact tiles, more room for habits' },
  { id: 'split', title: 'Split', subtitle: 'Today and streak side by side, the week beneath' },
  { id: 'minimal', title: 'Minimal', subtitle: 'One slim line, for the most room for habits' },
  { id: 'rings', title: 'Rings', subtitle: 'Today, this week and your next streak goal as rings' },
  { id: 'arc', title: 'Arc', subtitle: 'A gauge for today, a segment for each habit' },
  { id: 'halo', title: 'Halo', subtitle: 'A soft glow over today, week and streak goal bars' },
  { id: 'week', title: 'Week', subtitle: 'A ring for each day, compared with last week' },
  { id: 'wave', title: 'Wave', subtitle: 'Your week as a wave, with last week behind it' },
  { id: 'heatmap', title: 'Heatmap', subtitle: 'Your last 12 weeks at a glance, with perfect days' },
  { id: 'pace', title: 'Pace', subtitle: 'Today against the clock: on pace, ahead or behind' },
  { id: 'coach', title: 'Coach', subtitle: 'Plain-language insights from your own history' },
  { id: 'medals', title: 'Medals', subtitle: 'Your streak medals and how close the next one is' },
  { id: 'scorecard', title: 'Scorecard', subtitle: 'Today, 7-day, 30-day and best streak at once' },
];

export const STATS_CARD_WIDTH_OPTIONS: { id: StatsCardWidth; title: string; subtitle: string }[] = [
  { id: 'full_width', title: 'Full width', subtitle: 'Edge to edge' },
  { id: 'inset', title: 'Inset', subtitle: 'Clear of the edges' },
];

export const STATS_CARD_CORNERS_OPTIONS: { id: StatsCardCorners; title: string; subtitle: string }[] = [
  { id: 'wrapped', title: 'Wrapped', subtitle: 'Curves up' },
  { id: 'rounded', title: 'Rounded', subtitle: 'Like header' },
  { id: 'flat', title: 'Flat', subtitle: 'Square' },
];
