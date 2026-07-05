import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { enableScreens } from 'react-native-screens';
import { AppNavigator } from './src/navigation/AppNavigator';
import { PeriodProvider } from './src/data/PeriodContext';
import { colors } from './src/constants/theme';
import { AppLockGate } from './src/components/AppLockGate';

enableScreens();

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <PeriodProvider>
        <AppLockGate>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </AppLockGate>
      </PeriodProvider>
    </SafeAreaProvider>
  );
}

export default App;
