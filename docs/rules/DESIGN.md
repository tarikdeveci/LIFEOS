# Tasarım kuralları (mobil)

Kapsam: `apps/mobile`. Web için ayrı kural yazılana kadar aynı ilkeler geçerlidir.
`#n` test mühendisi listesindeki madde sırasıdır (`docs/KALAN_ADIMLAR.md`).

## 1. Değerler tek kaynaktan

Renk, boşluk, köşe yarıçapı ve yazı boyutu `apps/mobile/src/theme/tokens.ts`'de tanımlıdır.
Bu dosya değerleri kopyalamaz; değer değişirse sadece `tokens.ts` değişir.

| Ne | Nereden | Not |
|----|---------|-----|
| Her renk (zemin, metin, kenar, alan, anlamsal, blok, durum, kas haritası) | `const { colors } = useTheme()` | `light` ve `dark` nesnelerini doğrudan import etme; iki temada aynı renk yok |
| Alan rengi | `colors.domain.tasks` / `plan` / `nutrition` / `workout` | `accent` Görevler, `info` Planlama, `success` Beslenme, `workout` Antrenman ile aynı |
| Renkli dolgunun üstündeki yazı ve ikon | `colors.onFill` | Sadece silme düğmesi, işaretli kutu ve sayı rozeti; `'#fff'` yazılmaz |
| Birincil düğme | `colors.ink` / `colors.onInk` | `Button` kendisi kullanır; alan rengi değil |
| Seçili cip, rozet, ikincil düğme, çubuk izi zemini | `tintOf(colors, renk)` veya `colors.tint.*` | Yazısı alan renginde; düz renk, `` `${renk}18` `` gibi saydam karışım yazılmaz |
| Logo blok renkleri (ikon, konfeti) | `logoBlocks` | Süs; metin taşımaz, kontrast kuralı dışında |
| Boşluk | `spacing[n]` | 4'ün katları ölçeği; ara değer gerekiyorsa önce ölçeğe ekle |
| Köşe | `radius.*` | |
| Yazı | `fontSize.*`, `fontWeight.*` | |

```ts
import { useTheme } from '@/src/contexts/ThemeContext'
import { radius, spacing, fontSize, fontWeight, type Domain } from '@/src/theme/tokens'
```

- Bileşende hex, `rgba(...)` veya sayısal boşluk literal'i yazılmaz. Gereken değer yoksa
  `tokens.ts`'e eklenir: tema rengiyse hem `light` hem `dark`'a.
