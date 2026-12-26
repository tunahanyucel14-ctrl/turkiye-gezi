# Türkiye Gezi

Türkiye'yi keşfetmek, gezdiğin şehirleri haritada işaretlemek ve gezi anılarını kaydetmek için ücretsiz bir platform.

## Mevcut ilk sürüm

- Türkiye'nin 81 ilini şehir listesinde ve koordinat noktalarında gösterme
- Şehir ve coğrafi bölge filtreleme
- Gezi kaydı ekleme ve silme
- Gezi adı, tarih ve not saklama
- Anı görünürlüğü tercihini özel varsayılanıyla kaydetme
- Gezi kayıtlarını tarayıcıdaki localStorage alanında saklama

## Önemli sınırlar

- Kayıtlar şu an yalnızca kullanıcının mevcut tarayıcısında/cihazında saklanır; hesaplar arası senkronizasyon ve yedekleme yoktur.
- Herkese açık profil ve anıların diğer kullanıcılara sunulması henüz etkin değildir. Görünürlük seçimi şimdilik kayıt tercihi olarak tutulur.
- Harita görünümü koordinatlarla işaretlenmiş bir ilk sürüm görselleştirmesidir; il sınırlarını gösteren ayrıntılı coğrafi harita değildir.

## Geliştirme

Node.js 22 önerilir.

```bash
npm install
npm run dev
```

Kontroller:

```bash
npm run typecheck
npm run lint
npm run build
```

## Veri kaynağı

81 il için ad, bölge ve koordinat verisi [AEKHer/il-ilce-koordinat](https://github.com/AEKHer/il-ilce-koordinat) projesinden alınmıştır. Kaynak proje MIT lisanslıdır; telif bildirimi `THIRD_PARTY_NOTICES.md` dosyasında yer alır.

## Supabase setup

The app uses Supabase Auth with email magic links and a Postgres database for account profiles and shared travel memories.

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the `turkiye-gezi` Supabase project.
3. In Supabase Auth URL configuration, set the production Site URL and add the local and production callback URLs ending in `/auth/callback`.
4. Install dependencies with `npm install` and run `npm run dev`.

The profile page is public at `/u/<username>`. Only trips whose owner explicitly enabled sharing are displayed. Existing browser-only trips can be imported from `/hesabim`; the import is user-initiated and avoids uploading private notes without consent.
