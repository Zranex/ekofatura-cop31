"""
EkoFatura — Yerel Web Sunucusu (Saf Python 3, sıfır harici bağımlılık)
Çalıştırma: python app/server.py
Tarayıcı:   http://127.0.0.1:8080
"""
import json
import sys
import urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP_DIR = ROOT / "app"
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


class EkoFaturaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_DIR), **kwargs)

    def _send_json(self, data: dict | list, status: int = 200) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _qs_helpers(self, qs: dict):
        def get_f(key: str, default: float) -> float:
            try:
                return float(qs.get(key, [default])[0])
            except (ValueError, TypeError):
                return default

        def get_i(key: str, default: int) -> int:
            try:
                return int(float(qs.get(key, [default])[0]))
            except (ValueError, TypeError):
                return default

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
                mevcut_dogalgaz_sm3=float(payload.get("dogalgaz_sm3", 248.0)),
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
        get_f, get_i = self._qs_helpers(qs)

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
            sonuc = hesapla_tam_hane(
                elektrik_kwh=get_f("elektrik", 275),
                dogalgaz_sm3=get_f("dogalgaz", 248),
                su_m3=get_f("su", 16),
                butce_limiti_tl=get_f("butce", 6500),
                ay=get_i("ay", 12),
                ayin_gunu=get_i("gun", 14),
                kisi_sayisi=get_i("kisi", 4),
                tarife_tipi=qs.get("tarife", ["tek_zamanli"])[0],
                tasarruf_hedef_pct=get_f("tasarruf", 15),
                istanbul_katilim_pct=get_f("katilim", 5),
            )
            self._send_json(sonuc)
            return
        if parsed.path == "/api/sayac":
            sonuc = hesapla_sayac_endeksi(
                el_ilk=get_f("el_ilk", 12400),
                el_son=get_f("el_son", 12528),
                dg_ilk=get_f("dg_ilk", 4800),
                dg_son=get_f("dg_son", 4916),
                su_ilk=get_f("su_ilk", 310),
                su_son=get_f("su_son", 317.5),
                gecen_gun=get_i("gun", 14),
                ay=get_i("ay", 12),
                tarife_tipi=qs.get("tarife", ["tek_zamanli"])[0],
            )
            self._send_json(sonuc)
            return
        if parsed.path == "/api/tersine-butce":
            sonuc = hesapla_tersine_butce(
                toplam_butce_tl=get_f("butce", 4200),
                ay=get_i("ay", 12),
                kisi_sayisi=get_i("kisi", 3),
                el_pay_pct=get_f("el_pay", 22),
                dg_pay_pct=get_f("dg_pay", 60),
                su_pay_pct=get_f("su_pay", 18),
            )
            self._send_json(sonuc)
            return
        super().do_GET()

    def log_message(self, format: str, *args) -> None:
        return


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    server = ThreadingHTTPServer(("127.0.0.1", port), EkoFaturaHandler)
    print(f"EkoFatura çalışıyor -> http://127.0.0.1:{port}")
    print("Durdurmak için CTRL+C tuşlarına basın.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nSunucu kapatıldı.")


if __name__ == "__main__":
    main()
