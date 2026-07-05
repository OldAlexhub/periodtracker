import React, { PropsWithChildren } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, layout, radius, spacing } from '../constants/theme';

export function SafeAdContainer({
  children,
  placement = 'inline',
}: PropsWithChildren<{ placement?: 'top' | 'inline' | 'bottom' }>) {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? layout.androidNavigationFallback : 0,
  );

  return (
    <View
      style={[
        styles.container,
        placement === 'top' && styles.top,
        placement === 'inline' && styles.inline,
        placement === 'bottom' && { marginBottom: bottomInset + spacing.sm },
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: layout.bannerReservedHeight,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  top: {
    marginBottom: spacing.md,
  },
  inline: {
    marginVertical: spacing.sm,
  },
});
