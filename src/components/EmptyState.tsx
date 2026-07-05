import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../constants/theme';
import { AppText } from './AppText';

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.container}>
      <AppText variant="subtitle">{title}</AppText>
      <AppText muted>{body}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
});
