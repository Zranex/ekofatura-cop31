# EkoFatura — 5 Slaytlık Jüri Sunum Metni, Planı ve Konuşma Senaryosu

> **Yarışma Formatı:** En fazla **5 slayt PDF** · **3 dakika sunum** + **2 dakika jüri soru-cevap** · **Tüm takım üyeleri söz alır.**
> **Kategori:** COP31 Antalya Eylem Gündemi — **TA-1: Temiz Enerji Dönüşümü**
> **PDF Dışa Aktarma:** [`docs/sunum_5_slayt.html`](sunum_5_slayt.html) dosyasını Chrome/Edge'de açıp **`Ctrl + P` → Yatay (Landscape) → Arka Plan Grafikleri Açık → PDF Olarak Kaydet** ile 10 saniyede 5 sayfalık baskıya hazır PDF alabilirsiniz.

---

## 3 Dakikalık Zaman & Rol Paylaşımı Planı

| Süre | Slayt / Bölüm | Konuşmacı | Odak ve Jüri Kriteri |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:35** *(35 sn)* | **Slayt 1:** Problem & Kademe Uçurumu | **Üye 1** *(Problem & Ürün)* | Ö1 Problem & COP31 TA-1 uyumu (%15) |
| **0:35 – 1:10** *(35 sn)* | **Slayt 2:** Gerçek Açık Veri Analizi | **Üye 2** *(Veri & Analiz)* | Ö2 Veri Analizi & Bulgular (%20) |
| **1:10 – 2:10** *(60 sn)* | **Slayt 3 + Canlı Demo (45 sn):** EkoFatura Prototipi | **Üye 3** *(Yazılım & Demo)* | Ö3 Çalışan Prototip (%20) + Ö5 Yaratıcılık (%10) |
| **2:10 – 2:40** *(30 sn)* | **Slayt 4:** İstanbul Ölçeğinde COP31 İklim Etkisi | **Üye 1** *(Etki & Yayılım)* | Ö4 Etki & Uygulanabilirlik (%20 — *1. eşitlik bozucu!*) |
| **2:40 – 3:00** *(20 sn)* | **Slayt 5:** Sorumlu YZ, KVKK & Gelecek Yol Haritası | **Üye 2** *(Kapanış)* | Ö7 Sorumlu YZ (%5) + Ö6 Sunum Kalitesi (%10) |

---

## SLAYT 1 — Problem: Faturayı Ay Sonunda Değil, Harcarken Görmek

