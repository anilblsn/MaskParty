export type IdentityId = 'male' | 'female' | 'couple';

export type IdentityOption = {
  id: IdentityId;
  label: string;
  description: string;
  icon: 'male' | 'female' | 'people';
};

export const IDENTITY_OPTIONS: IdentityOption[] = [
  {
    id: 'male',
    label: 'Erkek',
    description: 'Kendini erkek olarak tanımlıyorsun',
    icon: 'male',
  },
  {
    id: 'female',
    label: 'Kadın',
    description: 'Kendini kadın olarak tanımlıyorsun',
    icon: 'female',
  },
  {
    id: 'couple',
    label: 'Çift',
    description: 'Birlikte keşfetmek istiyorsunuz',
    icon: 'people',
  },
];

export function isIdentityId(value: string | undefined): value is IdentityId {
  return value === 'male' || value === 'female' || value === 'couple';
}
