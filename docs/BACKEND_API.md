# Private Mask — Backend API Dokümantasyonu

Bu doküman, **Private Mask** mobil uygulamasının (Expo / React Native) beklediği backend sözleşmesidir. Backendci bunu referans alarak REST + Socket.IO API’sini tamamlamalı / doğrulamalıdır.

- **Mevcut test sunucusu:** `http://87.248.157.140:3138`
- **Protokol:** HTTP (şimdilik) + Socket.IO
- **Auth:** Bearer JWT (veya eşdeğer token)
- **Content-Type:** `application/json`
- **Hata gövdesi:** `{ "error": "..." }` veya `{ "message": "..." }`

> Mobil iOS ATS ve Android `usesCleartextTraffic` HTTP’ye açık. Production’da HTTPS zorunlu hale getirilmeli.

---

## 1. Genel kurallar

### 1.1 Auth header

Korumalı endpoint’lerde:

```http
Authorization: Bearer <token>
```

Token yoksa / geçersizse:

```http
401 Unauthorized
{ "error": "Token gerekli" }
```

### 1.2 Ortak kullanıcı modeli (`ApiUser`)

Tüm user dönen yerlerde aynı şekil kullanılmalı:

```json
{
  "id": "6ad4fb8bcd3806f356045840",
  "username": "anil2",
  "phone": "05312451058",
  "identity": "erkek",
  "about": "Selam Ben yeniyim",
  "createdAt": "2026-10-18T17:02:03.102Z"
}
```

| Alan | Tip | Açıklama |
|------|-----|----------|
| `id` | string | Unique user id (Mongo ObjectId veya UUID) |
| `username` | string | Public @kullanıcı adı (unique) |
| `phone` | string | TR format: `0` + 10 hane, örn. `05312451058` |
| `identity` | enum | `"erkek"` \| `"kadin"` \| `"cift"` |
| `about` | string | Profil hakkında yazısı (boş string olabilir) |
| `createdAt` | string (ISO 8601) | Kayıt tarihi |

**Not:** Mobil UI’da `phone` başka kullanıcılara gösterilmez; yine de auth/session response’unda kendi kullanıcısına dönebilir. Public listelerde (`GET /users`, ziyaretçi, mesaj karşı tarafı) `phone` dönülse bile mobil göstermez — güvenlik için public response’tan `phone` çıkarmak önerilir.

### 1.3 Telefon formatı

- Mobil UI: 10 hane (`5XXXXXXXXX`)
- API’ye gönderilen / beklenen: **`0` + 10 hane** → `05XXXXXXXXX`
- Login ve register body’de bu format gelir

### 1.4 Identity mapping

| Mobil (UI) | API |
|------------|-----|
| `male` | `erkek` |
| `female` | `kadin` |
| `couple` | `cift` |

API **sadece** `erkek` / `kadin` / `cift` kabul etmeli ve döndürmeli.

### 1.5 Hata yanıtı

```json
{ "error": "Kullanıcı bulunamadı" }
```

Mobil `error` yoksa `message` alanına bakar. Status code anlamlı olmalı (`400`, `401`, `403`, `404`, `409`, `500`).

---

## 2. Auth

### 2.1 Kayıt — `POST /auth/register`

**Auth:** Yok

**Body:**

```json
{
  "username": "gece_kusu",
  "phone": "05312451058",
  "identity": "erkek"
}
```

**Başarı `200/201`:**

```json
{
  "message": "Kayıt başarılı",
  "user": { /* ApiUser */ },
  "token": "<jwt>"
}
```

**Beklenen iş kuralları:**

- `username` unique (case-insensitive önerilir)
- `phone` unique
- `identity` sadece `erkek|kadin|cift`
- `about` başlangıçta `""`
- Aynı telefon/username varsa `409` + açıklayıcı `error`

Mobil akış: kayıt → token + user kaydedilir → onboarding → ana uygulama.

---

### 2.2 Giriş — `POST /auth/login`

**Auth:** Yok

**Body:**

```json
{
  "phone": "05312451058"
}
```

**Başarı `200`:**

```json
{
  "message": "Giriş başarılı",
  "user": { /* ApiUser */ },
  "token": "<jwt>"
}
```

**Hata:** Telefon yoksa `404` / `401` + `error`.