- Kart yüzeyi kendin boyanmaz, `GlassCard` kullanılır (Android'de opak yüzey ve kenar uyumu orada çözülü).
- Gölge `colors.shadowCard` veya `colors.shadowSoft`.
- Alan rengi (2026-12-02, B yönü: renk veride): çerçeve nötr, her sekmenin tek rengi var. Alan
  rengi sadece küçük yerlerde: seçili sekme ikonu, etiket yanındaki nokta, çubuğun dolgusu, açık
  tonlu cip ve rozet. Kart ve özet kutusu nötr kalır, sayı `textPrimary`; alan rengiyle dolu kart,
  dolu cip veya dolu gün seçimi yok (seçili cip: açık ton zemin, alan renginde yazı). Birincil
  düğme mürekkep rengi (`ink`); `tone` sadece ikincil düğmeyi boyar. Mürekkep ile dolu alan rengi
  yan yana gelmez (2026-12-04, uyumsuz durdu). Gradyan, renkli gölge ve iç parlama yok (denendi,
  2010 ofis yazılımı gibi durdu); canlılık hareketten gelir.
- Hareket: basışta yaylı küçülme (`Button`), açılışta dolan çubuk (`ProgressBar`), sayan sayı
  (`useCountUp`). Hepsi sistemdeki "hareketi azalt" ayarında kapanır. Kırmızı (`danger`) sadece silme ve
  hata, sarı (`warning`) sadece gecikme ve uyarı; hiçbir alan bu ikisini kullanmaz. Renk tek başına
  bilgi taşımaz, yanında etiket ya da ikon olur.

Sebep: aynı rengin iki yerde ayrı yazılması kart kenarında kontur bıraktı (`tokens.ts` içindeki
`GLASS_LIGHT` notu). Kopyalanan değer zamanla kayar.

## 2. Yazı boyutu

- Okunması gereken her metin (etiket, buton, liste satırı, açıklama) en az `fontSize.sm`.
  Gövde metni `fontSize.base`.
- `fontSize.xs` sadece eylem için okunması gerekmeyen ek bilgide: birim, rozet, grafik ekseni, zaman damgası.
- `fontSize`'ın altında sayısal literal yazılmaz (bugün `fontSize: 10` olan yerler borçtur, aşağıda).
- Sistem yazı büyütmesi kapatılmaz: `allowFontScaling={false}` ve `maxFontSizeMultiplier` kullanılmaz.
  Büyük yazıda satır taşıyorsa düzen düzeltilir, yazı kilitlenmez.

Sebep: haftalık hedeflerde yazılar çok küçük (#27). 55 yaş personası büyük yazı ile kullanır.

## 3. Dokunma alanı

- Dokunulabilen her öğe en az 44x44. Görsel küçükse `hitSlop` ile büyütülür.
  Örnekler: `TaskCheckbox` (24px daire, hitSlop ile 44), `BackButton` (44x44 kutu).
- Silme ikonları dahil, istisna yok (#39).
- Sadece ikon olan buton `accessibilityRole="button"` ve `accessibilityLabel` (i18n'den) taşır.
- Yan yana dokunma hedefleri arasında en az `spacing[2]`.

Sebep: silme butonları çok küçük (#39).

## 4. Açık ve koyu tema

`ThemeContext` üç mod sunar: `system`, `light`, `dark`. Her yeni ekran iki temada da açılıp
bakılır (WORKFLOW kapı 6). Metin rengi zemine göre `colors.textPrimary` / `textSecondary` /
`textMuted`; `textSubtle` sadece pasif ipucu için, okunması gereken metinde kullanılmaz.

### Tanıtım sayfası (web landing)

Ürün ekranı değil, vitrin; bu bölüm sadece `apps/web/components/landing` için geçerlidir.
- Tek tema: koyu (`.landing`, `globals.css`). Açık/koyu seçimi yok (kullanıcı kararı 2026-12-06:
  "landingde kim niye uğraşsın").
- Önce ürün (kullanıcı kararı 2026-12-07: "appın app olduğu belli değil, telefonda olduğu belli
  değil"). İlk ekranda, mobilde de kaydırmadan: uygulama simgesi (`AppIcon`), platform satırı
  ("iPhone, Android ve web"), App Store ve Google Play rozetleri (`StoreBadges`) ve gerçek telefon
  çerçevesinde gerçek ekran (`Phone`). Referans iyi uygulama siteleri, editoryal dergi değil.
- Kurgu (kullanıcı kararı 2026-12-07: "telefon satıyoruz nerdeyse", "aynı ss'i 50 yerde kullanma",
  "sadeleştirme istemiyorum, tutarlı, göze hitap eden, etkili olsun"): hero, üç his (zihin, gün,
  beden), her yerde aynı gün, fiyat, SSS, kapanış. Her bölümün kendi görseli var; aynı ekran
  görüntüsü iki bölümde kullanılmaz. Telefon çerçevesi yalnız üç bölümde: hero, gün, her yerde.
- Gerçek ekran görüntüsü (`public/landing/phone-*.webp`, web paneli) olduğu gibi girer: üstüne
  çizim veya etiket yok, kırpılmaz. Kodla çizilen sahneler (öncelik sıralayıcı, canlı gün, öğün ve
  kas haritası) yalnız uygulamada olanı gösterir: gerçek formül (WSJF), gerçek davranış
  (`shiftRemaining`), gerçek figür (mobildeki kas haritasının paket yolları), uygulamanın renk
  rampası. Uygulamada olmayan özellik, uydurma sayı veya uydurma panel çizilmez. Canlı katman
  hidrasyondan sonra biner; ekran görüntüsü altta kalır (LCP, SEO, JS'siz ziyaretçi).
- Alan rengi tutarlı: görev `accent`, gün `plan`, beslenme `success`, antrenman `workout` (koyu
  tema tokenları, ekran görüntüleriyle aynı). Renk yalnız veri, çizgi ve halkada; kart dolgusu yok.
- Hareket kaydırmaya bağlı ve etkileşimli (kullanıcı kararı 2026-12-07: "daha interaktif daha
  animatronik motion graphic scroll related daha etkileyici olmali"). Eğri `[0.16, 1, 0.3, 1]`.
  Okunan metin asla kıpırdamaz ve gizlenmez; hareket görsellerde. Geniş ekranda (lg) üç his "sabit
  sahne": metin akar, sağdaki sahne sabit kalır, sahneler kaydırmayla eğilerek girip çıkar ve
  sahnenin içi kaydırmayla oynar (puan sayar ve dizilir, cümle yazılır, kaslar yanar). Geri
  kaydırınca geri sarılır. Opaklık yalnız bu mount sonrası sahnede serbest; SSR, JS'siz, dar ekran
  ve hareketi azalt yığılı düzeni görür. Gizli sahne `inert`. Gün sahnesinde saat kaydırmayla
  ilerlemez (ret 2026-12-07); sahne oturunca bir kez 15 dakika kayar. İnce imleç eğimi
  (`usePointerTilt`, yalnız ince işaretçi ve hover) birkaç derece. Diğer kaydırma hareketleri
  `useScrollRise` (`primitives.tsx`) üstünden, yalnız transform. Hareketi azalt açıkken her şey
  durağan. Yelpaze ve kelime kelime açılan başlık yok. `MotionConfig reducedMotion="user"` kalır.
- Ücretsiz ve Pro sınırı metinde açık: Pro yalnız AI. AI'a bağlı bir şey gösterilince (cümleden
  öğün hesabı gibi) yanında Pro olduğu yazılır.
- Yazı (kullanıcı kararı 2026-12-07): başlık Funnel Display (`font-display`), altı adaylı örnek
  sayfadan seçildi. Inter "en jenerik yazı tipi, herhangi bir site olduk" diye reddedildi; serif
  italik "AI slop" diye. Yarı kalın, -0.025em aralık, tek renk, cümle düzeni. İki tonlu başlık yok.
  Gövde sistem yazısı. Yazı tipi değişecekse önce adaylar gerçek başlıkla yan yana gösterilir.
- AI kalıbı sayılan ve kullanılmayanlar: büyük harf ve geniş aralıklı üst etiket, bölüm
  numarası (01, 02), orta nokta ile dizilmiş ifade, dekoratif ışık veya gren katmanı, okla biten
  düğme, renkli parıltı. Renk sıcak siyah ve kırık beyaz (`.landing` tokenları). Düğme tek biçim:
  `CtaLink` hapı (dolu veya sessiz), ok yok.
- Metin sakin ve kısa; "potansiyelini açığa çıkar", "hayatını dönüştür", "yeni nesil" gibi kalıp
  cümle yok.
- Cam, bulanık yüzey, imleci izleyen parıltı, akan renk lekesi yok (kullanıcı kararı 2026-12-06:
  "glass morphism demedim, karakteri olsun"). Yüzeyler düz: koyu zemin, ince açık kenar.
- Alan renkleri logo blokları ve veri olarak kullanılır; mor gradyan perdesi, renkli kart dolgusu
  ve neon kenar yok.
- Kırmızı ve sarı yine sadece anlam taşıyan yerde (öncelik seviyesi gibi veri).
- 60-30-10 (kullanıcı kararı 2026-12-13, "landing sadece siyah beyaz"): 60 zemin ve yüzeyler (sıcak siyah),
  30 metin tonları ve kenarlar, 10 vurgu. Vurgu tek renk: mobildeki `accent` (Görevler indigosu,
  koyu tema `#A0ABF4`; `bg-accent text-on-accent`, `text-accent`). Yeri: birincil CTA (`CtaLink` solid,
  nav düğmesi), seçili dil, bağlantı hover'ı, fiyat vurgusu ve rozeti, madde işareti, açık SSS sorusu,
  odak halkası. Alan renkleri yalnız veride kalır, vurguyla yarışmaz; logo blokları süs.

### Yıl hikâyesi (mobil `/year`)

Mevsimlik anlatı ekranı; bu bölüm sadece `apps/mobile/app/year.tsx` ve
`apps/mobile/src/components/year/` için geçerlidir. Yön "Kış köyü gecesi" (kullanıcı kararı
2026-12-08, "Spotify Wrapped gibi, sayfa sayfa anlatsın, en sonda yeni plan"; three.js yerine
Reanimated ve SVG katmanlı derinlik).
- Tek tema: gece. Açık ve koyu temada aynı görünür; renkler `tokens.ts` içindeki `yearNight`
  grubundan gelir (gökyüzü, dağ, köy, kar, pencere ışığı, metin). Bileşende literal hex yok;
  karakter çizimleri `HOLIDAY_FILL` paletini kullanır.
- Sayfa düzeni Wrapped kalıbı: üstte sayfa sayısı kadar ilerleme çubuğu, sol üstte `BackButton`,
  sağa dokun ileri, sola dokun geri, basılı tut durdur. Sayfa başına tek bilgi, dev sayı yukarı
  sayar (`useCountUp`). Yeterli verisi olmayan sayfa atlanır (`yearStoryPages`, shared).
- Derinlik: tek uzun manzara, üç katman (uzak dağ, köy ve çamlar, karlı ön plan) sayfa değişince
  farklı hızda kayar. Veri sahnenin kendisidir (12 ay 12 ev, ev boyu o ayın biten görevi, en
  yoğun ayda çatıda yıldız); süs için uydurma sayı çizilmez.
- Karakterler (Noel Baba, elfler, çam) sayfa geçişinde girip çıkar; mevsim dışında (`isNewYearSeason`
  yanlış) karakter ve kar yoktur, gece manzarası ve veri kalır.
- Kar ve manzara salınımı sonsuz döngüdür; istisna yalnız bu ekranda. Parçacık sayısı sınırlı
  (Android performansı). Hareketi azalt veya ekran okuyucu açıkken: kar yok, manzara durur, sayfa
  kendiliğinden geçmez, görünür "Geri" ve "İleri" düğmeleri çıkar, sayılar doğrudan son değerde.
- Plan sayfalarında dokunarak sayfa çevirme kapalıdır (metin alanına dokunmak sayfa çevirmez);
  hedef ve çeyrek formu `YearGoals` ile aynıdır, kart yüzeyi gece paletinde düz ve ince kenarlı.
- Kaydedilmiş hedefi olan kullanıcı hikâyeyi yeniden izlemeden plana geçebilir ("Plana geç").
- Geri hareketi: sol kenardan kaydırma ve donanım geri, ekrandaki geri düğmesiyle aynı yere
  (Profil) gider; sayfalar arası geri yalnız sola dokunmakla.

## 5. Ortak bileşenler

Hepsi `apps/mobile/src/components/ui/` altında. Aynı işi yapan yeni bileşen yazılmaz; eksik
varsa ortak bileşene seçenek eklenir.

| Bileşen | Ne zaman | Ne zaman değil |
|---------|----------|----------------|
| `BottomSheet` | Bulunulan ekranın bağlamında kısa iş: form, seçim listesi, ayrıntı. Uzun içerik veya klavyeli form: `scrollable`. Üst bardan aşağı çekip kapatma kendiliğinden gelir, `onClose` çalışır; kapanmaması gereken an varsa (kayıt sürerken) `onClose` erken döner, sheet yerine oturur | Geri alınamaz onay (uyarı kullan, `UX.md`), çok adımlı akış (ayrı ekran) |
| `Button` | Her metinli eylem. `primary` ekranda veya sheet'te tek birincil eylem; `secondary` yan eylem; `ghost` vazgeç/ikincil; `danger` silme onayı. Async işte `loading` | İkon tek başına (ikon butonu + hitSlop + etiket) |
| `Input` | Serbest metin ve sayı. Üstünde `label`; doluyken temizleme için `onClear` + `clearLabel` | Tarih ve saat (seçici), sabit seçenekler (`Segmented` veya liste) |
| `Segmented` | Aynı içeriğin görünümleri arasında geçiş (Gün / Hafta), 2 ile 4 seçenek | Sayfa navigasyonu, 4'ten fazla seçenek |
| `BackButton` | Ana sekme dışındaki her ekranın başlığında, başlık metninin solunda. Prop gerekmez: açıldığı yere döner, etiket ve 44x44 içinde gelir. Dönmeden önce iş yapan ekran `onPress` verir | Elle yazılan `chevron-back` düğmesi, sabit rotaya gitme |
| `GlassCard` | Kart yüzeyi | |
| `ScreenBackground` | Sekme ve tam ekranların zemini ve güvenli alanı | |
| `StatCard`, `ProgressBar` | Sayısal özet, hedefe göre ilerleme | |
| `StatusBadge`, `Pill` (`Badge.tsx`) | Görev durumu, kısa etiket | Dokunulabilen öğe |
| `TaskCheckbox` | Tek dokunuşla tamamlama | |
| `DateField`, `TimeField` | Tarih ve saat girişi (Faz 3'te `@react-native-community/datetimepicker` ile gelir) | |

`DateField`/`TimeField` gelene kadar tarih veya saat için yeni elle yazılan alan eklenmez (#18, #32);
gerekiyorsa iş Faz 3'e bağlanır.

## 6. Async ekranlarda üç durum

Veri bekleyen her ekran ve kartta yükleniyor, boş ve hata durumu tasarlanır. Örnek desen:
`src/components/report/ReportStates.tsx` (`ReportSkeleton`, `ReportError`, `ReportMissing`, `EmptyDay`).

- Yükleniyor: mümkünse yerleşimle aynı iskelet (veri gelince ekran zıplamaz), değilse `ActivityIndicator`.
  Buton kaynaklı işte `Button loading`.
- Boş: ne olduğunu ve ne yapılacağını söyleyen tek cümle, yanında birincil eylem ("Henüz öğün yok" + "Öğün ekle").
  Sekmenin birincil girdisi olan kart boşken gizlenmez. Var olan karta sonradan eklenen ek satır
  ise veri yoksa hiç görünmez (kullanıcı kararı 2026-10-05).
- Hata: anlaşılır cümle (teknik mesaj değil) ve "Tekrar dene". Sessiz başarısızlık yok: işlem
  başarısızsa kullanıcı bunu görür. Kullanıcının başlattığı bir kayıt başarısızsa girdisi kaybolmaz.

Sebep: kaydetmeyen ama hata da vermeyen ekranlar (#20, #24) ve sessizce çalışmayan butonlar (#13, #15).

