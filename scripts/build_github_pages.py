"""
EkoFatura — GitHub Pages Statik Yayın Oluşturucu (docs/)
Hem v3 Sade Liquid Glass (docs/index.html) hem v2 Detaylı Liquid Glass (docs/v2/index.html)
sürümlerini herkesin tarayıcıdan erişebileceği statik GitHub Pages sitesine paketler.
"""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
DOCS_DATA = DOCS / "data"
DOCS_V2 = DOCS / "v2"


def copy_tree(src: Path, dst: Path) -> None:
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)


def build() -> None:
    DOCS_DATA.mkdir(parents=True, exist_ok=True)
    DOCS_V2.mkdir(parents=True, exist_ok=True)

    # 1. Veri JSON dosyaları (gerçek 2026 tarifeleri + 61.370 satır analiz özeti)
    shutil.copy2(ROOT / "data" / "tarifeler_2026.json", DOCS_DATA / "tarifeler_2026.json")
    shutil.copy2(ROOT / "data" / "analiz_ozeti.json", DOCS_DATA / "analiz_ozeti.json")

    # 2. v3 Sade Liquid Glass -> docs/ köküne (https://zranex.github.io/ekofatura-cop31/)
    v3_src = ROOT / "app_simple"
    copy_tree(v3_src / "fonts", DOCS / "fonts")
    outfit_css = (DOCS / "fonts" / "outfit.css").read_text(encoding="utf-8")
    outfit_css = outfit_css.replace("url(/fonts/", "url(./")
    (DOCS / "fonts" / "outfit.css").write_text(outfit_css, encoding="utf-8")
    shutil.copy2(v3_src / "styles.css", DOCS / "styles.css")
    shutil.copy2(v3_src / "app.js", DOCS / "app.js")

    v3_html = (v3_src / "index.html").read_text(encoding="utf-8")
    v3_html = v3_html.replace('href="/fonts/outfit.css"', 'href="./fonts/outfit.css"')
    v3_html = v3_html.replace('href="/styles.css"', 'href="./styles.css"')
    v3_html = v3_html.replace(
        '<script src="/app.js"></script>',
        '<script>window.__EKO_DATA_BASE = "./data";</script>\n  <script src="./eko_static_api.js"></script>\n  <script src="./app.js"></script>',
    )
    # Üst çubuğa Detaylı v2 ve 5 Slayt Sunum hızlı bağlantıları ekle
    v3_html = v3_html.replace(
        '<div class="nav-right">',
        '<div class="nav-right">\n        <a class="pill-sm" href="./v2/" style="text-decoration:none;">Detaylı v2</a>',
    )
    (DOCS / "index.html").write_text(v3_html, encoding="utf-8")

    # 3. v2 Detaylı Liquid Glass -> docs/v2/ (https://zranex.github.io/ekofatura-cop31/v2/)
    v2_src = ROOT / "app_glass"
    shutil.copy2(v2_src / "styles.css", DOCS_V2 / "styles.css")
    shutil.copy2(v2_src / "app.js", DOCS_V2 / "app.js")

    v2_html = (v2_src / "index.html").read_text(encoding="utf-8")
    v2_html = v2_html.replace('href="/fonts/outfit.css"', 'href="../fonts/outfit.css"')
    v2_html = v2_html.replace('href="/styles.css"', 'href="./styles.css"')
    v2_html = v2_html.replace(
        '<script src="/app.js"></script>',
        '<script>window.__EKO_DATA_BASE = "../data";</script>\n  <script src="../eko_static_api.js"></script>\n  <script src="./app.js"></script>',
    )
    v2_html = v2_html.replace(
        '<div class="topbar-controls">',
        '<div class="topbar-controls">\n          <a class="glass-btn" href="../" style="text-decoration:none;">Sade v3</a>',
    )
    (DOCS_V2 / "index.html").write_text(v2_html, encoding="utf-8")

    # 4. 5 Slaytlık görsel sunumun font yolunu docs/fonts/outfit.css yap (GitHub Pages'te de kusursuz çalışsın)
    sunum_path = DOCS / "sunum_5_slayt.html"
    if sunum_path.exists():
        sunum_txt = sunum_path.read_text(encoding="utf-8")
        sunum_txt = sunum_txt.replace("../app_simple/fonts/outfit.css", "./fonts/outfit.css")
        sunum_path.write_text(sunum_txt, encoding="utf-8")

    # 5. Jekyll devre dışı bırak (.nojekyll)
    (DOCS / ".nojekyll").write_text("", encoding="utf-8")
    print("GitHub Pages statik yayini (docs/ ve docs/v2/) basariyla olusturuldu.")


if __name__ == "__main__":
    build()
