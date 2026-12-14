"""
EkoFatura v3 — Minimal Liquid Glass Sürümü (Saf Python 3, sıfır bağımlılık)
Önceki sürümler app/ (v1) ve app_glass/ (v2) yedek olarak korunmaktadır.
Çalıştırma: python app_simple/server.py
Tarayıcı:   http://127.0.0.1:8082
"""
import json
import sys
import urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SIMPLE_DIR = ROOT / "app_simple"
sys.path.insert(0, str(ROOT))

from engine.fatura_motoru import (  # noqa: E402
    CIHAZ_KATALOGU,
    hesapla_cihazlar,
    hesapla_sayac_endeksi,
    hesapla_tam_hane,
    hesapla_tersine_butce,
    yukle_analiz,
    yukle_tarifeler,
)

DEMO_PROFILLER = {
    "aile": {
        "id": "aile",
        "ad": "Yılmaz Ailesi",
        "etiket": "4 Kişilik Aile · Kadıköy",
        "abonelikler": ["BEDAŞ", "İGDAŞ", "İSKİ"],
        "elektrik": 265,
        "dogalgaz": 245,
        "su": 15,
        "butce": 6500,
        "kisi": 4,
        "ay": 12,
        "gun": 14,
        "tarife": "tek_zamanli",
        "sayac": {"el_ilk": 12400, "el_son": 12524, "dg_ilk": 4800, "dg_son": 4914, "su_ilk": 310, "su_son": 317},
    },
    "ogrenci": {
        "id": "ogrenci",
        "ad": "Beşiktaş Öğrenci Evi",
        "etiket": "3 Kişi · Sabit Bütçe",
        "abonelikler": ["BEDAŞ", "İGDAŞ", "İSKİ"],
        "elektrik": 185,
        "dogalgaz": 165,
        "su": 10,
        "butce": 4200,
        "kisi": 3,
        "ay": 12,
        "gun": 14,
        "tarife": "uc_zamanli",
        "sayac": {"el_ilk": 6120, "el_son": 6206, "dg_ilk": 2100, "dg_son": 2177, "su_ilk": 145, "su_son": 149.7},
    },
    "ucurum": {
        "id": "ucurum",
        "ad": "Kademe Alarmı Hanesi",
        "etiket": "4 Kişi · 272 Sm³ Sınır Aşımı",
        "abonelikler": ["BEDAŞ 2.K", "İGDAŞ 2.K", "İSKİ 2.K"],
        "elektrik": 335,
        "dogalgaz": 272,
        "su": 22,
        "butce": 6500,
        "kisi": 4,
        "ay": 12,
        "gun": 18,
        "tarife": "tek_zamanli",
        "sayac": {"el_ilk": 18900, "el_son": 19101, "dg_ilk": 7400, "dg_son": 7563, "su_ilk": 520, "su_son": 533.2},
    },
}


class SimpleGlassHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SIMPLE_DIR), **kwargs)

    def _send_json(self, data: dict | list, status: int = 200) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _qs(self, qs: dict):
        def get_f(k: str, d: float) -> float:
            try:
                return float(qs.get(k, [d])[0])
            except (ValueError, TypeError):
                return d

        def get_i(k: str, d: int) -> int:
            try:
                return int(float(qs.get(k, [d])[0]))
            except (ValueError, TypeError):
                return d

        return get_f, get_i

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/cihazlar":
            length = int(self.headers.get("Content-Length", "0"))
            body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
            try:
                payload = json.loads(body)
            except json.JSONDecodeError:
                self._send_json({"error": "Geçersiz JSON"}, status=400)
                return
            sonuc = hesapla_cihazlar(
                cihaz_girdileri=payload.get("cihazlar", []),
                kombi_derece_dusurme=float(payload.get("kombi_derece", 1.0)),
                mevcut_dogalgaz_sm3=float(payload.get("dogalgaz_sm3", 245.0)),
                dus_dakika_kisaltma=float(payload.get("dus_dakika", 2.0)),
                kisi_sayisi=int(payload.get("kisi", 4)),
                ay=int(payload.get("ay", 12)),
            )
            self._send_json(sonuc)
            return
        self._send_json({"error": "Bulunamadı"}, status=404)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)
        get_f, get_i = self._qs(qs)

        if parsed.path == "/api/profiller":
            self._send_json(list(DEMO_PROFILLER.values()))
            return
        if parsed.path == "/api/analiz":
            self._send_json(yukle_analiz())
            return
        if parsed.path == "/api/tarifeler":
            self._send_json(yukle_tarifeler())
            return
        if parsed.path == "/api/cihaz-katalogu":
            self._send_json(CIHAZ_KATALOGU)
            return
        if parsed.path == "/api/hesapla":
            self._send_json(hesapla_tam_hane(
                elektrik_kwh=get_f("elektrik", 265),
                dogalgaz_sm3=get_f("dogalgaz", 245),
                su_m3=get_f("su", 15),
                butce_limiti_tl=get_f("butce", 6500),
                ay=get_i("ay", 12),
                ayin_gunu=get_i("gun", 14),
                kisi_sayisi=get_i("kisi", 4),
                tarife_tipi=qs.get("tarife", ["tek_zamanli"])[0],
                tasarruf_hedef_pct=get_f("tasarruf", 15),
                istanbul_katilim_pct=get_f("katilim", 5),
            ))
            return
        if parsed.path == "/api/sayac":
            self._send_json(hesapla_sayac_endeksi(
                el_ilk=get_f("el_ilk", 12400),
                el_son=get_f("el_son", 12524),
                dg_ilk=get_f("dg_ilk", 4800),
                dg_son=get_f("dg_son", 4914),
                su_ilk=get_f("su_ilk", 310),
                su_son=get_f("su_son", 317),
                gecen_gun=get_i("gun", 14),
                ay=get_i("ay", 12),
                tarife_tipi=qs.get("tarife", ["tek_zamanli"])[0],
            ))
            return
        if parsed.path == "/api/tersine-butce":
            self._send_json(hesapla_tersine_butce(
                toplam_butce_tl=get_f("butce", 4200),
                ay=get_i("ay", 12),
                kisi_sayisi=get_i("kisi", 3),
                el_pay_pct=get_f("el_pay", 22),
                dg_pay_pct=get_f("dg_pay", 60),
                su_pay_pct=get_f("su_pay", 18),
            ))
            return
        super().do_GET()

    def log_message(self, format: str, *args) -> None:
        return


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8082
    server = ThreadingHTTPServer(("127.0.0.1", port), SimpleGlassHandler)
    print(f"EkoFatura v3 (Minimal Liquid Glass) çalışıyor -> http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nSunucu kapatıldı.")


if __name__ == "__main__":
    main()
