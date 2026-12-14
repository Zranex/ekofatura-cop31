# Prompt Book & Sürüm Günlüğü — EkoFatura (COP31 Öğrenci Hackathonu)

> **Kural:** En az 5 önemli prompt; her kayıtta kullanılan araç, amaç, prompt metni, çıktı özeti, doğrulama/değişiklik notu ve karşılık gelen **Git sürüm etiketi (tag)** yer alır. Kişisel veri içermez.

## Git Sürüm & Prompt Eşleştirme Tablosu

| Git Sürüm Etiketi | Commit | İlgili Prompt(lar) | Özet |
| :--- | :--- | :--- | :--- |
| `v0.1-cekirdek-ve-v2-liquid-glass` | `cea4b95` | Prompt 1–6 | Problem analizi, EPİAŞ (52.584 s) + OWID + ERA5 (8.760 s) açık veri, 2026 tarife motoru, v1 klasik + v2 Liquid Glass + soft e-Devlet demo girişi |
| `v0.2-outfit-tipografi` | `a767f05` | Prompt 7 | Çevrimdışı yerel `Outfit` (300/400/500/600) geometrik font, anti-AI-slop tipografi hiyerarşisi ve emojisiz ince SVG ikonlar |
| `v0.3-cihaz-enerji-sinifi` | `68d4fbb` | Prompt 8 | Yeşil Saat sekmesinde cihaz enerji sınıfı seçimi (`A+++` – `D`), A+++ yükseltme tasarruf motoru ve 8/8 birim testi |
| `v0.4-baloncuk-ve-uyari-ikonlari` | `5d639d3` | Prompt 9 | Fatura dağılımında hover renk karışımı, Genel Bakış'tan iklim kartının kaldırılması, soft kırmızı/yeşil ünlem uyarıları |
| `v0.5-sade-liquid-glass-v3` | `23d9237` | Prompt 10 | `app_glass` yedek korunarak daha sade 3 sekmeli Liquid Glass v3 (`app_simple/` — yüzen üst menü, açılır sayaç/tersine bütçe çekmeceleri) |
| `v0.6-karbon-birlesik-baloncuk-kayma` | `0a5c696` | Prompt 11–12 | `8081`'de detaylı Karbon Ayak İzi kartı (`Kişi Başı Pay` kaldırıldı); her iki sürümde birleşik renk karıştıran baloncuklar + TL tutarları + dikey ayrımlı Kademe Radarı; `8082`'de kayan sekme animasyonu ve `Kaç Kez` başlığı |
| `v0.7-promptbook-ve-sunum` | `3752c6e` | Prompt 13 | Tüm promptların Git sürüm etiketleriyle eşlenmesi, 5 slaytlık sunum planı + konuşma metni + PDF taslağı |
| `v0.8-kisi-basi-kaldir-baloncuk-dengeli` | `d5aa24a` | Prompt 14 | Sade sürümde `Kişi Başı Pay` kaldırılıp `Tasarruf Potansiyeli` eklendi; her iki sürümde baloncuk mesafesi dengelendi ve renk karışımı iyileştirildi |
| `v0.9-canli-aksiyonlu-kademe-radari` | `52f65ac` | Prompt 15 | Kademe Radarı ve Öneriler canlı hesap motoruna bağlandı (1 tıkla uygula, tümünü uygula, geri al toast, veri kaynakları kartı, **9/9 test**) |
| `v1.0-veri-kaynaklari-sartname-ve-sunum` | `1e1ea21` | Prompt 16 | Veri analiz izlenebilirlik tablosu, YZ Kullanım Beyanı güncellemesi, şartname kontrolü ve saf metin 5 slayt sunum planı |
| `v1.1-github-pages-canli-site` | `cb85e94` | Prompt 17 | Herkesin erişebileceği canlı GitHub Pages statik yayını (`docs/` v3 + `docs/v2/` + 5 slayt sunum) ve %100 Python-uyumlu JS motoru (9/9 doğrulama) |
| `v1.2-canli-anlik-akis-nexus2-qr` | `0b01da9` | Prompt 18 | Canlı anlık fatura toplamı + elektrik/doğalgaz/su ayrı canlı akış paneli, Takım Nexus 2 bilgileri (0 yer tutucu), 3 katmanlı veri mimarisi ve QR kodlu 5 slayt sunum |
| `v1.3-slayt-duzeni-final` | `a14dddc` | Prompt 19 | 5 slayt akışının istenen tam sıraya göre yeniden düzenlenmesi: 1. Sorun/Proje/Hedef Kitle · 2. COP31 Uyumu · 3. Veri Kullanımı · 4. Çevre & İnsan Katkısı · 5. Son Hâl & Canlı QR Kod |
| `v1.4-kurum-api-mimarisi` | `26f1367` | Prompt 20 | Fiziksel saat/sayaç okuma yerine doğrudan kurum entegrasyonu (e-Devlet · BEDAŞ · İGDAŞ · İSKİ · EPİAŞ · OSOS) mimarisi, KVKK uyumlu "Örnek/Sentetik Kurum API" şeffaflığı ve jüri Q&A yanıtı |
| `v1.5-final-5-slayt-pdf` | `3c9e710` | Prompt 21 | Final 3 dakikalık sunum metnine birebir hizalanmış, görsel olarak doğrulanmış tam 5 sayfalık PDF dosyasının (`docs/EkoFatura_Nexus2_Sunum_5Slayt.pdf`) üretilip GitHub'a yüklenmesi |
| `v1.6-readme-ve-github-aciklama` | `32a8f17` | Prompt 22 | `README.md` tam final güncellemesi (doğrulanmış bulgu tablosu, kurum API mimarisi, doğrudan PDF/canlı linkler) + GitHub repo Description, Website ve Topics meta verilerinin güncellenmesi |
| `v1.7-cop31-tasarruf-grafikleri` | *(bu sürüm)* | Prompt 23 | Slayt 2'deki 4 COP31 hedefine (-%53,4 puant, -2.552 TL kademe, -1.081 kg CO₂, 270.175 t ölçek) ve Slayt 4'e (yıllık tasarruf kaldıraçları) vektörel SVG tasarruf grafikleri eklenmesi ve final PDF'in güncellenmesi |

