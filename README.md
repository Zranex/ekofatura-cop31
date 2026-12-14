# EkoFatura — Akıllı Hanehalkı Enerji, Su ve Karbon Bütçesi Panosu

> **Özet:** Hanehalklarının elektrik, doğalgaz ve su tüketimlerini resmî 2026 kademeli tarifeler, gerçek Türkiye enerji/iklim verileri ve bütçe limitleriyle anlık takip ederek hem fatura tasarrufu hem de CO₂ azaltımı sağlayan COP31 TA-1 karar destek prototipi.
>
> **Canlı Web Yayını (GitHub Pages — Herkese Açık):**
> - **Sade Liquid Glass v3 (Ana Site):** https://zranex.github.io/ekofatura-cop31/
> - **Detaylı Liquid Glass v2:** https://zranex.github.io/ekofatura-cop31/v2/
> - **5 Slaytlık Görsel Sunum (PDF Yazdırılabilir):** https://zranex.github.io/ekofatura-cop31/sunum_5_slayt.html

---

## 1. Proje Bağlamı
- **Etkinlik:** "İklim Verisinden Akıllı Çözümlere" Öğrenci Hackathonu (14 Aralık 2026, İstinye Üniversitesi)
- **Tematik Alan:** TA-1 — Temiz Enerji Dönüşümü (COP31 Antalya 35x35 Elektrifikasyon, Adil Geçiş ve Verimlilik Gündemi)
- **Takım Adı:** Nexus 2
- **Okul:** Nişantaşı Nuri Akın Anadolu Lisesi
- **Görev Kartı:** TA-1 — Temiz Enerji Dönüşümü (COP31 Antalya Eylem Gündemi)

## 2. Problem: Hangi İklim Sorununu Çözüyor, Kimin İçin?
Türkiye'de hanehalkları ay sonunda gelen elektrik, doğalgaz ve su faturalarında yüksek tutarlarla ve kademe aşımlarıyla (elektrikte 240 kWh, İstanbul doğalgazda Aralık ayı 259,35 Sm³, İSKİ suda 15 m³ sınırı) ancak **fatura kesildikten sonra** karşılaşmaktadır. Kullanıcılar tüketimlerinin hem bütçeye (TL) hem de iklime (kg CO₂) anlık etkisini ve Türkiye şebekesinde güneş/rüzgar üretiminin yoğun olduğu "yeşil saatleri" göremediği için puant saatlerde (17:00–22:00) fosil ağırlıklı ve en pahalı elektriği tüketmektedir.

**Hedef Kullanıcılar:** İstanbul'da yaşayan hanehalkları (aileler, öğrenciler, kiracılar) ile site/apartman yöneticileri.

## 3. Çözüm: Ne Yapıyor, Nasıl Çalışıyor?
**EkoFatura**, tek ekranlı etkileşimli bir web panosudur:
1. **Gerçek İklim & Enerji Verisi Analizi:** Türkiye'nin 2000–2025 elektrik üretim miksi ve karbon yoğunluğu (OWID/Ember) ile İstanbul'un 8.760 saatlik sıcaklık, güneş radyasyonu ve rüzgar verisi (Open-Meteo) analiz edilir.
2. **Kademeli Fatura & Bütçe Limiti Motoru:** Kullanıcı aylık bütçe limitini (TL) ve elektrik (kWh), doğalgaz (Sm³), su (m³) tüketimini girer; sistem 2026 EPDK/İGDAŞ/İSKİ kademeli tarifeleriyle ay sonu tahmini faturayı, üst kademeye kalan payı, günlük maksimum harcama kotasını ve toplam CO₂ ayak izini anlık hesaplar.
3. **Yeşil Saat & 3 Zamanlı Tarife Optimizasyonu:** İstanbul güneş radyasyonu profili ve EPDK 3 zamanlı tarife (Gece 3,26 TL / Gündüz 4,92 TL / Puant 7,00 TL) eşleştirilerek cihazları puant dışına kaydırmanın TL ve CO₂ kazancı gösterilir.
4. **Canlı Akıllı Sayaç Simülasyonu *(Örnek/Sentetik Veri)*:** Gelecekte IoT akıllı sayaç entegrasyonu olduğunda anlık tüketim ve bütçe eşik uyarılarının nasıl çalışacağını canlı simüle eder.
5. **İstanbul Ölçek Etki Hesaplayıcısı:** Bir hanedeki tasarrufun İstanbul'daki hanelerin belirli bir yüzdesine yayılması hâlinde kurtarılacak yıllık MWh, m³ su, ton CO₂ ve eşdeğer ağaç sayısını hesaplar.

