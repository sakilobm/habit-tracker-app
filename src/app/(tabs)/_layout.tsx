import React, { useState, useCallback } from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { CustomTabBar } from '../../components/common/CustomTabBar';
import { AddHabitModal } from '../../components/home/AddHabitModal';

/**
 * Tab Navigation Shell
 * Integrates custom notched tab bar with optimistic highlight + memoized callbacks.
 */
export default function TabLayout() {
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);

  const handleOpenAddHabit = useCallback(() => setIsAddModalVisible(true), []);
  const handleCloseAddHabit = useCallback(() => setIsAddModalVisible(false), []);

  const renderTabBar = useCallback(
    (props: any) => <CustomTabBar {...props} onOpenAddHabit={handleOpenAddHabit} />,
    [handleOpenAddHabit]
  );

  return (
    <View style={styles.container}>
      <Tabs
        tabBar={renderTabBar}
        screenOptions={{
          headerShown: false,
          freezeOnBlur: true,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="discover" options={{ title: 'Discover' }} />
        <Tabs.Screen name="stats" options={{ title: 'Stats' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      </Tabs>

      {/* Floating Center + Action Modal (unmounted cleanly when hidden) */}
      <AddHabitModal
        visible={isAddModalVisible}
        onClose={handleCloseAddHabit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
});
