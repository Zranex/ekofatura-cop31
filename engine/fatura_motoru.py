"""
EkoFatura — 2026 Kademeli Fatura, Sayaç Endeksi, Tersine Bütçe, Cihaz/Yeşil Saat ve Karbon Motoru
Resmî 2026 EPDK (elektrik), İSKİ (su), İGDAŞ (doğalgaz) kademeli tarifeleri ve
ETKB/EVÇED (2024) emisyon faktörlerini kullanır.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARIFE_PATH = ROOT / "data" / "tarifeler_2026.json"
ANALIZ_PATH = ROOT / "data" / "analiz_ozeti.json"

# Türkiye / AB Enerji Etiketi Verimlilik Sınıfları (A+ = 1.00 referans bazına göre tüketim çarpanı)
ENERJI_SINIFLARI = {
    "A+++": {"carpan": 0.72, "etiket": "A+++ (-%28)"},
    "A++":  {"carpan": 0.85, "etiket": "A++ (-%15)"},
    "A+":   {"carpan": 1.00, "etiket": "A+ (Baz)"},
    "A":    {"carpan": 1.15, "etiket": "A (+%15)"},
    "B":    {"carpan": 1.32, "etiket": "B (+%32)"},
    "C":    {"carpan": 1.50, "etiket": "C (+%50)"},
    "D":    {"carpan": 1.70, "etiket": "D (+%70)"},
}

# Türkiye standart ev cihazları ortalama enerji tüketimi (A+ bazında kWh / kullanım veya saat)
CIHAZ_KATALOGU = [
    {"id": "camasir",  "ad": "Çamaşır Makinesi",  "birim": "program/hafta", "kwh_birim": 1.15, "varsayilan_adet": 4,  "varsayilan_dilim": "puant",  "varsayilan_sinif": "A+"},
    {"id": "bulasik",  "ad": "Bulaşık Makinesi",  "birim": "program/hafta", "kwh_birim": 1.25, "varsayilan_adet": 5,  "varsayilan_dilim": "puant",  "varsayilan_sinif": "A+"},
    {"id": "kurutma",  "ad": "Kurutma Makinesi",  "birim": "program/hafta", "kwh_birim": 2.40, "varsayilan_adet": 2,  "varsayilan_dilim": "puant",  "varsayilan_sinif": "B"},
    {"id": "firin",    "ad": "Elektrikli Fırın",  "birim": "saat/hafta",    "kwh_birim": 1.80, "varsayilan_adet": 3,  "varsayilan_dilim": "puant",  "varsayilan_sinif": "A"},
    {"id": "klima",    "ad": "Klima / Isıtıcı",   "birim": "saat/hafta",    "kwh_birim": 1.30, "varsayilan_adet": 6,  "varsayilan_dilim": "gunduz", "varsayilan_sinif": "A+"},
    {"id": "supurge",  "ad": "Elektrikli Süpürge","birim": "kullanım/hafta","kwh_birim": 0.85, "varsayilan_adet": 3,  "varsayilan_dilim": "gunduz", "varsayilan_sinif": "B"},
    {"id": "tv_pc",    "ad": "TV + Bilgisayar",   "birim": "saat/hafta",    "kwh_birim": 0.25, "varsayilan_adet": 35, "varsayilan_dilim": "puant",  "varsayilan_sinif": "A+"},
]
SABIT_BAZ_YUK_KWH_AY = 95.0  # Buzdolabı + aydınlatma + modem + standby ortalama aylık yük


def yukle_tarifeler() -> dict:
    return json.loads(TARIFE_PATH.read_text(encoding="utf-8"))


def yukle_analiz() -> dict:
    return json.loads(ANALIZ_PATH.read_text(encoding="utf-8"))


def hesapla_elektrik(
    aylik_kwh: float,
    tarife_tipi: str = "tek_zamanli",
    puant_payi: float = 0.35,
    gunduz_payi: float = 0.45,
    gece_payi: float = 0.20,
    tarifeler: dict | None = None,
) -> dict:
    t = tarifeler or yukle_tarifeler()
    el = t["elektrik_epdk"]
    ef = t["emisyon_faktorleri"]["elektrik_dagitim_kg_co2e_kwh"]
    kwh = max(0.0, float(aylik_kwh))

    if tarife_tipi == "uc_zamanli":
        toplam_pay = max(puant_payi + gunduz_payi + gece_payi, 1e-6)
        p_p, g_p, n_p = puant_payi / toplam_pay, gunduz_payi / toplam_pay, gece_payi / toplam_pay
        tutar = (
            kwh * p_p * el["uc_zamanli"]["puant"]["tl_kwh"]
            + kwh * g_p * el["uc_zamanli"]["gunduz"]["tl_kwh"]
            + kwh * n_p * el["uc_zamanli"]["gece"]["tl_kwh"]
        )
        kademe_durum = "Üç Zamanlı Tarife (Gece 3,26 / Gündüz 4,92 / Puant 7,00 TL)"
        ust_kademeye_kalan = None
        kademe_asim_riski = p_p > 0.30
    else:
        sinir = el["tek_zamanli"]["aylik_kademe_siniri_kwh"]
        f1 = el["tek_zamanli"]["kademe_1_tl_kwh"]
        f2 = el["tek_zamanli"]["kademe_2_tl_kwh"]
        k1_kwh = min(kwh, sinir)
        k2_kwh = max(0.0, kwh - sinir)
        tutar = k1_kwh * f1 + k2_kwh * f2

        if k2_kwh > 0:
            kademe_durum = f"2. Kademe Aşıldı (+{k2_kwh:.0f} kWh yüksek tarife)"
            ust_kademeye_kalan = 0.0
            kademe_asim_riski = True
        else:
            kalan = sinir - kwh
            kademe_durum = f"1. Kademe (Üst kademeye {kalan:.0f} kWh kaldı)"
            ust_kademeye_kalan = round(kalan, 1)
            kademe_asim_riski = kalan <= 35.0

    kaydirilabilir_kwh = kwh * 0.30
    puant_vs_gece_kazanc_tl = kaydirilabilir_kwh * (
        el["uc_zamanli"]["puant"]["tl_kwh"] - el["uc_zamanli"]["gece"]["tl_kwh"]
    )

    return {
        "kwh": round(kwh, 1),
        "tutar_tl": round(tutar, 2),
        "co2_kg": round(kwh * ef, 2),
        "kademe_durum": kademe_durum,
        "ust_kademeye_kalan_kwh": ust_kademeye_kalan,
        "kademe_asim_riski": kademe_asim_riski,
        "puant_kaydirma_kazanc_tl": round(puant_vs_gece_kazanc_tl, 2),
        "ortalama_birim_tl": round(tutar / kwh, 2) if kwh > 0 else 0.0,
    }


def hesapla_dogalgaz(aylik_sm3: float, ay: int = 12, tarifeler: dict | None = None) -> dict:
    t = tarifeler or yukle_tarifeler()
    dg = t["dogalgaz_igdas"]
    ef = t["emisyon_faktorleri"]["dogalgaz_yanma_kg_co2e_sm3"]

    sm3 = max(0.0, float(aylik_sm3))
    sinir = float(dg["istanbul_aylik_sinir_sm3"].get(str(int(ay)), 259.35))
    f1, f2 = dg["kademe_1_tl_sm3"], dg["kademe_2_tl_sm3"]

    if sm3 > sinir:
        tutar = sm3 * f2
        ekstra_ceza_tl = tutar - (sm3 * f1)
        kademe_durum = f"2. Kademe Uçurumu! ({sinir:.0f} Sm³ aşıldı, +{ekstra_ceza_tl:.0f} TL ek yük)"
        kalan = 0.0
        risk = True
    else:
        tutar = sm3 * f1
        ekstra_ceza_tl = 0.0
        kalan = sinir - sm3
        kademe_durum = f"1. Kademe (Sınıra {kalan:.1f} Sm³ kaldı)"
        risk = kalan <= (sinir * 0.15)

    return {
        "sm3": round(sm3, 1),
        "ay_siniri_sm3": sinir,
        "tutar_tl": round(tutar, 2),
        "co2_kg": round(sm3 * ef, 2),
        "kademe_durum": kademe_durum,
        "sinira_kalan_sm3": round(kalan, 1),
        "kademe_asim_riski": risk,
        "kademe_ucurum_farki_tl": round(ekstra_ceza_tl, 2),
    }


def hesapla_su(aylik_m3: float, tarifeler: dict | None = None) -> dict:
    t = tarifeler or yukle_tarifeler()
    su = t["su_iski"]
    ef = t["emisyon_faktorleri"]["su_aritma_pompa_kg_co2e_m3"]
    m3 = max(0.0, float(aylik_m3))

    k1 = min(m3, 15.0)
    k2 = min(max(0.0, m3 - 15.0), 15.0)
    k3 = max(0.0, m3 - 30.0)
    ara_toplam = (
        k1 * su["kademeler"][0]["tl_m3"]
        + k2 * su["kademeler"][1]["tl_m3"]
        + k3 * su["kademeler"][2]["tl_m3"]
    )
    tutar = ara_toplam * (1.0 + su["kdv_orani"])

    if k3 > 0:
        kademe_durum = f"3. Kademe Aşıldı (+{k3:.1f} m³ en yüksek tarife)"
        kalan, risk = 0.0, True
    elif k2 > 0:
        kalan, risk = 30.0 - m3, True
        kademe_durum = f"2. Kademe (3. kademeye {kalan:.1f} m³ kaldı)"
    else:
        kalan = 15.0 - m3
        risk = kalan <= 3.0
        kademe_durum = f"1. Kademe (2. kademeye {kalan:.1f} m³ kaldı)"

    return {
        "m3": round(m3, 1),
        "tutar_tl": round(tutar, 2),
        "co2_kg": round(m3 * ef, 2),
        "kademe_durum": kademe_durum,
        "ust_kademeye_kalan_m3": round(kalan, 1),
        "kademe_asim_riski": risk,
    }


def hesapla_sayac_endeksi(
    el_ilk: float,
    el_son: float,
    dg_ilk: float,
    dg_son: float,
    su_ilk: float,
    su_son: float,
    gecen_gun: int = 14,
    ay: int = 12,
    tarife_tipi: str = "tek_zamanli",
) -> dict:
    """
    Evdeki gerçek sayaçların ilk ve güncel endekslerinden o ana kadarki tüketimi,
    anlık birikmiş tutarı ve 30 günlük ay sonu projeksiyonunu hesaplar.
    """
    t = yukle_tarifeler()
    gun = min(max(int(gecen_gun), 1), 30)
    carpan = 30.0 / gun

    el_simdi = max(0.0, float(el_son) - float(el_ilk))
    dg_simdi = max(0.0, float(dg_son) - float(dg_ilk))
    su_simdi = max(0.0, float(su_son) - float(su_ilk))

    el_aylik = round(el_simdi * carpan, 1)
    dg_aylik = round(dg_simdi * carpan, 1)
    su_aylik = round(su_simdi * carpan, 1)

    simdi_el = hesapla_elektrik(el_simdi, tarife_tipi=tarife_tipi, tarifeler=t)
    simdi_dg = hesapla_dogalgaz(dg_simdi, ay=ay, tarifeler=t)
    simdi_su = hesapla_su(su_simdi, tarifeler=t)

    proj_el = hesapla_elektrik(el_aylik, tarife_tipi=tarife_tipi, tarifeler=t)
    proj_dg = hesapla_dogalgaz(dg_aylik, ay=ay, tarifeler=t)
    proj_su = hesapla_su(su_aylik, tarifeler=t)

    return {
        "gecen_gun": gun,
        "kalan_gun": max(30 - gun, 0),
        "gerceklesen": {
            "elektrik_kwh": round(el_simdi, 1),
            "dogalgaz_sm3": round(dg_simdi, 1),
            "su_m3": round(su_simdi, 1),
            "toplam_tl": round(simdi_el["tutar_tl"] + simdi_dg["tutar_tl"] + simdi_su["tutar_tl"], 2),
            "toplam_co2_kg": round(simdi_el["co2_kg"] + simdi_dg["co2_kg"] + simdi_su["co2_kg"], 2),
        },
        "ay_sonu_tahmin": {
            "elektrik_kwh": el_aylik,
            "dogalgaz_sm3": dg_aylik,
            "su_m3": su_aylik,
            "elektrik_tl": proj_el["tutar_tl"],
            "dogalgaz_tl": proj_dg["tutar_tl"],
            "su_tl": proj_su["tutar_tl"],
            "toplam_tl": round(proj_el["tutar_tl"] + proj_dg["tutar_tl"] + proj_su["tutar_tl"], 2),
            "toplam_co2_kg": round(proj_el["co2_kg"] + proj_dg["co2_kg"] + proj_su["co2_kg"], 2),
            "dogalgaz_ucurum_riski": proj_dg["kademe_ucurum_farki_tl"] > 0,
        },
    }


def hesapla_tersine_butce(
    toplam_butce_tl: float,
    ay: int = 12,
    kisi_sayisi: int = 3,
    el_pay_pct: float = 22.0,
    dg_pay_pct: float = 60.0,
    su_pay_pct: float = 18.0,
) -> dict:
    """
    Tersine Bütçe Çözücü: Girilen maksimum aylık TL bütçesiyle 2026 kademeli tarifelerine göre
    harcanabilecek maksimum kWh elektrik, Sm³ doğalgaz, m³ su, günlük kota ve kişi başı bütçeyi hesaplar.
    """
    t = yukle_tarifeler()
    butce = max(300.0, float(toplam_butce_tl))
    kisi = max(1, int(kisi_sayisi))
    pay_top = max(el_pay_pct + dg_pay_pct + su_pay_pct, 1.0)
    b_el = butce * (el_pay_pct / pay_top)
    b_dg = butce * (dg_pay_pct / pay_top)
    b_su = butce * (su_pay_pct / pay_top)

    # 1) Elektrik tersine kademeli çözüm (Tek zamanlı)
    el_t = t["elektrik_epdk"]["tek_zamanli"]
    k1_max_tl = el_t["aylik_kademe_siniri_kwh"] * el_t["kademe_1_tl_kwh"]
    if b_el <= k1_max_tl:
        max_kwh = b_el / el_t["kademe_1_tl_kwh"]
        el_kademe = "1. Kademe içinde (Güvenli)"
    else:
        max_kwh = el_t["aylik_kademe_siniri_kwh"] + (b_el - k1_max_tl) / el_t["kademe_2_tl_kwh"]
        el_kademe = "2. Kademeye geçiyor (Tasarrufla 240 kWh altında tut)"

    # 2) Doğalgaz tersine kademeli çözüm (İGDAŞ uçurum süreksizliğini dikkate alır!)
    dg_t = t["dogalgaz_igdas"]
    sinir = float(dg_t["istanbul_aylik_sinir_sm3"].get(str(int(ay)), 259.35))
    f1, f2 = dg_t["kademe_1_tl_sm3"], dg_t["kademe_2_tl_sm3"]
    k1_tavan_tl = sinir * f1
    k2_taban_tl = sinir * f2
    if b_dg <= k1_tavan_tl:
        max_sm3 = b_dg / f1
        dg_kademe = "1. Kademe içinde (Güvenli)"
    elif b_dg < k2_taban_tl:
        # Uçurum bölgesi! Sınırı 1 Sm³ bile aşmak bütçeyi patlatır, bu yüzden güvenli üst limit = sınır!
        max_sm3 = sinir
        dg_kademe = f"KRİTİK: {sinir:.0f} Sm³ sınırında durmalısın (aşarsan fatura {k2_taban_tl:.0f} TL'ye fırlar!)"
    else:
        max_sm3 = b_dg / f2
        dg_kademe = "2. Kademe bölgesi (Mümkünse sınır altında kal)"

    # 3) Su tersine 3 kademeli çözüm (İSKİ %1 KDV dahil)
    su_t = t["su_iski"]
    kdv = 1.0 + su_t["kdv_orani"]
    p1 = su_t["kademeler"][0]["tl_m3"] * kdv
    p2 = su_t["kademeler"][1]["tl_m3"] * kdv
    p3 = su_t["kademeler"][2]["tl_m3"] * kdv
    t1_max = 15.0 * p1
    t2_max = t1_max + 15.0 * p2
    if b_su <= t1_max:
        max_m3 = b_su / p1
        su_kademe = "1. Kademe içinde (Güvenli)"
    elif b_su <= t2_max:
        max_m3 = 15.0 + (b_su - t1_max) / p2
        su_kademe = "2. Kademe (15 m³ altında tutmak %52 avantajlı)"
    else:
        max_m3 = 30.0 + (b_su - t2_max) / p3
        su_kademe = "3. Kademe (Yüksek su tüketimi)"

    ef = t["emisyon_faktorleri"]
    max_co2 = (
        max_kwh * ef["elektrik_dagitim_kg_co2e_kwh"]
        + max_sm3 * ef["dogalgaz_yanma_kg_co2e_sm3"]
        + max_m3 * ef["su_aritma_pompa_kg_co2e_m3"]
    )

    return {
        "toplam_butce_tl": round(butce, 2),
        "gunluk_max_tl": round(butce / 30.0, 2),
        "kisi_basi_tl": round(butce / kisi, 2),
        "kisi_sayisi": kisi,
        "elektrik": {"butce_tl": round(b_el, 2), "max_kwh": round(max_kwh, 1), "gunluk_max_kwh": round(max_kwh / 30.0, 2), "not": el_kademe},
        "dogalgaz": {"butce_tl": round(b_dg, 2), "max_sm3": round(max_sm3, 2), "gunluk_max_sm3": round(max_sm3 / 30.0, 2), "ay_siniri_sm3": sinir, "not": dg_kademe},
        "su":       {"butce_tl": round(b_su, 2), "max_m3": round(max_m3, 1),   "gunluk_max_litre": round((max_m3 * 1000.0) / 30.0, 0), "not": su_kademe},
        "max_co2_kg": round(max_co2, 1),
    }


def hesapla_cihazlar(
    cihaz_girdileri: list[dict],
    kombi_derece_dusurme: float = 1.0,
    mevcut_dogalgaz_sm3: float = 248.0,
    dus_dakika_kisaltma: float = 2.0,
    kisi_sayisi: int = 4,
    ay: int = 12,
) -> dict:
    """
    Ev cihazı bazlı tüketim ve Yeşil Saat (Puant → Gece/Güneş Saati) kaydırma kazancını hesaplar.
    Kombi 1°C düşürme ≈ %6,5 doğalgaz tasarrufu; duş 1 dk kısaltma ≈ kişi başı ayda ~0,25 m³ su tasarrufu.
    """
    t = yukle_tarifeler()
    u3 = t["elektrik_epdk"]["uc_zamanli"]
    fiyat_map = {
        "puant": u3["puant"]["tl_kwh"],
        "gunduz": u3["gunduz"]["tl_kwh"],
        "gece": u3["gece"]["tl_kwh"],
    }
    ef_el = t["emisyon_faktorleri"]["elektrik_dagitim_kg_co2e_kwh"]
    ef_dg = t["emisyon_faktorleri"]["dogalgaz_yanma_kg_co2e_sm3"]
    ef_su = t["emisyon_faktorleri"]["su_aritma_pompa_kg_co2e_m3"]

    katalog_map = {c["id"]: c for c in CIHAZ_KATALOGU}
    detay = []
    toplam_cihaz_kwh = 0.0
    mevcut_3z_tl = 0.0
    optimize_3z_tl = 0.0
    a3_kwh_toplam = 0.0
    a3_tl_toplam = 0.0
    puant_kwh = 0.0
    a3_carpan = ENERJI_SINIFLARI["A+++"]["carpan"]

    for item in cihaz_girdileri:
        cid = item.get("id")
        if cid not in katalog_map:
            continue
        meta = katalog_map[cid]
        haftalik = max(0.0, float(item.get("adet", meta["varsayilan_adet"])))
        dilim = item.get("dilim", meta["varsayilan_dilim"])
        if dilim not in fiyat_map:
            dilim = "gunduz"
        sinif = str(item.get("sinif", meta.get("varsayilan_sinif", "A+")))
        if sinif not in ENERJI_SINIFLARI:
            sinif = "A+"
        carpan = ENERJI_SINIFLARI[sinif]["carpan"]

        baz_aylik_kwh = haftalik * 4.33 * meta["kwh_birim"]
        aylik_kwh = baz_aylik_kwh * carpan
        a3_aylik_kwh = baz_aylik_kwh * a3_carpan

        mevcut_tl = aylik_kwh * fiyat_map[dilim]
        a3_tl = a3_aylik_kwh * fiyat_map[dilim]
        # TV/PC hariç puant veya pahalı saatteki kaydırılabilir cihazları geceye (3,26 TL) kaydır
        hedef_dilim = "gece" if cid in ("camasir", "bulasik", "kurutma", "firin") else dilim
        opt_tl = aylik_kwh * fiyat_map[hedef_dilim]

        toplam_cihaz_kwh += aylik_kwh
        a3_kwh_toplam += a3_aylik_kwh
        mevcut_3z_tl += mevcut_tl
        a3_tl_toplam += a3_tl
        optimize_3z_tl += opt_tl
        if dilim == "puant":
            puant_kwh += aylik_kwh

        detay.append({
            "id": cid,
            "ad": meta["ad"],
            "sinif": sinif,
            "carpan": carpan,
            "dilim": dilim,
            "hedef_dilim": hedef_dilim,
            "aylik_kwh": round(aylik_kwh, 1),
            "mevcut_tl": round(mevcut_tl, 2),
            "optimize_tl": round(opt_tl, 2),
            "kazanc_tl": round(mevcut_tl - opt_tl, 2),
            "verimlilik_fark_tl": round(max(0.0, mevcut_tl - a3_tl), 2),
            "co2_kg": round(aylik_kwh * ef_el, 1),
        })

    # Sabit baz yükü (buzdolabı, aydınlatma)
    baz_tl = SABIT_BAZ_YUK_KWH_AY * (0.20 * 7.00 + 0.45 * 4.92 + 0.35 * 3.26)
    toplam_kwh_ay = round(toplam_cihaz_kwh + SABIT_BAZ_YUK_KWH_AY, 1)
    el_kaydirma_kazanc_tl = round(mevcut_3z_tl - optimize_3z_tl, 2)
    verim_kazanc_kwh = round(max(0.0, toplam_cihaz_kwh - a3_kwh_toplam), 1)
    verim_kazanc_tl = round(max(0.0, mevcut_3z_tl - a3_tl_toplam), 2)
    verim_kazanc_co2 = round(verim_kazanc_kwh * ef_el, 1)

    # Kombi °C tasarrufu (1°C ≈ %6,5 tasarruf, en fazla 4°C)
    derece = max(0.0, min(float(kombi_derece_dusurme), 4.0))
    dg_eski = hesapla_dogalgaz(mevcut_dogalgaz_sm3, ay=ay, tarifeler=t)
    yeni_sm3 = max(0.0, mevcut_dogalgaz_sm3 * (1.0 - derece * 0.065))
    dg_yeni = hesapla_dogalgaz(yeni_sm3, ay=ay, tarifeler=t)
    kombi_kazanc_tl = round(dg_eski["tutar_tl"] - dg_yeni["tutar_tl"], 2)
    kombi_co2_kazanc = round((mevcut_dogalgaz_sm3 - yeni_sm3) * ef_dg, 1)

    # Duş süresi tasarrufu (1 dk ≈ 10 L/duş × 25 duş/ay × kişi = 0.25 m³/kişi/ay)
    dus_dk = max(0.0, min(float(dus_dakika_kisaltma), 8.0))
    su_kazanc_m3 = round(dus_dk * 0.25 * max(1, int(kisi_sayisi)), 1)
    su_kazanc_tl = round(su_kazanc_m3 * 97.91 * 1.01, 2)  # 2. kademe marjinal tasarruf
    su_co2_kazanc = round(su_kazanc_m3 * ef_su, 1)

    toplam_aylik_kazanc_tl = round(el_kaydirma_kazanc_tl + kombi_kazanc_tl + su_kazanc_tl, 2)
    toplam_aylik_co2_kazanc = round(kombi_co2_kazanc + su_co2_kazanc + (puant_kwh * 0.045), 1)

    return {
        "cihazlar": detay,
        "enerji_siniflari": ENERJI_SINIFLARI,
        "sabit_baz_yuk_kwh": SABIT_BAZ_YUK_KWH_AY,
        "toplam_aylik_kwh": toplam_kwh_ay,
        "mevcut_elektrik_3z_tl": round(mevcut_3z_tl + baz_tl, 2),
        "optimize_elektrik_3z_tl": round(optimize_3z_tl + baz_tl, 2),
        "elektrik_saat_kaydirma_kazanc_tl": el_kaydirma_kazanc_tl,
        "verimlilik_yukseltme": {
            "aylik_kazanc_kwh": verim_kazanc_kwh,
            "aylik_kazanc_tl": verim_kazanc_tl,
            "yillik_kazanc_tl": round(verim_kazanc_tl * 12.0, 0),
            "aylik_co2_kazanc_kg": verim_kazanc_co2,
        },
        "kombi": {
            "derece_dusurme": derece,
            "eski_sm3": round(mevcut_dogalgaz_sm3, 1),
            "yeni_sm3": round(yeni_sm3, 1),
            "kazanc_tl": kombi_kazanc_tl,
            "co2_kazanc_kg": kombi_co2_kazanc,
        },
        "dus": {
            "dakika_kisaltma": dus_dk,
            "kazanc_m3": su_kazanc_m3,
            "kazanc_tl": su_kazanc_tl,
            "co2_kazanc_kg": su_co2_kazanc,
        },
        "toplam_aylik_kazanc_tl": toplam_aylik_kazanc_tl,
        "toplam_yillik_kazanc_tl": round(toplam_aylik_kazanc_tl * 12.0, 0),
        "toplam_aylik_co2_kazanc_kg": toplam_aylik_co2_kazanc,
    }


def hesapla_tam_hane(
    elektrik_kwh: float,
    dogalgaz_sm3: float,
    su_m3: float,
    butce_limiti_tl: float,
    ay: int = 12,
    ayin_gunu: int = 14,
    kisi_sayisi: int = 4,
    tarife_tipi: str = "tek_zamanli",
    tasarruf_hedef_pct: float = 15.0,
    istanbul_katilim_pct: float = 5.0,
) -> dict:
    t = yukle_tarifeler()
    el = hesapla_elektrik(elektrik_kwh, tarife_tipi=tarife_tipi, tarifeler=t)
    dg = hesapla_dogalgaz(dogalgaz_sm3, ay=ay, tarifeler=t)
    su = hesapla_su(su_m3, tarifeler=t)

    kisi = max(1, int(kisi_sayisi))
    toplam_tl = round(el["tutar_tl"] + dg["tutar_tl"] + su["tutar_tl"], 2)
    toplam_co2_kg = round(el["co2_kg"] + dg["co2_kg"] + su["co2_kg"], 2)
    butce = max(100.0, float(butce_limiti_tl))
    butce_orani_pct = round((toplam_tl / butce) * 100.0, 1)
    kalan_butce_tl = round(butce - toplam_tl, 2)

    gun = min(max(int(ayin_gunu), 1), 30)
    kalan_gun = max(30 - gun, 1)
    bugune_kadar_tl = round(toplam_tl * (gun / 30.0), 2)
    kalan_gunluk_kota_tl = round(max(0.0, butce - bugune_kadar_tl) / kalan_gun, 2)
    gunluk_mevcut_hiz_tl = round(toplam_tl / 30.0, 2)

    hedef_oran = max(0.0, min(float(tasarruf_hedef_pct), 50.0)) / 100.0
    t_el = hesapla_elektrik(elektrik_kwh * (1 - hedef_oran), tarife_tipi=tarife_tipi, tarifeler=t)
    t_dg = hesapla_dogalgaz(dogalgaz_sm3 * (1 - hedef_oran), ay=ay, tarifeler=t)
    t_su = hesapla_su(su_m3 * (1 - hedef_oran), tarifeler=t)
    tasarruflu_toplam_tl = round(t_el["tutar_tl"] + t_dg["tutar_tl"] + t_su["tutar_tl"], 2)
    tasarruflu_co2_kg = round(t_el["co2_kg"] + t_dg["co2_kg"] + t_su["co2_kg"], 2)

    aylik_kazanc_tl = round(toplam_tl - tasarruflu_toplam_tl, 2)
    aylik_co2_azaltim_kg = round(toplam_co2_kg - tasarruflu_co2_kg, 2)
    yillik_kazanc_tl = round(aylik_kazanc_tl * 12.0, 0)
    yillik_co2_azaltim_kg = round(aylik_co2_azaltim_kg * 12.0, 1)

    # İstanbul ve yerel ölçekler
    istanbul_hane = t["istanbul_olcek"]["yaklasik_hane_sayisi"]
    katilim_hane = int(istanbul_hane * (max(0.0005, min(float(istanbul_katilim_pct), 100.0)) / 100.0))
    yillik_ist_mwh = round((elektrik_kwh * hedef_oran * 12.0 * katilim_hane) / 1000.0, 1)
    yillik_ist_sm3 = round(dogalgaz_sm3 * hedef_oran * 12.0 * katilim_hane, 0)
    yillik_ist_m3_su = round(su_m3 * hedef_oran * 12.0 * katilim_hane, 0)
    yillik_ist_ton_co2 = round((yillik_co2_azaltim_kg * katilim_hane) / 1000.0, 1)
    agac_kg = t["emisyon_faktorleri"]["bir_agacin_yillik_co2_emilimi_kg"]
    esdeger_agac = int(round((yillik_ist_ton_co2 * 1000.0) / agac_kg))

    oneriler = []
    aksiyonlu_oneriler = []

    if dg["kademe_ucurum_farki_tl"] > 0:
        hedef_sm3 = max(10, int(dg["ay_siniri_sm3"]) - 2)
        yeni_dg = hesapla_dogalgaz(hedef_sm3, ay=ay, tarifeler=t)
        fark_tl = round(max(0.0, dg["tutar_tl"] - yeni_dg["tutar_tl"]), 0)
        fark_co2 = round(max(0.0, dg["co2_kg"] - yeni_dg["co2_kg"]), 1)
        oneriler.append(
            f"KRİTİK DOĞALGAZ UÇURUMU: {dg['ay_siniri_sm3']:.0f} Sm³ sınırını aştınız! "
            f"Tüketimi sınır altına çekmek tek başına ~{dg['kademe_ucurum_farki_tl']:.0f} TL kademe farkını önler."
        )
        aksiyonlu_oneriler.append({
            "id": "dg_ucurum",
            "seviye": "kritik",
            "etiket": "Kritik",
            "kaynak": f"İGDAŞ 2026 ({dg['ay_siniri_sm3']:.2f} Sm³ eşiği)",
            "baslik": "Doğalgaz Kademe Uçurumu Aşıldı",
            "aciklama": f"Tüketimi {hedef_sm3} Sm³ altına çekmek tüm faturayı tekrar 17,22 TL/Sm³ kademesine indirerek ayda {fark_tl:.0f} TL ve {fark_co2:.1f} kg CO₂e kurtarır.",
            "etki_tl": fark_tl,
            "etki_co2_kg": fark_co2,
            "aksiyon_tipi": "set_values",
            "aksiyon_etiket": f"{hedef_sm3} Sm³'e Çek (-{fark_tl:.0f} TL)",
            "hedef": {"dogalgaz": hedef_sm3},
        })
    elif dg["kademe_asim_riski"]:
        hedef_sm3 = max(10, int(round(dogalgaz_sm3 * 0.935)))
        yeni_dg = hesapla_dogalgaz(hedef_sm3, ay=ay, tarifeler=t)
        fark_tl = round(max(0.0, dg["tutar_tl"] - yeni_dg["tutar_tl"]), 0)
        fark_co2 = round(max(0.0, dg["co2_kg"] - yeni_dg["co2_kg"]), 1)
        oneriler.append(
            f"DOĞALGAZ SINIRA YAKIN: Üst kademeye sadece {dg['sinira_kalan_sm3']:.1f} Sm³ kaldı. "
            f"Aşılırsa tüm faturanız 17,22 TL yerine 26,33 TL/Sm³ üzerinden hesaplanır!"
        )
        aksiyonlu_oneriler.append({
            "id": "dg_yakin",
            "seviye": "dikkat",
            "etiket": "Dikkat",
            "kaynak": "İGDAŞ 2026 · ERA5 Isıtma",
            "baslik": "Doğalgaz Üst Kademeye Çok Yakın",
            "aciklama": f"Sınıra yalnızca {dg['sinira_kalan_sm3']:.1f} Sm³ kaldı. Kombiyi 1°C düşürmek tüketimi {hedef_sm3} Sm³'e çekerek {fark_tl:.0f} TL ve {fark_co2:.1f} kg CO₂e kazandırır.",
            "etki_tl": fark_tl,
            "etki_co2_kg": fark_co2,
            "aksiyon_tipi": "set_values",
            "aksiyon_etiket": f"Kombi -1°C Uygula (-{fark_tl:.0f} TL)",
            "hedef": {"dogalgaz": hedef_sm3},
        })

    if el["kademe_asim_riski"]:
        hedef_kwh = 235 if elektrik_kwh > 240 else max(40, int(round(elektrik_kwh * 0.9)))
        yeni_el = hesapla_elektrik(hedef_kwh, tarife_tipi=tarife_tipi, tarifeler=t)
        fark_tl = round(max(0.0, el["tutar_tl"] - yeni_el["tutar_tl"]), 0)
        fark_co2 = round(max(0.0, el["co2_kg"] - yeni_el["co2_kg"]), 1)
        if tarife_tipi == "tek_zamanli":
            oneriler.append(
                "ELEKTRİK KADEME UYARISI: 240 kWh üstü tüketim %50 zamlı (4,86 TL/kWh). "
                "Cihaz & Yeşil Saat sekmesinden puant yüklerinizi optimize edin."
            )
        aksiyonlu_oneriler.append({
            "id": "el_kademe",
            "seviye": "kritik" if elektrik_kwh > 240 else "dikkat",
            "etiket": "Dikkat",
            "kaynak": "EPDK 2026 (240 kWh eşiği)",
            "baslik": "Elektrik 2. Kademe Eşiği Uyarısı",
            "aciklama": f"240 kWh üstü %50 zamlı (4,86 TL/kWh). Tüketimi {hedef_kwh} kWh seviyesine indirmek ayda {fark_tl:.0f} TL ve {fark_co2:.1f} kg CO₂e tasarruf sağlar.",
            "etki_tl": fark_tl,
            "etki_co2_kg": fark_co2,
            "aksiyon_tipi": "set_values",
            "aksiyon_etiket": f"{hedef_kwh} kWh'e İndir (-{fark_tl:.0f} TL)",
            "hedef": {"elektrik": hedef_kwh},
        })

    if su["kademe_asim_riski"]:
        dus_kazanc_m3 = max(2, int(round(kisi * 0.5)))
        hedef_su = max(3, min(14, int(round(su_m3 - dus_kazanc_m3))))
        yeni_su = hesapla_su(hedef_su, tarifeler=t)
        fark_tl = round(max(0.0, su["tutar_tl"] - yeni_su["tutar_tl"]), 0)
        fark_co2 = round(max(0.0, su["co2_kg"] - yeni_su["co2_kg"]), 1)
        oneriler.append(
            "SU KADEME UYARISI: İSKİ 2. kademede su fiyatı %52 artıyor (64,26 → 97,91 TL/m³). "
            "Duş süresini 2 dk kısaltmak 4 kişilik ailede ayda ~2 m³ su tasarrufu sağlar."
        )
        aksiyonlu_oneriler.append({
            "id": "su_kademe",
            "seviye": "kritik" if su_m3 > 15 else "dikkat",
            "etiket": "Dikkat",
            "kaynak": "İSKİ 2026 (15 m³ eşiği)",
            "baslik": "Su (İSKİ) 2. Kademe Riski",
            "aciklama": f"15 m³ üstünde birim fiyat %52 artar (97,91 TL/m³). Duşu 2 dk kısaltarak {hedef_su} m³'e inmek ayda {fark_tl:.0f} TL kazandırır.",
            "etki_tl": fark_tl,
            "etki_co2_kg": fark_co2,
            "aksiyon_tipi": "set_values",
            "aksiyon_etiket": f"Duş -2 dk → {hedef_su} m³ (-{fark_tl:.0f} TL)",
            "hedef": {"su": hedef_su},
        })

    butce_durum = "AŞILDI" if kalan_butce_tl < 0 else ("RİSKLİ" if butce_orani_pct >= 85.0 else "GÜVENLİ")

    if butce_durum == "AŞILDI":
        tb = hesapla_tersine_butce(butce, kisi_sayisi=kisi, ay=ay)
        asim_tl = round(abs(kalan_butce_tl), 0)
        aksiyonlu_oneriler.append({
            "id": "butce_asimi",
            "seviye": "kritik",
            "etiket": "Bütçe Aşımı",
            "kaynak": "Tersine Bütçe Çözücü",
            "baslik": f"Aylık Bütçe {asim_tl:.0f} TL Aşılıyor",
            "aciklama": f"{butce:.0f} TL sınırında kalmak için en fazla {tb['elektrik']['max_kwh']:.0f} kWh elektrik, {tb['dogalgaz']['max_sm3']:.0f} Sm³ doğalgaz ve {tb['su']['max_m3']:.0f} m³ su hedefleyin.",
            "etki_tl": asim_tl,
            "etki_co2_kg": round(max(0.0, toplam_co2_kg - tb["max_co2_kg"]), 1),
            "aksiyon_tipi": "set_values",
            "aksiyon_etiket": f"Bütçeye Sığdır ({butce:.0f} TL)",
            "hedef": {
                "elektrik": max(40, int(round(tb["elektrik"]["max_kwh"]))),
                "dogalgaz": max(10, int(tb["dogalgaz"]["max_sm3"])),
                "su": max(3, int(round(tb["su"]["max_m3"]))),
            },
        })

    ys_tl = round(el["puant_kaydirma_kazanc_tl"], 0)
    oneriler.append(
        f"YEŞİL SAAT FIRSATI (EPİAŞ 52.584 SAAT): 20:00 puantı en pahalı dönemdir (7,00 TL/kWh; toptan +%55). "
        f"Kaydırılabilir cihazları geceye (3,26 TL) almak ayda ~{ys_tl:.0f} TL kazandırır."
    )
    aksiyonlu_oneriler.append({
        "id": "yesil_saat",
        "seviye": "oneri",
        "etiket": "Öneri",
        "kaynak": "EPİAŞ 52.584 Saat · EPDK 3Z",
        "baslik": "Yeşil Saat Fırsatı (Geceye Kaydır)",
        "aciklama": f"20:00 puantı (7,00 TL/kWh; toptan +%55) yerine çamaşır, bulaşık, kurutma ve fırını gece 22–06 (3,26 TL) dilimine kaydırmak ayda ~{ys_tl:.0f} TL kazandırır.",
        "etki_tl": ys_tl,
        "etki_co2_kg": round(elektrik_kwh * 0.25 * 0.045, 1),
        "aksiyon_tipi": "apply_yesil_saat",
        "aksiyon_etiket": f"Gece Saatine Kaydır (-{ys_tl:.0f} TL/ay)",
        "hedef": {},
    })

    return {
        "elektrik": el,
        "dogalgaz": dg,
        "su": su,
        "ozet": {
            "toplam_tl": toplam_tl,
            "kisi_sayisi": kisi,
            "kisi_basi_tl": round(toplam_tl / kisi, 2),
            "butce_limiti_tl": butce,
            "butce_orani_pct": butce_orani_pct,
            "kalan_butce_tl": kalan_butce_tl,
            "butce_durum": butce_durum,
            "gunluk_mevcut_hiz_tl": gunluk_mevcut_hiz_tl,
            "kalan_gunluk_kota_tl": kalan_gunluk_kota_tl,
            "bugune_kadar_tl": bugune_kadar_tl,
            "kalan_gun": kalan_gun,
            "toplam_co2_kg": toplam_co2_kg,
            "hane_agac_esdegeri_yillik": round((toplam_co2_kg * 12.0) / agac_kg, 1),
        },
        "tasarruf_simulasyonu": {
            "hedef_pct": tasarruf_hedef_pct,
            "yeni_toplam_tl": tasarruflu_toplam_tl,
            "aylik_kazanc_tl": aylik_kazanc_tl,
            "yillik_kazanc_tl": yillik_kazanc_tl,
            "aylik_co2_azaltim_kg": aylik_co2_azaltim_kg,
            "yillik_co2_azaltim_kg": yillik_co2_azaltim_kg,
        },
        "istanbul_etki": {
            "katilim_pct": istanbul_katilim_pct,
            "katilim_hane": katilim_hane,
            "yillik_elektrik_tasarruf_mwh": yillik_ist_mwh,
            "yillik_dogalgaz_tasarruf_sm3": yillik_ist_sm3,
            "yillik_su_tasarruf_m3": yillik_ist_m3_su,
            "yillik_co2_azaltim_ton": yillik_ist_ton_co2,
            "esdeger_agac": esdeger_agac,
        },
        "oneriler": oneriler,
        "aksiyonlu_oneriler": aksiyonlu_oneriler,
    }
