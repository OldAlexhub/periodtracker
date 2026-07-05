import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import Share from 'react-native-share';
import DeviceInfo from 'react-native-device-info';
import { AppText } from '../components/AppText';
import { AdBanner } from '../ads/AdBanner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { colors, spacing } from '../constants/theme';
import { usePeriod } from '../data/PeriodContext';
import { canUseDeviceLock } from '../services/appLock';
import { preloadInterstitial, showInterstitialAfterNeutralAction } from '../ads/interstitialManager';

type DetailView = 'privacy' | 'disclaimer' | 'about' | null;

const disclaimerText =
  'My Period: Tracker provides estimated period predictions based on the dates you enter. It is not intended for medical diagnosis, fertility planning, contraception, pregnancy prevention, or treatment decisions. If you have health concerns, consult a qualified healthcare professional.';

export function SettingsScreen() {
  const { settings, entries, updateSettings, deleteAll } = usePeriod();
  const [cycleLength, setCycleLength] = useState(String(settings.averageCycleLength));
  const [periodLength, setPeriodLength] = useState(String(settings.averagePeriodLength));
  const [detailView, setDetailView] = useState<DetailView>(null);

  const appVersion = DeviceInfo.getVersion();

  React.useEffect(() => {
    preloadInterstitial();
  }, []);

  async function saveAverages() {
    const nextCycle = Number(cycleLength);
    const nextPeriod = Number(periodLength);

    if (!nextCycle || !nextPeriod) {
      Alert.alert('Check averages', 'Average lengths need to be positive numbers.');
      return;
    }

    await updateSettings({
      averageCycleLength: nextCycle,
      averagePeriodLength: nextPeriod,
    });
    Alert.alert('Saved', 'Average lengths updated.');
  }

  async function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'My Period: Tracker',
      settings,
      periodEntries: entries,
    };

    await Share.open({
      title: 'My Period: Tracker data export',
      message: JSON.stringify(payload, null, 2),
      failOnCancel: false,
    });
  }

  function confirmDelete() {
    Alert.alert(
      'Delete all data?',
      'This removes period logs and settings from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteAll().catch(() => Alert.alert('Delete failed', 'Try again from Settings.'));
          },
        },
      ],
    );
  }

  if (detailView === 'privacy') {
    return (
      <Screen>
        <AppText variant="title">Privacy</AppText>
        <Card style={styles.card}>
          <AppText>
            My Period: Tracker stores period dates and settings locally on your device by default.
            Version one has no account, no cloud sync, no third-party analytics, and no social
            features.
          </AppText>
          <AppText>
            The app is free with ads. Google Mobile Ads may process device identifiers,
            advertising ID, approximate location, app interactions, diagnostics, or similar data
            depending on provider configuration. Period dates are not used for ad targeting.
          </AppText>
          <AppText muted>
            Privacy policy placeholder: replace this with the final hosted policy before release.
          </AppText>
        </Card>
        <Button variant="secondary" onPress={() => setDetailView(null)}>
          Back to settings
        </Button>
      </Screen>
    );
  }

  if (detailView === 'disclaimer') {
    return (
      <Screen>
        <AppText variant="title">Disclaimer</AppText>
        <Card>
          <AppText>{disclaimerText}</AppText>
        </Card>
        <Button variant="secondary" onPress={() => setDetailView(null)}>
          Back to settings
        </Button>
      </Screen>
    );
  }

  if (detailView === 'about') {
    return (
      <Screen>
        <AppText variant="title">About</AppText>
        <Card style={styles.card}>
          <AppText variant="subtitle">My Period: Tracker</AppText>
          <AppText>Private period predictions</AppText>
          <AppText>Developer: Old Alex Hub</AppText>
          <AppText>
            A simple period tracker for logging dates, viewing an estimated window, and setting
            private local reminders.
          </AppText>
          <AppText muted>
            The app is free with ads. Banner ads may appear on Home, Calendar, History, Reminders,
            and Settings. Ads are not shown inside logging confirmations, export, delete, privacy,
            disclaimer, or app lock screens.
          </AppText>
        </Card>
        <Button
          variant="secondary"
          onPress={() => {
            setDetailView(null);
            showInterstitialAfterNeutralAction();
          }}>
          Back to settings
        </Button>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title">Settings</AppText>
        <AppText muted>No login. No cloud database. Local by default.</AppText>
      </View>

      <AdBanner placement="top" />

      <Card style={styles.card}>
        <AppText variant="subtitle">Averages</AppText>
        <TextField
          label="Average cycle length"
          value={cycleLength}
          onChangeText={setCycleLength}
          keyboardType="number-pad"
          helper="Very short or long values are allowed; predictions remain estimates."
        />
        <TextField
          label="Average period length"
          value={periodLength}
          onChangeText={setPeriodLength}
          keyboardType="number-pad"
        />
        <View style={styles.row}>
          <View style={styles.rowText}>
            <AppText variant="label">Optional app lock</AppText>
            <AppText variant="caption" muted>
              Uses device security only. No password is stored by the app.
            </AppText>
          </View>
          <Switch
            value={settings.appLockEnabled}
            onValueChange={async value => {
              if (value) {
                const available = await canUseDeviceLock();
                if (!available) {
                  Alert.alert(
                    'Device lock unavailable',
                    'Set up a device screen lock or biometric unlock before enabling app lock.',
                  );
                  return;
                }
              }
              updateSettings({ appLockEnabled: value }).catch(() => undefined);
            }}
            trackColor={{ false: colors.border, true: colors.accentSoft }}
            thumbColor={settings.appLockEnabled ? colors.accent : colors.surface}
          />
        </View>
        <Button onPress={saveAverages}>Save averages</Button>
      </Card>

      <AdBanner placement="inline" />

      <Card style={styles.card}>
        <AppText variant="subtitle">Data</AppText>
        <Button variant="secondary" onPress={exportData}>
          Export data as JSON
        </Button>
        <Button variant="danger" onPress={confirmDelete}>
          Delete all data
        </Button>
      </Card>

      <AdBanner placement="inline" />

      <Card style={styles.card}>
        <AppText variant="subtitle">Privacy and safety</AppText>
        <Button variant="secondary" onPress={() => setDetailView('privacy')}>
          Privacy policy
        </Button>
        <Button variant="secondary" onPress={() => setDetailView('disclaimer')}>
          Disclaimer
        </Button>
        <Button variant="secondary" onPress={() => setDetailView('about')}>
          About this app
        </Button>
        <AppText variant="caption" muted>
          Ads support the free app. Period data is not used for ad targeting.
        </AppText>
      </Card>

      <AdBanner placement="bottom" />

      <AppText variant="caption" muted>
        App version {appVersion}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
  },
});