## 4. Kullanılan Veriler
Tüm kaynaklar, indirme tarihleri ve lisans bilgileri [`docs/VERI_KAYNAKLARI.md`](docs/VERI_KAYNAKLARI.md) dosyasında ayrıntılı olarak yer almaktadır:
- **Kaggle / EPİAŞ — Hourly energy data, Türkiye 2018–2023** (`data/epias_turkiye_saatlik_2018_2023.csv`, 52.584 saat) — CC BY-SA 4.0 — https://www.kaggle.com/datasets/ahmetzamanis/energy-consumption-and-pricing-trkiye-2018-2023
- **OWID / Ember Energy Data** (`data/turkiye_enerji_owid.csv`, 2000–2025) — CC BY 4.0 — https://github.com/owid/energy-data
- **Open-Meteo ERA5 İstanbul Saatlik İklim Verisi** (`data/istanbul_saatlik_iklim_2025_2026.csv`, 8.760 saat) — CC BY 4.0 — https://open-meteo.com/en/docs/historical-weather-api
- **EPDK, İSKİ, İGDAŞ (2026) & ETKB/EVÇED (2024)** (`data/tarifeler_2026.json`) — Kamu Açık Resmî Bilgi

## 5. Teknolojiler ve Sürümler
- **Dil:** Python 3 (harici bağımlılık gerektirmez; saf standart kütüphane) + HTML5 / CSS3 (Liquid Glass, yerel `Outfit` tipografi) / JavaScript (çevrimdışı SVG grafikler)
- **Veri İşleme & Hesap Motoru:** `analysis/iklim_enerji_analiz.py`, `engine/fatura_motoru.py`, `engine/test_motor.py` (**9/9 birim testi**)
- **Sürüm 3 — Sade Liquid Glass (`app_simple/`, `http://127.0.0.1:8082`):** 3 sekmeli yüzen üst menü (kayan geçiş animasyonu), soft e-Devlet demo girişi, dengeli renk karıştıran TL baloncukları, **canlı aksiyonlu (1 tıkla uygula + geri al) Kademe Radarı**, açılır Sayaç/Tersine Bütçe çekmeceleri ve A+++–D cihaz verimliliği.
- **Sürüm 2 — Detaylı Liquid Glass Bento (`app_glass/`, `http://127.0.0.1:8081`):** 5 sekmeli kapsamlı pano, 3D enerji küresi, detaylı Karbon Ayak İzi kırılımı, dengeli baloncuklar, **canlı aksiyonlu Kademe Radarı** ve 3 gerçek veri grafiği.
- **Sürüm 1 — Klasik Yedek (`app/`, `http://127.0.0.1:8080`):** İlk çalışan çevrimdışı pano (yedek olarak korunur).

## 6. Kurulum ve Çalıştırma
```bash
# 1. Depoyu klonlayın
git clone https://github.com/Zranex/ekofatura-cop31.git
cd ekofatura-cop31

# 2. (İsteğe bağlı) Açık verileri yeniden indirin ve analiz özetini üretin
python data/fetch_open_data.py
python analysis/iklim_enerji_analiz.py

# 3. Hesap motoru doğrulama testlerini çalıştırın (9/9 test)
python engine/test_motor.py

# 4. Sade Liquid Glass v3 uygulamasını başlatın (http://127.0.0.1:8082)
python app_simple/server.py 8082

# (Alternatif Detaylı v2 için: python app_glass/server.py 8081 | Klasik v1 yedek için: python app/server.py 8080)
```

