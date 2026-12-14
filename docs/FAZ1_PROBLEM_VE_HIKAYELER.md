# Faz 1 Çıktısı — Problem Tanımı, Hedef Kullanıcılar ve Detaylı Kullanıcı Hikâyeleri

**Proje Adı:** EkoFatura — Akıllı Hanehalkı Enerji, Su ve Karbon Bütçesi Panosu  
**Tematik Alan:** TA-1 — Temiz Enerji Dönüşümü (COP31 Antalya Eylem Gündemi: Elektrifikasyon 35x35 ve Verimlilik)  
**Tarih:** 14 Aralık 2026

---

## 1. Problem Cümlesi
İstanbul'da yaşayan hanehalkları, elektrik, doğalgaz ve su tüketimlerinin ay içindeki birikimli maliyetini (TL), kademeli tarife eşiklerine ne kadar yaklaştıklarını (elektrikte **240 kWh**, İstanbul doğalgazda Aralık ayı **259,35 Sm³** kademe uçurumu, İSKİ suda **15 m³**) ve tüketimlerinin iklim etkisini (**kg CO₂e**) **fatura kesilmeden önce anlık olarak göremedikleri için**:
1. Ay sonunda bütçelerini aşan sürpriz faturalarla ve %50'nin üzerinde kademe cezalarıyla karşılaşmakta,
2. Sabit bütçeleriyle maksimum kaç kWh elektrik, Sm³ doğalgaz ve m³ su harcayabileceklerini önceden hesaplayamamakta,
3. Yüksek güçlü ev cihazlarını şebekenin en pahalı ve yoğun olduğu akşam puantında (**17:00–22:00**, EPDK 7,00 TL/kWh; EPİAŞ 20:00 PTF zirvesi 2.681 TL/MWh) çalıştırarak hem ekonomik kayıp hem de gereksiz fosil kaynaklı karbon salımı oluşturmaktadır.

---

## 2. Hedef Kullanıcı Segmentleri
1. **İstanbul'daki Çekirdek Aileler (3–5 Kişilik Haneler):** Kışın kombi ve yıl boyu elektrik/su kademe aşımlarına en açık grup.
2. **Sabit Gelirli Haneler ve Öğrenci Evleri:** Sıkı aylık bütçe limitiyle yaşayan, giderleri kişi başı paylaşan ve günlük kota kontrolüne ihtiyaç duyan kullanıcılar.
3. **Bilinçli Enerji Tüketicileri (Yeşil Saat Kullanıcıları):** Cihaz kullanım saatlerini değiştirerek hem faturasını hem karbon ayak izini azaltmak isteyen haneler.

---

## 3. Detaylı Kullanıcı Hikâyeleri

