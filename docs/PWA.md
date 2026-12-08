# Private Mask — Web (PWA) sürümü

Aynı kod tabanından iOS/Android uygulamasının yanında bir **PWA** (ana ekrana eklenebilen web uygulaması) çıkar.
Native uygulamada hiçbir şey değişmedi; eklenen her şey sadece web'de çalışır.

## Derleme

```bash
npm install
npm run build:web      # çıktı: dist/
```

`dist/` klasörü statik bir sitedir. Herhangi bir statik barındırmaya (Nginx, Vercel, Netlify, Cloudflare Pages…) yüklenebilir.

Yerelde denemek için:

```bash
npx serve dist -s
```

## Yayına almadan önce zorunlu 3 şey

### 1. Site HTTPS olmalı
Service worker ve "Ana Ekrana Ekle" sadece HTTPS'te çalışır (localhost hariç).

### 2. Backend de HTTPS olmalı
HTTPS bir sayfa, HTTP bir API'ye istek atamaz (tarayıcı "mixed content" diye engeller).
Şu anki adres `http://87.248.157.140:3138` olduğu için web'de giriş/mesajlaşma çalışmaz.

- Sunucuya bir alan adı bağla (örn. `api.privatemask.com`) ve Nginx + Let's Encrypt ile SSL kur.
- Proje köküne `.env` dosyası oluşturup adresi yaz, sonra yeniden derle:

```
EXPO_PUBLIC_API_URL=https://api.privatemask.com
```

`.env` yoksa eski HTTP adresi kullanılır, yani mobil uygulama etkilenmez.

### 3. Backend web sitesine CORS izni vermeli
Tarayıcı, PWA'nın adresinden (örn. `https://privatemask.com`) gelen istekleri ancak backend izin verirse geçirir.
Hem REST hem Socket.IO için:

```js
// Express
app.use(cors({ origin: ['https://privatemask.com'], credentials: true }));

// Socket.IO
const io = new Server(server, { cors: { origin: ['https://privatemask.com'] } });
```

## Barındırma ayarı (SPA yönlendirmesi)

Uygulama tek sayfalık (SPA) çalışır. `/chat/123` gibi bir adres doğrudan açıldığında sunucu `index.html` döndürmelidir.

**Nginx**

```nginx
server {
    server_name privatemask.com;
    root /var/www/privatemask/dist;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Service worker her zaman taze gelsin (yeni sürümler hemen yayılsın)
    location = /sw.js {
        add_header Cache-Control "no-cache";
    }

    # Hash'li derleme dosyaları sonsuza kadar önbelleklenebilir
    location /_expo/static/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

Vercel/Netlify kullanırsan "SPA / rewrite all to index.html" ayarını açman yeterli.

## Web'e eklenenler

| Dosya | Ne işe yarar |
| --- | --- |
| `public/index.html` | HTML şablonu: manifest, iPhone tam ekran meta etiketleri, Türkçe dil, service worker kaydı |
| `public/manifest.json` | Uygulama adı, ikonlar, renkler, tam ekran (standalone) açılış |
| `public/icons/` | 192/512 ikon, Android maskable ikon, iPhone `apple-touch-icon` |
| `public/sw.js` | Uygulama kabuğunu önbelleğe alır, hızlı açılış ve çevrimdışı ekran; API/socket'e karışmaz; web push bildirimlerine hazır |
| `components/pwa/install-prompt.web.tsx` | Kurulum rehberi: iPhone'da adım adım "Ana Ekrana Ekle", Instagram/TikTok içi tarayıcıda "Safari'de aç + linki kopyala", Android'de tek dokunuşla "Yükle" |
| `utils/dialog.ts` | `Alert.alert` web'de çalışmadığı için onay pencereleri (çıkış, hesap silme) web'de tarayıcı penceresiyle gösterilir |
| `utils/haptics.ts` | Titreşim web'de atlanır |
| `constants/api.ts` | API adresi `EXPO_PUBLIC_API_URL` ile değiştirilebilir |
| `app.json` | `web.output: "single"` (SPA). Giriş durumu tarayıcıda tutulduğu için statik ön-render yerine SPA kullanılır. |

## Yeni sürüm yayınlarken

`npm run build:web` ve `dist/`'i yükle; kullanıcılar bir sonraki açılışta yeni sürümü alır.
Service worker'ın önbellek yapısını değiştirirsen `public/sw.js` içindeki `VERSION` değerini artır.

## Sonraki adım: bildirimler

`sw.js` web push bildirimlerini göstermeye hazır. Bildirim gelmesi için backend'e Web Push (VAPID) desteği eklenmeli
ve uygulamada abonelik (`PushManager.subscribe`) akışı yazılmalı. iPhone'da bu sadece uygulama ana ekrana eklendiyse çalışır.
