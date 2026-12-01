
<img width="1910" height="802" alt="Ekran görüntüsü 2026-12-01 184455" src="https://github.com/user-attachments/assets/c716aa3d-e520-4b6c-bc93-2cd10577661c" />
# FINORA — Akıllı Bütçe ve Harcama Yönetimi

FINORA, kullanıcıların gelir ve gider hareketlerini kaydetmelerini, aylık ve kategori bazlı bütçe limitleri belirlemelerini ve bütçe durumlarını düzenli bir arayüz üzerinden takip etmelerini sağlayan web tabanlı bir kişisel finans yönetim uygulamasıdır. Veriler tarayıcı üzerinde saklanarak kullanıcının kendi finansal planını kolayca yönetmesine olanak tanır.

## Özellikler

- **Ana Sayfa ve Genel Görünüm:** Güncel finansal durumun ve temel işlemlerin tek ekrandan takibi[cite: 16, 21].
- **Gelir ve Gider İşlemleri:** Harcama ve gelir kayıtlarının eklenmesi ve yönetilmesi[cite: 1, 6, 21].
- **Bütçe Yönetimi:** Dönem bazlı (örneğin Aralık 2026) toplam aylık bütçe ve kategori limitleri belirleme; sınıra yaklaşıldığında veya aşıldığında uyarı alma[cite: 21].
- **İstatistikler ve Ayarlar:** Harcama analizleri, uygulama ayarları ve arayüz tercihlerinin yönetimi[cite: 16, 21].
- **Yerel Veri Saklama (`LocalStorage`):** Sunucu gerektirmeden verilerin tarayıcıda tutulması ve sayfa yenilendiğinde korunması[cite: 1, 6, 18].
- **Tema Desteği:** Kullanıcı tercihine göre uyarlanan açık (`light`) ve koyu (`dark`) tema desteği[cite: 6, 21].

## Kullanılan Teknolojiler

- **HTML5 & CSS3**
- **JavaScript**
- **Vite** (Modern frontend geliştirme ve derleme altyapısı)[cite: 1, 15, 18]
- **LocalStorage** (Tarayıcı içi veri saklama)[cite: 1, 6, 18]
- **Git & GitHub** (Sürüm kontrolü ve depo yönetimi)
- **Vercel** (Canlı yayın ve barındırma)[cite: 1, 16, 18]

## Yapay Zeka Kullanım Süreci

Bu proje, **Web Geliştirme; Yapay Zeka Proje Yönergesi** adımlarına uygun olarak yapay zeka desteğiyle geliştirilmiştir[cite: 18]:

1. **Planlama ve Fikir Oluşturma:** Uygulamanın kapsamı, bütçe ve işlem ekranları ile veri saklama yaklaşımı yapay zeka asistanıyla birlikte planlandı[cite: 18, 21].
2. **Geliştirme ve Arayüz Desteği:** Arayüz yapısı, bileşenlerin düzeni ve stil/davranış iyileştirmelerinde yapay zekadan destek alındı[cite: 18, 21].
3. **Hata Ayıklama ve Yayın Süreci:** Geliştirme ortamı (`npm install`, `npm run dev`), Git komutları, GitHub yüklemesi ve Vercel dağıtım adımlarında karşılaşılan hataların çözümünde yapay zeka yardımı kullanıldı[cite: 1, 6, 7, 18].
4. **Dokümantasyon:** Proje açıklaması, kurulum adımları, yapay zeka kullanım aşamaları ve `README.md` dokümantasyonu yapay zeka desteğiyle hazırlandı[cite: 19].

## Kurulum ve Yerelde Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyebilirsiniz:

1. Depoyu klonlayın:
   
   git clone [https://github.com/usluediba/finora-proje.git](https://github.com/usluediba/finora-proje.git)

   cd finora-proje/finora
   npm install
   npm run dev
   Uygulama http://localhost:5173 adresinde çalışacaktır.
   Canlı BağlantılarCanlı Uygulama (Vercel): https://finora-proje-pfhs8y8v0-ediba-uslu.vercel.app   GitHub Deposu: https://github.com/usluediba/finora-proje

   
