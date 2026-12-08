import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { APP_NAME } from '@/constants/branding';
import { Palette } from '@/constants/theme';

/**
 * Tarayıcıda açılan kullanıcıya uygulamayı ana ekrana eklemesini anlatır.
 *  - iPhone/iPad: Safari'de otomatik "Yükle" butonu yok; adım adım rehber gösterilir.
 *  - Instagram, TikTok, WhatsApp vb. içinden açılmışsa: buradan kurulum yapılamaz,
 *    önce Safari/Chrome'da açması söylenir ve link kopyalama butonu verilir.
 *  - Android / masaüstü Chrome: tarayıcının kendi kurulum penceresi tek dokunuşla açılır.
 * Zaten ana ekrandan açılmışsa hiçbir şey gösterilmez.
 */

type Mode = 'ios' | 'in-app' | 'android' | null;

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const DISMISS_KEY = 'pm_install_prompt_dismissed_at';
const DISMISS_DAYS = 3;
const SHOW_DELAY_MS = 2500;

function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isInAppBrowser(ua: string) {
  return /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|Bytedance|Twitter|Snapchat|LinkedInApp|Pinterest|WhatsApp|Telegram/i.test(
    ua,
  );
}

function isIOS(ua: string) {
  return (
    /iPhone|iPad|iPod/i.test(ua) ||
    // iPadOS 13+ kendini Mac olarak tanıtır
    (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  );
}

function recentlyDismissed() {
  try {
    const value = Number(localStorage.getItem(DISMISS_KEY));
    return value > 0 && Date.now() - value < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export function InstallPrompt() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>(null);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || isStandalone() || recentlyDismissed()) return;

    const ua = navigator.userAgent;
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (isInAppBrowser(ua)) {
      timer = setTimeout(() => setMode('in-app'), SHOW_DELAY_MS);
    } else if (isIOS(ua)) {
      timer = setTimeout(() => setMode('ios'), SHOW_DELAY_MS);
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
      setMode((current) => current ?? 'android');
    };
    const onInstalled = () => setMode(null);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
    setMode(null);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    setDeferred(null);
    if (choice.outcome === 'accepted') setMode(null);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
    } catch {
      window.prompt('Linki kopyala:', window.location.origin);
    }
  };

  if (!mode) return null;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.card}>
        <Pressable onPress={dismiss} hitSlop={12} style={styles.close} accessibilityLabel="Kapat">
          <Ionicons name="close" size={20} color={Palette.textSecondary} />
        </Pressable>

        <View style={styles.header}>
          <View style={styles.appIcon}>
            <Ionicons name="eye-off-outline" size={22} color={Palette.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{APP_NAME}&apos;ı ana ekranına ekle</Text>
            <Text style={styles.subtitle}>
              Uygulama gibi tam ekran açılır, mesaj bildirimlerini kaçırmazsın.
            </Text>
          </View>
        </View>

        {mode === 'ios' ? (
          <View style={styles.steps}>
            <Step n={1}>
              Alttaki <Ionicons name="share-outline" size={16} color={Palette.accent} />{' '}
              <Text style={styles.bold}>Paylaş</Text> simgesine dokun
            </Step>
            <Step n={2}>
              Listeyi kaydırıp <Text style={styles.bold}>Ana Ekrana Ekle</Text>&apos;yi seç
            </Step>
            <Step n={3}>
              Sağ üstteki <Text style={styles.bold}>Ekle</Text>&apos;ye dokun
            </Step>
          </View>
        ) : null}

        {mode === 'in-app' ? (
          <>
            <Text style={styles.body}>
              Bu uygulamanın içindeki tarayıcıdan kurulum yapılamıyor. Sağ üstteki{' '}
              <Text style={styles.bold}>•••</Text> menüsünden{' '}
              <Text style={styles.bold}>Tarayıcıda aç</Text>&apos;ı seç ya da linki kopyalayıp
              Safari/Chrome&apos;a yapıştır.
            </Text>
            <Pressable style={styles.primary} onPress={copyLink}>
              <Text style={styles.primaryText}>{copied ? 'Link kopyalandı ✓' : 'Linki kopyala'}</Text>
            </Pressable>
          </>
        ) : null}

        {mode === 'android' && deferred ? (
          <Pressable style={styles.primary} onPress={install}>
            <Text style={styles.primaryText}>Yükle</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{n}</Text>
      </View>
      <Text style={styles.body}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    alignItems: 'center',
    zIndex: 1000,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: Palette.surface,
    borderColor: Palette.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
  close: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    paddingRight: 24,
  },
  appIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.accentMuted,
    borderWidth: 1,
    borderColor: Palette.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: Palette.text,
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    color: Palette.textSecondary,
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  steps: {
    gap: 10,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: Palette.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    color: Palette.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  bold: {
    color: Palette.text,
    fontWeight: '600',
  },
  primary: {
    backgroundColor: Palette.accent,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryText: {
    color: Palette.text,
    fontSize: 15,
    fontWeight: '700',
  },
});