---

## Prompt 1 — Problem Analizi, Kategori Seçimi ve Jüri Risk Analizi (`v0.1-cekirdek-ve-v2-liquid-glass`)
- **Aşama:** Faz 1 (Problem analizi ve kapsam belirleme)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Hanehalkı elektrik/su/doğalgaz fatura ve bütçe takip fikrimizin COP31 tematik alanlarından hangisine en iyi uyduğunu ve jüri ölçütlerine göre zayıf noktalarını nesnel biçimde analiz etmek.
- **Prompt Metni:**
  > *"Her evin elektrik, su, doğalgaz fatura sistemlerini kontrol ve takip edecek, anlık olarak faturanın kaç TL olduğunu ve maksimum ne kadar harcayabileceğimizi belirleyeceğimiz bir proje yapacağız. Şartname ve belgeleri inceleyerek hangi kategoriye girmemiz gerektiğini, projeyi nesnel olarak değerlendirmeyi ve plan çizmeyi sağlar mısın?"*
- **Çıktı Özeti:** Projenin **TA-1 Temiz Enerji Dönüşümü** temasına en uygun olduğu belirlendi. 4 kritik risk tespit edildi: (1) Sadece bütçe uygulaması gibi görünme riski → CO₂ ayak izi + "Yeşil Saat" eklenmesi; (2) Anlık sayaç verisi gerçekçiliği → gerçek açık veri + kullanıcı sayaç girişi + "örnek/sentetik veri" etiketli simülasyon; (3) 3 faturada kapsam dengesi; (4) İstanbul ölçek etkisi.
- **Nasıl Doğruladık / Neden Değiştirdik:** Resmî jüri kriterlerini (`iklim-hackathon-mcp.mjs` v1.3.4) ve şartname Madde 8.2'yi kontrol ettik. Kişisel belgelerin GitHub'a gitmemesi için ayrı temiz klasörde (`ekofatura/`) repo kurduk.

---

## Prompt 2 — Resmî Tarife, Emisyon Faktörleri ve Açık Veri Kaynaklarının İndirilmesi (`v0.1-cekirdek-ve-v2-liquid-glass`)
- **Aşama:** Faz 1 → Faz 2a (Veri keşfi ve indirme)
- **Kullanılan Araç / Model:** Antigravity (Gemini + Web Arama)
- **Amaç:** Kılavuzun TA-1 için önerdiği Kaggle/EPİAŞ saatlik Türkiye verisi (`Hourly energy data, Türkiye 2018-2023`), OWID/Ember 2000–2025 Türkiye verisi, Open-Meteo İstanbul iklim verisi ve 2026 EPDK/İSKİ/İGDAŞ kademeli tarifelerini indirmek.
- **Prompt Metni:**
  > *"Kılavuzdaki TA-1 açık veri setlerini (Kaggle/Hugging Face) kontrol edip projemize uygun gerçek Türkiye enerji, İstanbul iklim ve 2026 tarife verilerini indirilebilir hale getirir misin?"*
- **Çıktı Özeti:** `data/fetch_open_data.py` ile 52.584 saatlik EPİAŞ CSV (`CC BY-SA 4.0`), 26 yıllık OWID CSV (`CC BY 4.0`) ve 8.760 saatlik İstanbul ERA5 CSV (`CC BY 4.0`) indirildi; `data/tarifeler_2026.json` ve `docs/VERI_KAYNAKLARI.md` oluşturuldu.
- **Nasıl Doğruladık / Neden Değiştirdik:** Hugging Face'teki setlerin metin/katalog verisi olduğu görüldü; TA-1'in #1 önerilen Kaggle EPİAŞ seti eklendi ve lisans bilgisi Kaggle veri kartından `CC BY-SA 4.0` olarak doğrulandı. İGDAŞ aylık sınırlarında Kasım/Aralık dışındaki aylar örnek eşik olarak not düşüldü.

---

## Prompt 3 — 52.584 Saatlik EPİAŞ ve 8.760 Saatlik İstanbul İklim Verisi Analizi (`v0.1-cekirdek-ve-v2-liquid-glass`)
- **Aşama:** Faz 2a (Veri temizleme ve analiz)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** İndirilen gerçek CSV dosyalarını temizlemek, saatlik PTF toptan fiyat, yenilenebilir payı, yakıt bazlı şebeke karbon yoğunluğu ve İstanbul ısıtma/soğutma derece günü (HDD/CDD) özetini üretmek.
- **Prompt Metni:**
  > *"İndirilen 52.584 saatlik EPİAŞ, 26 yıllık OWID ve 8.760 saatlik İstanbul iklim verilerini temizleyip analiz eden ve grafikler için JSON özeti üreten Python betiğini yaz."*
