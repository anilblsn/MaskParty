import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';

SplashScreen.preventAutoHideAsync();

SplashScreen.setOptions({
  duration: 700,
  fade: true,
});

const MIN_SPLASH_MS = 2400;

export function useAppSplash() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function hideSplash() {
      await new Promise((resolve) => setTimeout(resolve, MIN_SPLASH_MS));
      if (!mounted) return;
      setIsSplashVisible(false);
      await SplashScreen.hideAsync();
    }

    hideSplash();

    return () => {
      mounted = false;
    };
  }, []);

  return { isSplashVisible };
}
