import Constants from 'expo-constants';
import { Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import versionInfo from '../../version.json';

/**
 * Single Source of Truth for App Brand, Identity, Support Contacts & Social Links.
 * Update values here (or APP_NAME in .env / app.config.js) to rebrand the entire app at once.
 */
export interface AppSocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export interface AppConfig {
  name: string;
  tagline: string;
  version: string;
  invitePrefix: string;
  supportEmail: string;
  privacyEmail: string;
  websiteLabel: string;
  websiteUrl: string;
  socialLinks: AppSocialLink[];
}

const resolvedName = Constants.expoConfig?.name?.trim() || 'Habit Tracker';
const resolvedVersion =
  Constants.expoConfig?.version?.trim() || versionInfo.version || '1.0.0';

export const APP_INFO: AppConfig = {
  name: resolvedName,
  tagline: 'Small habits. Big change.',
  version: resolvedVersion,
  invitePrefix: 'HBT-',
  supportEmail: 'b.sakilobm@gmail.com',
  privacyEmail: 'b.sakilobm@gmail.com',
  websiteLabel: 'highwinnew.com',
  websiteUrl: 'https://highwinnew.com',
  socialLinks: [
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@sakil_bharath',
      url: 'https://www.instagram.com/sakil_bharath/',
      icon: 'logo-instagram',
    },
    {
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/sakilobm',
      url: 'https://github.com/sakilobm',
      icon: 'logo-github',
    },
  ],
};

/** Opens user's email client prefilled with app support email, subject, and version info */
export function openSupportEmail(subjectSuffix = 'Support', bodyNote?: string): void {
  const subject = encodeURIComponent(`${APP_INFO.name} — ${subjectSuffix}`);
  const defaultBody = `\n\n---\nApp: ${APP_INFO.name} v${APP_INFO.version}`;
  const body = encodeURIComponent(bodyNote ? `${bodyNote}${defaultBody}` : defaultBody);
  void Linking.openURL(`mailto:${APP_INFO.supportEmail}?subject=${subject}&body=${body}`).catch(
    () => {}
  );
}
