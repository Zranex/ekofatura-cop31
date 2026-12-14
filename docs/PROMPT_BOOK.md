# Prompt Book — EkoFatura (COP31 Öğrenci Hackathonu)

> **Kural:** En az 5 önemli prompt; her kayıtta kullanılan araç, amaç, prompt metni, çıktı özeti ve çıktının takım tarafından nasıl doğrulandığı / neden değiştirildiği yer alır. Kişisel veri içermez.

---

## Prompt 1 — Problem Analizi, Kategori Seçimi ve Jüri Risk Analizi
- **Aşama:** Faz 1 (Problem analizi ve kapsam belirleme)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Hanehalkı elektrik/su/doğalgaz fatura ve bütçe takip fikrimizin COP31 tematik alanlarından hangisine en iyi uyduğunu ve jüri ölçütlerine göre zayıf noktalarını nesnel biçimde analiz etmek.
- **Prompt Metni:**
  > *"Her evin elektrik, su, doğalgaz fatura sistemlerini kontrol ve takip edecek, anlık olarak faturanın kaç TL olduğunu ve maksimum ne kadar harcayabileceğimizi belirleyeceğimiz bir proje yapacağız. Şartname ve belgeleri inceleyerek hangi kategoriye girmemiz gerektiğini, projeyi nesnel olarak değerlendirmeyi ve plan çizmeyi sağlar mısın?"*
- **Çıktı Özeti:** Projenin **TA-1 Temiz Enerji Dönüşümü** temasına en uygun olduğu belirlendi. 4 kritik risk tespit edildi: (1) Sadece bütçe uygulaması gibi görünme riski → CO₂ ayak izi + "Yeşil Saat" eklenmesi önerildi; (2) Anlık sayaç verisi gerçekçiliği → gerçek açık veri + kullanıcı girişi + "örnek/sentetik veri" etiketli canlı simülasyon; (3) 3 faturada kapsam dengesi; (4) İstanbul ölçek etkisi.
- **Nasıl Doğruladık / Neden Değiştirdik:** Resmî jüri kriterlerini (`iklim-hackathon-mcp.mjs` v1.3.4) ve şartname Madde 8.2'yi kontrol ettik. Kişisel belgelerin GitHub'a gitmemesi için ayrı temiz klasörde (`ekofatura/`) repo kurduk.

---

## Prompt 2 — Resmî Tarife, Emisyon Faktörleri ve Açık Veri Kaynaklarının İndirilmesi
- **Aşama:** Faz 1 → Faz 2a (Veri keşfi ve indirme)
- **Kullanılan Araç / Model:** Antigravity (Gemini + Web Arama)
- **Amaç:** Kılavuzun TA-1 için önerdiği Kaggle/EPİAŞ saatlik Türkiye verisi (`Hourly energy data, Türkiye 2018-2023`), OWID/Ember 2000–2025 Türkiye verisi, Open-Meteo İstanbul iklim verisi ve 2026 EPDK/İSKİ/İGDAŞ kademeli tarifelerini indirmek.
- **Prompt Metni:**
  > *"Kılavuzdaki TA-1 açık veri setlerini (Kaggle/Hugging Face) kontrol edip projemize uygun gerçek Türkiye enerji, İstanbul iklim ve 2026 tarife verilerini indirilebilir hale getirir misin?"*
- **Çıktı Özeti:** `data/fetch_open_data.py` ile 52.584 saatlik EPİAŞ CSV (`CC BY-SA 4.0`), 26 yıllık OWID CSV (`CC BY 4.0`) ve 8.760 saatlik İstanbul ERA5 CSV (`CC BY 4.0`) indirildi; `data/tarifeler_2026.json` ve `docs/VERI_KAYNAKLARI.md` oluşturuldu.
- **Nasıl Doğruladık / Neden Değiştirdik:** Hugging Face'teki setlerin metin/katalog verisi olduğu görüldü; TA-1'in #1 önerilen Kaggle EPİAŞ seti eklendi ve lisans bilgisi Kaggle veri kartından `CC BY-SA 4.0` olarak doğrulandı. İGDAŞ aylık sınırlarında Kasım/Aralık dışındaki aylar örnek eşik olarak not düşüldü.

---

## Prompt 3 — 52.584 Saatlik EPİAŞ ve 8.760 Saatlik İstanbul İklim Verisi Analizi
- **Aşama:** Faz 2a (Veri temizleme ve analiz)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** İndirilen gerçek CSV dosyalarını temizlemek, saatlik PTF toptan fiyat, yenilenebilir payı, yakıt bazlı şebeke karbon yoğunluğu ve İstanbul ısıtma/soğutma derece günü (HDD/CDD) özetini üretmek.
- **Prompt Metni:**
  > *"İndirilen 52.584 saatlik EPİAŞ, 26 yıllık OWID ve 8.760 saatlik İstanbul iklim verilerini temizleyip analiz eden ve grafikler için JSON özeti üreten Python betiğini yaz."*
- **Çıktı Özeti:** `analysis/iklim_enerji_analiz.py` çalıştırıldı ve `data/analiz_ozeti.json` üretildi. 2023 gerçek verisinde en ucuz PTF saati **12:00 (1.730,6 TL/MWh)**, en pahalı puant saati **20:00 (2.680,9 TL/MWh, +%54,9)**, en kirli saat **06:00 (486,1 gCO₂/kWh)** olarak hesaplandı.
- **Nasıl Doğruladık / Neden Değiştirdik:** Başlangıçta akşam puantının en kirli saat olacağını varsaymıştık; ancak gerçek EPİAŞ verisi 20:00'da barajlı hidroelektrik devreye girdiği için en kirli saatin baz yük linyit/kömür ağırlıklı 06:00 olduğunu, 20:00'da ise fiyatın +%55 sıçradığını gösterdi. Sunum bulgularımızı gerçek veriye göre güncelledik.