### Hikâye 1 — 4 Kişilik İstanbul Ailesi (Bütçe Limiti & Kademe Uçurumundan Kaçınma)
- **Persona:** Ayşe & Mehmet (İstanbul'da 4 kişilik aile, aylık fatura bütçesi 5.800 TL, Aralık ayı)
- **Mevcut Acı Noktası:** Aralık ayında evi ısıtırken doğalgaz tüketimi farkında olmadan **259,35 Sm³** resmî sınırını sadece 10 Sm³ aştığında (270 Sm³), tüm fatura 17,22 TL/Sm³ yerine **26,33 TL/Sm³** üzerinden kesilerek tek kalemde **+2.460 TL ek yük** çıkarıyor. Benzer şekilde elektrikte 240 kWh üstü %50, İSKİ suda 15 m³ üstü %52 zamlanıyor.
- **Kullanıcı Hikâyesi:**
  > *"İstanbul'da yaşayan 4 kişilik bir aile olarak, evdeki elektrik, doğalgaz ve su sayaçlarımızın ilk ve güncel endekslerini siteye girip ay sonu tahmini faturamızı ve kademe sınırlarına kaç birim kaldığını anlık görmek istiyorum; böylece Aralık ayında 259,35 Sm³ doğalgaz veya 240 kWh elektrik sınırını aşmadan önlem alıp hem bütçemizi koruyalım hem de gereksiz karbon salımını önleyelim."*
- **Kabul Kriterleri:**
  - Sayaç ilk/son endeksinden geçen güne göre 30 günlük ay sonu projeksiyonu hesaplanır.
  - Elektrik (240 kWh), Doğalgaz (aylık resmî eşik) ve Su (15 m³ / 30 m³) sınırına %15 veya daha az kaldığında sarı uyarı, aşıldığında kırmızı **Kademe Uçurumu Alarmı** ve ekstra maliyet farkı (TL) gösterilir.
- **Ölçülebilir Başarı Etkisi:** Kombiyi 1–2°C düşürüp sınırı aşmamak ayda **2.000+ TL** ve **~50 kg CO₂e** tasarruf sağlar.

---

### Hikâye 2 — Sabit Gelirli Hane / Öğrenci Evi (Tersine Bütçe & Kişi Başı Günlük Kota)
- **Persona:** Deniz, Ece ve Mert (İstanbul'da 3 kişilik öğrenci evi, toplam aylık fatura bütçesi 4.200 TL)
- **Mevcut Acı Noktası:** Öğrenciler ay başında toplam ne kadar ödeyebileceklerini biliyor (4.200 TL → kişi başı 1.400 TL), ancak bu parayla gerçekte **kaç kWh elektrik, kaç Sm³ doğalgaz ve kaç m³ su** harcayabileceklerini bilmedikleri için ay ortasında bütçe kontrolden çıkıyor.
- **Kullanıcı Hikâyesi:**
  > *"Sabit bütçeli bir öğrenci evi olarak, sisteme 'Bu ay maksimum 4.200 TL harcayabiliriz ve 3 kişiyiz' yazdığımda, 2026 kademeli tarifelerine göre harcayabileceğimiz maksimum kWh, Sm³ ve m³ sınırlarını, kalan günlerdeki günlük TL kotamızı ve kişi başı düşen tutarı otomatik görmek istiyorum; böylece ay sonunda sürpriz yaşamadan ortak bütçemizi adil yönetebilelim."*
- **Kabul Kriterleri:**
  - **Tersine Bütçe Hesaplayıcı**, girilen toplam TL limitini kademeli tarifeleri tersine çözerek maksimum kWh, Sm³ ve m³ kotalarına çevirir.
  - Kişi sayısına göre **kişi başı tahmini fatura (TL/kişi)** ve ayın gününe göre **kalan günlük maksimum harcama kotası (TL/gün)** anlık gösterilir.
- **Ölçülebilir Başarı Etkisi:** Günlük kota farkındalığıyla aylık %15 tüketim azaltımı → öğrenci evi başına yılda **~7.500 TL** ve **~900 kg CO₂e** kazanım.

---

### Hikâye 3 — Yeşil Saat & Cihaz Planlayıcı Kullanıcı (COP31 Temiz Enerji Dönüşümü)
- **Persona:** Kerem (3 zamanlı elektrik sayacına geçmeyi düşünen veya enerji tasarrufu yapmak isteyen çalışan/genç)
- **Mevcut Acı Noktası:** Çamaşır, bulaşık, kurutma ve fırın gibi yüksek güçlü cihazları iş/okul dönüşü akşam **17:00–22:00 (Puant)** arasında çalıştırıyor. Gerçek EPİAŞ verisine göre 20:00 saati toptan piyasanın en pahalı saati (**2.681 TL/MWh**; 12:00 güneş zirvesine göre **+%55 pahalı**) ve EPDK 3 zamanlı mesken tarifesinde **7,00 TL/kWh** iken gece **3,26 TL/kWh**.
- **Kullanıcı Hikâyesi:**
  > *"Evdeki cihazlarımı (çamaşır, bulaşık, kurutma, fırın, klima, kombi) haftada kaç kez ve hangi saat diliminde çalıştırdığımı seçip, puant saatindeki yüklerimi ucuz gece (22:00–06:00) veya öğlen güneş zirvesi (11:00–14:00) saatlerine kaydırdığımda ayda tam kaç TL ve kaç kg CO₂e kazanacağımı gerçek Türkiye şebeke verileriyle görmek istiyorum."*
- **Kabul Kriterleri:**
  - Cihaz bazlı haftalık/aylık kWh, TL ve kg CO₂e tüketimi hesaplanır.
  - "Tümünü Yeşil/Ucuz Saate Kaydır" simülasyonu ile puanttan geceye geçişin net TL kazancı ve kombi/duş optimizasyonunun CO₂ + su kazancı yan yana gösterilir.
  - Öneriler 52.584 saatlik gerçek EPİAŞ saatlik fiyat & yenilenebilir verisiyle desteklenir.
- **Ölçülebilir Başarı Etkisi:** Yalnızca çamaşır + bulaşık + kurutmayı puant dışına kaydırmak 3 zamanlı tarifede elektrik birim maliyetini **%53,4** düşürür; İstanbul'daki hanelerin %5'ine yayıldığında yılda **275.000+ ton CO₂e** önlenir.

---

## 4. Seçilen Gerçek Açık Veri Setleri
1. `data/epias_turkiye_saatlik_2018_2023.csv` — **Kaggle / EPİAŞ (TA-1 #1 Önerilen Set, CC BY-SA 4.0):** 52.584 saatlik gerçek Türkiye elektrik tüketimi, kaynak bazlı üretim ve piyasa fiyatı (PTF).
2. `data/turkiye_enerji_owid.csv` — **OWID / Ember (CC BY 4.0):** 2000–2025 Türkiye yıllık yenilenebilir/güneş dönüşümü ve karbon yoğunluğu.
3. `data/istanbul_saatlik_iklim_2025_2026.csv` — **Open-Meteo ERA5 (CC BY 4.0):** 8.760 saatlik İstanbul sıcaklık, güneş radyasyonu ve rüzgar verisi.
4. `data/tarifeler_2026.json` — **2026 Resmî EPDK, İSKİ, İGDAŞ Tarifeleri ve ETKB 2024 Emisyon Faktörleri.**
