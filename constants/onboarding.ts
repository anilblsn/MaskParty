import { APP_NAME } from '@/constants/branding';

export type OnboardingSlide = {
  id: string;
  icon: 'eye-off-outline' | 'shield-checkmark-outline' | 'lock-closed-outline' | 'calendar-outline';
  title: string;
  description: string;
};

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'anonymous',
    icon: 'eye-off-outline',
    title: 'Kimse adını görmez',
    description:
      `Gerçek adın, soyadın ve kişisel bilgilerin asla paylaşılmaz. ${APP_NAME}'de yalnızca @kullanıcı adın görünür.`,
  },
  {
    id: 'private',
    icon: 'shield-checkmark-outline',
    title: 'Kimliğin yalnızca senin kontrolünde',
    description:
      'Telefon numaran doğrulama için kullanılır ve profilinde gösterilmez. Verilerin şifrelenir ve korunur.',
  },
  {
    id: 'matches',
    icon: 'lock-closed-outline',
    title: 'Sadece sen izin verdiğinde',
    description:
      'Eşleşmeler gizli kalır. Kiminle konuştuğunu, ne paylaştığını tamamen sen belirlersin.',
  },
  {
    id: 'events',
    icon: 'calendar-outline',
    title: 'Şehirdeki etkinlikleri keşfet',
    description:
      'Konser, seminer ve kültür etkinliklerini gör. Kayıt veya bilet için organizatörün sayfasına geçersin — uygulama ücretsizdir.',
  },
];
