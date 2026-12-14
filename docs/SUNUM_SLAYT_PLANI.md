# EkoFatura — 5 Slaytlık Jüri Sunum Metin Planı ve Konuşma Senaryosu

**Takım Adı:** Nexus 2  
**Okul:** Nişantaşı Nuri Akın Anadolu Lisesi  
**Takım Üyeleri (Yalnızca İlk Adlar — KVKK Uyumlu):** Muhammed · Efe · Devrim  
**Kategori:** COP31 Antalya Eylem Gündemi — TA-1: Temiz Enerji Dönüşümü  
**Canlı Uygulama ve QR Kodu:** https://zranex.github.io/ekofatura-cop31/ (`docs/qr_ekofatura.svg`)  
**Yazdırılabilir 5 Slayt PDF Taslağı:** `docs/sunum_5_slayt.html`

---

## 3 Dakikalık Zaman ve Rol Paylaşımı

| Süre | Slayt | Konuşmacı | Hedef Jüri Ölçütü |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:35** *(35 sn)* | **Slayt 1:** Problem, 2026 Kademe Uçurumu ve COP31 Anlaşılır Bağlam | **Muhammed** | Ö1 Problem & COP31 (%15) |
| **0:35 – 1:10** *(35 sn)* | **Slayt 2:** COP31 Açık Veri Bulguları + Sistem Veriyi Nasıl Çekiyor? | **Efe** | Ö2 Veri Analizi (%20) |
| **1:10 – 2:10** *(60 sn)* | **Slayt 3 + Canlı Demo (45 sn):** EkoFatura 6 Özelliği & Canlı Anlık Akış | **Devrim** | Ö3 Prototip (%20) + Ö5 Yaratıcılık (%10) |
| **2:10 – 2:40** *(30 sn)* | **Slayt 4:** Tek Haneden İstanbul'a Ölçeklenebilir COP31 Etkisi | **Muhammed** | Ö4 Etki & Uygulanabilirlik (%20 — 1. eşitlik bozucu) |
| **2:40 – 3:00** *(20 sn)* | **Slayt 5:** Sorumlu YZ, KVKK, Takım Nexus 2 ve Canlı QR Kod | **Efe** | Ö7 Sorumlu YZ (%5) + Ö6 Sunum (%10) |

---

## SLAYT 1 — Problem, 2026 Kademe Uçurumu ve COP31 Bağlantısı (Muhammed · 0:00–0:35)
- **Ekranda:**
  - Takım Nexus 2 · Nişantaşı Nuri Akın Anadolu Lisesi · TA-1 Temiz Enerji Dönüşümü
  - Başlık: **EkoFatura: Elektrik, Doğalgaz ve Suyu Anlık Yöneten İklim ve Aile Bütçesi Radarı**
  - **İGDAŞ Doğalgaz Uçurumu (+2.535 TL):** Aralık sınırı 259,35 metreküp sadece +7 metreküp aşılırsa (258 → 265), tüm fatura üst tarifeden (26,33 TL) hesaplanır.
  - **EPDK Elektrik ve Akşam Puantı (2,15 kat):** 240 kWh üstü %50 zamlı; akşam 17.00–22.00 puantı (7,00 TL), gecenin (3,26 TL) iki katından pahalıdır.
  - **İSKİ Su Kademesi (+%52):** 15 metreküp üstünde birim su fiyatı 64,26 TL'den 97,91 TL'ye çıkar.
  - **COP31 Antalya Ne İstiyor?** 2035'te enerjide temiz elektriği %35'e çıkarmayı (*35x35 Elektrifikasyon*) ve bunu dar gelirli aileleri ezmeden (*Adil Geçiş*) başarmayı.
- **Konuşma (Muhammed):**
  > "Merhaba değerli jüri, Nişantaşı Nuri Akın Anadolu Lisesi'nden Takım Nexus 2 olarak karşınızdayız. Bugün aileler elektrik, doğalgaz ve su kademelerini aştığını ancak ay sonunda fatura kesilince fark ediyor. Aralık 2026 İGDAŞ tarifesinde 259,35 metreküp sınırını sadece 7 metreküp aşmak tüm faturayı üst kademeye çıkarıp tek seferde 2.535 TL ek yük yaratıyor. Elektrikte akşam puantı gecenin iki katından pahalı; suda 15 metreküp üstü yüzde 52 zamlı. COP31 Antalya'nın 35x35 temiz elektrifikasyon ve adil geçiş hedeflerini doğrudan aile bütçesiyle birleştiren **EkoFatura**'yı geliştirdik."

