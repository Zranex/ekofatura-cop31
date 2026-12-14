# EkoFatura — Final 5 Slaytlık Sunum Planı ve 3 Dakikalık Ezber Metni

**Takım Adı:** Nexus 2  
**Okul:** Nişantaşı Nuri Akın Anadolu Lisesi  
**Üyeler (Yalnızca İlk Adlar — KVKK Uyumlu):** Muhammed · Efe · Devrim  
**Canlı Uygulama & QR Kod:** https://zranex.github.io/ekofatura-cop31/ (`docs/qr_ekofatura.svg`)  
**5 Slaytlık PDF Dosyası (Yazdırılabilir):** https://zranex.github.io/ekofatura-cop31/sunum_5_slayt.html

---

## Slayt Sırası ve 3 Dakikalık Konuşma Paylaşımı

| Slayt | Konu | Konuşmacı | Süre |
| :---: | :--- | :--- | :---: |
| **1** | Sorun, Projemiz Nedir ve Hedef Kitlemiz | **Muhammed** | `0:00 – 0:30` *(30 sn)* |
| **2** | COP31 Antalya Eylem Gündemine Uyumu (TA-1) | **Muhammed** | `0:30 – 0:55` *(25 sn)* |
| **3** | Veriler Nasıl Kullanıldı ve Sistem Veriyi Nasıl Çekiyor? | **Devrim** | `0:55 – 1:30` *(35 sn)* |
| **4** | Projemizin İnsanlara ve Çevreye Katkısı | **Devrim** | `1:30 – 2:00` *(30 sn)* |
| **5** | Uygulamamızın Son Hâli + Canlı Demo (45 sn) + QR Kod | **Efe** | `2:00 – 3:00` *(60 sn)* |

---

## SLAYT 1 — Sorun, Projemiz ve Hedef Kitle (Muhammed · 0:00 – 0:30)
> "Merhaba değerli jüri, Nişantaşı Nuri Akın Anadolu Lisesi'nden **Takım Nexus 2** olarak karşınızdayız. Ben Muhammed, arkadaşlarım Devrim ve Efe.
>
> Bugün aileler elektrik, doğalgaz ve su kademelerini aştığını ancak ay sonunda fatura gelince öğreniyor. Örneğin Aralık ayında doğalgaz sınırı olan **259,35 metreküpü** sadece **7 metreküp** aşmak tüm faturayı üst tarifeye çekip tek seferde **2.535 TL** ek yük yaratıyor. Elektrikte akşam puantı gecenin iki katından pahalı, suda 15 metreküp üstü yüzde 52 zamlı.
>
> İşte **EkoFatura**, üç faturayı anlık gösteren ve bütçe sınırına göre yöneten akıllı uygulamamızdır. Hedef kitlemiz; İstanbul'daki **aileler**, sabit bütçeli **öğrenci evleri** ve ortak tasarruf yapmak isteyen **okul ile apartman topluluklarıdır**."

---

## SLAYT 2 — COP31 Antalya Eylem Gündemine Uyumu (Muhammed · 0:30 – 0:55)
> "Projemiz COP31 Antalya Eylem Gündeminin dört temel başlığına doğrudan uyuyor:
> Birincisi **35x35 Elektrifikasyon**: ev cihazlarını akşam puantından çıkarıp temiz saatlere kaydırarak şebekeyi kilitlemeden temiz dönüşümü destekliyor.
> İkincisi **Adil Geçiş**: kademe uçurumlarından koruyarak iklim eylemini dar gelirli aileler için ekonomik kazanca dönüştürüyor.
> Üçüncüsü **2026 Şeffaflık Raporları**: her hanenin karbon ayak izini ölçülebilir kılıyor.
> Dördüncüsü **Şehirler ve Yerel Eylem**: tek haneden İstanbul ölçeğine yayılıyor. Şimdi verilerimizi nasıl kullandığımızı Devrim anlatacak."

---

## SLAYT 3 — Veriler Nasıl Kullanıldı ve Sistem Veriyi Nasıl Çekiyor? (Devrim · 0:55 – 1:30)
> "Teşekkürler Muhammed. **61.370 satır gerçek açık veriyle** çalıştık: 52.584 saatlik EPİAŞ Türkiye elektrik verisi, 26 yıllık OWID dönüşüm verisi, 8.760 saatlik İstanbul iklim verisi ve 2026 resmî tarifeleri.
>
> Veriden üç net sonuç çıkardık: Öğle **12.00** güneşle en ucuz saatken akşam **20.00** yüzde 55 pahalı; en kirli saat ise 20.00 değil, kömür ağırlıklı sabah **06.00**; Türkiye'de güneş payı 4 yılda **2,6 kat** büyüdü.
>
> Peki sistemimiz güncel veriyi nasıl çekiyor? Kullanıcıyı evdeki elektrik, su veya doğalgaz saatlerini okumakla uğraştırmıyoruz. Hedef mimarimiz veriyi gönüllü **e-Devlet OAuth2** izniyle doğrudan **BEDAŞ, İGDAŞ ve İSKİ** kurum sistemlerinden (ve uzaktan okuma **OSOS** servislerinden) otomatik çeker. Hackathon ortamında KVKK gereği gerçek T.C. ve kurum şifresi toplamak yasak olduğu için bu canlı kurum akışı prototipimizde açıkça **'Örnek / Sentetik Kurum API'** etiketiyle çalışıyor; kurum protokolü sağlandığında tek bir API uç noktasıyla doğrudan canlıya geçiyor."

