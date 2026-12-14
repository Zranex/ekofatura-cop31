"""
Gerçek Açık İklim ve Enerji Veri Setlerini İndirme Betiği (TA-1: Temiz Enerji Dönüşümü)
Kaynaklar:
1. Kaggle / EPİAŞ — Hourly energy data, Türkiye 2018-2023 (CC BY-SA 4.0)
   https://www.kaggle.com/datasets/ahmetzamanis/energy-consumption-and-pricing-trkiye-2018-2023
2. Our World in Data / Ember / Energy Institute — Energy Data (CC BY 4.0)
   https://github.com/owid/energy-data
3. Open-Meteo Historical Weather API (ERA5) — İstanbul Saatlik İklim Verisi (CC BY 4.0)
   https://open-meteo.com/en/docs/historical-weather-api
"""
import csv
import io
import json
import urllib.request
import zipfile
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent


def fetch_kaggle_epias_turkey() -> Path:
    url = "https://www.kaggle.com/api/v1/datasets/download/ahmetzamanis/energy-consumption-and-pricing-trkiye-2018-2023"
    print(f"[1/3] Kaggle/EPİAŞ Türkiye 2018-2023 saatlik enerji verisi indiriliyor...")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
    zf = zipfile.ZipFile(io.BytesIO(raw))
    out_path = DATA_DIR / "epias_turkiye_saatlik_2018_2023.csv"
    for name in zf.namelist():
        if name.endswith(".csv"):
            out_path.write_bytes(zf.read(name))
            print(f"    -> Kaydedildi: {out_path.name} ({out_path.stat().st_size:,} bayt)")
            return out_path
    raise RuntimeError("Kaggle zip arşivinde CSV bulunamadı.")


def fetch_owid_turkey() -> Path:
    url = "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv"
    print(f"[2/3] OWID/Ember Türkiye enerji verisi indiriliyor...")
    req = urllib.request.Request(url, headers={"User-Agent": "COP31-Hackathon-Student/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        text = resp.read().decode("utf-8")

    keep_cols = [
        "country", "year", "iso_code", "population",
        "electricity_generation", "electricity_demand", "per_capita_electricity",
        "carbon_intensity_elec", "greenhouse_gas_emissions",
        "coal_electricity", "gas_electricity", "oil_electricity",
        "solar_electricity", "wind_electricity", "hydro_electricity",
        "biofuel_electricity", "other_renewable_electricity",
        "renewables_electricity", "fossil_electricity",
        "renewables_share_elec", "fossil_share_elec",
        "solar_share_elec", "wind_share_elec", "hydro_share_elec",
        "coal_share_elec", "gas_share_elec",
        "gas_consumption", "primary_energy_consumption",
    ]

    reader = csv.DictReader(io.StringIO(text))
    rows = []
    for row in reader:
        if row.get("iso_code") == "TUR" and row.get("year") and int(row["year"]) >= 2000:
            rows.append({col: row.get(col, "") for col in keep_cols})

    out_path = DATA_DIR / "turkiye_enerji_owid.csv"
    with out_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=keep_cols)
        writer.writeheader()
        writer.writerows(rows)

    print(f"    -> Kaydedildi: {out_path.name} ({len(rows)} yıllık satır, {rows[0]['year']}-{rows[-1]['year']})")
    return out_path


def fetch_open_meteo_istanbul() -> Path:
    url = (
        "https://archive-api.open-meteo.com/v1/archive"
        "?latitude=41.0082&longitude=28.9784"
        "&start_date=2025-12-01&end_date=2026-11-30"
        "&hourly=temperature_2m,relative_humidity_2m,shortwave_radiation,wind_speed_10m"
        "&timezone=Europe%2FIstanbul"
    )
    print(f"[3/3] Open-Meteo İstanbul saatlik iklim & güneş radyasyonu indiriliyor...")
    req = urllib.request.Request(url, headers={"User-Agent": "COP31-Hackathon-Student/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        payload = json.loads(resp.read().decode("utf-8"))

    hourly = payload["hourly"]
    out_path = DATA_DIR / "istanbul_saatlik_iklim_2025_2026.csv"
    with out_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            "datetime", "date", "month", "hour",
            "temperature_c", "relative_humidity_pct",
            "solar_radiation_wm2", "wind_speed_kmh",
        ])
        for t, temp, hum, rad, wind in zip(
            hourly["time"],
            hourly["temperature_2m"],
            hourly["relative_humidity_2m"],
            hourly["shortwave_radiation"],
            hourly["wind_speed_10m"],
        ):
            date_part, time_part = t.split("T")
            writer.writerow([t, date_part, int(date_part.split("-")[1]), int(time_part.split(":")[0]), temp, hum, rad, wind])

    print(f"    -> Kaydedildi: {out_path.name} ({len(hourly['time'])} saatlik gözlem)")
    return out_path


if __name__ == "__main__":
    fetch_kaggle_epias_turkey()
    fetch_owid_turkey()
    fetch_open_meteo_istanbul()
    print("Tüm açık veri setleri başarıyla indirildi.")
