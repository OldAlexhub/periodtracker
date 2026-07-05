import React, { PropsWithChildren } from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';
import { colors } from '../constants/theme';

type AppTextProps = PropsWithChildren<
  TextProps & {
    variant?: 'title' | 'subtitle' | 'body' | 'caption' | 'label';
    muted?: boolean;
  }
>;

export function AppText({ children, variant = 'body', muted, style, ...props }: AppTextProps) {
  return (
    <Text
      {...props}
      style={[styles.base, styles[variant], muted && styles.muted, style]}
      allowFontScaling>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.text,
    letterSpacing: 0,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
  },
  body: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '400',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  label: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
  },
  muted: {
    color: colors.textMuted,
  },
});