---

## SLAYT 2 — COP31 Açık Veri Bulguları ve 3 Katmanlı Veri Çekme Sistemi (Efe · 0:35–1:10)
- **Ekranda (Sol — Sadeleştirilmiş 3 Gerçek Bulgu, 61.370 Satır Veri):**
  1. **Öğle En Ucuz, Akşam +%55 Pahalı (EPİAŞ 52.584 saat):** 12.00'da güneş enerjisi toptan elektriği 1.731 TL/MWh'ye düşürürken 20.00'da 2.681 TL/MWh'ye sıçrıyor.
  2. **Verinin Düzeltiği Karbon Gerçeği:** Başta en kirli saatin 20.00 olduğunu sanmıştık; gerçek yakıt verisi 20.00'da barajlı hidro devreye girdiği için en kirli saatin kömür ağırlıklı sabah **06.00 (486 gCO₂/kWh)** olduğunu kanıtladı.
  3. **Türkiye'nin Temiz Yükselişi (OWID 26 yıl + İstanbul ERA5 8.760 saat):** Güneş payı 4 yılda 2,6 kat (%4,05 → %10,53) büyüdü, yenilenebilir %43,3'e çıktı; İstanbul kış ısıtma zirvesi tam İGDAŞ kademe dönemiyle çakışıyor.
- **Ekranda (Sağ — Sistem Veriyi Nasıl Çekiyor?):**
  1. **Bugün Gerçek Kullanım (0 TL · Sensörsüz):** Evdeki sayaçtan ilk ve güncel endeks girilir; motor gerçek 2026 EPDK/İGDAŞ/İSKİ tarifeleriyle ay sonu faturasını hesaplar.
  2. **Canlı Anlık Akış Modu (Örnek / Sentetik Akıllı Sayaç):** Elektrik (W/kWh), doğalgaz (Sm³) ve su (L/m³) için ayrı ayrı canlı TL akışı gösterir; açıkça *"Örnek/Sentetik"* etiketlidir.
  3. **Yarın Tam Entegrasyon:** Gönüllü e-Devlet OAuth2 (BEDAŞ · İGDAŞ · İSKİ), fatura QR okutma ve Matter akıllı priz otomasyonuna hazır mimari.
- **Konuşma (Efe):**
  > "Sistemimizi 61.370 satır gerçek açık veriyle kurduk: 52.584 saatlik EPİAŞ verisi, 26 yıllık OWID dönüşüm verisi ve 8.760 saatlik İstanbul iklim verisi. Veriden üç net gerçek çıkardık: öğle 12.00 güneşle en ucuzken akşam 20.00 yüzde 55 pahalı; en kirli saat ise akşam değil kömür ağırlıklı sabah 06.00; ayrıca Türkiye'de güneş payı 4 yılda 2,6 kat büyüdü. Peki uygulamamız evden veriyi nasıl alıyor? Üç şeffaf katmanla: bugün hiçbir sensör gerektirmeden kullanıcı kendi sayaç endeksini girebiliyor; anlık canlı akış modumuz açıkça 'örnek/sentetik' etiketiyle elektrik, doğalgaz ve suyun saniye saniye TL akışını simüle ediyor; yarın da gönüllü e-Devlet ve fatura QR bağlantısına doğrudan hazır."

---

## SLAYT 3 — Uygulamamız EkoFatura: 6 Canlı Özellik ve 45 Saniyelik Demo (Devrim · 1:10–2:10)
- **Ekranda (6 Uygulama Özelliği):**
  1. **Canlı Fatura Toplamı + Ayrı Elektrik / Doğalgaz / Su Anlık Verileri:** Toplam TL yanında elektrik (TL/kWh/W), doğalgaz (TL/Sm³) ve su (TL/m³/L) ayrı canlı akar.
  2. **Soft e-Devlet Demo & Sensörsüz Sayaç Okuyucu:** Gerçek T.C. istemeden 30 günlük tahmin çıkarır.
  3. **Tersine Bütçe Çözücü:** Maksimum TL limitini gir → harcayabileceğin en fazla kWh, Sm³, m³ ve günlük TL kotan çıksın.
  4. **Tek Tıkla Canlı Kademe Radarı:** Renk karıştıran TL baloncukları, 3'lü kademe çubuğu, kırmızı/yeşil uyarılar ve tek tıkla **-2.552 TL kurtar + Geri Al**.
  5. **Yeşil Saat & Cihaz Enerji Sınıfı (A+++–D):** Cihaz sınıfı ve haftada kaç kez çalıştığı seçilir → geceye kaydırma + kombi/duş **+10.211 TL/yıl**, A+++ ek **+4.838 TL/yıl**.
  6. **Detaylı Karbon Ayak İzi:** Kaynak kırılımı, araç kilometresi ve ağaç eşdeğeri — 9/9 testli motor, 3 sürüm (v1/v2/v3).
