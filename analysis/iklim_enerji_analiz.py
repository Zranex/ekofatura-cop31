"""
EkoFatura — Gerçek Açık İklim ve Enerji Verileri Analiz Modülü (TA-1)
Veri temizleme, saatlik karbon yoğunluğu, yenilenebilir payı, toptan fiyat (PTF)
ve İstanbul iklim (HDD/CDD + güneş radyasyonu) analizlerini yapar ve
web arayüzünün okuyacağı `data/analiz_ozeti.json` dosyasını üretir.
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"

# ETKB / EVÇED (2024) ve IPCC yakıt bazlı operasyonel emisyon faktörleri (kg CO2e / kWh)
FUEL_CO2_KG_PER_KWH = {
    "lignite": 1.133,
    "asphaltite_coal": 1.050,
    "hard_coal": 0.900,
    "coal_imported": 0.803,
    "fuel_oil": 0.778,
    "naphtha": 0.733,
    "natural_gas": 0.386,
    "LNG": 0.420,
    "waste_heat": 0.200,
    # Yenilenebilir kaynaklar (operasyonel emisyon ~0)
    "solar": 0.0,
    "wind": 0.0,
    "hydro_dam": 0.0,
    "hydro_river": 0.0,
    "geothermal": 0.038,
    "biomass": 0.0,
}

RENEWABLE_COLS = ["solar", "wind", "hydro_dam", "hydro_river", "geothermal", "biomass"]
FOSSIL_COLS = ["natural_gas", "lignite", "coal_imported", "hard_coal", "asphaltite_coal", "fuel_oil", "naphtha", "LNG"]


def safe_float(val: str) -> float:
    if not val:
        return 0.0
    try:
        v = float(val)
        return v if v >= 0 else 0.0
    except ValueError:
        return 0.0


def analyze_epias_hourly() -> dict:
    """52.584 saatlik gerçek Türkiye EPİAŞ (2018-2023) verisini temizler ve saatlik/aylık/yıllık özetler."""
    path = DATA_DIR / "epias_turkiye_saatlik_2018_2023.csv"
    total_rows = 0
    valid_rows = 0
    dropped_rows = 0

    by_hour = defaultdict(lambda: {
        "n": 0, "cons": 0.0, "gen": 0.0, "ren": 0.0, "solar": 0.0, "wind": 0.0,
        "hydro": 0.0, "coal": 0.0, "gas": 0.0, "co2_kg": 0.0, "try_mwh": 0.0,
        "n_2023": 0, "try_2023": 0.0, "ren_2023": 0.0, "gen_2023": 0.0, "solar_2023": 0.0, "co2_2023": 0.0,
    })
    by_month = defaultdict(lambda: {
        "n": 0, "cons": 0.0, "gen": 0.0, "ren": 0.0, "solar": 0.0, "wind": 0.0, "co2_kg": 0.0
    })
    by_year = defaultdict(lambda: {
        "n": 0, "cons_mwh": 0.0, "gen_mwh": 0.0, "ren_mwh": 0.0, "solar_mwh": 0.0,
        "wind_mwh": 0.0, "hydro_mwh": 0.0, "coal_mwh": 0.0, "gas_mwh": 0.0, "co2_kg": 0.0
    })

    with path.open(encoding="utf-8", errors="replace") as f:
        reader = csv.DictReader(f)
        for row in reader:
            total_rows += 1
            t_str = (row.get("time") or "").strip()
            parts = t_str.split(":")
            if len(parts) < 5:
                dropped_rows += 1
                continue
            try:
                month = int(parts[1])
                year = int(parts[2])
                hour = int(parts[3])
            except ValueError:
                dropped_rows += 1
                continue

            cons = safe_float(row.get("consumption_MWh", ""))
            gen = safe_float(row.get("total_generation_MWh", ""))
            if gen <= 0 or cons <= 0:
                dropped_rows += 1
                continue

            valid_rows += 1
            solar = safe_float(row.get("solar", ""))
            wind = safe_float(row.get("wind", ""))
            hydro = safe_float(row.get("hydro_dam", "")) + safe_float(row.get("hydro_river", ""))
            ren = sum(safe_float(row.get(c, "")) for c in RENEWABLE_COLS)
            coal = (
                safe_float(row.get("lignite", ""))
                + safe_float(row.get("coal_imported", ""))
                + safe_float(row.get("hard_coal", ""))
                + safe_float(row.get("asphaltite_coal", ""))
            )
            gas = safe_float(row.get("natural_gas", "")) + safe_float(row.get("LNG", ""))
            price_try = safe_float(row.get("TRY/MWh", ""))

            # Toplam saatlik emisyon (MWh * 1000 kWh/MWh * kg CO2e/kWh = kg CO2e)
            co2_kg = sum(safe_float(row.get(fuel, "")) * 1000.0 * factor for fuel, factor in FUEL_CO2_KG_PER_KWH.items())

            h = by_hour[hour]
            h["n"] += 1
            h["cons"] += cons
            h["gen"] += gen
            h["ren"] += ren
            h["solar"] += solar
            h["wind"] += wind
            h["hydro"] += hydro
            h["coal"] += coal
            h["gas"] += gas
            h["co2_kg"] += co2_kg
            h["try_mwh"] += price_try
            if year == 2023:
                h["n_2023"] += 1
                h["try_2023"] += price_try
                h["ren_2023"] += ren
                h["gen_2023"] += gen
                h["solar_2023"] += solar
                h["co2_2023"] += co2_kg

            m = by_month[month]
            m["n"] += 1
            m["cons"] += cons
            m["gen"] += gen
            m["ren"] += ren
            m["solar"] += solar
            m["wind"] += wind
            m["co2_kg"] += co2_kg

            y = by_year[year]
            y["n"] += 1
            y["cons_mwh"] += cons
            y["gen_mwh"] += gen
            y["ren_mwh"] += ren
            y["solar_mwh"] += solar
            y["wind_mwh"] += wind
            y["hydro_mwh"] += hydro
            y["coal_mwh"] += coal
            y["gas_mwh"] += gas
            y["co2_kg"] += co2_kg

    hourly_profile = []
    for hour in range(24):
        h = by_hour[hour]
        n = max(h["n"], 1)
        n23 = max(h["n_2023"], 1)
        # g CO2 / kWh = (co2_kg * 1000 g/kg) / (gen_MWh * 1000 kWh/MWh) = co2_kg / gen_MWh
        co2_g_kwh = h["co2_kg"] / h["gen"] if h["gen"] > 0 else 0.0
        co2_2023_g_kwh = h["co2_2023"] / h["gen_2023"] if h["gen_2023"] > 0 else co2_g_kwh
        ren_pct = (h["ren"] / h["gen"] * 100.0) if h["gen"] > 0 else 0.0
        ren_2023_pct = (h["ren_2023"] / h["gen_2023"] * 100.0) if h["gen_2023"] > 0 else ren_pct
        solar_pct_2023 = (h["solar_2023"] / h["gen_2023"] * 100.0) if h["gen_2023"] > 0 else 0.0

        # EPDK 3 zamanlı tarife dilimi
        if 17 <= hour <= 21:
            tarife_dilimi = "Puant (17-22)"
            epdk_tl_kwh = 7.00
        elif 6 <= hour <= 16:
            tarife_dilimi = "Gündüz (06-17)"
            epdk_tl_kwh = 4.92
        else:
            tarife_dilimi = "Gece (22-06)"
            epdk_tl_kwh = 3.26

        hourly_profile.append({
            "hour": hour,
            "label": f"{hour:02d}:00",
            "avg_consumption_mwh": round(h["cons"] / n, 1),
            "renewables_share_pct": round(ren_pct, 2),
            "renewables_share_2023_pct": round(ren_2023_pct, 2),
            "solar_share_2023_pct": round(solar_pct_2023, 2),
            "co2_intensity_g_kwh": round(co2_g_kwh, 1),
            "co2_intensity_2023_g_kwh": round(co2_2023_g_kwh, 1),
            "avg_ptf_try_mwh_2023": round(h["try_2023"] / n23, 1),
            "tarife_dilimi": tarife_dilimi,
            "epdk_2026_tl_kwh": epdk_tl_kwh,
        })

    # En yeşil ve en kirli saatleri otomatik çıkar
    greenest = min(hourly_profile, key=lambda x: x["co2_intensity_2023_g_kwh"])
    dirtiest = max(hourly_profile, key=lambda x: x["co2_intensity_2023_g_kwh"])
    cheapest_ptf = min(hourly_profile, key=lambda x: x["avg_ptf_try_mwh_2023"])
    priciest_ptf = max(hourly_profile, key=lambda x: x["avg_ptf_try_mwh_2023"])

    monthly_epias = []
    for month in range(1, 13):
        m = by_month[month]
        n = max(m["n"], 1)
        monthly_epias.append({
            "month": month,
            "avg_consumption_mwh": round(m["cons"] / n, 1),
            "renewables_share_pct": round(m["ren"] / m["gen"] * 100.0, 2) if m["gen"] else 0.0,
            "solar_avg_mwh": round(m["solar"] / n, 1),
            "wind_avg_mwh": round(m["wind"] / n, 1),
            "co2_intensity_g_kwh": round(m["co2_kg"] / m["gen"], 1) if m["gen"] else 0.0,
        })

    yearly_epias = []
    for year in sorted(by_year.keys()):
        y = by_year[year]
        yearly_epias.append({
            "year": year,
            "consumption_twh": round(y["cons_mwh"] / 1e6, 2),
            "generation_twh": round(y["gen_mwh"] / 1e6, 2),
            "renewables_share_pct": round(y["ren_mwh"] / y["gen_mwh"] * 100.0, 2) if y["gen_mwh"] else 0.0,
            "solar_twh": round(y["solar_mwh"] / 1e6, 2),
            "wind_twh": round(y["wind_mwh"] / 1e6, 2),
            "co2_intensity_g_kwh": round(y["co2_kg"] / y["gen_mwh"], 1) if y["gen_mwh"] else 0.0,
        })

    return {
        "kaynak": "Kaggle / EPİAŞ — Hourly energy data, Türkiye 2018-2023 (CC BY-SA 4.0)",
        "toplam_satir": total_rows,
        "gecerli_satir": valid_rows,
        "temizlenen_eksik_satir": dropped_rows,
        "en_yesil_saat_2023": greenest,
        "en_kirli_saat_2023": dirtiest,
        "en_ucuz_ptf_saat_2023": cheapest_ptf,
        "en_pahali_ptf_saat_2023": priciest_ptf,
        "saatlik_profil": hourly_profile,
        "aylik_profil": monthly_epias,
        "yillik_ozet": yearly_epias,
    }


def analyze_owid_yearly() -> list[dict]:
    """OWID/Ember 2000-2025 Türkiye yıllık elektrik dönüşüm serisini temizler."""
    path = DATA_DIR / "turkiye_enerji_owid.csv"
    out = []
    with path.open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            gen = safe_float(row.get("electricity_generation", ""))
            if gen <= 0:
                continue
            out.append({
                "year": int(row["year"]),
                "generation_twh": round(gen, 2),
                "per_capita_kwh": round(safe_float(row.get("per_capita_electricity", "")), 0),
                "renewables_share_pct": round(safe_float(row.get("renewables_share_elec", "")), 2),
                "fossil_share_pct": round(safe_float(row.get("fossil_share_elec", "")), 2),
                "solar_share_pct": round(safe_float(row.get("solar_share_elec", "")), 2),
                "wind_share_pct": round(safe_float(row.get("wind_share_elec", "")), 2),
                "hydro_share_pct": round(safe_float(row.get("hydro_share_elec", "")), 2),
                "coal_share_pct": round(safe_float(row.get("coal_share_elec", "")), 2),
                "gas_share_pct": round(safe_float(row.get("gas_share_elec", "")), 2),
                "carbon_intensity_g_kwh": round(safe_float(row.get("carbon_intensity_elec", "")), 1),
            })
    return out


def analyze_istanbul_climate() -> dict:
    """Open-Meteo İstanbul 8.760 saatlik sıcaklık, güneş radyasyonu ve HDD/CDD analizi."""
    path = DATA_DIR / "istanbul_saatlik_iklim_2025_2026.csv"
    by_month = defaultdict(lambda: {"n": 0, "temp": 0.0, "rad": 0.0, "wind": 0.0, "hdd": 0.0, "cdd": 0.0})
    by_hour = defaultdict(lambda: {"n": 0, "rad": 0.0, "temp": 0.0, "wind": 0.0})

    rows_count = 0
    with path.open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            rows_count += 1
            month = int(row["month"])
            hour = int(row["hour"])
            temp = float(row["temperature_c"])
            rad = float(row["solar_radiation_wm2"])
            wind = float(row["wind_speed_kmh"])

            m = by_month[month]
            m["n"] += 1
            m["temp"] += temp
            m["rad"] += rad
            m["wind"] += wind
            # Isıtma Derece Saati (18°C altı) ve Soğutma Derece Saati (24°C üstü)
            if temp < 18.0:
                m["hdd"] += (18.0 - temp) / 24.0
            if temp > 24.0:
                m["cdd"] += (temp - 24.0) / 24.0

            h = by_hour[hour]
            h["n"] += 1
            h["rad"] += rad
            h["temp"] += temp
            h["wind"] += wind

    ay_adlari = ["", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"]
    monthly = []
    for m_idx in range(1, 13):
        m = by_month[m_idx]
        n = max(m["n"], 1)
        monthly.append({
            "month": m_idx,
            "label": ay_adlari[m_idx],
            "avg_temp_c": round(m["temp"] / n, 1),
            "avg_solar_wm2": round(m["rad"] / n, 1),
            "avg_wind_kmh": round(m["wind"] / n, 1),
            "heating_degree_days": round(m["hdd"], 1),
            "cooling_degree_days": round(m["cdd"], 1),
        })

    hourly = []
    for hr in range(24):
        h = by_hour[hr]
        n = max(h["n"], 1)
        hourly.append({
            "hour": hr,
            "label": f"{hr:02d}:00",
            "avg_solar_wm2": round(h["rad"] / n, 1),
            "avg_temp_c": round(h["temp"] / n, 1),
            "avg_wind_kmh": round(h["wind"] / n, 1),
        })

    return {
        "kaynak": "Open-Meteo Historical Weather API (ERA5) — İstanbul 2025-2026 (CC BY 4.0)",
        "toplam_saat": rows_count,
        "aylik_iklim": monthly,
        "saatlik_gunes": hourly,
    }


def main() -> None:
    epias = analyze_epias_hourly()
    owid = analyze_owid_yearly()
    istanbul = analyze_istanbul_climate()

    summary = {
        "epias_saatlik": epias,
        "owid_yillik": owid,
        "istanbul_iklim": istanbul,
    }

    out_path = DATA_DIR / "analiz_ozeti.json"
    out_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")

    g = epias["en_yesil_saat_2023"]
    d = epias["en_kirli_saat_2023"]
    c = epias["en_ucuz_ptf_saat_2023"]
    p = epias["en_pahali_ptf_saat_2023"]

    print("=== EKO-FATURA GERÇEK VERİ ANALİZİ TAMAMLANDI ===")
    print(f"1) EPİAŞ (2018-2023): {epias['gecerli_satir']}/{epias['toplam_satir']} geçerli saatlik kayıt")
    print(f"   - En YEŞİL saat (2023):  {g['label']} -> {g['co2_intensity_2023_g_kwh']} gCO2/kWh | Yenilenebilir: %{g['renewables_share_2023_pct']} (Güneş: %{g['solar_share_2023_pct']})")
    print(f"   - En KİRLİ saat (2023):  {d['label']} -> {d['co2_intensity_2023_g_kwh']} gCO2/kWh | Yenilenebilir: %{d['renewables_share_2023_pct']}")
    print(f"   - En UCUZ PTF (2023):    {c['label']} -> {c['avg_ptf_try_mwh_2023']} TL/MWh")
    print(f"   - En PAHALI PTF (2023):  {p['label']} -> {p['avg_ptf_try_mwh_2023']} TL/MWh")
    print(f"2) OWID Türkiye (2000-2025): {len(owid)} yıllık kayıt (2025 Yenilenebilir: %{owid[-1]['renewables_share_pct']}, Güneş: %{owid[-1]['solar_share_pct']})")
    print(f"3) İstanbul İklim (2025-2026): {istanbul['toplam_saat']} saatlik gözlem")
    print(f"-> Kaydedildi: {out_path}")


if __name__ == "__main__":
    main()