> Şu an OTP yok; telefon tek faktör. Production’da SMS OTP eklenmeli (mobil taraf ayrıca güncellenir).

---

## 3. Users

### 3.1 Tüm kullanıcılar — `GET /users`

**Auth:** Şu an mobilde `auth: false` (public). İsterseniz token zorunlu yapın; mobil güncellenir.

**Başarı `200`:**

```json
{
  "count": 42,
  "users": [ /* ApiUser[] */ ]
}
```

**Kullanıldığı yerler:**

- Ana sayfa “Aktif üye” sayısı → `count`
- Ana sayfa “Sana özel” preview
- Keşfet listesi

**Öneri:** Kendi kullanıcıyı listeden çıkarmak backend’de de yapılabilir; mobil zaten `user.id` ile filtreliyor.

---

### 3.2 Tek kullanıcı — `GET /users/:id`

**Auth:** Şu an public.

**Başarı `200`:**

```json
{
  "user": { /* ApiUser */ }
}
```

**Hata:** Yoksa `404` `{ "error": "Kullanıcı bulunamadı" }`

**Mobil akış:** Profil açılınca önce bu endpoint, sonra ziyaret kaydı (socket veya POST).

---

### 3.3 Kendi profili güncelle — `PATCH /users/me`

**Auth:** Zorunlu

**Body:**

```json
{
  "about": "Anonim olarak kendimi anlatıyorum..."
}
```

**Başarı `200`:**

```json
{
  "message": "Profil güncellendi",
  "user": { /* ApiUser */ }
}
```

`about` max ~500 karakter (mobil `maxLength={500}`).

---

### 3.4 Hesap sil — `DELETE /users/me`

**Auth:** Zorunlu

**Başarı `200`:**

```json
{
  "message": "Hesap silindi"
}
```

**Beklenen:** Kullanıcı, mesajları, ziyaret kayıtları soft/hard delete. Token invalidate.

---

## 4. Mesajlar (REST)

### 4.1 Konuşma listesi — `GET /messages`

**Auth:** Zorunlu

**Başarı `200`:**

```json
{
  "count": 2,
  "conversations": [
    {
      "user": { /* karşı taraf ApiUser */ },
      "lastMessage": {
        "id": "...",
        "from": "<userId>",
        "to": "<userId>",
        "text": "Merhaba",
        "read": false,
        "createdAt": "2026-10-18T17:14:14.864Z"
      }
    }
  ]
}
```

**Kurallar:**

- Her unique karşı taraf için **tek** conversation
- `lastMessage` en son mesaj
- `read`: alıcı açısından okundu mu
- Sıralama: `lastMessage.createdAt` desc önerilir
- Mobil unread badge: `lastMessage.from !== me && lastMessage.read === false` olan conversation sayısı

---

### 4.2 Bir kullanıcıyla sohbet — `GET /messages/:userId`

**Auth:** Zorunlu

**Başarı `200`:**

```json
{
  "user": { /* karşı taraf ApiUser */ },
  "count": 12,
  "messages": [
    {
      "id": "...",
      "from": "...",
      "to": "...",
      "text": "selam",
      "read": true,
      "createdAt": "..."
    }
  ]
}
```

**Kritik beklenen davranış:**

- Bu endpoint çağrıldığında, **bana gelen okunmamış mesajlar `read: true` yapılmalı**
- Aksi halde tab badge düşmez (mobil sohbet açılınca `GET /messages` ile yeniden sayıyor)

**Sıralama:** eskiden yeniye (veya mobil flat list için tutarlı bir sıra; şu an mobilde gelen sıra korunuyor).

---

## 5. Ziyaretler (REST)

### 5.1 Beni ziyaret edenler — `GET /visits`

**Auth:** Zorunlu

**Başarı `200`:**

```json
{
  "count": 1,
  "visits": [
    {
      "id": "6ad4fe66ca4cfb96c471e4c7",
      "visitor": { /* ApiUser — ziyaret eden */ },
      "visitCount": 1,
      "visitedAt": "2026-10-18T17:14:14.864Z"
    }
  ]
}
```

**Kurallar:**

- Sadece **beni** ziyaret edenler
- Aynı kişi tekrar gelirse listede **bir kez**
- `visitCount` artar
- `visitedAt` son ziyaret zamanına güncellenir
- Sıralama: `visitedAt` desc

---

