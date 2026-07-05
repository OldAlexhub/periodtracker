import { TestIds } from 'react-native-google-mobile-ads';

export const ADMOB_ANDROID_APP_ID = 'ca-app-pub-7831002909037560~6791701253';

const productionIds = {
  banner: 'ca-app-pub-7831002909037560/9583561721',
  interstitial: 'ca-app-pub-7831002909037560/6769731515',
  native: 'ca-app-pub-7831002909037560/8270480058',
};

export const isProductionAds = !__DEV__;

export function getBannerAdUnitId() {
  return isProductionAds ? productionIds.banner : TestIds.BANNER;
}

export function getInterstitialAdUnitId() {
  return isProductionAds ? productionIds.interstitial : TestIds.INTERSTITIAL;
}

export function getNativeAdUnitId() {
  return isProductionAds ? productionIds.native : TestIds.NATIVE;
}
