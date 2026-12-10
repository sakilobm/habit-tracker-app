import { APP_INFO } from '../../../constants/appConfig';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  showContactEmail?: boolean;
}

export interface LegalDocumentData {
  headerTitle: string;
  docTitle: string;
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
}

export const TERMS_DOCUMENT: LegalDocumentData = {
  headerTitle: 'Terms & Conditions',
  docTitle: 'Terms & Conditions',
  lastUpdated: 'Last updated December 10, 2026',
  intro: `These Terms & Conditions govern your use of ${APP_INFO.name}, including our mobile application, habit tracking tools, reports, and related utilities. By using ${APP_INFO.name}, you agree to these Terms and our Privacy Policy.`,
  sections: [
    {
      heading: `Using ${APP_INFO.name}`,
      paragraphs: [
        `You must be at least 13 years old (or the minimum age of digital consent in your country) to use ${APP_INFO.name}. If you are under 18, a parent or guardian must agree to these Terms on your behalf.`,
        `You may use ${APP_INFO.name} strictly for lawful, personal habit-building, routine planning, and self-reflection purposes.`,
      ],
    },
    {
      heading: 'Your content & On-device data',
      paragraphs: [
        `You retain full ownership of all habit titles, categories, challenges, notes, and weekly reflections you create inside ${APP_INFO.name}. Because the app operates offline-first using local on-device SQLite storage, your content stays under your control on your phone.`,
        `When you choose to export or share a challenge invite, backup file, or feedback message, you are responsible for how and with whom that exported information is shared.`,
      ],
    },
    {
      heading: 'Backups, Import & Export',
      paragraphs: [
        `${APP_INFO.name} lets you export your habits and logs as a JSON backup or CSV spreadsheet.`,
      ],
      bullets: [
        'JSON backups preserve your structure so you can restore habits back into the app anytime.',
        'CSV exports are intended for reading in spreadsheets and cannot be imported back into the app.',
        'Keeping a copy of your JSON backup before switching devices or uninstalling is your responsibility.',
      ],
    },
    {
      heading: 'Connected Apps & Device Permissions',
      paragraphs: [
        `Integrations such as Health Connect, Android Usage access, Location geofences, and notification reminders are completely optional and read-only. You can connect or disconnect any permission at any time in Profile → Connected Apps or system settings.`,
      ],
    },
    {
      heading: 'Habit Guidance Disclaimer',
      paragraphs: [
        `${APP_INFO.name} is a personal productivity and routine-tracking tool. Streaks, consistency scores, weekly tips, and health/activity metrics are for personal insight only and do not constitute medical, psychological, diagnostic, or clinical advice.`,
      ],
    },
    {
      heading: 'Acceptable use',
      paragraphs: [
        `You agree not to reverse engineer, redistribute, misuse, automate abusive requests against, or disrupt the integrity of the application except where expressly permitted by applicable law.`,
      ],
    },
    {
      heading: 'Data Removal & Account Closure',
      paragraphs: [
        `You can edit, archive, or permanently delete individual habits anytime inside the app, or submit an account deletion request from Profile → Account Privacy.`,
      ],
    },
    {
      heading: 'Disclaimer & Limitation of Liability',
      paragraphs: [
        `To the fullest extent permitted by law, ${APP_INFO.name} is provided on an "as is" and "as available" basis without warranties of any kind. We are not liable for accidental local data loss resulting from device damage, OS resets, or uninstalled local storage without a backup.`,
      ],
    },
    {
      heading: 'Changes to these Terms',
      paragraphs: [
        `We may update these Terms from time to time and revise the "Last updated" date above. Continued use of ${APP_INFO.name} after updates take effect constitutes acceptance of the revised Terms.`,
      ],
    },
    {
      heading: 'Contact us',
      paragraphs: [`Questions about these Terms? Email us anytime at:`],
      showContactEmail: true,
    },
  ],
};

export const PRIVACY_DOCUMENT: LegalDocumentData = {
  headerTitle: 'Privacy Policy',
  docTitle: 'Privacy Policy',
  lastUpdated: 'Last updated December 10, 2026',
  intro: `This Privacy Policy explains how ${APP_INFO.name} handles your information when you use our mobile habit tracker application. Your privacy and personal routine data are designed to remain local on your device by default.`,
  sections: [
    {
      heading: 'Information stored on your device',
      paragraphs: [`${APP_INFO.name} stores the information you choose to enter inside your local SQLite database:`],
      bullets: [
        'Profile preferences: display name, email, timezone/location, appearance theme, card style, and language.',
        'Habit data: habit titles, descriptions, categories, repeat schedules, targets, daily completion logs, and streaks.',
        'Personal notes & Weekly reflections: notes attached to daily logs or reflections written in Weekly Reports stay strictly on your device.',
        'Security settings: App Lock preferences (Biometrics toggle and locally stored 4-digit PIN).',
      ],
    },
    {
      heading: 'How we use your information',
      bullets: [
        'Display your daily checklists, consistency rings, heatmaps, and weekly/monthly Habit Reports.',
        'Schedule device-local reminders and weekly report notifications according to your chosen days and times.',
        'Generate user-initiated JSON or CSV backup files for your own safekeeping or device migration.',
      ],
    },
    {
      heading: 'Connected Apps (Optional & Read-Only)',
      paragraphs: [
        'If you opt in to Connected Apps inside Settings, data is read strictly to automate habit completion checks:',
      ],
      bullets: [
        'Health Connect: reads daily activity, sleep, vitals, hydration, or nutrition totals only — nothing is written back.',
        'Usage access: reads on-device app focus and screen time totals strictly locally on your phone.',
        'Location: monitors arrival and departure geofences around saved places you configure, never your continuous GPS route.',
      ],
    },
    {
      heading: 'Analytics & Crash Diagnostics',
      paragraphs: [
        'Inside Profile → Account Privacy, you directly control two toggles: Share usage analytics and Send crash reports. Even when enabled, habit titles, personal descriptions, log notes, and weekly reflections are never included.',
      ],
    },
    {
      heading: 'Data Sharing & Third Parties',
      paragraphs: [
        `${APP_INFO.name} does not sell, rent, or trade your personal habit data to advertisers or data brokers. Data only leaves your device when you explicitly trigger a Share/Export action, email support, or join a challenge.`,
      ],
    },
    {
      heading: 'Data Retention & Your Rights',
      paragraphs: [
        'You can inspect every local database record anytime in Import & Export Data → Your data, export a full JSON/CSV copy, archive or delete individual habits, or request account closure in Account Privacy.',
      ],
    },
    {
      heading: "Children's privacy",
      paragraphs: [
        `${APP_INFO.name} is not directed to children under 13, and we do not knowingly collect personal information from children under 13. Contact us if you believe a child provided personal information so we can remove it.`,
      ],
    },
    {
      heading: 'Changes to this policy',
      paragraphs: [
        `We may update this Privacy Policy periodically as new features ship and update the "Last updated" date at the top of this page.`,
      ],
    },
    {
      heading: 'Contact us',
      paragraphs: ['If you have questions about this Privacy Policy or your data, reach out at:'],
      showContactEmail: true,
    },
  ],
};
