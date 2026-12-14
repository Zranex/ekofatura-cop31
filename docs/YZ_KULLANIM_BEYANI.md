# Yapay Zekâ Kullanım Beyanı

**Etkinlik:** "İklim Verisinden Akıllı Çözümlere" Öğrenci Hackathonu (COP31 Antalya Eylem Gündemi)  
**Tarih:** 14 Aralık 2026  
**Tematik Alan:** TA-1 Temiz Enerji Dönüşümü

| Kullanılan YZ Aracı / Model | Kullanıldığı Aşama | Kullanım Amacı | Takım Doğrulama Yöntemi |
| :--- | :--- | :--- | :--- |
| Antigravity (Gemini) | Faz 1 — Problem Analizi | Kategori seçimi, problem cümlesi netleştirme, jüri ölçütlerine göre risk analizi | Şartname ve resmî MCP kılavuzu (`iklim-hackathon-mcp.mjs`) ile tek tek kontrol edildi. |
| Antigravity (Gemini) | Faz 1–2a — Veri Keşfi | Açık veri indirme betiği (`data/fetch_open_data.py`), 2026 tarife ve emisyon faktörü araştırması | İndirilen CSV çıktıları incelendi; EPDK, İSKİ, İGDAŞ ve ETKB kaynaklarıyla karşılaştırıldı. |
| Antigravity (Gemini) | Faz 2a–2b — Geliştirme | Python analiz betikleri (`iklim_enerji_analiz.py`), 2026 tarife/tersine bütçe/cihaz hesap motoru (`fatura_motoru.py`) ve sıfır bağımlılıklı Liquid Glass web arayüzleri (`app/`, `app_glass/`, `app_simple/`) | Tüm formüller `engine/test_motor.py` (9/9 otomatik birim testi), `node --check` ve canlı HTTP/API testleriyle doğrulandı. |
| Antigravity (Gemini) | Faz 3 — Dokümantasyon | README, Prompt Book (16 istem + Git sürüm etiketleri), Veri Kaynakları Listesi ve 5 slaytlık sunum metin planı | Kişisel veri, parola/API anahtarı olmadığı ve her sayının gerçek veri/motor çıktısıyla tutarlı olduğu doğrulandı. |

## Akademik Dürüstlük Taahhüdü
- Açılış oturumundan önce yazılmış kod, tasarım veya sunum kullanılmamıştır.
- Yapay zekâ araçlarına hiçbir gerçek kişisel veri (ad-soyad, T.C. kimlik no, telefon, adres, fotoğraf, ses) girilmemiştir.
- Canlı akıllı sayaç gösteriminde kullanılan kurgusal tüketim akışı açıkça **"Örnek / Sentetik Veri"** olarak etiketlenmiştir.
- Üretilen tüm kod, grafik ve sayısal çıktılar takım üyelerince incelenmiş, test edilmiş ve anlaşılmıştır.
