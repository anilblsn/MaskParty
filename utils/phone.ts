const PHONE_LENGTH = 10;

export function extractPhoneDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, PHONE_LENGTH);
}

export function formatPhoneNumber(digits: string): string {
  const d = extractPhoneDigits(digits);

  if (d.length === 0) return '';
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  if (d.length <= 8) return `(${d.slice(0, 3)}) ${d.slice(3, 6)} ${d.slice(6)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}`;
}

export function isValidPhoneNumber(digits: string): boolean {
  const d = extractPhoneDigits(digits);
  return d.length === PHONE_LENGTH && d.startsWith('5');
}