### Ekranda Yer Alacak Metin
- **Üst Etiket:** `COP31 ANTALYA · TA-1 TEMİZ ENERJİ DÖNÜŞÜMÜ`
- **Başlık:** **EkoFatura:** Aile Bütçesini ve İklimi Koruyan Akıllı Enerji & Su Radarı
- **Alt Başlık:** *İnsanlar kademe sınırını aştığını ancak ay sonu faturası geldiğinde öğreniyor.*
- **3 Çarpıcı Gerçek (2026 Resmî Tarifeleri):**
  1. **İGDAŞ Doğalgaz Uçurumu:** Aralık ayında **259,35 Sm³** sınırı sadece **+7 Sm³** aşılırsa (258 → 265 Sm³), tüm fatura `17,22` yerine `26,33 TL/Sm³`'ten hesaplanır → **+2.535 TL tek seferde ek fatura!**
  2. **EPDK Elektrik Kademesi & Puant:** `240 kWh` üstü **+%50 zamlı** (`3,24 → 4,86 TL`). 3 zamanlı tarifede akşam **17:00–22:00 puantı `7,00 TL/kWh`** (gece `3,26 TL`'nin **2,15 katı**).
  3. **İSKİ Su Kademesi:** `15 m³` üstü **+%52 zamlı** (`64,26 → 97,91 TL/m³`).
- **Kapanış Vurgusu:** Tek başına iklim çağrısı davranış değiştirmez; **anlık TL bütçe koruması** ile **CO₂ azaltımını** birleştiren araç gerekir.

### Konuşma Metni — Üye 1 *(0:00 – 0:35)*
> "Merhaba değerli jüri. Bugün Türkiye'de milyonlarca hane elektrik, doğalgaz ve su tüketimini ancak ay sonunda fatura kesildiğinde görüyor. Oysa 2026 resmî tarifelerinde kritik bir tuzak var: İstanbul'da Aralık ayında doğalgazda **259,35 metreküp** sınırını sadece **7 metreküp** aşarsanız, yalnızca aşan kısım değil **tüm faturanız** üst kademeden hesaplanıyor ve tek seferde **2.535 TL** fazla ödüyorsunuz. Elektrikte 240 kWh üstü %50, İSKİ suda 15 m³ üstü %52 zamlı. **EkoFatura**, hanelerin bu sürprizi ay bitmeden görüp hem aile bütçesini hem de COP31 temiz enerji hedeflerini aynı ekranda korumasını sağlıyor."

---

## SLAYT 2 — Gerçek Veri Analizi: 52.584 Saatlik EPİAŞ + OWID + İstanbul ERA5

### Ekranda Yer Alacak Metin
- **Başlık:** Tahmine Değil, **61.370 Satır Gerçek Açık Veriye** Dayalı Karar Motoru
- **3 Veri Kaynağı Kartı:**
  - **EPİAŞ / Kaggle (`CC BY-SA 4.0`):** `52.584` saatlik Türkiye tüketim, yakıt miksi ve PTF fiyatı (2018–2023)
  - **OWID / Ember (`CC BY 4.0`):** `26` yıllık Türkiye enerji dönüşümü (2000–2025)
  - **Open-Meteo ERA5 (`CC BY 4.0`):** `8.760` saatlik İstanbul sıcaklık, ısıtma yükü (HDD) ve güneş radyasyonu
- **Veriden Çıkan 3 Kritik Bulgu:**
  1. **En Ucuz vs. En Pahalı Saat (EPİAŞ 2023):** Öğle güneşi **12:00** en ucuz toptan fiyat (**1.731 TL/MWh**); akşam **20:00 puantı 2.681 TL/MWh (+%54,9)**!
  2. **Şaşırtıcı Karbon Bulgusu:** Başta 20:00'ın en kirli saat olduğunu varsaymıştık; gerçek veri 20:00'da barajlı hidroelektrik devreye girdiği için en kirli saatin baz yük linyit/kömür ağırlıklı **06:00 (486 gCO₂/kWh)** olduğunu kanıtladı.
  3. **Güneş Patlaması (OWID 2021–2025):** Türkiye'de güneşin üretim payı 4 yılda **%4,05'ten %10,53'e** (+2,6 kat), toplam yenilenebilir payı **%43,26'ya** çıktı.
- **Görsel:** EPİAŞ 24 saatlik PTF & EPDK tarife nabzı + OWID yenilenebilir yükseliş mini grafiği.

### Konuşma Metni — Üye 2 *(0:35 – 1:10)*
> "Çözümümüzü varsayımlara değil, doğrudan indirdiğimiz ve Python'da analiz ettiğimiz üç resmî açık veri setine dayandırdık. Kaggle'daki **52.584 saatlik EPİAŞ** Türkiye verisinde öğle 12:00 güneş üretimiyle en ucuz saatken (**1.731 TL/MWh**), akşam 20:00 puantında toptan fiyat **%55 sıçrayarak 2.681 TL/MWh'ye** çıkıyor. İlginç bir bulgumuz da oldu: Başta akşam 20:00'ın en kirli saat olduğunu sanıyorduk; ancak gerçek yakıt verisi 20:00'da barajlı hidroelektrik devreye girdiği için en kirli saatin **06:00 (486 gCO₂/kWh)** olduğunu gösterdi. OWID verisinde ise Türkiye'de güneş payının son 4 yılda **2,6 kat artarak %10,5'e** ulaştığını gördük. Bu veriler bize 'Yeşil Saat' algoritmamızı verdi."

---

## SLAYT 3 — Çözüm ve Canlı Demo: EkoFatura Nasıl Çalışır?

### Ekranda Yer Alacak Metin
- **Başlık:** 4 Çekirdek Modül · Sıfır Dış Bağımlılık · **8/8 Doğrulama Testi**
- **Modül Kartları:**
  1. **Soft e-Devlet Girişi *(KVKK Uyumlu Demo)* + Gerçek Sayaç Okuyucu:** Gerçek T.C. Kimlik No istemeden BEDAŞ/İGDAŞ/İSKİ abonelik akışını veya manuel ilk/güncel sayaç endeksini 30 günlük ay sonu tahminine çevirir.
  2. **Tersine Bütçe Çözücü *(Maksimum Kota)*:** *"Aylık en fazla 5.000 TL ödeyebilirim"* gir → kademeli tarifeyi tersine çözerek harcayabileceğin **maksimum kWh, Sm³, m³ ve günlük TL kotanı** çıkarır, İGDAŞ uçurumunu korur.
  3. **Kademe Radarı & Karbon Ayak İzi:** Birleşik renk karıştıran fatura dağılımı, soft kırmızı/yeşil uyarılar ve Doğalgaz/Elektrik/Su bazlı `kg CO₂e`, araç km ve ağaç karşılığı.
  4. **Yeşil Saat & Cihaz Enerji Sınıfı (`A+++` – `D`):** Çamaşır/bulaşık/kurutma/fırın cihazlarının enerji etiketini ve saatini seç → geceye kaydırma + kombi `-1°C` + duş `-2 dk` ile **yılda 10.211 TL**, `A+++` dönüşümüyle ek **4.838 TL/yıl** kazanç!

### Canlı Demo Koreografisi — Üye 3 *(1:10 – 2:10 — 15 sn slayt + 45 sn canlı tarayıcı)*
1. **0:00–0:10 (Giriş):** `http://127.0.0.1:8082` (veya `8081`) açılır → Soft e-Devlet ekranında **"Yılmaz Ailesi (Demo)"** seçilip **"e-Devlet ile Bağlan (Demo)"** tıklanır. *(Not: "KVKK gereği gerçek T.C. istenmez, kurgusal demo profilidir" vurgulanır.)*
2. **0:10–0:25 (Ev Özeti & Uçurum):** Doğalgaz sürgüsü `245 Sm³`'ten `265 Sm³`'e çekilir → Fatura anında sıçrar, **Kademe Radarı'nda kırmızı ünlemli İGDAŞ Uçurumu uyarısı** ve bütçe aşımı yanar. Ardından **"Tersine Bütçe"** açılıp limit girilerek *"en fazla kaç kWh/Sm³/m³ harcayabiliriz"* canlı gösterilir.
3. **0:25–0:40 (Yeşil Saat & A+++):** Üst menüden kayan animasyonla **"Yeşil Saat ve Cihazlar"** sekmesine geçilir → bir cihazın sınıfı `C`'den `A+++`'a değiştirilir, ardından **"Gece Saatine Kaydır"** tıklanır → yıllık **+10.211 TL** + **A+++ ek 4.838 TL** tasarruf ve önlenen CO₂ anlık güncellenir.
4. **0:40–0:45 (Geçiş):** *"Peki bu tek hanedeki davranış İstanbul'un sadece %5'ine yayılırsa ne olur?"* diyerek sözü Üye 1'e bırakır.

---

## SLAYT 4 — Ölçeklenebilir COP31 Etkisi: Tek Haneden İstanbul'a

### Ekranda Yer Alacak Metin
- **Başlık:** Ölçülebilir Etki: Bireysel Tasarruftan Şehir Ölçeğinde Karbonsuzlaşmaya
- **Sol Sütun — Tek 4 Kişilik Hanede `%15` Tasarruf (Doğrulanmış Motor Çıktısı):**
  - Aylık Fatura: `6.092 TL` → **`5.143 TL`** (**`-948 TL/ay`**)
  - Yıllık Bütçe Kazancı: **`11.378 TL / yıl`**
  - Yıllık Önlenen Karbon: **`1.081 kg CO₂e / yıl`**
- **Sağ Sütun — İstanbul Hanelerinin Yalnızca `%5`'i (`250.000 Hane`):**
  - **`270.175 ton CO₂e / yıl`** önlenen emisyon (**`~12,3 milyon` yetişkin ağaç** eşdeğeri!)
  - **`119.250 MWh / yıl`** elektrik tasarrufu (puant yük kırpma)
  - **`110,25 milyon Sm³ / yıl`** doğalgaz + **`6,75 milyon m³ / yıl`** su tasarrufu
- **Uygulanabilirlik Basamakları (Apartmandan Şehre):**
  - **Faz 1 (Hemen Bugün):** Sensörsüz, sıfır maliyetli sayaç endeksi girişi → apartman / okul topluluğu (25–500 hane).
  - **Faz 2 (6 Ay):** Belediye (İBB / İSKİ / İGDAŞ) ve dağıtım şirketleriyle gönüllü e-Devlet OAuth2 / fatura QR okuma entegrasyonu.
  - **Faz 3 (12+ Ay):** Akıllı priz (Matter/MQTT) + EPİAŞ canlı PTF API ile cihazları otomatik "Yeşil Saat"te başlatma.

### Konuşma Metni — Üye 1 *(2:10 – 2:40)*
> "EkoFatura'nın en güçlü yanı ölçülebilir ve kademeli ölçeklenebilir etkisi. Standart 4 kişilik bir ailede yalnızca %15'lik bilinçli tasarruf **yılda 11.378 TL** bütçe kazancı ve **1 tonun üzerinde CO₂ azaltımı** sağlıyor. Bu alışkanlık İstanbul'daki 5 milyon hanenin sadece **%5'ine — yani 250 bin haneye** yayıldığında **yılda 270 bin ton CO₂** önleniyor; bu **12,3 milyon ağacın** yıllık karbon emilimine eşdeğer. Üstelik bugün sıfır donanım maliyetiyle, yalnızca sayaç endeksiyle çalışabiliyor; yarın belediye ve e-Devlet entegrasyonuyla milyonlara ulaşabilir."

---

## SLAYT 5 — Sorumlu Yapay Zekâ, Şeffaflık ve Kapanış

### Ekranda Yer Alacak Metin
- **Başlık:** Şeffaf, KVKK Uyumlu ve Açık Kaynak Mühendislik
- **3 Güven Sütunu:**
  1. **Sorumlu YZ & Tam Sürüm İzlenebilirliği:** Her tasarım ve kod adımı GitHub deposunda ayrı **Git sürüm etiketi (`v0.1` – `v0.7`)** ve doğrulanmış **13 istemlik Prompt Book** + **YZ Kullanım Beyanı** ile kayıt altındadır.
  2. **KVKK & Veri Dürüstlüğü:** Gerçek T.C. Kimlik No, şifre veya kişisel veri **asla işlenmez**. Tüm demo profilleri açıkça *"Örnek/Sentetik"* etiketlidir; tarifeler (2026 EPDK/İGDAŞ/İSKİ) ve 61.370 satır iklim/enerji verisi %100 gerçektir.
  3. **Çevrimdışı & Sıfır Bağımlılık:** Saf Python 3 + yerel `Outfit` tipografi + çevrimdışı SVG grafikler + **8/8 otomatik birim testi** ile her bilgisayarda saniyeler içinde çalışır.
- **Alt Bant:** GitHub Deposu: `github.com/Zranex/ekofatura-cop31` · MIT Lisansı · *"Bütçeni koru, gezegeni soğut."*

### Konuşma Metni — Üye 2 *(2:40 – 3:00)*
> "Son olarak etik ve teknik şeffaflığa özellikle özen gösterdik. Gerçek hiçbir kişisel veri toplamadık, sentetik demo profilleriyle gerçek açık verileri net biçimde ayırdık. Geliştirme boyunca kullandığımız tüm yapay zekâ istemlerini doğrulama adımlarıyla birlikte GitHub'da sürüm etiketleri ve Prompt Book olarak belgeledik; hesap motorumuzu 8 birim testiyle doğruladık. **EkoFatura:** bütçeni koru, gezegeni soğut. Dinlediğiniz için teşekkürler, sorularınızı alabiliriz!"

---

## Olası Jüri Soruları ve Hazır Kısa Cevaplar *(2 Dakika Q&A)*

1. **"e-Devlet'ten gerçekten canlı sayaç verisi çekebiliyor musunuz?"**
   > *"Hayır, Türkiye'de dağıtım şirketlerinin bireysel abonelere açık canlı sayaç API'si henüz yok — bunu hem arayüzde hem README'de şeffafça belirttik. Giriş ekranı gelecekteki OAuth2 entegrasyonunun KVKK uyumlu prototipidir. Bugün ise hiçbir sensör olmadan kullanıcı kendi sayaç ilk/güncel endeksini girerek aynı gün 30 günlük tahmin ve kademe uyarısını gerçek 2026 tarifeleriyle alabiliyor."*
2. **"Neden sadece elektrik değil de doğalgaz ve suyu da eklediniz?"**
   > *"İstanbul'da kış aylarında hanehalkı karbon ayak izinin yaklaşık %75'i doğalgaz ısınmasından geliyor (ERA5 8.760 saat verimiz de bunu doğruladı). Sadece elektriği göstermek hem iklim etkisinin dörtte üçünü hem de İGDAŞ'taki 2.535 TL'lik kademe uçurumunu kaçırmak olurdu."*
3. **"Yapay zekânın yaptığı bir hatayı yakalayıp düzelttiğiniz somut bir örnek var mı?"**
   > *"Evet, iki somut örnek var: (1) Başta akşam 20:00'ın en kirli saat olduğunu varsaymıştık; 52.584 saatlik EPİAŞ CSV'sini yakıt bazında kontrol edince 20:00'da barajlı hidroelektrik devreye girdiği için en kirli saatin 06:00 (486 gCO₂/kWh) olduğunu gördük ve bulguyu düzelttik. (2) Tersine bütçe motorunda 259,35 Sm³ sınırının 259,4'e yuvarlanıp uçuruma düşme hatasını birim testimiz yakaladı ve `round(..., 2)` ile düzelttik."*
4. **"Tersine bütçe formülü nasıl çalışıyor?"**
   > *"Parçalı doğrusal (piecewise-linear) kademeli tarifeyi tersine çeviriyor. Özellikle İGDAŞ doğalgazda bütçe 2. kademe sınırına dayanırsa, tüm faturanın zamlı tarifeye geçmemesi için kullanıcıyı tam `259,35 Sm³` kademe eşiğinde koruyor."*
5. **"Projeniz neden 3 ayrı arayüz sürümü içeriyor?"**
   > *"Yarışma boyunca her kullanıcı geri bildirimini önceki çalışan sürümü bozmadan iteratif geliştirdik (`app/` v1 yedek, `app_glass/` v2 detaylı Bento, `app_simple/` v3 sade). Üçü de aynı test edilmiş `engine/fatura_motoru.py` çekirdeğini kullanıyor ve tüm evrim GitHub sürüm etiketlerinde izlenebiliyor."*
