import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { AppText } from '../components/AppText';
import { SafeAdContainer } from '../components/SafeAdContainer';
import { colors, spacing } from '../constants/theme';
import { getBannerAdUnitId } from './adConfig';

export function AdBanner({ placement = 'inline' }: { placement?: 'top' | 'inline' | 'bottom' }) {
  const [failed, setFailed] = useState(false);
  const adUnitId = useMemo(() => getBannerAdUnitId(), []);

  return (
    <SafeAdContainer placement={placement}>
      {failed ? (
        <View style={styles.fallback}>
          <AppText variant="caption" muted>
            Ad unavailable
          </AppText>
        </View>
      ) : (
        <BannerAd
          unitId={adUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          onAdFailedToLoad={() => setFailed(true)}
        />
      )}
    </SafeAdContainer>
  );
}

const styles = StyleSheet.create({
  fallback: {
    minHeight: 58,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    backgroundColor: colors.surfaceMuted,
  },
});
