// Web (PWA) HTTPS üzerinden yayınlandığı için API'nin de HTTPS olması gerekir;
// aksi halde tarayıcı "mixed content" diyerek istekleri engeller.
// Adresi değiştirmek için proje kökünde .env dosyasına şunu yaz:
//   EXPO_PUBLIC_API_URL=https://api.alanadin.com
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://87.248.157.140:3138';
