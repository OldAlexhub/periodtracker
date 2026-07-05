import React from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import {
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, CalendarDays, History, Home, Settings } from 'lucide-react-native';
import { colors, layout } from '../constants/theme';
import { usePeriod } from '../data/PeriodContext';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { RemindersScreen } from '../screens/RemindersScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AppText } from '../components/AppText';

export type RootTabParamList = {
  Home: undefined;
  Calendar: undefined;
  History: undefined;
  Reminders: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const tabIcons: Record<keyof RootTabParamList, typeof Home> = {
  Home,
  Calendar: CalendarDays,
  History,
  Reminders: Bell,
  Settings,
};

type TabBarIcon = NonNullable<BottomTabNavigationOptions['tabBarIcon']>;

const tabIconRenderers = Object.fromEntries(
  (Object.keys(tabIcons) as Array<keyof RootTabParamList>).map(routeName => {
    const Icon = tabIcons[routeName];
    const renderIcon: TabBarIcon = ({ color, size, focused }) => (
      <Icon color={color} size={size ?? 22} strokeWidth={focused ? 2.6 : 2.1} />
    );
    return [routeName, renderIcon];
  }),
) as Record<keyof RootTabParamList, TabBarIcon>;

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.accent} />
      <AppText muted>Opening private tracker</AppText>
    </View>
  );
}

export function AppNavigator() {
  const { settings, loading } = usePeriod();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? layout.androidNavigationFallback : 0,
  );
  const tabBarHeight = layout.bottomTabBaseHeight + bottomInset;

  if (loading) {
    return <LoadingScreen />;
  }

  if (!settings.onboardingCompleted) {
    return <OnboardingScreen />;
  }

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accentDeep,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: tabBarHeight,
          minHeight: tabBarHeight,
          paddingTop: layout.bottomTabTopPadding,
          paddingBottom: bottomInset,
        },
        tabBarItemStyle: {
          minHeight: layout.bottomTabBaseHeight - layout.bottomTabTopPadding,
          paddingBottom: layout.bottomTabBottomPadding,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: tabIconRenderers[route.name],
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Reminders" component={RemindersScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: colors.background,
  },
});