---

## Prompt 4 — 2026 Kademeli Fatura, Bütçe Kotası, CO₂ ve İstanbul Ölçek Hesap Motoru
- **Aşama:** Faz 2a → Faz 2b (Çekirdek algoritma geliştirme)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Elektrik (EPDK tek/3 zamanlı), doğalgaz (İGDAŞ tüm faturaya yansıyan kademe uçurumu), su (İSKİ 3 kademeli), günlük bütçe kotası, CO₂ ayak izi ve İstanbul ölçek etkisini hesaplayan test edilmiş Python modülü yazmak.
- **Prompt Metni:**
  > *"2026 EPDK elektrik, İGDAŞ doğalgaz ve İSKİ su kademeli tarifelerini, aylık bütçe limitine göre kalan günlük harcama kotasını, CO₂ ayak izini ve İstanbul 5 milyon hane ölçek etkisini hesaplayan Python motorunu ve doğrulama testlerini oluştur."*
- **Çıktı Özeti:** `engine/fatura_motoru.py` ve `engine/test_motor.py` oluşturuldu.
- **Nasıl Doğruladık / Neden Değiştirdik:** `python engine/test_motor.py` çalıştırılarak 4/4 birim testi doğrulandı (ör. 300 kWh elektrik = 240×3,24 + 60×4,86 = 1.069,20 TL; 265 Sm³ Aralık doğalgaz = 265×26,33 = 6.977,45 TL kademe sıçraması).

---

## Prompt 5 — Çevrimdışı Çalışan Tek Ekranlı Etkileşimli Web Panosu ve Grafikler
- **Aşama:** Faz 2a → Faz 2b (Prototip arayüzü)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** Yavaş ağ ve Python 3.14 paket kısıtlamalarından etkilenmeden her bilgisayarda anında açılan, 3 gerçek veri grafiği, bütçe limiti kontrolü, 1 tıkla demo senaryoları ve açıkça etiketlenmiş sentetik canlı sayaç simülasyonu içeren tek ekranlı web arayüzü oluşturmak.
- **Prompt Metni:**
  > *"Harici ağır kütüphane gerektirmeden Python yerel sunucu ve çevrimdışı SVG grafiklerle çalışan, tüm KPI kartlarını, kademe uyarılarını, İstanbul ölçek hesaplayıcısını ve sentetik canlı sayaç simülasyonunu içeren tek ekranlı EkoFatura panosunu kodla."*
- **Çıktı Özeti:** `app/server.py`, `app/index.html`, `app/styles.css` ve `app/app.js` oluşturuldu; tüm API uç noktaları (`/api/analiz`, `/api/tarifeler`, `/api/hesapla`) ve ön yüz 200 HTTP koduyla test edildi.
- **Nasıl Doğruladık / Neden Değiştirdik:** İlk denemede `streamlit` + `matplotlib` Python 3.14 üzerinde kaynak derleme hatası verdiği için sıfır bağımlılıklı Python `ThreadingHTTPServer` + çevrimdışı SVG grafik mimarisine geçildi; canlı sayaç modu açıldığında üstte belirgin *"ÖRNEK / SENTETİK HANEHALKI SİMÜLASYONU"* uyarı bandı zorunlu kılındı.

---

## Prompt 6 — Liquid Glass v2 Arayüz Tasarımı ve KVKK Uyumlu e-Devlet Giriş Akışı
- **Aşama:** Faz 2b (Arayüz yenileme ve kullanıcı deneyimi)
- **Kullanılan Araç / Model:** Antigravity (Gemini)
- **Amaç:** İlk sürümü (`app/`) yedek olarak koruyarak takımın seçtiği UI tasarım referanslarına (`ui1` + `ui2`) uygun Apple Liquid Glass + Bento estetiğinde yeni bir arayüz (`app_glass/`) ve yumuşak bir e-Devlet abonelik bağlama giriş ekranı oluşturmak.
- **Prompt Metni:**
  > *"Önceki site yedek olarak kalsın; Liquid Glass üzerinden ve seçtiğimiz UI tasarımlarına uygun yeni bir site tasarla. Kullanıcılar önce soft bir e-Devlet giriş sekmesinden hesabını bağlayıp abonelik verilerini alabilsin; gerçek sayaç endeksi, tersine bütçe ve cihaz/yeşil saat modülleri birlikte çalışsın."*
- **Çıktı Özeti:** `app_glass/` klasöründe (`server.py`, `index.html`, `styles.css`, `app.js`) tam çalışan Liquid Glass v2 uygulaması oluşturuldu. Soft e-Devlet demo giriş ekranı, dinamik renk değiştiren 3D cam enerji küresi, üst üste binen fatura baloncukları, nokta-sütun (dot-matrix) EPİAŞ grafiği, taralı koyu iklim kartı ve 5 tam etkileşimli sekme eklendi.
- **Nasıl Doğruladık / Neden Değiştirdik:** Şartname Madde 8.2.ç (kişisel veri yasağı) ve 11.3 (T.C. kimlik numarası işlenmez) gereği giriş ekranında **hiçbir gerçek T.C. Kimlik No veya şifre alanı** konulmadı; 3 kurgusal demo hanehalkı profili üzerinden OAuth2 simülasyonu ve şeffaf KVKK/sentetik veri beyanı eklendi. Tüm GET/POST uç noktaları HTTP 200 ile test edildi.