- **Çıktı Özeti:** `analysis/iklim_enerji_analiz.py` çalıştırıldı ve `data/analiz_ozeti.json` üretildi. 2023 gerçek verisinde en ucuz PTF saati **12:00 (1.730,6 TL/MWh)**, en pahalı puant saati **20:00 (2.680,9 TL/MWh, +%54,9)**, en kirli saat **06:00 (486,1 gCO₂/kWh)** olarak hesaplandı.
- **Nasıl Doğruladık / Neden Değiştirdik:** Başlangıçta akşam puantının en kirli saat olacağını varsaymıştık; ancak gerçek EPİAŞ verisi 20:00'da barajlı hidroelektrik devreye girdiği için en kirli saatin baz yük linyit/kömür ağırlıklı 06:00 olduğunu, 20:00'da ise fiyatın +%55 sıçradığını gösterdi. Sunum bulgularımızı gerçek veriye göre güncelledik.

---

## Prompt 4 — 2026 Kademeli Fatura, Tersine Bütçe, CO₂ ve İstanbul Ölçek Motoru (`v0.1-cekirdek-ve-v2-liquid-glass`)
- **Aşama:** Faz 2a → Faz 2b (Çekirdek algoritma geliştirme)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Elektrik (EPDK tek/3 zamanlı), doğalgaz (İGDAŞ tüm faturaya yansıyan kademe uçurumu), su (İSKİ 3 kademeli), tersine bütçe kota çözücüsü, günlük harcama kotası, CO₂ ayak izi ve İstanbul ölçek etkisini hesaplayan test edilmiş Python modülü yazmak.
- **Prompt Metni:**
  > *"2026 EPDK elektrik, İGDAŞ doğalgaz ve İSKİ su kademeli tarifelerini, tersine bütçe maksimum harcama çözücüsünü, sayaç endeksi projeksiyonunu, CO₂ ayak izini ve İstanbul ölçek etkisini hesaplayan Python motorunu ve doğrulama testlerini oluştur."*
- **Çıktı Özeti:** `engine/fatura_motoru.py` ve `engine/test_motor.py` oluşturuldu.
- **Nasıl Doğruladık / Neden Değiştirdik:** İlk tersine bütçe testinde `259.35` Sm³ yuvarlama farkı (`259.4`) yakalandı; `round(max_sm3, 2)` düzeltmesi sonrası `python engine/test_motor.py` ile tüm birim testleri geçti (ör. 258 → 265 Sm³ sadece +7 Sm³ artışta +2.534,69 TL kademe uçurumu doğrulandı).

---

## Prompt 5 — Çevrimdışı Çalışan İlk Web Panosu (v1 Yedek) (`v0.1-cekirdek-ve-v2-liquid-glass`)
- **Aşama:** Faz 2a (İlk çalışan prototip)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Yavaş ağ ve Python 3.14 paket kısıtlamalarından etkilenmeden her bilgisayarda anında açılan, harici bağımlılıksız yerel web arayüzü kurmak.
- **Prompt Metni:**
  > *"Harici ağır kütüphane gerektirmeden Python yerel sunucu ve çevrimdışı SVG grafiklerle çalışan, tüm KPI kartlarını, kademe uyarılarını, İstanbul ölçek hesaplayıcısını ve sentetik canlı sayaç simülasyonunu içeren tek ekranlı EkoFatura panosunu kodla."*
- **Çıktı Özeti:** `app/` klasöründe v1 klasik prototip (`http://127.0.0.1:8080`) oluşturuldu ve HTTP 200 ile test edildi.
- **Nasıl Doğruladık / Neden Değiştirdik:** `streamlit` + `matplotlib` Python 3.14 üzerinde kaynak derleme hatası verdiği için sıfır bağımlılıklı `ThreadingHTTPServer` + çevrimdışı SVG mimarisine geçildi; canlı akışa açıkça *"ÖRNEK / SENTETİK SİMÜLASYON"* etiketi eklendi.

---

## Prompt 6 — Liquid Glass v2 Arayüz Tasarımı ve KVKK Uyumlu Soft e-Devlet Girişi (`v0.1-cekirdek-ve-v2-liquid-glass`)
- **Aşama:** Faz 2b (Arayüz yenileme)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** İlk sürümü (`app/`) yedek bırakarak takımın seçtiği UI tasarım referanslarına (`ui1` + `ui2`) uygun Apple Liquid Glass + Bento estetiğinde yeni bir arayüz (`app_glass/`) ve yumuşak e-Devlet demo giriş ekranı tasarlamak.
- **Prompt Metni:**
  > *"Önceki site yedek olarak kalsın; Liquid Glass üzerinden ve seçtiğimiz UI tasarımlarına uygun yeni bir site tasarla. Kullanıcılar önce soft bir e-Devlet giriş sekmesinden hesabını bağlayıp abonelik verilerini alabilsin."*
- **Çıktı Özeti:** `app_glass/` (`http://127.0.0.1:8081`) oluşturuldu: soft e-Devlet demo OAuth2 ekranı, dinamik 3D cam enerji küresi, üst üste binen fatura baloncukları, nokta-sütun EPİAŞ grafiği ve 5 sekme eklendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** Şartname Madde 8.2.ç ve 11.3 gereği gerçek T.C. Kimlik No / şifre alanı eklenmedi; 3 kurgusal demo profil ve şeffaf KVKK uyarısı kullanıldı.

---

