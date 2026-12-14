# EkoFatura — Akıllı Hanehalkı Enerji, Su ve Karbon Bütçesi Panosu

> **Bütçeni koru, gezegeni soğut.**  
> **Takım Nexus 2** · Nişantaşı Nuri Akın Anadolu Lisesi · COP31 Antalya Öğrenci Hackathonu (`TA-1 — Temiz Enerji Dönüşümü`)
>
> **Herkese Açık Canlı Bağlantılar (Kurulumsuz — Tarayıcıda Anında Açılır):**
> - **Canlı Uygulama — Sade Liquid Glass v3 (Ana Site & QR Hedefi):** https://zranex.github.io/ekofatura-cop31/
> - **Final 5 Slaytlık PDF Sunumu (Taranabilir QR Kodlu):** https://zranex.github.io/ekofatura-cop31/EkoFatura_Nexus2_Sunum_5Slayt.pdf
> - **Detaylı Liquid Glass v2 (Yedek Sürüm):** https://zranex.github.io/ekofatura-cop31/v2/
> - **HTML Yazdırılabilir 5 Slayt Kaynağı:** https://zranex.github.io/ekofatura-cop31/sunum_5_slayt.html

---

## 1. Proje Bağlamı
- **Etkinlik:** "İklim Verisinden Akıllı Çözümlere" Öğrenci Hackathonu (14 Aralık 2026, İstinye Üniversitesi)
- **Tematik Alan:** `TA-1` — Temiz Enerji Dönüşümü (COP31 Antalya 35x35 Elektrifikasyon, Adil Geçiş, BTR 2026 Şeffaflık ve Şehirler Gündemi)
- **Takım Adı:** Nexus 2
- **Okul:** Nişantaşı Nuri Akın Anadolu Lisesi
- **Görev Kartı:** TA-1 — Temiz Enerji Dönüşümü (COP31 Antalya Eylem Gündemi)

---

## 2. Problem: Hangi İklim Sorununu Çözüyor, Kimin İçin?
Türkiye'de aileler elektrik, doğalgaz ve su kademelerini aştığını ancak **ay sonunda fatura kesilince** öğreniyor:
- **Doğalgaz (İGDAŞ 2026):** Aralık kademe sınırı (`259,35 Sm³`) sadece **+7 Sm³** aşılırsa tüm fatura üst tarifeden (`26,33 TL/Sm³`) hesaplanarak tek seferde **+2.535 TL** ek yük çıkarıyor.
- **Elektrik (EPDK 2026):** 240 kWh üstü +%50 zamlı; akşam puantı (`17.00–22.00`, `7,00 TL/kWh`) gecenin **2,15 katı** pahalı ve EPİAŞ gerçek verisinde toptan fiyat 20.00'da öğle 12.00'ye göre **+%54,9** sıçrıyor.
- **Su (İSKİ 2026):** 15 m³ üstü **+%52** zamlı.

**Hedef Kitlemiz:** İstanbul'daki aileler, sabit bütçeli öğrenci evleri/kiracılar ve ortak tasarruf yapmak isteyen okul ile apartman toplulukları.

---

## 3. Çözüm: Ne Yapıyor, Veriyi Nasıl Çekiyor?
**EkoFatura**, evdeki elektrik/su/doğalgaz saatlerini (sayaçlarını) manuel okuma zahmeti olmadan **doğrudan kurum entegrasyonu** vizyonuyla tasarlanmış, tek ekranlı etkileşimli bir iklim ve enerji uygulamasıdır:
1. **Canlı Kurum Fatura Akışı *(Doğrudan Kurum API Mimarisi)*:** Hedef üründe kullanıcı gönüllü **e-Devlet OAuth2** izniyle **BEDAŞ, İGDAŞ ve İSKİ** kurum servislerine (ve OSOS uzaktan okuma altyapısına) bağlanır. Yarışmada KVKK gereği gerçek T.C. ve kurum şifresi toplamak yasak olduğundan canlı akış (Anlık Toplam TL + Elektrik, Doğalgaz ve Su ayrı ayrı) açıkça **"Örnek / Sentetik Kurum API"** etiketiyle çalışır; kurum protokolüyle tek uç nokta değişikliğinde canlıya geçer.
2. **61.370 Satır Gerçek Açık Veri Analizi:** 52.584 saatlik EPİAŞ Türkiye elektrik verisi (`CC BY-SA 4.0`), 26 yıllık OWID/Ember verisi, 8.760 saatlik İstanbul ERA5 iklim verisi ve 2026 resmî EPDK/İGDAŞ/İSKİ tarifeleri birleştirilir.
3. **Canlı Aksiyonlu Kademe Radarı & Tersine Bütçe:** Aylık maksimum bütçeye (TL) göre en fazla kaç kWh, Sm³ ve m³ harcanabileceği tersine hesaplanır; kademe alarmı yandığında tek tıkla (**`257 Sm³'e Çek`** → `-2.552 TL`, **`Geri Al`** destekli) canlı aksiyon uygulanır.
4. **Yeşil Saat & Cihaz Verimliliği (`A+++` – `D`):** Cihazların enerji sınıfı seçilir, akşam puantından gece/temiz saatlere kaydırmanın ve `A+++` yükseltmenin yıllık TL ve CO₂ kazancı hesaplanır.
5. **Ölçülebilir Karbon & İstanbul Ölçek Etkisi:** ETKB 2024 emisyon faktörleriyle (`0,462 kg CO₂e/kWh`) hane bazlı araç km / ağaç karşılığı ve İstanbul %5 (`250.000` hane) ölçek etkisi hesaplanır.

