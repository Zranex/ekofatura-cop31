# Veri Kaynakları Listesi

**Etkinlik:** "İklim Verisinden Akıllı Çözümlere" Öğrenci Hackathonu (COP31)  
**Tematik Alan:** TA-1 — Temiz Enerji Dönüşümü  
**İndirme / Derleme Tarihi:** 14 Aralık 2026

| # | Veri Seti / Kaynak Adı | Dosya | Bağlantı (URL) | İndirme Tarihi | Lisans / Kullanım Koşulu | Kapsam ve Notlar |
| :-: | :--- | :--- | :--- | :---: | :--- | :--- |
| 1 | **Hourly energy data, Türkiye 2018-2023** *(Kılavuz TA-1 Önerilen #1 Set — EPİAŞ kaynaklı)* | `data/epias_turkiye_saatlik_2018_2023.csv` | https://www.kaggle.com/datasets/ahmetzamanis/energy-consumption-and-pricing-trkiye-2018-2023 | 14.12.2026 | CC BY-SA 4.0 (Açık Veri, atıf + aynı lisans) | 52.584 saatlik (2018–2023) gerçek Türkiye elektrik tüketimi (`MWh`), kaynak bazlı üretim (güneş, rüzgar, barajlı/akarsu hidro, jeotermal, biyokütle, linyit, ithal kömür, doğalgaz) ve saatlik piyasa fiyatı (`TRY/MWh`). |
| 2 | **Our World in Data — Energy Data** *(Ember & Energy Institute verilerini içerir)* | `data/turkiye_enerji_owid.csv` | https://github.com/owid/energy-data | 14.12.2026 | CC BY 4.0 (Açık Veri, atıf ile serbest) | Türkiye (`iso_code=TUR`) 2000–2025 yıllık elektrik üretimi, kaynak payları ve karbon yoğunluğu (`gCO₂/kWh`). 2024–2025 güncel trendini tamamlar. |
| 3 | **Open-Meteo Historical Weather API (ERA5)** | `data/istanbul_saatlik_iklim_2025_2026.csv` | https://open-meteo.com/en/docs/historical-weather-api | 14.12.2026 | CC BY 4.0 (Ticari olmayan açık kullanım) | İstanbul (`41.0082°N, 28.9784°E`) 01.12.2025–30.11.2026 dönemi 8.760 saatlik gerçek sıcaklık, nem, güneş radyasyonu (`W/m²`) ve rüzgar hızı. |
| 4 | **EPDK Mesken Elektrik Tarifeleri (2026)** | `data/tarifeler_2026.json` | https://www.epdk.gov.tr | 14.12.2026 | Kamu Açık Resmî Bilgi | Tek zamanlı kademeli tarife (≤240 kWh: 3,24 TL; >240 kWh: 4,86 TL) ve 3 zamanlı tarife (Gece 3,26 TL, Gündüz 4,92 TL, Puant 7,00 TL, vergiler dahil). |
| 5 | **İSKİ İstanbul Su Kademeli Tarifesi (2026)** | `data/tarifeler_2026.json` | https://www.iski.istanbul | 14.12.2026 | Kamu Açık Resmî Bilgi | Mesken su + atıksu 3 kademeli birim fiyatları (0–15 m³: 64,26 TL, 16–30 m³: 97,91 TL, 31+ m³: 141,63 TL + %1 KDV). |
| 6 | **İGDAŞ / BOTAŞ İstanbul Konut Doğalgaz Tarifesi (2026)** | `data/tarifeler_2026.json` | https://www.igdas.istanbul | 14.12.2026 | Kamu Açık Resmî Bilgi | Konut kademeli doğalgaz fiyatları (Kademe 1: ~17,22 TL/Sm³, Kademe 2: ~26,33 TL/Sm³ KDV dahil; Kasım 136,01 Sm³ ve Aralık 259,35 Sm³ resmî limitleri). |
| 7 | **T.C. Enerji ve Tabii Kaynaklar Bakanlığı (ETKB/EVÇED) Emisyon Faktörleri (2024)** | `data/tarifeler_2026.json` | https://enerji.gov.tr | 14.12.2026 | Kamu Açık Resmî Bilgi | Türkiye elektrik tüketim noktası (dağıtım: 0,462 kg CO₂e/kWh, üretim ort.: 0,427 kg CO₂e/kWh) ve yakıt bazlı emisyon faktörleri (linyit 1,133, ithal kömür 0,803, doğalgaz 0,386 kg CO₂e/kWh). |

## Hangi Analiz ve Sayı Hangi Veriden Hesaplandı? (Jüri İzlenebilirlik Tablosu)

| Sunumdaki / Ekrandaki Bulgu | Hesaplanan Veri Dosyası ve Sütunlar | Hesaplayan Betik |
| :--- | :--- | :--- |
| **12:00 en ucuz toptan fiyat (`1.730,6 TL/MWh`) vs. 20:00 puant (`2.680,9 TL/MWh`, `+%54,9`)** | `data/epias_turkiye_saatlik_2018_2023.csv` (`Date`, `Hour`, `PTF (TRY/MWh)`, 2023 saatlik ortalaması) | `analysis/iklim_enerji_analiz.py` → `data/analiz_ozeti.json` |
| **En kirli saat `06:00` (`486,1 gCO₂/kWh`), 20:00'da barajlı hidro etkisiyle `411,3 gCO₂/kWh`** | `data/epias_turkiye_saatlik_2018_2023.csv` (yakıt sütunları: linyit, ithal kömür, doğalgaz, hidro, rüzgar, güneş) × ETKB 2024 yakıt emisyon faktörleri | `analysis/iklim_enerji_analiz.py` |
| **Türkiye'de güneş payı `%4,05` (2021) → `%10,53` (2025, +2,6 kat); toplam yenilenebilir `%43,26`** | `data/turkiye_enerji_owid.csv` (`iso_code=TUR`, `year`, `solar_share_elec`, `renewables_share_elec`) | `analysis/iklim_enerji_analiz.py` |
| **İstanbul kış ısıtma yükü (HDD) Aralık–Ocak zirvesi ve güneş radyasyonu profili** | `data/istanbul_saatlik_iklim_2025_2026.csv` (`time`, `temperature_2m`, `shortwave_radiation`, 8.760 saat) | `analysis/iklim_enerji_analiz.py` |
| **Aralık doğalgaz `258 → 265 Sm³` (+7 Sm³) farkında `+2.534,69 TL` kademe uçurumu** | `data/tarifeler_2026.json` (İGDAŞ Aralık sınırı `259,35 Sm³`; Kademe 1 `17,22`, Kademe 2 `26,33 TL/Sm³`) | `engine/fatura_motoru.py` (`hesapla_dogalgaz`) |
| **4 kişilik ailede `%15` tasarruf = `11.378 TL/yıl` ve `1.081 kg CO₂e/yıl`; İstanbul `%5` (`250.000` hane) = `270.175 ton CO₂e/yıl` (`~12,3 milyon` ağaç)** | `data/tarifeler_2026.json` (EPDK + İGDAŞ + İSKİ 2026, ETKB 2024 `0,462 kg/kWh`, 1 ağaç = `22 kg CO₂/yıl`, İstanbul `5.000.000` hane) | `engine/fatura_motoru.py` (`hesapla_tam_hane`) |

## Veri Dürüstlüğü ve Sentetik Veri Beyanı
- Yukarıdaki 7 kaynak **gerçek açık iklim, enerji ve resmî tarife verileridir**.
- Prototipte yer alan **e-Devlet demo giriş profilleri** (*Yılmaz Ailesi, Öğrenci Evi, Kademe Alarmı*) ve **"Canlı Akıllı Sayaç Simülasyonu"** akışı kurgusaldır; arayüzde açıkça **"Örnek / Sentetik Veri"** olarak etiketlenmiştir ve **gerçek T.C. Kimlik No / kişisel veri içermez**.
- Doğalgaz aylık kademe eşiklerinde Kasım (`136,01 Sm³`) ve Aralık (`259,35 Sm³`) resmî İstanbul eşikleri olup diğer aylar mevsimsel örnek eşik olarak işaretlenmiştir.