## Prompt 7 — Yerel `Outfit` Geometrik Font ve Anti-AI-Slop Tipografi (`v0.2-outfit-tipografi`)
- **Aşama:** Faz 2b (Görsel kalite ve tipografi)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Referans tasarımdaki (`media_1797241254110.png`) temiz geometrik tipografiyi çevrimdışı yerel fontlarla birebir uygulamak ve "AI slop" aşırı kalın yazı/emoji kalabalığını temizlemek.
- **Prompt Metni:**
  > *"Aynı bu uygulamanın fontu olsun, fontlar çok AI slop olmasın."*
- **Çıktı Özeti:** `Outfit` (300/400/500/600) `.woff2` dosyaları yerel olarak `app_glass/fonts/` içine alındı; tüm emojiler kaldırılıp ince çizgili minimal SVG ikonlara geçildi; rakamlar `400`, birimler soluk gri `300` ağırlıkta hizalandı.
- **Nasıl Doğruladık / Neden Değiştirdik:** Yerel `/fonts/outfit.css` ve `.woff2` isteklerinin internet kapalıyken de `200 OK` döndüğünü doğruladık.

---

## Prompt 8 — Yeşil Saat Sekmesinde Cihaz Enerji Verimliliği Sınıfı (`A+++` – `D`) (`v0.3-cihaz-enerji-sinifi`)
- **Aşama:** Faz 2b (Özellik geliştirme)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Kullanıcıların evlerindeki cihazların enerji performans etiketini (`A+++`, `A++`, `A+`, `A`, `B`, `C`, `D`) seçerek hem gerçek kWh/TL tüketimini hem de `A+++` sınıfına geçiş tasarrufunu anlık hesaplayabilmesi.
- **Prompt Metni:**
  > *"Yeşil saat kısmında cihazların elektrik performansını kullanıcı seçsin, A+ B filan işte onu ekle."*
- **Çıktı Özeti:** `engine/fatura_motoru.py` içine `ENERJI_SINIFLARI` çarpan tablosu (`A+++` ×0.72 → `D` ×1.70) ve `verimlilik_yukseltme` hesaplayıcısı eklendi; `test_motor.py` **8/8** teste yükseltildi; arayüze renk kodlu sınıf seçici ve *"Tümünü A+++ Simüle Et"* butonu eklendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** `test_cihaz_enerji_sinifi_ve_yesil_saat` birim testiyle D sınıfı tüketimin A+++'tan yüksek olduğu ve A+++ yükseltme kazancının pozitif olduğu doğrulandı; Python sunucusu yeniden başlatılarak POST `/api/cihazlar` canlı test edildi.

---

## Prompt 9 — Akışkan Renk Karıştıran Baloncuklar ve Soft Kırmızı/Yeşil Ünlemler (`v0.4-baloncuk-ve-uyari-ikonlari`)
- **Aşama:** Faz 2b (Etkileşim ve görsel sadeleştirme)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Fatura dağılımında hover etkileşimini canlandırmak, Genel Bakış'taki bilgi yoğunluğunu azaltmak ve kademe uyarılarını ciddiyetine göre yumuşak ikonlarla ayırmak.
- **Prompt Metni:**
  > *"Fatura dağılımında topların üstüne imleç gelince renkleri birbirine karıştır, bir de İstanbul İklim Analizi kısmını kaldır; kademe radarı ve öneriler kısmında ciddi uyarılara soft kırmızı ünlem, ciddi olmayanlara soft yeşil ünlem ekle."*
- **Çıktı Özeti:** `bubble-stage:hover` için `mix-blend-mode` + çoklu radyal akışkan geçiş eklendi; Genel Bakış'taki koyu iklim kartı kaldırılarak `Veri Analizi` sekmesinde tutuldu; uyarılara soft kırmızı/yeşil SVG ünlem rozetleri eklendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** JS içinden silinen kartın DOM referansı temizlenerek sıfır konsol hatası sağlandı.

---

## Prompt 10 — Daha Sade Liquid Glass v3 Arayüzü (`app_simple/`, `v0.5-sade-liquid-glass-v3`)
- **Aşama:** Faz 2b (Alternatif sade UX)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** `app_glass/` (v2) sürümünü yedek tutarak günlük kullanıcıların ve jürinin tek bakışta kavrayabileceği daha ferah, sol menüsüz 3 sekmeli yeni bir Liquid Glass arayüzü üretmek.
- **Prompt Metni:**
  > *"Bu siteyi yedek olarak tut ve yeni bir site yap; bununla yakın tasarımlarda olsun ama daha basit bir arayüzü olsun."*
- **Çıktı Özeti:** `app_simple/` (`http://127.0.0.1:8082`) oluşturuldu: yüzen üst cam navigasyon (3 sekme: `Ev Özeti`, `Yeşil Saat ve Cihazlar`, `Veri ve Etki`), sade merkezli soft e-Devlet girişi ve istendiğinde açılan Sayaç Endeksi / Tersine Bütçe çekmeceleri.
- **Nasıl Doğruladık / Neden Değiştirdik:** 3 sürümün (`8080`, `8081`, `8082`) aynı hesap motorunu (`engine/fatura_motoru.py`) paylaşarak birbirini bozmadan eşzamanlı çalıştığı doğrulandı.

---

