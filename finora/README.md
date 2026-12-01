<div align="center">

<img src="public/favicon.svg" width="64" height="64" alt="FINORA logosu" />

# FINORA – Akıllı Bütçe ve Harcama Yönetimi

Gelirlerinizi, giderlerinizi ve aylık bütçenizi tek bir modern panelden takip edin.
React + Vite ile geliştirilmiş, tamamen tarayıcıda çalışan (LocalStorage) kişisel finans uygulaması.

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/lisans-MIT-8b5cf6)

</div>

![Ana sayfa](docs/screenshots/01-dashboard.png)

> Ekran görüntülerinde uygulamanın **"Örnek veri yükle"** özelliğiyle oluşturulmuş örnek kayıtlar kullanılmıştır.
> Uygulama bu verilerle açılmaz: ilk açılışta tamamen boştur, kartlar ve grafikler yalnızca kullanıcının girdiği verilerle oluşur.
> Örnek veri yüklendiğinde her sayfada açık bir uyarı bandı görünür ve kayıtlar "Örnek" etiketi taşır.

## İçindekiler

- [Özellikler](#özellikler)
- [Ekran görüntüleri](#ekran-görüntüleri)
- [Teknolojiler](#teknolojiler)
- [Kurulum](#kurulum)
- [Komutlar](#komutlar)
- [Proje mimarisi](#proje-mimarisi)
- [Veri saklama (LocalStorage)](#veri-saklama-localstorage)
- [Test](#test)
- [Yayınlama (Netlify / Vercel)](#yayınlama-netlify--vercel)

## Özellikler

### Ana sayfa (Dashboard)
- Toplam bakiye, bu ayın geliri, bu ayın gideri ve aylık tasarruf kartları. Geçen ay verisi varsa geçen aya göre değişim de gösterilir.
- Son 6 ayın gelir–gider alan grafiği
- Bu ayın harcama kategorileri halka grafiği ve tutar/yüzde listesi
- Son işlemler tablosu (düzenle/sil)
- Bütçe aşım ve uyarı bildirimleri
- Yeni kullanıcı için karşılama ekranı (gelir ekle, gider ekle, bütçe belirle)

### Gelir ve gider yönetimi
- Gelir/gider ekleme, düzenleme, silme. Silme işlemi onay ister ve 6 saniye içinde **geri alınabilir**.
- Tür, kategori, tutar (`1.250,50` veya `1250.5`), açıklama, tarih
- Gider kategorileri: Market, Ulaşım, Eğitim, Sağlık, Eğlence, Alışveriş, Faturalar, Diğer
- Gelir kategorileri: Maaş, Ek Gelir, Yatırım, Diğer
- Form doğrulama kuralları:
  - Zorunlu alanlar
  - Tutar 0'dan büyük olmalı ve en fazla 2 ondalık basamak içermeli
  - Kategori seçilen işlem türüne uygun olmalı
  - Tarih geçerli olmalı; 2000 öncesi ve 1 yıldan ileri tarihler reddedilir
  - Açıklama 2–120 karakter arasında olmalı

### Bütçe yönetimi
- Her ay için ayrı toplam bütçe ve isteğe bağlı kategori limitleri
- Toplam bütçe, harcanan tutar, kalan bütçe ve ayın kalan günlerine göre günlük harcama limiti
- Kategori bazlı ilerleme çubukları; limit belirlenmemiş kategorilerdeki harcamalar da listelenir
- Ayarlanabilir eşikte (varsayılan %80) **uyarı**, %100'ü geçince **aşım** bildirimi. Bildirimler sayfa içinde ve üst paneldeki zil menüsünde görünür.
- Bütçeyi geçen aydan kopyalama, düzenleme ve kaldırma
- Doğrulama: kategori limitlerinin toplamı toplam bütçeyi aşamaz

### İstatistikler
- 3, 6 veya 12 aylık dönem seçimi
- Aylık gelir grafiği ve aylık gider grafiği
- Gelir–gider karşılaştırması (çubuk + net çizgisi)
- Kategori bazlı harcama dağılımı ve gelir kaynakları
- Aylık tasarruf oranı. Geliri olmayan aylarda oran hesaplanamaz ve uydurulmaz.
- Grafiklerin erişilebilir tablo görünümü (aylık özet tablosu)

### İşlem geçmişi
- Açıklama, kategori ve tutar içinde arama (Türkçe karakter duyarlı)
- Tarih filtresi: bu ay, geçen ay, son 30/90 gün, bu yıl veya özel aralık
- Kategori filtresi ve gelir/gider ayrımı
- Tarihe veya tutara göre sıralama
- Filtrelenmiş sonuçların özeti (işlem sayısı, gelir, gider, net)
- Sayfalama ve CSV dışa aktarma (Excel uyumlu)

### Ayarlar
- Profil (ad, e-posta) ve bütçe uyarı eşiği
- Koyu/açık tema, para birimi (TRY, USD, EUR, GBP)
- JSON yedek alma ve yedekten geri yükleme; CSV dışa aktarma
- Örnek veri yükleme/kaldırma. Kaldırırken kullanıcı verilerine dokunulmaz.
- Tüm verileri sıfırlama

### Tasarım
- Koyu lacivert, beyaz ve mor paletiyle modern SaaS panel tasarımı
- Koyu ve açık tema
- Masaüstü, tablet ve mobil uyumlu. Mobilde açılır menü kullanılır ve tablolar kart listesine dönüşür.
- Ölçülü animasyonlar; `prefers-reduced-motion` desteği
- Grafik renkleri renk körlüğü ayrımı için doğrulanmıştır. Seriler her zaman lejant ve etiketle de tanımlanır.
- Klavye erişimi: modal odak tuzağı, Esc ile kapatma, `aria` etiketleri

## Ekran görüntüleri

| İlk açılış (boş durum) | İşlem geçmişi |
|---|---|
| ![Boş durum](docs/screenshots/00-empty-state.png) | ![İşlemler](docs/screenshots/02-transactions.png) |

| Bütçe | İstatistikler |
|---|---|
| ![Bütçe](docs/screenshots/03-budget.png) | ![İstatistikler](docs/screenshots/04-statistics.png) |

| Form doğrulama | Açık tema |
|---|---|
| ![Form doğrulama](docs/screenshots/05-add-transaction-validation.png) | ![Açık tema](docs/screenshots/06-dashboard-light.png) |

| Mobil | Mobil menü |
|---|---|
| <img src="docs/screenshots/07-mobile-dashboard.png" width="300" alt="Mobil ana sayfa" /> | <img src="docs/screenshots/08-mobile-menu.png" width="300" alt="Mobil menü" /> |

## Teknolojiler

| Alan | Teknoloji |
|---|---|
| Arayüz | React 19, JavaScript (ES2022) |
| Derleme | Vite 8 |
| Stil | Tailwind CSS 4 (`@tailwindcss/vite`) |
| Yönlendirme | React Router 7 (sayfa bazlı kod bölme) |
| Grafik | Recharts 3 |
| İkon | Lucide React |
| Veri | LocalStorage |
| Test | Vitest + jsdom |
| Lint | oxlint |

## Kurulum

Gereksinim: **Node.js 20+**

```bash
git clone https://github.com/<kullanici-adi>/finora.git
cd finora
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır.

### Kurulum gerektirmeden açma (tek dosya)

`FINORA.html` dosyasına çift tıklamanız yeterlidir. Uygulama tüm özellikleriyle tarayıcıda açılır; Node.js veya internet bağlantısı gerekmez. İnternet yalnızca yazı tipi (Inter) için kullanılır; bağlantı yoksa sistem yazı tipine geçilir.

Bu dosyayı kaynak koddan yeniden üretmek için:

```bash
npm run build:standalone   # çıktı: standalone/FINORA.html
```

> Veriler tarayıcının bu dosyaya ait LocalStorage alanında saklanır. Dosyayı başka bir klasöre taşırsanız tarayıcı onu farklı bir kaynak sayabilir. Önce **Ayarlar → JSON yedeği indir** ile yedek alın, sonra yeni konumda **Yedekten geri yükle** kullanın.

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Üretim derlemesi (`dist/`) |
| `npm run preview` | Derlemeyi yerelde önizleme |
| `npm run build:standalone` | Çift tıklanarak açılan tek dosyalık sürüm (`standalone/FINORA.html`) |
| `npm test` | Birim testleri (Vitest) |
| `npm run lint` | Kod analizi (oxlint) |

## Proje mimarisi

```
finora/
├── public/                 favicon, Netlify _redirects
├── docs/screenshots/       README ekran görüntüleri
├── netlify.toml            Netlify derleme + SPA yönlendirme
├── vercel.json             Vercel SPA yönlendirme
└── src/
    ├── main.jsx            Giriş noktası
    ├── App.jsx             Sağlayıcılar + rotalar (lazy yüklenen sayfalar)
    ├── index.css           Tailwind, tema tokenları (koyu/açık), bileşen sınıfları
    ├── layouts/
    │   └── MainLayout.jsx  Sol menü + üst panel + sayfa içeriği
    ├── pages/              Dashboard, Transactions, Budget, Statistics, Settings, NotFound
    ├── components/
    │   ├── layout/         Sidebar, Topbar, Logo, NotificationMenu, UserMenu, DemoBanner
    │   ├── dashboard/      StatCard, WelcomeCard
    │   ├── transactions/   TransactionForm, TransactionTable, TransactionFilters, TransactionActions
    │   ├── budget/         BudgetForm, CategoryBudgetRow, BudgetAlerts
    │   ├── charts/         IncomeExpense, CategoryPie, MonthlyBar, Comparison, SavingsRate, Tooltip, Legend
    │   └── ui/             Button, Card, Modal, ConfirmDialog, Field, Segmented, ProgressBar, …
    ├── context/            FinanceProvider (useReducer), UIProvider (modallar), ToastProvider
    ├── hooks/              useFinance, useUI, useToast, useBudgetStatus, useTransactionFilters, useChartTheme, useClickOutside
    ├── services/
    │   ├── storage.js      Güvenli LocalStorage okuma/yazma (bozuk veri, kota, gizli sekme)
    │   └── financeService.js  Yükleme/kaydetme, veri temizleme, yedekleme, örnek veri
    ├── utils/              constants, date, format, validation, stats, csv
    └── __tests__/          Birim testleri
```

**Veri akışı:** Sayfalar `useFinance()` ile durumu okur. Değişiklikler `FinanceProvider` içindeki reducer'dan geçer. Her durum dilimi değiştiğinde ilgili LocalStorage anahtarına yazılır. Tüm hesaplamalar (`utils/stats.js`) saf fonksiyonlardır ve yalnızca kayıtlı işlemleri kullanır.

## Veri saklama (LocalStorage)

| Anahtar | Yapı |
|---|---|
| `finora:transactions` | `[{ id, type: 'income' \| 'expense', amount, category, description, date: 'YYYY-MM-DD', createdAt, updatedAt, demo? }]` |
| `finora:budgets` | `{ 'YYYY-MM': { total, categories: { market: 6000, … } } }` |
| `finora:preferences` | `{ userName, email, currency, theme, budgetWarningThreshold }` |
| `finora:meta` | `{ version, demoBudgetMonths }` |

- Tarihler saat dilimi kaymasını önlemek için yerel `YYYY-MM-DD` metni olarak tutulur.
- Okunan veriler temizlenir: geçersiz kayıtlar atılır, bilinmeyen kategoriler "Diğer" olur ve yinelenen kimlikler ayıklanır.
- Diğer sekmelerde yapılan değişiklikler `storage` olayıyla senkronize edilir.
- LocalStorage kullanılamazsa (ör. bazı gizli sekmeler) uygulama oturum belleğiyle çalışmaya devam eder.

## Test

```bash
npm test
```

27 birim testi şunları kapsar:
- Form ve bütçe doğrulamaları
- Tutar ayrıştırma
- İstatistik hesapları (toplamlar, aylık seri, kategori dağılımı, tasarruf oranı, bütçe durumu ve uyarıları)
- LocalStorage okuma/yazma ve bozuk veri durumu
- Yedekleme ve geri yükleme
- Reducer CRUD aksiyonları
- Örnek verinin kullanıcı verisinden ayrılması
- Filtreleme ve arama

Ayrıca gerçek tarayıcıda (Chromium) uçtan uca bir senaryo elle çalıştırılmıştır. Senaryoda şunlar denendi:
- Bütün butonlar ve form doğrulamaları
- İşlem ekleme, düzenleme, silme ve geri alma
- Sayfa yenilendikten sonra verilerin korunması
- Filtreler ve CSV indirme
- Bütçe aşım uyarıları
- Tema ve para birimi değişimi
- Yedekle, sıfırla ve geri yükle akışı
- 404 sayfası
- 390 px mobil görünümde tüm sayfalarda yatay taşma olmaması

## Yayınlama (Netlify / Vercel)

Proje statik bir SPA'dır. Derleme çıktısı `dist/` klasörüne yazılır.

**Netlify**
1. Depoyu Netlify'a bağlayın. `netlify.toml` dosyası derleme komutunu (`npm run build`) ve yayın klasörünü (`dist`) otomatik ayarlar.
2. SPA yönlendirmesi `netlify.toml` ve `public/_redirects` ile tanımlıdır. Böylece `/butce` gibi adresler sayfa yenilemede 404 vermez.

**Vercel**
1. Depoyu Vercel'e içe aktarın. Framework olarak **Vite** otomatik algılanır.
2. `vercel.json` içindeki yeniden yazma kuralı istemci taraflı yönlendirmeyi destekler.

**CLI ile**
```bash
npm run build
npx netlify deploy --prod --dir=dist   # veya
npx vercel --prod
```

## Lisans

[MIT](LICENSE)
