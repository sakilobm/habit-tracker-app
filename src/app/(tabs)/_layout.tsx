import React, { useCallback } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { CustomTabBar } from '../../components/common/CustomTabBar';

/**
 * Tab Navigation Shell
 * Routes the center + hexagon directly to `/habits/create` while habit taps
 * navigate directly to `/habits/[id]` with zero popup modal clutter.
 */
export default function TabLayout() {
  const router = useRouter();

  const handleOpenAddHabit = useCallback(() => {
    router.push('/habits/create');
  }, [router]);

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
});