### Doğrulanmış Temel Bulgular & Etki Özeti
| Gösterge | Doğrulanmış Sonuç | Kaynak / Motor |
| :--- | :--- | :--- |
| **En Ucuz vs En Pahalı Saat** | `12:00` (`1.730,6 TL/MWh`) ↔ `20:00` (`2.680,9 TL/MWh`, **+%54,9**) | EPİAŞ 52.584 Saat CSV |
| **En Kirli Şebeke Saati** | `06:00` (**`486,1 gCO₂/kWh`** — 20:00'da hidro devreye girer) | EPİAŞ 52.584 Saat CSV |
| **Türkiye Güneş Büyümesi** | 2021–2025 arası **2,6 kat** (`%4,05 → %10,53`), yenilenebilir **%43,3** | OWID / Ember CSV |
| **4 Kişilik Aile Kazancı** | %15 tasarruf: **`11.378 TL/yıl`** · Uçurum koruma: **`-2.552 TL`** | `engine/fatura_motoru.py` (9/9 test) |
| **İstanbul %5 Ölçek Etkisi** | **`270.175 ton CO₂e/yıl`** (`~12,3M ağaç`) · `119.250 MWh` · `6,75M m³ su` | `engine/fatura_motoru.py` |

---

## 4. Kullanılan Veriler (61.370 Satır Gerçek Açık Veri)
Tüm kaynaklar, indirme tarihleri, lisanslar ve sütun düzeyinde izlenebilirlik tablosu [`docs/VERI_KAYNAKLARI.md`](docs/VERI_KAYNAKLARI.md) dosyasında yer alır:
- **Kaggle / EPİAŞ — Hourly energy data, Türkiye 2018–2023** (`data/epias_turkiye_saatlik_2018_2023.csv`, 52.584 saat) — `CC BY-SA 4.0` — https://www.kaggle.com/datasets/ahmetzamanis/energy-consumption-and-pricing-trkiye-2018-2023
- **OWID / Ember Energy Data** (`data/turkiye_enerji_owid.csv`, 2000–2025, 26 yıl) — `CC BY 4.0` — https://github.com/owid/energy-data
- **Open-Meteo ERA5 İstanbul Saatlik İklim Verisi** (`data/istanbul_saatlik_iklim_2025_2026.csv`, 8.760 saat) — `CC BY 4.0` — https://open-meteo.com/en/docs/historical-weather-api
- **EPDK, İSKİ, İGDAŞ (2026) & ETKB/EVÇED (2024)** (`data/tarifeler_2026.json`) — Kamu Açık Resmî Bilgi

---

## 5. Teknolojiler ve Uygulama Sürümleri
- **Dil & Altyapı:** Saf Python 3 (sıfır harici paket) + HTML5 / CSS3 (Liquid Glass, yerel `Outfit` tipografi) + JavaScript (Python motoruyla 9/9 birebir uyumlu istemci portu `docs/eko_static_api.js` ve çevrimdışı SVG grafikler)
- **Çekirdek Motor & Testler:** `analysis/iklim_enerji_analiz.py`, `engine/fatura_motoru.py`, `engine/test_motor.py` (**9/9 birim testi + 9/9 JS/Python eşitlik testi**)
- **Sürüm 3 — Sade Liquid Glass (`app_simple/` · Canlı: `docs/`):** 3 sekmeli yüzen üst menü, kayan geçiş animasyonu, soft e-Devlet demo girişi, **Canlı Kurum Fatura Akışı** (Toplam + Elektrik/Doğalgaz/Su), dengeli renk karıştıran TL baloncukları, tek tıkla aksiyonlu Kademe Radarı + Geri Al, Tersine Bütçe ve `A+++`–`D` Yeşil Saat planlayıcı.
- **Sürüm 2 — Detaylı Liquid Glass Bento (`app_glass/` · Canlı: `docs/v2/`):** 5 sekmeli kapsamlı pano, 3D cam enerji küresi, **Canlı Kurum Fatura Akışı**, detaylı Karbon Ayak İzi kırılımı ve 3 gerçek veri grafiği.
- **Sürüm 1 — Klasik Yedek (`app/`):** İlk çalışan çevrimdışı pano (yedek olarak korunur).

---

## 6. Kurulum ve Çalıştırma
Kurulumsuz kullanım için doğrudan https://zranex.github.io/ekofatura-cop31/ adresini açabilirsiniz. Yerel bilgisayarda internetsiz çalıştırmak için (`pip install` gerekmez):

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

# (Detaylı v2: python app_glass/server.py 8081 | Klasik v1 yedek: python app/server.py 8080)
```

---

## 7. Sunum, Canlı Demo ve Git Sürüm Geçmişi
- **Final 5 Slaytlık PDF Sunumu (Hazır İndirilebilir & QR Kodlu):** [`docs/EkoFatura_Nexus2_Sunum_5Slayt.pdf`](docs/EkoFatura_Nexus2_Sunum_5Slayt.pdf) *(Canlı: https://zranex.github.io/ekofatura-cop31/EkoFatura_Nexus2_Sunum_5Slayt.pdf)*
- **5 Slaytlık Sunum Planı, 3 Dakikalık Ezber Metni ve Jüri Q&A:** [`docs/SUNUM_SLAYT_PLANI.md`](docs/SUNUM_SLAYT_PLANI.md)
- **Canlı Uygulama & QR Kod:** https://zranex.github.io/ekofatura-cop31/ ([`docs/qr_ekofatura.svg`](docs/qr_ekofatura.svg))
- **Git Sürüm Etiketleri (Her Prompt = Bir Repo Versiyonu):** `v0.1` → `v0.2` → `v0.3` → `v0.4` → `v0.5` → `v0.6` → `v0.7` → `v0.8` → `v0.9` → `v1.0` → `v1.1` → `v1.2` → `v1.3` → `v1.4` → `v1.5` → `v1.6` → `v1.7-cop31-tasarruf-grafikleri`

---

## 8. Yapay Zekâ Kullanımı
Yapay zekâ kullanımının tüm detayları [`docs/YZ_KULLANIM_BEYANI.md`](docs/YZ_KULLANIM_BEYANI.md) ve her biri Git sürüm etiketleriyle eşlenmiş 23 doğrulanmış istemi içeren [`docs/PROMPT_BOOK.md`](docs/PROMPT_BOOK.md) dosyalarında şeffaf biçimde beyan edilmiştir.

---

## 9. Sınırlılıklar ve Gelecek Adımlar
- **Sınırlılık:** EkoFatura, kullanıcıyı evdeki elektrik/su/doğalgaz saatlerini manuel okumak zorunda bırakmayacak biçimde **doğrudan kurum entegrasyonu** (gönüllü e-Devlet OAuth2 + BEDAŞ/EPDK, İGDAŞ, İSKİ ve OSOS servisleri) üzerine tasarlanmıştır. Bireysel abonelik API'leri resmî kurum protokolü gerektirdiği ve yarışmada gerçek T.C. Kimlik No toplamak KVKK gereği yasak olduğu için canlı kurum akışı prototipte açıkça **"Örnek / Sentetik Kurum API"** etiketiyle simüle edilir; EPİAŞ (`52.584` saat), OWID, ERA5 ve 2026 EPDK/İGDAŞ/İSKİ tarifeleri ise doğrudan gerçek kurumsal açık veridir.
- **Gelecek Adımlar:** Resmî kurum protokolüyle canlı e-Devlet OAuth2 + BEDAŞ/İGDAŞ/İSKİ/OSOS API uç noktalarının devreye alınması, EPİAŞ Şeffaflık Platformu canlı saatlik PTF bağlantısı, WhatsApp/mobil kademe aşımı uyarısı ve okul/apartman ortak enerji panosu.

---

## 10. Takım Üyeleri ve Lisans
**Takım:** Nexus 2 · **Okul:** Nişantaşı Nuri Akın Anadolu Lisesi *(Yalnızca ilk adlar — KVKK uyumlu)*
- **Muhammed** — Problem Sahibi, Ürün Tasarımı ve COP31 Etki Analizi, Sunum
- **Devrim** — Açık Veri Analizi, Tarife ve Karbon Hesap Motoru, Sunum
- **Efe** — Yapay Zekâ Mühendisliği, Liquid Glass Arayüz ve Sunum

**Lisans:** MIT Lisansı (Eğitim ve açık kaynak kullanımına açıktır.)