- **Canlı Demo Akışı (Devrim · 45 sn):**
  1. Soft e-Devlet'ten Yılmaz Ailesi (Demo) girişi (KVKK vurgusu).
  2. Üstteki **Anlık Fatura ve Sayaç Akışı** panelinde **"Canlı Akışı Başlat"** tıklanır → toplam TL ile birlikte elektrik, doğalgaz ve suyun ayrı ayrı saniye saniye aktığı gösterilir.
  3. Doğalgaz `265 Sm³`'e çekilir → kırmızı İGDAŞ uçurum alarmı yanar → **"257 Sm³'e Çek"** tek tıkla faturayı **-2.552 TL** düşürür + altta **"Geri Al"** çıkar.
  4. Kayan menüden **Yeşil Saat** sekmesine geçilip A+++ sınıfı ve **"Gece Saatine Kaydır"** gösterilir.

---

## SLAYT 4 — İstanbul Ölçeğinde COP31 Etkisi ve Yayılım (Muhammed · 2:10–2:40)
- **Ekranda:**
  - Tek 4 kişilik ailede %15 tasarruf = **11.378 TL/yıl** + **1.081 kg CO₂e/yıl**.
  - İstanbul'un yalnızca **%5'i (250.000 hane)** katılırsa yıllık: **270.175 ton CO₂e (~12,3 milyon ağaç)**, **119.250 MWh elektrik**, **110,25M Sm³ doğalgaz**, **6,75M m³ su**.
  - 3 Fazlı Yayılım: **Faz 1 (Bugün, 0 TL)** Nişantaşı Nuri Akın AL velileri & apartmanlar → **Faz 2 (6 ay)** İBB/İSKİ/İGDAŞ fatura QR & gönüllü e-Devlet → **Faz 3 (12+ ay)** akıllı priz & canlı EPİAŞ otomasyonu.
- **Konuşma (Muhammed):**
  > "Dört kişilik tek bir hanede yüzde 15 tasarruf yılda 11.378 TL ve 1 tonun üzerinde karbondioksit kurtarıyor. Bu alışkanlık İstanbul hanelerinin yalnızca yüzde 5'ine, yani 250 bin haneye yayıldığında yılda 270 bin ton karbondioksit önleniyor — bu 12,3 milyon ağacın yıllık emilimine eşdeğer. Üstelik sıfır donanım maliyetiyle bugün okulumuzun veli topluluğundan başlayıp belediye QR entegrasyonuyla tüm şehre yayılabilir."

---

## SLAYT 5 — Sorumlu YZ, Takım Nexus 2 ve Canlı Uygulama QR Kodu (Efe · 2:40–3:00)
- **Ekranda:**
  - **KVKK & Veri Dürüstlüğü:** Gerçek T.C., şifre, soyadı, telefon yok; sentetik akış etiketli, 61.370 satır veri gerçek.
  - **Tam Şeffaflık:** 18 istemlik Prompt Book, YZ Kullanım Beyanı, 9/9 test, `v0.1`–`v1.2` arası 12 GitHub sürümü, MIT lisansı.
  - **Büyük Taranabilir QR Kod (`docs/qr_ekofatura.svg`):** `zranex.github.io/ekofatura-cop31` — jüri anında telefonundan açıp test edebilir!
  - **Takım Nexus 2 · Nişantaşı Nuri Akın Anadolu Lisesi · Muhammed, Efe, Devrim** — *"Bütçeni koru, gezegeni soğut."*
- **Konuşma (Efe):**
  > "Son olarak tüm sürecimizi kılavuza tam uyumlu yürüttük: sıfır gerçek kişisel veri, açıkça etiketlenmiş sentetik akış, 18 istemlik Prompt Book, 9 otomatik test ve GitHub'da v0.1'den v1.2'ye 12 sürüm etiketi. Sağdaki QR kodu telefonunuzla taratarak EkoFatura'yı şu an canlı deneyebilirsiniz. Takım Nexus 2 olarak dinlediğiniz için teşekkür eder, sorularınızı bekleriz!"