## Prompt 11 & 12 — Detaylı Karbon Kartı, Birleşik Baloncuklar + TL, Dikey Ayrımlı Radar ve Kayan Sekme Animasyonu (`v0.6-karbon-birlesik-baloncuk-kayma`)
- **Aşama:** Faz 2b (Son UX ince ayarları)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** İki aktif sürümde (`8081` ve `8082`) fatura dağılımı kürelerini her ekran genişliğinde birleşik tutmak, TL tutarlarını görünür kılmak, `8081`'de karbon analizini derinleştirmek ve `8082`'de sekme geçişlerini akıcı kayma animasyonuyla güçlendirmek.
- **Prompt Metni:**
  > *"8081'de Genel Bakış'taki Kişi Başı Pay'ı kaldır, Karbon Ayak İzi'ni detaylandır, toplar birleşik olsun renkler karışsın, Kademe Radarı'nı güzelleştir. 8082'de de toplar birleşik ve renk karıştırmalı olsun, elektrik/su/doğalgaz TL değerlerini ver, Kademe Radarı'nda ünlemi sola ekleyip arada dikey ayrım yap, üst sekmeler arası geçişe kayma animasyonu ekle ve Hafta başlığını Kaç Kez yap."*
- **Çıktı Özeti:**
  - `8081`: Kişi Başı Pay kaldırıldı; tam genişlikli **Karbon Ayak İzi** kartı (yığılmış 3 kaynak çubuğu, Doğalgaz/Elektrik/Su kg & %, araç km ve ağaç eşdeğeri, önlenebilir CO₂) eklendi.
  - `8081` & `8082`: 3 küre `calc(50% - ...px)` ile merkeze kilitlenip birleştirildi, TL değerleri eklendi; Kademe Radarı'na 3'lü mini kademe göstergesi + sol ünlem + dikey ayrım çizgisi (`.alert-sep`) tasarlandı.
  - `8082`: Kayan aktif hap göstergesi (`.seg-indicator`) + yönlü panel kayma animasyonu (`slideFromLeft`/`slideFromRight`) ve `Kaç Kez` sütunu eklendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** `node --check` ile sözdizimi, otomatik Python betiğiyle tüm DOM ID eşleşmeleri (`app_simple` 89/89, `app_glass` 133/133, 0 eksik) ve canlı HTTP 200 API yanıtları doğrulandı.

---

## Prompt 13 — GitHub Sürümleme (Tag), Tam Prompt Book ve 5 Slaytlık Sunum Planı (`v0.7-promptbook-ve-sunum`)
- **Aşama:** Faz 3 (Paketleme ve Sunum Hazırlığı)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Her promptu Git sürüm etiketiyle (tag) izlenebilir biçimde GitHub deposuna aktarmak, Prompt Book'u güncellemek ve en fazla 5 slaytlık jüri sunum metni + zaman planı + yazdırılabilir PDF taslağı üretmek.
- **Prompt Metni:**
  > *"Bundan sonra yaptığımız her şeyi repo olarak GitHub'a ekle ve her promptu repo versiyonu olarak kaydet, en sonda da slayt metni ve planı çıkar."*
- **Çıktı Özeti:** Tüm geçmiş ve yeni commit'lere anlamlı Git sürüm etiketleri (`v0.1`–`v0.7`) eklendi; `docs/SUNUM_SLAYT_PLANI.md` (5 slayt metni, 3 dakikalık rol paylaşımlı konuşma senaryosu, canlı demo akışı ve jüri soru-cevap rehberi) ile yazdırılabilir `docs/sunum_5_slayt.html` PDF sunum taslağı oluşturuldu.
- **Nasıl Doğruladık / Neden Değiştirdik:** Sunumun tam 5 slayt sınırına uyduğu, tüm rakamların canlı hesap motoru ve gerçek CSV dosyalarından doğrulandığı ve repoda kişisel veri bulunmadığı kontrol edildi.

---

## Prompt 14 — Kişi Başı Pay Kaldırılması ve Dengeli Baloncuk Mesafesi (`v0.8-kisi-basi-kaldir-baloncuk-dengeli`)
- **Aşama:** Faz 2b (Görsel dengeleme)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Sade sürümde (`app_simple/`) Kişi Başı Pay kartını kaldırıp yerine Tasarruf Potansiyeli göstermek; iki aktif sürümde de fazla sıkışan fatura dağılımı kürelerini doğal yakınlığa alıp hover renk karışımını belirginleştirmek.
- **Prompt Metni:**
  > *"Kişi başı payı kaldır, fatura dağılımı kısmında toplar çok yakın normal yap biraz daha, bir de renkleri birbirine karışsın, repoya ekle."*
- **Çıktı Özeti:** `app_simple` mini kartlarından `Kişi Başı Pay` kaldırılıp `Tasarruf Potansiyeli (TL/ay)` eklendi; `app_simple` ve `app_glass` küre konumları metinleri kapatmayan doğal Venn yakınlığına (`10 px` yumuşak dokunuş) ayarlandı ve hover'da akışkan renk karışımı güçlendirildi.
- **Nasıl Doğruladık / Neden Değiştirdik:** `st-kisi` DOM referansı temizlendi; iki sürüm de `d5aa24a` commit'i ve `v0.8` etiketiyle kaydedildi.

---

## Prompt 15 — Canlı Aksiyonlu Kademe Radarı ve Öneriler (`v0.9-canli-aksiyonlu-kademe-radari`)
- **Aşama:** Faz 2b (Etkileşimli karar motoru entegrasyonu)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Kademe Radarı ve Öneriler kartlarının düz statik yazı kalmaması; her uyarının gerçek 2026 tarife motorundan hesaplanan TL & CO₂ kazanımıyla tek tıkla canlı uygulanabilir ve geri alınabilir olması.
- **Prompt Metni:**
  > *"Kademe radarı ve öneriler kısmındaki uyarıları gerçeğe entegre et düz kalmasın orada onlar, bunu da repo olarak GitHub'a ekle."*
