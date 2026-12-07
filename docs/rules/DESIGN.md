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
- Ekranlar uygulamanın kendi 1080x2400 görüntüleri (`public/landing/phone-*.webp`), dolu veriyle;
  üstüne çizim, etiket veya sahte arayüz eklenmez, kırpılmaz. Web ekranı yalnız gerçek görüntüyle
  girer, uydurma panel çizilmez.
- His başlıkta ve metinde kalır ("olmak istediğin kişi"); kanıtı telefondaki ekran. Sıra: hero,
  üç his (`Chapters`), mobil, fiyat, SSS, kapanış. Fikirden bağımsız efekt bölümü yok.
- İmza hareket tek: masaüstünde telefon yapışkan durur, kaydırdıkça ekranı bölüme göre değişir.
  Mobilde telefon metnin altında akar. Geri kalan her şey en fazla bir `Reveal` (kısa solma ve
  16px kayma, eğri `[0.16, 1, 0.3, 1]`); parallax, kelime kelime açılan başlık, kaydırmaya bağlı
  yelpaze yok. `MotionConfig reducedMotion="user"` kalır.
- Deneme dalı `feature/landing-canli-demo` (kullanıcı kararı 2026-12-07: "Evet, ayrı dalda kur"):
  yukarıdaki iki madde bu dalda bilerek esnetilir. Canlı gün bölümü (`LiveDay`) uygulamanın
  Planlama ve Görevler ekranlarını örnek veriyle HTML olarak çizer; davranış uygulamanınki
  (`shiftRemaining`, tamamlanan gizlenir). Hero'da ikinci hareket: kaydırdıkça "şu an" kartı
  telefondan CSS 3B ile kalkar; dar ekranda ve hareketi azalt açıkken durağan. Ekran görüntüsü
  altta kalır (LCP, SEO, JS'siz ziyaretçi). Deneme beğenilmezse dal silinir, bu madde de gider.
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

