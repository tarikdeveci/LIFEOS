# Kurulum ilk adım: "Haftanı anlat"

## Neden
Kullanıcıyı uzaklaştıran şey kurulum: alışkanlıklarını, haftalık programını, hedeflerini
sisteme tek tek girmek. `life_setup` AI özelliği serbest metni zaten rutin, hedef, görev ve
kurala çeviriyor (3 ücretsiz hak), ama Görevler > ampul > BrainDumpSheet > bağlantı altında
saklı. 60 günde 72 misafirden yalnızca 5 kişi AI kullandı.

## Hedef
- Tanıtım turundan hemen sonra kullanıcı haftasını kendi cümleleriyle anlatır, plan kurulur.
- Kurulumun yeri uygulamada görünür: Planlama'da kalıcı giriş, boş Bugün'de kart.
- Adımın işe yarayıp yaramadığı ölçülür.

## Kapsam dışı
- Gözden geçirme ekranı (20 rutin, 10 hedef, 30 görev listeleyebiliyor) aynı kalır.
- Tanıtım slaytları aynı kalır.

## Yaklaşımlar
1. Tam ekran adım, mevcut `useLifeSetup` ve form yeniden kullanılır (seçilen).
2. Tanıtım slaytlarının sonuna metin kutusu eklemek: yatay kaydırmalı ekranda klavye ve
   gözden geçirme sığmıyor.
3. Ayrı bir sihirbaz (sorulu adımlar): kullanıcının "kendi cümleleriyle" isteğine aykırı.

## Tasarım
- `app/setup.tsx`: başlık, metin kutusu, cümle başı ekleyen 3 çip (Sabahlarım, Spor günlerim,
  Bu ayki hedefim), "Planı çıkar", "Şimdilik geç". Donanım geri tuşu geç sayılır.
- Tanıtım bitince `/setup?from=onboarding` açılır. Çıkışta Bugün'e geçilir, misafir değil ve
  Pro değilse deneme teklifi (paywall, source onboarding) bir kez gösterilir.
- Plan uygulanınca `promptPushAfterFirstAction` bildirim iznini ister.
- Form gövdesi `LifeSetupForm` olarak `LifeSetupSheet`'ten ayrıldı; Görevler yolu aynen durur.
- `SetupEntry`: Planlama'da hafta bölümünün başında satır, Bugün'de ilk yükleme bittikten
  sonra hiç görev ve rutin yoksa kart.
- Ölçüm: `setup_shown` (from: onboarding | app) ve `setup_skipped`; izin listesi 085 ile.
  Plan çıkarma `ai_used` (life_setup) satırında zaten görünüyor.

## Kurucuya kalan
- Emülatörde tanıtımdan kuruluma, kurulumdan Bugün'e akışın denenmesi.
- 085 canlıya itilmeden iki olay RLS'e takılır (sessizce yazılmaz, akışı bozmaz).