- **Çıktı Özeti:** `engine/fatura_motoru.py` içine yapılandırılmış `aksiyonlu_oneriler` üreticisi eklendi; her kartta kaynak etiketi (`İGDAŞ 2026`, `EPDK 2026`, `İSKİ 2026`, `EPİAŞ 52.584 Saat`), canlı `-kg CO₂e` rozeti ve tek tıkla çalışan aksiyon butonu (`257 Sm³'e Çek`, `Kombi -1°C Uygula`, `235 kWh'e İndir`, `Duş -2 dk`, `Bütçeye Sığdır`, `Gece Saatine Kaydır`) ile **"Tümünü Uygula"** ve **"Geri Al"** bildirim çubuğu eklendi. Ayrıca her iki arayüzün veri sekmesine 61.370 satırlık açık veri kaynak şeffaflık kartı konuldu.
- **Nasıl Doğruladık / Neden Değiştirdik:** `engine/test_motor.py` 9. birim testiyle (**9/9**) doğrulandı; `8081` ve `8082` sunucuları yenilendi, DOM ID kontrolleri (`93/93` ve `137/137`, 0 eksik) ve canlı API yanıtı doğrulandı (`52f65ac`, `v0.9`).

---

## Prompt 16 — Veri İzlenebilirliği, Şartname Kontrolü ve Saf Metin 5 Slayt Sunum Planlaması (`v1.0-veri-kaynaklari-sartname-ve-sunum`)
- **Aşama:** Faz 3 (Final teslim ve sunum metin planlaması)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Hangi analiz bulgusunun hangi veri dosyasından ve sütundan hesaplandığını belgelemek, YZ Kullanım Beyanı'ndaki eski Streamlit ifadesini düzeltmek, şartnameye tam uyum listesini çıkarmak ve tüm sohbet/PDF/şemalara dayalı kodsuz saf metin 5 slaytlık sunum planlaması üretmek.
- **Prompt Metni:**
  > *"Sohbetin başından beri bütün aşamaları GitHub'a versiyon olarak ekle, veri analizlerini nereden aldığımızı bilelim her şeyi ekle, şartnameye uygun yapmamız gereken her şeyi bilgilendir ve slayt için kodsuz sadece yazı şeklinde metin planlaması yap."*
- **Çıktı Özeti:** `docs/VERI_KAYNAKLARI.md` içine jüri izlenebilirlik tablosu eklendi; `docs/YZ_KULLANIM_BEYANI.md` güncel teknoloji yığını ve 9/9 testle düzeltildi; `v0.1`–`v1.0` arası 10 Git sürüm etiketi tamamlandı ve tüm belgelere dayalı saf metin 5 slayt sunum planı hazırlandı.
- **Nasıl Doğruladık / Neden Değiştirdik:** Tüm metinlerdeki her bir rakam (`259,35 Sm³`, `+2.535 TL`, `52.584` saat, `1.731 vs 2.681 TL/MWh`, `06:00` / `486,1 gCO₂/kWh`, `270.175 ton CO₂e`) canlı motor ve `analiz_ozeti.json` çıktılarıyla birebir teyit edildi.

---

## Prompt 17 — Herkese Açık GitHub Pages Canlı Site Yayını (`v1.1-github-pages-canli-site`)
- **Aşama:** Faz 3 (Yayın ve erişilebilirlik)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Sadece yerel bilgisayarda değil, jürinin ve herkesin kendi telefonundan veya bilgisayarından tek bağlantıyla (`https://zranex.github.io/ekofatura-cop31/`) uygulamayı canlı deneyebilmesi için GitHub Pages statik yayını hazırlamak.
- **Prompt Metni:**
  > *"Şu ana kadar yaptığımız adımları repo versiyonları olarak teker teker kaydet inceleyecekler, bir de sitemizi GitHub'a bağlayıp herkes tarafından bağlanılacak hale getirelim."*
- **Çıktı Özeti:** `engine/fatura_motoru.py` çekirdeğinin birebir istemci taraflı JS portu (`docs/eko_static_api.js`) ve otomatik paketleyici (`scripts/build_github_pages.py`) oluşturuldu; hem v3 Sade (`docs/index.html`) hem v2 Detaylı (`docs/v2/index.html`) hem de 5 slaytlık görsel sunum (`docs/sunum_5_slayt.html`) GitHub Pages `main / docs` klasörüne paketlendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** Node.js ile çalıştırılan 9/9 karşılaştırmalı doğrulama testiyle statik GitHub Pages motorunun Python motoruyla birebir aynı kuruş hassasiyetinde sonuç ürettiği doğrulandı (`v1.1-github-pages-canli-site`).

---