---

## SLAYT 4 — Projemizin İnsanlara ve Çevreye Katkısı (Devrim · 1:30 – 2:00)
> "Bu sistem hem insanlara hem çevreye somut katkı sağlıyor. **İnsanlar için:** Dört kişilik bir ailede yüzde 15 tasarruf yılda **11.378 TL** bütçe kazancı, kademe uçurumundan korunma tek hamlede **2.552 TL**, cihazları geceye kaydırma ve A+++ verimlilikle yılda **15.000 TL'ye kadar** ek kazanç demek.
>
> **Çevre için:** İstanbul hanelerinin yalnızca **yüzde 5'i — 250 bin hane** katıldığında yılda **270 bin ton karbondioksit** önleniyor; bu **12,3 milyon ağacın** yıllık emilimine eşdeğer. Ayrıca yılda **119 bin megavatsaat elektrik** ve **6,75 milyon metreküp su** kurtarılıyor. Uygulamamızın son hâlini Efe canlı gösterecek."

---

## SLAYT 5 — Uygulamanın Son Hâli, Canlı Demo (45 sn) ve QR Kod (Efe · 2:00 – 3:00)
*(Canlı tarayıcıda 45 saniye — 4 net tık):*
1. **`[TIKLA: Yılmaz Ailesi → e-Devlet ile Bağlan (Demo)]`** — *"Saat okumak yok; gönüllü e-Devlet/kurum bağlantısı akışını KVKK gereği gerçek T.C. almadan demo abonelikle gösteriyoruz."*
2. **`[TIKLA: Canlı Akışı Başlat]`** — *"En üstte doğrudan kurum bağlantısından akan anlık toplam faturamızı ve elektrik, doğalgaz, suyun ayrı ayrı canlı TL ile tüketim verilerini görüyoruz."*
3. **`[SÜRÜKLE: Doğalgaz 265 Sm³ → TIKLA: 257 Sm³'e Çek]`** — *"265 metreküpte kırmızı kademe alarmı yanıyor; tek tıkla 257 metreküpe çekince faturam anında 2.552 TL düşüyor, istersem geri alabiliyorum."*
4. **`[TIKLA: Yeşil Saat ve Cihazlar → A+++ seç → Gece Saatine Kaydır]`** — *"Cihazların enerji sınıfını seçip tek tıkla geceye kaydırarak yıllık tasarrufumuzu görüyoruz."*

*(Slayt 5'e geri dönüp 15 saniye kapanış):*
> "Tüm sürecimizi sıfır kişisel veri, 20 istemlik Prompt Book, 9'da 9 otomatik test ve GitHub'da **v0.1'den v1.4'e 14 sürümle** belgeledik. Sağdaki **QR kodu** telefonunuzla okutarak EkoFatura'nın son hâlini şu an canlı deneyebilirsiniz. **Bütçeni koru, gezegeni soğut.** Dinlediğiniz için teşekkürler!"

---

## Jüri Soru-Cevap Hazır Yanıtı: *"Kurumlar (e-Devlet / İGDAŞ / İSKİ / BEDAŞ) Size Canlı API Verir mi?"*
> *"EPİAŞ Şeffaflık Platformu API'si bugün zaten halka açık; 52.584 saatlik gerçek elektrik verimiz ve 2026 EPDK/İGDAŞ/İSKİ tarifelerimiz gerçek resmî kurum verisidir. Bireysel abonelik verisi için ise hem e-Devlet OAuth2 hem de dağıtım şirketlerinin uzaktan sayaç okuma (OSOS) ve dijital fatura servisleri kurumsal izin ve KVKK protokolü gerektirir. 5 saatlik hackathonda gerçek T.C. almak şartname ve KVKK gereği yasak olduğu için arayüzü aynı JSON veri şemasıyla çalışan 'Örnek / Sentetik Kurum API' katmanıyla kurduk; belediye veya dağıtım şirketi protokolü imzalandığında tek satırlık uç nokta (endpoint) değişikliğiyle gerçek veriye bağlanmaya hazır."*