### 5.2 Ziyaret kaydet (REST yedek) — `POST /visits/:userId`

**Auth:** Zorunlu

Socket yoksa / bağlanamadıysa mobil bunu çağırır.

**Başarı `201`:**

```json
{
  "message": "Ziyaret kaydedildi",
  "visit": {
    "id": "...",
    "visitor": { /* ApiUser — isteği atan */ },
    "visited": { /* ApiUser — ziyaret edilen */ },
    "visitCount": 1,
    "visitedAt": "..."
  }
}
```

**Kurallar:**

- Kendi kendini ziyaret etmeye izin verme (`400`)
- Aynı kişi tekrar: upsert → `visitCount++`, `visitedAt=now`
- Ziyaret edilen online ise socket `visit:new` emit edilmeli (REST yolu için de)

---

## 6. Socket.IO

### 6.1 Bağlantı

```
URL: aynı base URL (örn. http://87.248.157.140:3138)
auth: { token: "<jwt>" }
transports: ["websocket", "polling"]
```

Token yok/geçersiz → bağlantı reddedilmeli. Mobil şu an `connect_error: "Token gerekli"` görüyor; bu doğru.

Login / register / bootstrap sonrası mobil `connectSocket(token)` çağırır.

---

### 6.2 Mesaj gönder — Client → Server

**Event:** `message:send`

**Payload:**

```json
{ "to": "<hedefUserId>", "text": "Merhaba" }
```

**Ack (callback zorunlu):**

Başarı:

```json
{
  "ok": true,
  "message": {
    "id": "...",
    "from": "<gonderenId>",
    "to": "<hedefUserId>",
    "text": "Merhaba",
    "read": false,
    "createdAt": "..."
  }
}
```

Hata:

```json
{ "error": "Alıcı bulunamadı" }
```

Mobil ack’teki `message` ile bubble’ı ekler.

---

### 6.3 Yeni mesaj — Server → Client

**Event:** `message:new`

**Payload:** `ApiMessage` (yukarıdaki message objesi)

- **Alıcıya** mutlaka push edilmeli
- Gönderene de edilebilir (mobil duplicate id kontrolü yapıyor)
- Unread badge `message:new` dinliyor; alıcıya gitmezse badge güncellenmez

---

### 6.4 Profil ziyareti — Client → Server

**Event:** `profile:visit`

**Payload:**

```json
{ "userId": "<ziyaretEdilenUserId>" }
```

**Beklenen:**

1. Ziyareti kaydet (upsert + visitCount)
2. Ziyaret edilen kullanıcı online ise ona `visit:new` gönder
3. Hata olursa istemciye `visit:error` gönder

Mobil ack beklemiyor; bağlantı yoksa REST `POST /visits/:userId` fallback.

---

### 6.5 Yeni ziyaret bildirimi — Server → Profil sahibi

**Event:** `visit:new`

**Payload (önerilen):**

```json
{
  "id": "...",
  "visitor": { /* ApiUser */ },
  "visitCount": 2,
  "visitedAt": "..."
}
```

Mobil şu an payload’ı kullanmadan listeyi `GET /visits` ile yeniliyor; yine de anlamlı payload gönderin.

---

### 6.6 Ziyaret hatası — Server → Client

**Event:** `visit:error`

```json
{ "error": "Kendi profilini ziyaret edemezsin" }
```

---

## 7. Mobil akış özeti (backend için)

### 7.1 Kayıt / giriş

1. `POST /auth/register` veya `POST /auth/login`
2. Token + user local storage
3. Socket connect (`auth.token`)

### 7.2 Profil ziyareti

1. `GET /users/:id`
2. Socket bağlıysa: `profile:visit { userId }`
3. Değilse: `POST /visits/:userId`
4. Profil sahibi: `visit:new` → Ziyaretçiler sekmesi yenilenir

### 7.3 Mesajlaşma

1. Liste: `GET /messages`
2. Sohbet aç: `GET /messages/:userId` → mesajlar okundu işaretlensin
3. Gönder: socket `message:send` + ack
4. Karşı taraf: `message:new`
5. Tab badge: okunmamış conversation sayısı

### 7.4 Profil düzenleme / silme

1. `PATCH /users/me` `{ about }`
2. `DELETE /users/me` → mobil logout + welcome ekranı

---

## 8. Endpoint checklist

