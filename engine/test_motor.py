"""EkoFatura hesap motoru doğrulama testleri (Şartname Madde 8.1 — tüm modüller)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine.fatura_motoru import (
    CIHAZ_KATALOGU,
    hesapla_cihazlar,
    hesapla_dogalgaz,
    hesapla_elektrik,
    hesapla_sayac_endeksi,
    hesapla_su,
    hesapla_tam_hane,
    hesapla_tersine_butce,
)


def test_elektrik_kademe():
    assert hesapla_elektrik(200)["tutar_tl"] == 648.0
    r2 = hesapla_elektrik(300)
    assert r2["tutar_tl"] == 1069.2
    assert r2["kademe_asim_riski"]


def test_dogalgaz_aralik_ucurumu():
    assert hesapla_dogalgaz(250, ay=12)["tutar_tl"] == 4305.0
    r2 = hesapla_dogalgaz(265, ay=12)
    assert r2["tutar_tl"] == 6977.45
    assert r2["kademe_ucurum_farki_tl"] > 2400.0


def test_su_iski_uc_kademe():
    assert abs(hesapla_su(10)["tutar_tl"] - 649.03) < 0.02
    assert abs(hesapla_su(20)["tutar_tl"] - 1468.0) < 0.05


def test_sayac_endeksi_projeksiyon():
    r = hesapla_sayac_endeksi(
        el_ilk=12400, el_son=12540,   # 140 kWh / 15 gün -> 280 kWh/ay
        dg_ilk=5000, dg_son=5120,     # 120 Sm3 / 15 gün -> 240 Sm3/ay
        su_ilk=300, su_son=308,       # 8 m3 / 15 gün -> 16 m3/ay
        gecen_gun=15, ay=12,
    )
    assert r["gerceklesen"]["elektrik_kwh"] == 140.0
    assert r["ay_sonu_tahmin"]["elektrik_kwh"] == 280.0
    assert r["ay_sonu_tahmin"]["dogalgaz_sm3"] == 240.0
    assert r["ay_sonu_tahmin"]["su_m3"] == 16.0


def test_tersine_butce_ve_ucurum_korumasi():
    # 4200 TL bütçe, 3 öğrenci -> kişi başı 1400 TL, günlük 140 TL
    r = hesapla_tersine_butce(4200, ay=12, kisi_sayisi=3)
    assert r["kisi_basi_tl"] == 1400.0
    assert r["gunluk_max_tl"] == 140.0
    # Tersine çözülen miktarlarla tekrar fatura hesaplandığında bütçeyi aşmamalı!
    check_tl = (
        hesapla_elektrik(r["elektrik"]["max_kwh"])["tutar_tl"]
        + hesapla_dogalgaz(r["dogalgaz"]["max_sm3"], ay=12)["tutar_tl"]
        + hesapla_su(r["su"]["max_m3"])["tutar_tl"]
    )
    assert abs(check_tl - 4200.0) < 15.0, f"Tersine çözüm tutarsız: {check_tl}"

    # Uçurum bölgesi testi: Doğalgaz bütçesi 5500 TL (4466 TL < 5500 < 6828 TL) -> sınırda kalmalı!
    r_cliff = hesapla_tersine_butce(9167, ay=12, dg_pay_pct=60, el_pay_pct=20, su_pay_pct=20)
    assert r_cliff["dogalgaz"]["max_sm3"] == 259.35


def test_cihaz_yesil_saat_kazanci():
    girdi = [{"id": c["id"], "adet": c["varsayilan_adet"], "dilim": c["varsayilan_dilim"]} for c in CIHAZ_KATALOGU]
    r = hesapla_cihazlar(girdi, kombi_derece_dusurme=1.0, mevcut_dogalgaz_sm3=265.0, dus_dakika_kisaltma=2.0, kisi_sayisi=4)
    assert r["elektrik_saat_kaydirma_kazanc_tl"] > 200.0
    assert r["kombi"]["kazanc_tl"] > 2000.0  # 265 -> 247.8 Sm3 kademe uçurumundan kurtarır!
    assert r["dus"]["kazanc_m3"] == 2.0


def test_cihaz_enerji_sinifi():
    r_appp = hesapla_cihazlar([{"id": "camasir", "adet": 4, "dilim": "puant", "sinif": "A+++"}])
    r_ap = hesapla_cihazlar([{"id": "camasir", "adet": 4, "dilim": "puant", "sinif": "A+"}])
    r_d = hesapla_cihazlar([{"id": "camasir", "adet": 4, "dilim": "puant", "sinif": "D"}])
    kwh_appp = r_appp["cihazlar"][0]["aylik_kwh"]
    kwh_ap = r_ap["cihazlar"][0]["aylik_kwh"]
    kwh_d = r_d["cihazlar"][0]["aylik_kwh"]
    assert kwh_appp < kwh_ap < kwh_d, f"Sıralama hatalı: {kwh_appp}, {kwh_ap}, {kwh_d}"
    assert r_d["verimlilik_yukseltme"]["aylik_kazanc_tl"] > r_ap["verimlilik_yukseltme"]["aylik_kazanc_tl"]
    assert r_appp["verimlilik_yukseltme"]["aylik_kazanc_tl"] == 0.0


def test_tam_hane_kisi_basi():
    sonuc = hesapla_tam_hane(275, 248, 16, 6500, ay=12, ayin_gunu=14, kisi_sayisi=4)
    assert abs(sonuc["ozet"]["kisi_basi_tl"] - sonuc["ozet"]["toplam_tl"] / 4) < 0.05
    assert sonuc["istanbul_etki"]["katilim_hane"] == 250000


def test_aksiyonlu_kademe_radari():
    sonuc = hesapla_tam_hane(280, 265, 18, 6500, ay=12, ayin_gunu=14, kisi_sayisi=4)
    aks = {a["id"]: a for a in sonuc["aksiyonlu_oneriler"]}
    assert "dg_ucurum" in aks and aks["dg_ucurum"]["etki_tl"] > 2400
    assert aks["dg_ucurum"]["hedef"]["dogalgaz"] == 257
    assert "el_kademe" in aks and aks["el_kademe"]["hedef"]["elektrik"] == 235
    assert "su_kademe" in aks and aks["su_kademe"]["hedef"]["su"] <= 16
    assert "butce_asimi" in aks and "yesil_saat" in aks


if __name__ == "__main__":
    test_elektrik_kademe()
    test_dogalgaz_aralik_ucurumu()
    test_su_iski_uc_kademe()
    test_sayac_endeksi_projeksiyon()
    test_tersine_butce_ve_ucurum_korumasi()
    test_cihaz_yesil_saat_kazanci()
    test_cihaz_enerji_sinifi()
    test_tam_hane_kisi_basi()
    test_aksiyonlu_kademe_radari()
    print("TÜM DOĞRULAMA TESTLERİ BAŞARIYLA GEÇTİ (9/9).")