## Prompt 18 — Canlı Anlık Fatura + Ayrı Sayaç Akışı, Takım Nexus 2 ve QR Kodlu Final Sunum (`v1.2-canli-anlik-akis-nexus2-qr`)
- **Aşama:** Faz 3 (Final ürünleştirme ve kılavuz tam uyum denetimi)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Uygulamaya canlı anlık fatura toplamı ile elektrik, doğalgaz ve suyun ayrı anlık verilerini (TL + W/Sm³/L + Başlat/Durdur/Sıfırla) eklemek; `README.md`'deki tüm takım bilgilerini (Nexus 2, Nişantaşı Nuri Akın Anadolu Lisesi, Muhammed, Efe, Devrim) doldurup sıfır yer tutucu bırakmak; 5 slaytlık sunuma veri çekme mimarisi, sadeleştirilmiş COP31 verileri, genişletilmiş uygulama tanıtımı ve taranabilir canlı QR kodu eklemek.
- **Prompt Metni:**
  > *"Takım Adı Nexus 2, Okul Nişantaşı Nuri Akın Anadolu Lisesi, üyeler Muhammed, Efe, Devrim. Uygulamaya canlı fatura toplamı ile su, doğalgaz ve elektriğin ayrı anlık verilerini ekle; slaytta veriyi nasıl çektiğimizi, COP31 verilerini sade dilde ve uygulamayı daha çok anlat; en sona canlı sistemimizin QR kodunu ekle; kılavuza göre eksik kalan her şeyi denetle."*
- **Çıktı Özeti:** Hem `app_simple/` (v3) hem `app_glass/` (v2) hem de GitHub Pages (`docs/` ve `docs/v2/`) sürümlerine *"Anlık Fatura ve Sayaç Akışı"* (açıkça *"Örnek/Sentetik Akıllı Sayaç"* etiketli, 4 ayrı canlı kart + Başlat/Durdur/Sıfırla) eklendi; `README.md`'de 0 `[DOLDURULACAK]` bırakıldı; çevrimdışı vektörel QR kodu (`docs/qr_ekofatura.svg`) Slayt 5'e gömüldü; tüm kılavuz/KVKK/sır/test denetimleri yapıldı.
- **Nasıl Doğruladık / Neden Değiştirdik:** 9/9 Python testi, 9/9 JS=Python eşitlik testi, iki arayüzde 0 eksik DOM ID, `README.md`'de 0 `[DOLDURULACAK]` ve repoda 0 kişisel veri/gizli anahtar taraması doğrulandı (`v1.2-canli-anlik-akis-nexus2-qr`).

---

## Prompt 19 — Final 5 Slayt Akış Sıralaması (Sorun/Hedef Kitle → COP31 → Veri → Katkı → Son Hâl & QR) (`v1.3-slayt-duzeni-final`)
- **Aşama:** Faz 3 (Final sunum akışı ve PDF hazırlığı)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** 5 slaytlık sunumu tam istenen anlatım sırasına (1. Sorun, proje ve hedef kitle · 2. COP31 uyumu · 3. Verilerin kullanımı ve veri çekme sistemi · 4. Çevreye ve insanlara katkı · 5. Uygulamanın son hâli ve taranabilir QR kod) göre yeniden yapılandırmak ve ezber konuşma metnini bu sıraya senkronize etmek.
- **Prompt Metni:**
  > *"Slaytı baştan aynı düzende ilk başta sorunu, projenin ne olduğunu, hedef kitlesini, COP31'e uyumunu, verilerin nasıl kullanıldığını, projemizin çevreye ve insanlara nasıl bir katkısı olduğunu ve en sonda da uygulamamızın son hâlinin QR kodunu koyarak düzenle."*
- **Çıktı Özeti:** `docs/sunum_5_slayt.html` ve `docs/SUNUM_SLAYT_PLANI.md` tam bu 5 slaytlık sıraya göre güncellendi, konuşma rolleri `README.md`'deki güncel dağılıma (Muhammed 1–2, Devrim 3–4, Efe 5 + 45 sn canlı demo) senkronize edildi.
- **Nasıl Doğruladık / Neden Değiştirdik:** HTML içinde tam 5 slayt (`<section class="slide">`), yerel `Outfit` font bağlantısı ve `qr_ekofatura.svg` taranabilir QR kodu doğrulandı (`v1.3-slayt-duzeni-final`).

---

## Prompt 20 — Saat/Sayaç Okuma Yerine Doğrudan Kurum Entegrasyonu Mimarisi (`v1.4-kurum-api-mimarisi`)
- **Aşama:** Faz 3 (Mimari netleştirme ve jüri savunması)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Kullanıcının evdeki elektrik/su/doğalgaz saatlerini (sayaçlarını) manuel okuması yerine güncel tüketim verilerinin doğrudan kurum sistemlerinden (gönüllü e-Devlet OAuth2 + BEDAŞ/EPDK, İGDAŞ, İSKİ, OSOS ve açık EPİAŞ verileri) çekilmesi vizyonunu hem canlı arayüze hem de 5 slayt sunum + konuşma metnine dürüst ve KVKK uyumlu biçimde yansıtmak.
- **Prompt Metni:**
  > *"Güncel verileri direkt saatlerden değil de direkt bir kurumdan almayacak mıyız? Saatlerden almak istemiyoruz çünkü."*
- **Çıktı Özeti:** `app_simple/` (v3), `app_glass/` (v2), GitHub Pages (`docs/`), `docs/sunum_5_slayt.html`, `docs/SUNUM_SLAYT_PLANI.md` ve `README.md` güncellendi: canlı akış kartları *"Canlı Kurum Fatura Akışı"* ve *"Örnek / Sentetik Kurum API · BEDAŞ · İGDAŞ · İSKİ"* etiketine taşındı; Slayt 3 ve konuşma metni doğrudan kurum entegrasyonu mimarisine (gerçek açık kurum verisi + KVKK uyumlu prototip simülasyonu + kurum protokolüyle tek uç noktadan canlıya geçiş) çevrildi; jüri Q&A yanıtı eklendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** `scripts/build_github_pages.py` yeniden çalıştırıldı, 9/9 Python testi ve 9/9 JS=Python eşitlik doğrulaması geçti, 5 slayt HTML kontrolü doğrulandı (`v1.4-kurum-api-mimarisi`).

