import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Web'de titreşim API'si yok; native'de hafif geri bildirim ver.
export function impact(style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(style).catch(() => {});
}

export { ImpactFeedbackStyle } from 'expo-haptics';