## 7. Sunum, Canlı Demo ve Sürüm Geçmişi
- **Canlı Uygulama (Herkese Açık GitHub Pages):** https://zranex.github.io/ekofatura-cop31/ *(QR kod: `docs/qr_ekofatura.svg`)*
- **5 Slaytlık Sunum Planı, Konuşma Senaryosu ve Jüri Q&A:** [`docs/SUNUM_SLAYT_PLANI.md`](docs/SUNUM_SLAYT_PLANI.md)
- **Final 5 Slaytlık PDF Sunumu (Hazır İndirilebilir & QR Kodlu):** [`docs/EkoFatura_Nexus2_Sunum_5Slayt.pdf`](docs/EkoFatura_Nexus2_Sunum_5Slayt.pdf) *(Canlı link: https://zranex.github.io/ekofatura-cop31/EkoFatura_Nexus2_Sunum_5Slayt.pdf)*
- **HTML Yazdırılabilir 5 Slayt Kaynağı:** [`docs/sunum_5_slayt.html`](docs/sunum_5_slayt.html)
- **Git Sürüm Etiketleri (Her Prompt = Bir Repo Versiyonu):** `v0.1` → `v0.2` → `v0.3` → `v0.4` → `v0.5` → `v0.6` → `v0.7` → `v0.8` → `v0.9` → `v1.0` → `v1.1` → `v1.2` → `v1.3` → `v1.4` → `v1.5-final-5-slayt-pdf`

## 8. Yapay Zekâ Kullanımı
Yapay zekâ kullanımının tüm detayları [`docs/YZ_KULLANIM_BEYANI.md`](docs/YZ_KULLANIM_BEYANI.md) ve her biri Git sürüm etiketleriyle eşlenmiş 21 doğrulanmış istemi içeren [`docs/PROMPT_BOOK.md`](docs/PROMPT_BOOK.md) dosyalarında şeffaf biçimde beyan edilmiştir.

## 9. Sınırlılıklar ve Gelecek Adımlar
- **Sınırlılık:** EkoFatura, kullanıcıyı evdeki elektrik/su/doğalgaz saatlerini (sayaçlarını) manuel okumak zorunda bırakmayacak biçimde **doğrudan kurum entegrasyonu** (gönüllü e-Devlet OAuth2 + BEDAŞ/EPDK, İGDAŞ, İSKİ ve OSOS servisleri) üzerine tasarlanmıştır. Ancak bireysel abonelik API'leri resmî kurum protokolü gerektirdiği ve yarışmada gerçek T.C. Kimlik No toplamak KVKK gereği yasak olduğu için, canlı kurum akışı prototipte açıkça **"Örnek / Sentetik Kurum API"** etiketiyle simüle edilir; EPİAŞ (52.584 saat), OWID, ERA5 ve 2026 EPDK/İGDAŞ/İSKİ tarifeleri ise doğrudan gerçek kurumsal açık veridir.
- **Gelecek Adımlar:** Resmî kurum protokolüyle canlı e-Devlet OAuth2 + BEDAŞ/İGDAŞ/İSKİ/OSOS API uç noktalarının devreye alınması, EPİAŞ Şeffaflık Platformu canlı saatlik PTF bağlantısı, WhatsApp/mobil kademe aşımı uyarısı ve okul/apartman ortak enerji panosu.

## 10. Takım Üyeleri ve Lisans
**Takım:** Nexus 2 · **Okul:** Nişantaşı Nuri Akın Anadolu Lisesi *(Yalnızca ilk adlar — KVKK uyumlu)*
- **Muhammed** — Problem Sahibi, Ürün Tasarımı ve COP31 Etki Analizi, Sunum
- **Devrim** — Açık Veri Analizi, Tarife ve Karbon Hesap Motoru, Sunum
- **Efe** — Yapay Zekâ Mühendisliği, Liquid Glass Arayüz ve Sunum

**Lisans:** MIT Lisansı (Eğitim ve açık kaynak kullanımına açıktır.)
