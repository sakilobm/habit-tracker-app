import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_INFO } from '../../constants/appConfig';
import { ProfileHero } from '../../components/profile/ProfileHero';
import { UpgradeProCard } from '../../components/profile/UpgradeProCard';
import { SettingsSectionCard, SignOutCard, SettingsRowConfig } from '../../components/profile/SettingsSectionCard';
import { ProfileActionModals } from '../../components/profile/ProfileActionModals';
import { useProfileSettings } from '../../features/profile/hooks/useProfileSettings';

/**
 * Declarative Profile & Settings View Shell (< 150 lines)
 * Matches Routinr Profile/Settings screenshots with categorized cards, switches & modals.
 */
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const {
    settings,
    habits,
    categoryBreakdown,
    activeSheet,
    openSheet,
    closeSheet,
    handleOpenEditProfile,
    handleOpenPreferences,
    handleOpenLanguage,
    handleOpenReminders,
    handleOpenCategories,
    handleOpenChallenges,
    handleOpenHabitOrder,
    handleOpenArchived,
    handleOpenReports,
    openSettingsRoute,
    handleContactSupport,
    handleToggleCloudSync,
    handleUpdateSetting,
    handleSaveProfile,
    handleShareExport,
  } = useProfileSettings();

  const sections = useMemo<{ title: string; items: SettingsRowConfig[] }[]>(
    () => [
      {
        title: 'Account',
        items: [
          { id: 'edit', icon: 'person-circle-outline', title: 'Edit Profile', subtitle: 'Update your name, photo, and basic details', onPress: handleOpenEditProfile },
          { id: 'prefs', icon: 'settings-outline', title: 'Preferences', subtitle: 'Customize your app experience', onPress: handleOpenPreferences },
          { id: 'lang', icon: 'language-outline', title: 'Language', subtitle: settings.language, onPress: handleOpenLanguage },
          { id: 'notif', icon: 'notifications-outline', title: 'Reminders & Notifications', subtitle: 'Manage your notification preferences', onPress: handleOpenReminders },
        ],
      },
      {
        title: 'Habits',
        items: [
          { id: 'cats', icon: 'grid-outline', title: 'Habit Categories', subtitle: 'Manage and organize your habits', onPress: handleOpenCategories },
          { id: 'chal', icon: 'people-outline', title: 'My Challenges', subtitle: 'Track habits with family and friends', onPress: handleOpenChallenges },
          { id: 'order', icon: 'layers-outline', customGlyph: 'habit_order', title: 'Habit Order', subtitle: 'Arrange the order habits appear on home', onPress: handleOpenHabitOrder },
          { id: 'reports', icon: 'document-text-outline', title: 'Habit Reports', subtitle: 'Weekly and monthly progress breakdown', onPress: handleOpenReports },
          { id: 'arch', icon: 'archive-outline', title: 'Archived Habits', subtitle: 'Explore your past activity and consistency', onPress: handleOpenArchived },
        ],
      },
      {
        title: 'Data & Sync',
        items: [
          { id: 'apps', icon: 'link-outline', title: 'Connected Apps', subtitle: 'Manage health, calendar, and third-party sync', onPress: () => openSettingsRoute('/settings/connected-apps') },
          { id: 'sync', icon: 'folder-open-outline', title: 'Cloud Sync', subtitle: settings.lastSyncedLabel, toggleValue: settings.cloudSyncEnabled, onToggleChange: handleToggleCloudSync },
          { id: 'export', icon: 'server-outline', title: 'Import or Export Data', subtitle: 'Download or upload CSV or JSON', onPress: () => openSettingsRoute('/settings/import-export') },
        ],
      },
      {
        title: 'Privacy & Security',
        items: [
          { id: 'lock', icon: 'lock-closed-outline', title: 'App Lock', subtitle: 'App PIN, Face ID / Fingerprint', onPress: () => openSettingsRoute('/settings/app-lock') },
          { id: 'pass', icon: 'keypad-outline', title: 'Set Password', subtitle: 'Update your account password securely', onPress: () => openSettingsRoute('/settings/set-password') },
          { id: 'priv', icon: 'shield-outline', title: 'Account Privacy', subtitle: 'Manage privacy and account data controls', onPress: () => openSettingsRoute('/settings/account-privacy') },
        ],
      },
      {
        title: 'Support',
        items: [
          { id: 'faq', icon: 'help-circle-outline', title: 'Help & FAQ', onPress: () => openSettingsRoute('/settings/help-center') },
          { id: 'contact', icon: 'mail-outline', title: 'Contact Support', onPress: handleContactSupport },
          { id: 'feedback', icon: 'chatbox-ellipses-outline', title: 'Send Feedback', onPress: () => openSettingsRoute('/settings/feedback') },
          { id: 'rate', icon: 'star-outline', title: `Rate ${APP_INFO.name}`, onPress: () => openSheet('rate_app') },
        ],
      },
      {
        title: 'About',
        items: [
          { id: 'about', icon: 'information-circle-outline', title: `About ${APP_INFO.name}`, onPress: () => openSettingsRoute('/settings/about') },
          { id: 'terms', icon: 'document-outline', title: 'Terms & Conditions', onPress: () => openSettingsRoute('/settings/terms') },
          { id: 'policy', icon: 'shield-checkmark-outline', title: 'Privacy Policy', onPress: () => openSettingsRoute('/settings/privacy-policy') },
        ],
      },
    ],
    [settings.language, settings.lastSyncedLabel, settings.cloudSyncEnabled, openSheet, openSettingsRoute, handleContactSupport, handleOpenEditProfile, handleOpenPreferences, handleOpenLanguage, handleOpenReminders, handleOpenCategories, handleOpenChallenges, handleOpenHabitOrder, handleOpenArchived, handleOpenReports, handleToggleCloudSync]
  );

  const bottomPadding = Math.max(insets.bottom, 16) + 112;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHero
          name={settings.name}
          email={settings.email}
          onEditPress={handleOpenEditProfile}
        />

        <UpgradeProCard onUpgradePress={() => openSheet('upgrade_pro')} />

        {sections.map((section) => (
          <SettingsSectionCard key={section.title} title={section.title} items={section.items} />
        ))}

        <SignOutCard onPress={() => openSheet('sign_out')} />
      </ScrollView>

      <ProfileActionModals
        activeSheet={activeSheet}
        settings={settings}
        habits={habits}
        categoryBreakdown={categoryBreakdown}
        onClose={closeSheet}
        onSaveProfile={handleSaveProfile}
        onUpdateSetting={handleUpdateSetting}
        onShareExport={handleShareExport}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { backgroundColor: '#F6F7FB' },
});