---

## Prompt 21 — Final 3 Dakikalık Metne Senkronize 5 Sayfalık PDF Üretimi ve GitHub Yüklemesi (`v1.5-final-5-slayt-pdf`)
- **Aşama:** Faz 3 (Final teslim paketi)
- **Kullanılan Araç / Model:** Antigravity (Gemini) + Headless Edge PDF Engine
- **Amaç:** Sıkılaştırılmış tam 3 dakikalık konuşma metniyle (Muhammed 1–2 · Devrim 3–4 · Efe Demo + 5) birebir uyumlu, görsel olarak doğrulanmış, taranabilir QR kodlu gerçek **5 sayfalık PDF** dosyasını (`docs/EkoFatura_Nexus2_Sunum_5Slayt.pdf`) üretip GitHub deposuna ve GitHub Pages'a yüklemek.
- **Prompt Metni:**
  > *"Son slayt PDF'ini metnimizin sırasına göre ayarla, bir de son PDF hâlini GitHub'a yükle."*
- **Çıktı Özeti:** `docs/sunum_5_slayt.html` baskı CSS'i (`@media print`, `print-color-adjust: exact`, `.slide:last-of-type`) ve Slayt 3 EPİAŞ grafik etiket konumu düzeltildi; `docs/EkoFatura_Nexus2_Sunum_5Slayt.pdf` üretildi; `docs/SUNUM_SLAYT_PLANI.md` ve `README.md` son 2 dk 45 sn metin + doğrudan PDF bağlantısıyla güncellendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** Üretilen PDF'in tam **5 sayfa** olduğu hem ikili `/Type /Page` sayımıyla hem de 5 sayfanın tamamının görsel incelemesiyle (fontlar, renkler, grafik, QR kod) teyit edildi (`v1.5-final-5-slayt-pdf`).

---

## Prompt 22 — Final `README.md` ve GitHub Repo Açıklama / Website / Etiket Güncellemesi (`v1.6-readme-ve-github-aciklama`)
- **Aşama:** Faz 3 (Final GitHub vitrin paketi)
- **Kullanılan Araç / Model:** Antigravity (Gemini) + GitHub REST API
- **Amaç:** Jürinin GitHub deposunu açtığında ilk ekranda canlı siteyi, 5 slaytlık PDF'i, doğrulanmış veri bulgularını, doğrudan kurum API mimarisini ve COP31 TA-1 bağlamını tek bakışta görebilmesi için `README.md` ve GitHub depo Description / Website / Topics alanlarını eksiksiz güncellemek.
- **Prompt Metni:**
  > *"Direkt GitHub'da README ve Description o yazılı kısmı da her şeyi güncelle."*
- **Çıktı Özeti:** `README.md` son hâline (canlı linkler, PDF bağlantısı, doğrulanmış KPI özet tablosu, kurum API mimarisi, 16 Git sürümü) getirildi; GitHub depo meta verileri (`description`, `homepage`, `topics`) güncellendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** Canlı GitHub API yanıtıyla depo açıklaması, ana web adresi ve konu etiketlerinin işlendiği doğrulandı (`v1.6-readme-ve-github-aciklama`).

---

## Prompt 23 — COP31 Hedefleri ve Tasarruf Kaldıraçları Vektörel Grafikleri (`v1.7-cop31-tasarruf-grafikleri`)
- **Aşama:** Faz 3 (Final görsel güçlendirme ve tam senkronizasyon)
- **Kullanılan Araç / Model:** Antigravity (Gemini) + Headless Edge PDF Engine
- **Amaç:** COP31 Antalya hedeflerinin (35x35 Elektrifikasyon, Adil Geçiş, BTR 2026 Şeffaflık, Şehirler) ve hane bütçesi tasarruflarının sadece metin olarak değil, her biri gerçek motor verilerine dayanan temiz vektörel grafiklerle Slayt 2 ve Slayt 4 üzerinde görselleştirilmesi; PDF ve tüm belgelerin eşzamanlı güncellenmesi.
- **Prompt Metni:**
  > *"Slaytta COP31 hedeflerinde filan nasıl bir tasarruf kullandığımızı grafiksel olarak gösterelim, her şeyi de güncelleyelim her yerde."*
- **Çıktı Özeti:** Slayt 2'deki 4 COP31 kartına 4 özel SVG tasarruf grafiği (Akşam Puantı `7,00` vs Gece `3,26 TL/kWh` `-%53,4`; İGDAŞ `265` vs `257 Sm³` `-2.552 TL`; hane CO₂ kırılımı `600 → 510 kg/ay` `-1.081 kg/yıl`; `1 Hane → Okul → İstanbul %1 → %5` `270.175 t` sütun grafiği) ve Slayt 4'e yıllık tasarruf kaldıraçları grafiği eklendi; `docs/EkoFatura_Nexus2_Sunum_5Slayt.pdf`, `README.md`, `docs/SUNUM_SLAYT_PLANI.md` ve `docs/PROMPT_BOOK.md` güncellendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** Yeni üretilen 5 sayfalık PDF'in (1,32 MB) tüm sayfaları görsel olarak incelendi; sıfır taşma, sıfır çakışma ve tam 5 sayfa olduğu doğrulandı (`v1.7-cop31-tasarruf-grafikleri`).
