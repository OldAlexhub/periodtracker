import ReactNativeBiometrics from 'react-native-biometrics';

export async function canUseDeviceLock() {
  try {
    const biometrics = new ReactNativeBiometrics({ allowDeviceCredentials: true });
    const result = await biometrics.isSensorAvailable();
    return result.available;
  } catch {
    return false;
  }
}

export async function unlockWithDeviceSecurity() {
  try {
    const biometrics = new ReactNativeBiometrics({ allowDeviceCredentials: true });
    const result = await biometrics.simplePrompt({
      promptMessage: 'Unlock My Period: Tracker',
      cancelButtonText: 'Cancel',
    });
    return result.success;
  } catch {
    return false;
  }
}
