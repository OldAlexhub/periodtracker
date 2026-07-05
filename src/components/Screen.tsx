import React, { PropsWithChildren } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, layout, spacing } from '../constants/theme';

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  extraBottomSpace?: number;
}>;

export function Screen({
  children,
  scroll = true,
  extraBottomSpace = layout.bottomTabContentSpacer,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? layout.androidNavigationFallback : 0,
  );
  const contentStyle = [
    styles.content,
    {
      paddingTop: insets.top + spacing.md,
      paddingBottom: bottomInset + spacing.xl + extraBottomSpace,
    },
  ];

  if (!scroll) {
    return <View style={[styles.container, contentStyle]}>{children}</View>;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={contentStyle}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
});