| Method | Path | Auth | Durum (mobil kullanıyor) |
|--------|------|------|---------------------------|
| POST | `/auth/register` | Hayır | Evet |
| POST | `/auth/login` | Hayır | Evet |
| GET | `/users` | Hayır* | Evet |
| GET | `/users/:id` | Hayır* | Evet |
| PATCH | `/users/me` | Evet | Evet |
| DELETE | `/users/me` | Evet | Evet |
| GET | `/messages` | Evet | Evet |
| GET | `/messages/:userId` | Evet | Evet |
| GET | `/visits` | Evet | Evet |
| POST | `/visits/:userId` | Evet | Evet (fallback) |

\* İsterseniz auth zorunlu yapılabilir.

### Socket checklist

| Event | Yön | Ack | Durum |
|-------|-----|-----|-------|
| `message:send` | C → S | Evet (`ok`/`error`) | Evet |
| `message:new` | S → C | — | Evet |
| `profile:visit` | C → S | Hayır | Evet |
| `visit:new` | S → C | — | Evet |
| `visit:error` | S → C | — | Opsiyonel / önerilir |

---

## 9. Henüz mobilde olmayan / sonraki faz

Bunlar şu an uygulamada **yok** veya mock; backend şimdilik zorunlu değil, ama planlanabilir:

| Özellik | Not |
|---------|-----|
| Premium / ödeme | Şimdilik yok; mobil tarafında kaldırıldı |
| Sohbet odaları | UI mock (`ACTIVE_CHAT_ROOMS`); API yok |
| Bildirimler ekranı | Mock data; push notification yok |
| OTP / SMS | Login sadece telefon |
| Filtreli discover API | Keşfet client-side filtreliyor (`GET /users`) |
| Mesaj REST send | Sadece socket; REST send opsiyonel yedek eklenebilir |
| Typing / online presence | Yok |
| Block / report | Yok |

Production için önerilen ekler:

1. HTTPS + domain
2. SMS OTP
3. Rate limit (login, message, visit)
4. Public user response’tan `phone` kaldırma
5. Push notification (FCM/APNs) — mesaj & ziyaret
6. `GET /messages/:userId` çağrısında mark-as-read (yukarıda kritik)

---

## 10. Örnek curl’ler

```bash
BASE=http://87.248.157.140:3138

# Kayıt
curl -sS -X POST "$BASE/auth/register" \
  -H 'Content-Type: application/json' \
  -d '{"username":"test_user","phone":"05551234567","identity":"erkek"}'

# Giriş
curl -sS -X POST "$BASE/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"phone":"05551234567"}'

# Kullanıcılar
curl -sS "$BASE/users"

# Tek profil
curl -sS "$BASE/users/<USER_ID>"

# Konuşmalar
curl -sS "$BASE/messages" -H "Authorization: Bearer $TOKEN"

# Sohbet
curl -sS "$BASE/messages/<OTHER_USER_ID>" -H "Authorization: Bearer $TOKEN"

# Ziyaretçiler
curl -sS "$BASE/visits" -H "Authorization: Bearer $TOKEN"

# Ziyaret kaydı
curl -sS -X POST "$BASE/visits/<OTHER_USER_ID>" -H "Authorization: Bearer $TOKEN"

# About güncelle
curl -sS -X PATCH "$BASE/users/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"about":"Merhaba"}'
```

---

## 11. Kısa sözleşme özeti (backendci için tek bakış)

1. Auth token Bearer; socket `auth.token`
2. Identity: `erkek|kadin|cift`, phone: `05XXXXXXXXX`
3. User objesi tüm yerlerde aynı shape
4. Mesaj gönderimi socket + ack; gelen mesaj `message:new`
5. Sohbet GET’i mesajları okundu yapsın
6. Ziyaret: socket `profile:visit` + REST fallback; liste `GET /visits`; owner’a `visit:new`
7. Aynı ziyaretçi tek satır, `visitCount` / `visitedAt` güncellenir
8. Hatalar JSON `{ error }` + doğru HTTP status

Sorular / sapmalar için mobil client kaynakları:

- `services/api.ts`
- `services/api-types.ts`
- `services/socket.ts`
- `contexts/unread-messages-context.tsx`
- `app/profile/[id].tsx`
- `app/(tabs)/visitors.tsx`
- `app/chat/[id].tsx`
