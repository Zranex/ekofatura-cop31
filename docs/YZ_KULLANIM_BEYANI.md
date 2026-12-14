# Yapay Zekâ Kullanım Beyanı

**Etkinlik:** "İklim Verisinden Akıllı Çözümlere" Öğrenci Hackathonu (COP31 Antalya Eylem Gündemi)  
**Tarih:** 14 Aralık 2026  
**Tematik Alan:** TA-1 Temiz Enerji Dönüşümü

| Kullanılan YZ Aracı / Model | Kullanıldığı Aşama | Kullanım Amacı | Takım Doğrulama Yöntemi |
| :--- | :--- | :--- | :--- |
| Antigravity (Gemini) | Faz 1 — Problem Analizi | Kategori seçimi, problem cümlesi netleştirme, jüri ölçütlerine göre risk analizi | Şartname ve resmî MCP kılavuzu (`iklim-hackathon-mcp.mjs`) ile tek tek kontrol edildi. |
| Antigravity (Gemini) | Faz 1–2a — Veri Keşfi | Açık veri indirme betiği (`data/fetch_open_data.py`), 2026 tarife ve emisyon faktörü araştırması | İndirilen CSV çıktıları incelendi; EPDK, İSKİ, İGDAŞ ve ETKB kaynaklarıyla karşılaştırıldı. |
| Antigravity (Gemini) | Faz 2a–2b — Geliştirme | Python analiz grafikleri, hesap motoru ve Streamlit web arayüzü geliştirme | Tüm formüller (kademeli fatura, CO₂, bütçe limiti) elle örnek senaryolarla test edildi. |
| Antigravity (Gemini) | Faz 3 — Dokümantasyon | README, Veri Kaynakları Listesi ve sunum taslağı kontrolü | Kişisel veri, parola/API anahtarı olmadığı ve kodla tutarlılığı doğrulandı. |

## Akademik Dürüstlük Taahhüdü
- Açılış oturumundan önce yazılmış kod, tasarım veya sunum kullanılmamıştır.
- Yapay zekâ araçlarına hiçbir gerçek kişisel veri (ad-soyad, T.C. kimlik no, telefon, adres, fotoğraf, ses) girilmemiştir.
- Canlı akıllı sayaç gösteriminde kullanılan kurgusal tüketim akışı açıkça **"Örnek / Sentetik Veri"** olarak etiketlenmiştir.
- Üretilen tüm kod, grafik ve sayısal çıktılar takım üyelerince incelenmiş, test edilmiş ve anlaşılmıştır.
