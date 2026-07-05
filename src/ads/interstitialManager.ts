import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';
import { getInterstitialAdUnitId } from './adConfig';

const MIN_INTERSTITIAL_INTERVAL_MS = 3 * 60 * 1000;

type InterstitialState = {
  lastInterstitialShownAt: number | null;
  interstitialShownThisSession: boolean;
  loaded: boolean;
  loading: boolean;
};

const state: InterstitialState = {
  lastInterstitialShownAt: null,
  interstitialShownThisSession: false,
  loaded: false,
  loading: false,
};

let interstitial = InterstitialAd.createForAdRequest(getInterstitialAdUnitId());

interstitial.addAdEventListener(AdEventType.LOADED, () => {
  state.loaded = true;
  state.loading = false;
});

interstitial.addAdEventListener(AdEventType.ERROR, () => {
  state.loaded = false;
  state.loading = false;
});

interstitial.addAdEventListener(AdEventType.CLOSED, () => {
  state.loaded = false;
  preloadInterstitial();
});

export function preloadInterstitial() {
  if (state.loaded || state.loading || state.interstitialShownThisSession) {
    return;
  }

  try {
    state.loading = true;
    interstitial.load();
  } catch {
    state.loading = false;
  }
}

function canAttemptInterstitial() {
  if (state.interstitialShownThisSession || !state.loaded) {
    return false;
  }

  if (!state.lastInterstitialShownAt) {
    return true;
  }

  return Date.now() - state.lastInterstitialShownAt >= MIN_INTERSTITIAL_INTERVAL_MS;
}

export function showInterstitialAfterNeutralAction() {
  if (!canAttemptInterstitial()) {
    preloadInterstitial();
    return;
  }

  try {
    state.interstitialShownThisSession = true;
    state.lastInterstitialShownAt = Date.now();
    interstitial.show();
  } catch {
    state.interstitialShownThisSession = false;
    preloadInterstitial();
  }
}
