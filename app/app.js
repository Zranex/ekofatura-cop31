// EkoFatura — 5 Sekmeli Etkileşimli İstemci, Açık/Koyu Tema ve Çevrimdışı SVG Grafik Motoru

const fmtNum = (n, dec = 0) =>
  Number(n || 0).toLocaleString("tr-TR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
const fmtTL = (n) => `${fmtNum(n, 0)} TL`;

const PRESETS = {
  aile:    { elektrik: 265, dogalgaz: 245, su: 15, butce: 6500, kisi: 4, ay: 12, gun: 14, tarife: "tek_zamanli", tasarruf: 15, katilim: 5 },
  ogrenci: { elektrik: 185, dogalgaz: 165, su: 10, butce: 4200, kisi: 3, ay: 12, gun: 14, tarife: "tek_zamanli", tasarruf: 15, katilim: 5 },
  ucurum:  { elektrik: 335, dogalgaz: 272, su: 22, butce: 6500, kisi: 4, ay: 12, gun: 18, tarife: "tek_zamanli", tasarruf: 15, katilim: 5 },
};

const els = {
  elektrik: document.getElementById("in-el"),
  dogalgaz: document.getElementById("in-dg"),
  su:       document.getElementById("in-su"),
  butce:    document.getElementById("in-butce"),
  kisi:     document.getElementById("in-kisi"),
  ay:       document.getElementById("in-ay"),
  gun:      document.getElementById("in-gun"),
  tarife:   document.getElementById("in-tarife"),
  tasarruf: document.getElementById("in-tasarruf"),
  katilim:  document.getElementById("in-katilim"),
};

let cihazKatalog = [];
let sonSayac = null;
let sonTersine = null;
let sonCihaz = null;

// --- SEKME & TEMA ---
function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabId}`));
}

function toggleTheme() {
  const html = document.documentElement;
  const dark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", dark ? "light" : "dark");
  document.getElementById("btn-theme").textContent = dark ? "🌙 Koyu Tema" : "☀️ Açık Tema";
}

// --- SEKME 1 & 5: GENEL BAKIŞ & İSTANBUL ETKİSİ ---
async function guncelleGenel() {
  document.getElementById("val-el").textContent = els.elektrik.value;
  document.getElementById("val-dg").textContent = els.dogalgaz.value;
  document.getElementById("val-su").textContent = els.su.value;
  document.getElementById("val-katilim").textContent = els.katilim.value;

  const qs = new URLSearchParams({
    elektrik: els.elektrik.value,
    dogalgaz: els.dogalgaz.value,
    su: els.su.value,
    butce: els.butce.value,
    kisi: els.kisi.value,
    ay: els.ay.value,
    gun: els.gun.value,
    tarife: els.tarife.value,
    tasarruf: els.tasarruf.value,
    katilim: els.katilim.value,
  });

  const d = await (await fetch(`/api/hesapla?${qs}`)).json();
  const { elektrik: el, dogalgaz: dg, su, ozet, tasarruf_simulasyonu: ts, istanbul_etki: ist, oneriler } = d;

  // KPIs
  document.getElementById("kpi-toplam-tl").textContent = fmtTL(ozet.toplam_tl);
  document.getElementById("kpi-kisi-sub").textContent =
    `Kişi başı: ${fmtTL(ozet.kisi_basi_tl)} (${ozet.kisi_sayisi} kişi) · ⚡${fmtNum(el.tutar_tl)} · 🔥${fmtNum(dg.tutar_tl)} · 💧${fmtNum(su.tutar_tl)}`;

  const badge = document.getElementById("kpi-butce-badge");
  badge.textContent = ozet.butce_durum;
  badge.className = "badge " + (ozet.butce_durum === "AŞILDI" ? "badge-danger" : ozet.butce_durum === "RİSKLİ" ? "badge-warn" : "badge-ok");

  document.getElementById("kpi-oran-badge").textContent = `%${fmtNum(ozet.butce_orani_pct, 1)}`;
  document.getElementById("kpi-kota-tl").textContent = `${fmtNum(ozet.kalan_gunluk_kota_tl, 0)} TL/gün`;
  const bar = document.getElementById("butce-bar");
  bar.style.width = `${Math.min(ozet.butce_orani_pct, 100)}%`;
  bar.style.background = ozet.butce_durum === "AŞILDI" ? "#dc2626" : ozet.butce_durum === "RİSKLİ" ? "#d97706" : "#059669";
  document.getElementById("kpi-kota-sub").textContent =
    ozet.kalan_butce_tl >= 0
      ? `Bütçene ${fmtTL(ozet.kalan_butce_tl)} pay var · Kalan ${ozet.kalan_gun} gün`
      : `Bütçeni ${fmtTL(Math.abs(ozet.kalan_butce_tl))} aşıyorsun! (Mevcut: ${fmtNum(ozet.gunluk_mevcut_hiz_tl, 0)} TL/gün)`;

  document.getElementById("kpi-co2-kg").textContent = `${fmtNum(ozet.toplam_co2_kg, 0)} kg CO₂e`;
  document.getElementById("kpi-agac-sub").textContent = `Yıllık dengeleme için ~${fmtNum(ozet.hane_agac_esdegeri_yillik, 0)} yetişkin ağaç`;

  document.getElementById("kpi-hedef-badge").textContent = `-%${ts.hedef_pct} Hedef`;
  document.getElementById("kpi-kazanc-tl").textContent = `${fmtTL(ts.aylik_kazanc_tl)}/ay`;
  document.getElementById("kpi-kazanc-sub").textContent = `Yılda ${fmtTL(ts.yillik_kazanc_tl)} ve ${fmtNum(ts.yillik_co2_azaltim_kg, 0)} kg CO₂e`;

  // Slider altları
  document.getElementById("tl-el").textContent = fmtTL(el.tutar_tl);
  document.getElementById("kad-el").textContent = el.kademe_durum;
  document.getElementById("co2-el").textContent = `${fmtNum(el.co2_kg, 1)} kg CO₂e`;

  document.getElementById("tl-dg").textContent = fmtTL(dg.tutar_tl);
  document.getElementById("kad-dg").textContent = dg.kademe_durum;
  document.getElementById("co2-dg").textContent = `${fmtNum(dg.co2_kg, 1)} kg CO₂e`;

  document.getElementById("tl-su").textContent = fmtTL(su.tutar_tl);
  document.getElementById("kad-su").textContent = su.kademe_durum;
  document.getElementById("co2-su").textContent = `${fmtNum(su.co2_kg, 1)} kg CO₂e`;

  // Kademe Radarı
  const setRadar = (prefix, pct, sub) => {
    document.getElementById(`rad-${prefix}-pct`).textContent = `%${fmtNum(pct, 0)}`;
    const b = document.getElementById(`rad-${prefix}-bar`);
    b.style.width = `${Math.min(pct, 100)}%`;
    b.style.background = pct > 100 ? "#dc2626" : pct >= 85 ? "#d97706" : "#059669";
    document.getElementById(`rad-${prefix}-sub`).textContent = sub;
  };
  setRadar("el", (el.kwh / 240) * 100, el.kwh > 240 ? `+${fmtNum(el.kwh - 240)} kWh 2. kademede` : `240 kWh'e ${fmtNum(240 - el.kwh)} kWh kaldı`);
  setRadar("dg", (dg.sm3 / dg.ay_siniri_sm3) * 100, dg.kademe_ucurum_farki_tl > 0 ? `UÇURUM! +${fmtTL(dg.kademe_ucurum_farki_tl)}` : `${fmtNum(dg.ay_siniri_sm3)} Sm³ sınırına ${fmtNum(dg.sinira_kalan_sm3, 1)} kaldı`);
  setRadar("su", (su.m3 / 15) * 100, su.m3 > 15 ? `Üst kademe (+${fmtNum(su.m3 - 15, 1)} m³)` : `15 m³ sınırına ${fmtNum(15 - su.m3, 1)} kaldı`);

  // Uyarılar
  const list = document.getElementById("alert-list");
  list.innerHTML = "";
  oneriler.forEach((msg) => {
    const div = document.createElement("div");
    div.className = "alert-item " + (msg.startsWith("KRİTİK") ? "danger" : (msg.includes("UYARISI") || msg.includes("YAKIN") ? "warn" : ""));
    div.textContent = msg;
    list.appendChild(div);
  });

  // İstanbul Ölçek
  document.getElementById("ist-hane-badge").textContent = `${fmtNum(ist.katilim_hane, 0)} hane (%${ist.katilim_pct})`;
  document.getElementById("val-katilim-hane").textContent = fmtNum(ist.katilim_hane, 0);
  document.getElementById("ist-hedef-txt").textContent = `%${ts.hedef_pct}`;
  document.getElementById("ist-mwh").textContent = `${fmtNum(ist.yillik_elektrik_tasarruf_mwh, 0)} MWh`;
  document.getElementById("ist-dg").textContent = `${fmtNum(ist.yillik_dogalgaz_tasarruf_sm3, 0)} Sm³`;
  document.getElementById("ist-su").textContent = `${fmtNum(ist.yillik_su_tasarruf_m3, 0)} m³`;
  document.getElementById("ist-co2").textContent = `${fmtNum(ist.yillik_co2_azaltim_ton, 0)} ton`;
  document.getElementById("ist-agac").textContent = `≈ ${fmtNum(ist.esdeger_agac, 0)} yetişkin ağaç/yıl`;
}

// --- SEKME 2A: GERÇEK SAYAÇ ENDEKSİ ---
async function guncelleSayac() {
  const qs = new URLSearchParams({
    el_ilk: document.getElementById("m-el-ilk").value,
    el_son: document.getElementById("m-el-son").value,
    dg_ilk: document.getElementById("m-dg-ilk").value,
    dg_son: document.getElementById("m-dg-son").value,
    su_ilk: document.getElementById("m-su-ilk").value,
    su_son: document.getElementById("m-su-son").value,
    gun: document.getElementById("m-gun").value,
    ay: els.ay.value,
    tarife: els.tarife.value,
  });
  sonSayac = await (await fetch(`/api/sayac?${qs}`)).json();
  const g = sonSayac.gerceklesen;
  const p = sonSayac.ay_sonu_tahmin;
  document.getElementById("m-simdi-tl").textContent = fmtTL(g.toplam_tl);
  document.getElementById("m-simdi-detay").textContent = `⚡ ${g.elektrik_kwh} kWh · 🔥 ${g.dogalgaz_sm3} Sm³ · 💧 ${g.su_m3} m³`;
  document.getElementById("m-proj-tl").textContent = fmtTL(p.toplam_tl);
  document.getElementById("m-proj-detay").textContent = `⚡ ${p.elektrik_kwh} kWh · 🔥 ${p.dogalgaz_sm3} Sm³ · 💧 ${p.su_m3} m³`;

  const uyari = document.getElementById("m-ucurum-uyari");
  if (p.dogalgaz_ucurum_riski) {
    uyari.style.display = "block";
    uyari.textContent = `⚠️ MEVCUT HIZLA AY SONUNDA DOĞALGAZ KADEME UÇURUMUNA GİRİYORSUNUZ (${p.dogalgaz_sm3} Sm³)! Tüm doğalgaz faturanız 26,33 TL/Sm³ üzerinden kesilebilir.`;
  } else {
    uyari.style.display = "none";
  }
}

// --- SEKME 2B: TERSİNE BÜTÇE HESAPLAYICI ---
async function guncelleTersineButce() {
  const qs = new URLSearchParams({
    butce: document.getElementById("tb-butce").value,
    kisi: document.getElementById("tb-kisi").value,
    ay: els.ay.value,
    el_pay: document.getElementById("tb-el-pay").value,
    dg_pay: document.getElementById("tb-dg-pay").value,
    su_pay: document.getElementById("tb-su-pay").value,
  });
  sonTersine = await (await fetch(`/api/tersine-butce?${qs}`)).json();
  document.getElementById("tb-kisi-tl").textContent = fmtTL(sonTersine.kisi_basi_tl);
  document.getElementById("tb-gun-tl").textContent = `${fmtNum(sonTersine.gunluk_max_tl, 0)} TL/gün`;
  document.getElementById("tb-co2").textContent = `${fmtNum(sonTersine.max_co2_kg, 0)} kg`;

  document.getElementById("tb-el-out").innerHTML =
    `<strong>⚡ Elektrik Kotan (${fmtTL(sonTersine.elektrik.butce_tl)}):</strong> Maksimum <strong>${sonTersine.elektrik.max_kwh} kWh/ay</strong> (günlük ${sonTersine.elektrik.gunluk_max_kwh} kWh) — ${sonTersine.elektrik.not}`;
  document.getElementById("tb-dg-out").innerHTML =
    `<strong>🔥 Doğalgaz Kotan (${fmtTL(sonTersine.dogalgaz.butce_tl)}):</strong> Maksimum <strong>${sonTersine.dogalgaz.max_sm3} Sm³/ay</strong> (günlük ${sonTersine.dogalgaz.gunluk_max_sm3} Sm³) — ${sonTersine.dogalgaz.not}`;
  document.getElementById("tb-su-out").innerHTML =
    `<strong>💧 Su Kotan (${fmtTL(sonTersine.su.butce_tl)}):</strong> Maksimum <strong>${sonTersine.su.max_m3} m³/ay</strong> (günlük ${fmtNum(sonTersine.su.gunluk_max_litre)} litre) — ${sonTersine.su.not}`;
}

// --- SEKME 3: CİHAZ & YEŞİL SAAT PLANLAYICI ---
function renderCihazTablosu() {
  const tbody = document.getElementById("device-tbody");
  tbody.innerHTML = "";
  cihazKatalog.forEach((c) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${c.ad}</strong><br><small style="color:var(--muted)">${c.kwh_birim} kWh · ${c.birim}</small></td>
      <td><input type="number" class="dev-adet" data-id="${c.id}" min="0" max="80" value="${c.varsayilan_adet}" /></td>
      <td>
        <select class="dev-dilim" data-id="${c.id}">
          <option value="puant" ${c.varsayilan_dilim === "puant" ? "selected" : ""}>Puant 17–22 (7,00 TL)</option>
          <option value="gunduz" ${c.varsayilan_dilim === "gunduz" ? "selected" : ""}>Gündüz 06–17 (4,92 TL)</option>
          <option value="gece" ${c.varsayilan_dilim === "gece" ? "selected" : ""}>Gece 22–06 (3,26 TL)</option>
        </select>
      </td>
      <td id="dev-kwh-${c.id}">—</td>
      <td id="dev-tl-${c.id}">—</td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("input, select").forEach((el) => {
    el.addEventListener("input", guncelleCihazlar);
    el.addEventListener("change", guncelleCihazlar);
  });
}

async function guncelleCihazlar() {
  const girdiler = cihazKatalog.map((c) => ({
    id: c.id,
    adet: Number(document.querySelector(`.dev-adet[data-id="${c.id}"]`).value || 0),
    dilim: document.querySelector(`.dev-dilim[data-id="${c.id}"]`).value,
  }));
  const kombiDeg = Number(document.getElementById("in-kombi").value);
  const dusDk = Number(document.getElementById("in-dus").value);
  document.getElementById("val-kombi").textContent = kombiDeg.toFixed(1);
  document.getElementById("val-dus").textContent = dusDk;

  const res = await fetch("/api/cihazlar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      cihazlar: girdiler,
      kombi_derece: kombiDeg,
      dogalgaz_sm3: Number(els.dogalgaz.value),
      dus_dakika: dusDk,
      kisi: Number(els.kisi.value),
      ay: Number(els.ay.value),
    }),
  });
  sonCihaz = await res.json();

  sonCihaz.cihazlar.forEach((c) => {
    document.getElementById(`dev-kwh-${c.id}`).textContent = `${c.aylik_kwh} kWh`;
    document.getElementById(`dev-tl-${c.id}`).innerHTML =
      `<strong>${fmtTL(c.mevcut_tl)}</strong>` +
      (c.kazanc_tl > 0 ? `<br><small style="color:var(--emerald-dark)">-${fmtTL(c.kazanc_tl)} mümkün</small>` : "");
  });

  document.getElementById("kombi-sm3-sub").textContent = `${sonCihaz.kombi.eski_sm3} Sm³ → ${sonCihaz.kombi.yeni_sm3} Sm³ (-${sonCihaz.kombi.co2_kazanc_kg} kg CO₂e)`;
  document.getElementById("kombi-tl-sub").textContent = `+${fmtTL(sonCihaz.kombi.kazanc_tl)}/ay`;
  document.getElementById("dus-m3-sub").textContent = `${sonCihaz.dus.kazanc_m3} m³/ay su tasarrufu`;
  document.getElementById("dus-tl-sub").textContent = `+${fmtTL(sonCihaz.dus.kazanc_tl)}/ay`;

  document.getElementById("cihaz-el-kazanc").textContent = fmtTL(sonCihaz.elektrik_saat_kaydirma_kazanc_tl);
  document.getElementById("cihaz-top-kazanc").textContent = `${fmtTL(sonCihaz.toplam_aylik_kazanc_tl)}/ay`;
  document.getElementById("cihaz-yil-kazanc").textContent = `Yılda ${fmtTL(sonCihaz.toplam_yillik_kazanc_tl)}`;
  document.getElementById("cihaz-co2-kazanc").textContent = `${fmtNum(sonCihaz.toplam_aylik_co2_kazanc_kg, 0)} kg`;
  document.getElementById("cihaz-ozet-not").innerHTML =
    `<strong>Toplam Cihaz Yükü:</strong> ${sonCihaz.toplam_aylik_kwh} kWh/ay · Mevcut 3 zamanlı elektrik: <strong>${fmtTL(sonCihaz.mevcut_elektrik_3z_tl)}</strong> → Yeşil/Gece saatine kaydırınca: <strong>${fmtTL(sonCihaz.optimize_elektrik_3z_tl)}</strong>.`;
}

// --- SEKME 4: ÇEVRİMDIŞI SVG GRAFİKLER ---
function renderEpiasChart(epias) {
  const rows = epias.saatlik_profil;
  const W = 440, H = 235, padL = 42, padR = 32, padT = 16, padB = 28;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const maxPtf = Math.max(...rows.map((r) => r.avg_ptf_try_mwh_2023)) * 1.1;
  const barW = plotW / rows.length - 3;

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="EPİAŞ 24 Saatlik Fiyat ve Yenilenebilir">`;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--grid-line)" stroke-dasharray="3,3" />`;
    svg += `<text x="${padL - 5}" y="${y + 4}" text-anchor="end" font-size="9.5" fill="var(--muted)">${Math.round(maxPtf * (1 - i / 4))}</text>`;
  }

  const linePts = [];
  rows.forEach((r, idx) => {
    const x = padL + idx * (plotW / rows.length) + 1.5;
    const bh = (r.avg_ptf_try_mwh_2023 / maxPtf) * plotH;
    const color = r.epdk_2026_tl_kwh >= 7 ? "#dc2626" : r.epdk_2026_tl_kwh >= 4 ? "#0284c7" : "#059669";
    svg += `<rect x="${x.toFixed(1)}" y="${(padT + plotH - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="2.5" fill="${color}" opacity="0.86">
      <title>${r.label} | PTF: ${fmtNum(r.avg_ptf_try_mwh_2023)} TL/MWh | EPDK: ${r.epdk_2026_tl_kwh} TL/kWh | Yenilenebilir: %${r.renewables_share_2023_pct} | CO₂: ${r.co2_intensity_2023_g_kwh} g/kWh</title>
    </rect>`;
    const ry = padT + plotH - ((r.renewables_share_2023_pct - 28) / 18) * plotH;
    linePts.push(`${(x + barW / 2).toFixed(1)},${Math.max(padT, Math.min(padT + plotH, ry)).toFixed(1)}`);
    if (idx % 3 === 0) svg += `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${r.hour}</text>`;
  });

  svg += `<polyline fill="none" stroke="#f59e0b" stroke-width="2.5" points="${linePts.join(" ")}" />`;
  svg += `</svg>`;
  document.getElementById("chart-epias").innerHTML = svg;
  const c = epias.en_ucuz_ptf_saat_2023, p = epias.en_pahali_ptf_saat_2023;
  document.getElementById("insight-epias").innerHTML =
    `<strong>Bulgu:</strong> En ucuz PTF <strong>${c.label} (${fmtNum(c.avg_ptf_try_mwh_2023)} TL/MWh)</strong>, en pahalı puant <strong>${p.label} (${fmtNum(p.avg_ptf_try_mwh_2023)} TL/MWh, +%55)</strong>. En kirli saat 06:00 (486 gCO₂/kWh).`;
}

function renderOwidChart(owid) {
  const rows = owid.filter((r) => r.year >= 2010);
  const W = 440, H = 235, padL = 36, padR = 30, padT = 16, padB = 28;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const stepX = plotW / Math.max(rows.length - 1, 1);

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Türkiye 2010-2025 Temiz Enerji Dönüşümü">`;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--grid-line)" stroke-dasharray="3,3" />`;
    svg += `<text x="${padL - 5}" y="${y + 4}" text-anchor="end" font-size="9.5" fill="var(--muted)">%${Math.round(60 * (1 - i / 4))}</text>`;
  }

  const renPts = [], solPts = [], co2Pts = [];
  rows.forEach((r, i) => {
    const x = padL + i * stepX;
    renPts.push(`${x.toFixed(1)},${(padT + plotH - (r.renewables_share_pct / 60) * plotH).toFixed(1)}`);
    solPts.push(`${x.toFixed(1)},${(padT + plotH - (r.solar_share_pct / 60) * plotH).toFixed(1)}`);
    const cy = padT + plotH - ((r.carbon_intensity_g_kwh - 350) / 300) * plotH;
    co2Pts.push(`${x.toFixed(1)},${Math.max(padT, Math.min(padT + plotH, cy)).toFixed(1)}`);
    if (i % 3 === 0 || i === rows.length - 1) svg += `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${r.year}</text>`;
  });

  svg += `<polygon points="${padL},${padT + plotH} ${solPts.join(" ")} ${(padL + plotW).toFixed(1)},${padT + plotH}" fill="#f59e0b" opacity="0.22" />`;
  svg += `<polyline fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3" points="${co2Pts.join(" ")}" />`;
  svg += `<polyline fill="none" stroke="#059669" stroke-width="2.8" points="${renPts.join(" ")}" />`;
  svg += `<polyline fill="none" stroke="#f59e0b" stroke-width="2.4" points="${solPts.join(" ")}" />`;
  rows.forEach((r, i) => {
    const x = padL + i * stepX, y = padT + plotH - (r.renewables_share_pct / 60) * plotH;
    svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#059669"><title>${r.year} | Yenilenebilir: %${r.renewables_share_pct} | Güneş: %${r.solar_share_pct} | CO₂: ${r.carbon_intensity_g_kwh} g/kWh</title></circle>`;
  });
  svg += `</svg>`;
  document.getElementById("chart-owid").innerHTML = svg;
  const last = rows[rows.length - 1];
  document.getElementById("insight-owid").innerHTML =
    `<strong>COP31 Trendi:</strong> Güneş payı 2021→${last.year} arasında <strong>%4,05 → %${last.solar_share_pct}</strong>'e (2,6 kat) çıktı; toplam yenilenebilir payı <strong>%${last.renewables_share_pct}</strong>.`;
}

function renderIstanbulChart(ist) {
  const rows = ist.aylik_iklim;
  const W = 440, H = 235, padL = 36, padR = 30, padT = 16, padB = 28;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const maxDD = Math.max(...rows.map((r) => Math.max(r.heating_degree_days, r.cooling_degree_days))) * 1.12;
  const barW = plotW / rows.length - 6;

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="İstanbul Aylık Isıtma ve Soğutma Derece Günü">`;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--grid-line)" stroke-dasharray="3,3" />`;
    svg += `<text x="${padL - 5}" y="${y + 4}" text-anchor="end" font-size="9.5" fill="var(--muted)">${Math.round(maxDD * (1 - i / 4))}</text>`;
  }

  const tempPts = [];
  rows.forEach((r, idx) => {
    const x = padL + idx * (plotW / rows.length) + 3;
    const hHdd = (r.heating_degree_days / maxDD) * plotH;
    const hCdd = (r.cooling_degree_days / maxDD) * plotH;
    svg += `<rect x="${x.toFixed(1)}" y="${(padT + plotH - hHdd).toFixed(1)}" width="${(barW * 0.65).toFixed(1)}" height="${hHdd.toFixed(1)}" rx="2.5" fill="#dc2626" opacity="0.82"><title>${r.label} | Sıcaklık: ${r.avg_temp_c}°C | Isıtma HDD: ${r.heating_degree_days}</title></rect>`;
    if (hCdd > 0.5) svg += `<rect x="${(x + barW * 0.68).toFixed(1)}" y="${(padT + plotH - hCdd).toFixed(1)}" width="${(barW * 0.45).toFixed(1)}" height="${hCdd.toFixed(1)}" rx="2.5" fill="#0284c7" opacity="0.85"><title>${r.label} | Soğutma CDD: ${r.cooling_degree_days}</title></rect>`;
    const ty = padT + plotH - (r.avg_temp_c / 32) * plotH;
    tempPts.push(`${(x + barW / 2).toFixed(1)},${Math.max(padT, Math.min(padT + plotH, ty)).toFixed(1)}`);
    svg += `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${r.label}</text>`;
  });
  svg += `<polyline fill="none" stroke="#059669" stroke-width="2.5" points="${tempPts.join(" ")}" />`;
  svg += `</svg>`;
  document.getElementById("chart-istanbul").innerHTML = svg;
  const cold = rows.reduce((a, b) => (a.heating_degree_days > b.heating_degree_days ? a : b));
  const hot = rows.reduce((a, b) => (a.avg_temp_c > b.avg_temp_c ? a : b));
  document.getElementById("insight-istanbul").innerHTML =
    `<strong>İklim-Fatura Bağı:</strong> En soğuk <strong>${cold.label} (${cold.avg_temp_c}°C)</strong> doğalgaz uçurumunu, en sıcak <strong>${hot.label} (${hot.avg_temp_c}°C)</strong> klima elektrik pikini tetikler.`;
}

function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  Object.keys(p).forEach((k) => { if (els[k]) els[k].value = p[k]; });
  document.querySelectorAll(".pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.preset === name));
  guncelleGenel();
  guncelleCihazlar();
}

async function init() {
  document.querySelectorAll(".tab-btn").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
  document.getElementById("btn-theme").addEventListener("click", toggleTheme);
  document.querySelectorAll(".pill-btn").forEach((b) => b.addEventListener("click", () => applyPreset(b.dataset.preset)));

  Object.values(els).forEach((el) => {
    el.addEventListener("input", () => { guncelleGenel(); guncelleTersineButce(); });
    el.addEventListener("change", () => { guncelleGenel(); guncelleSayac(); guncelleTersineButce(); guncelleCihazlar(); });
  });

  ["m-el-ilk", "m-el-son", "m-dg-ilk", "m-dg-son", "m-su-ilk", "m-su-son", "m-gun"].forEach((id) =>
    document.getElementById(id).addEventListener("input", guncelleSayac)
  );
  ["tb-butce", "tb-kisi", "tb-el-pay", "tb-dg-pay", "tb-su-pay"].forEach((id) =>
    document.getElementById(id).addEventListener("input", guncelleTersineButce)
  );
  ["in-kombi", "in-dus"].forEach((id) => document.getElementById(id).addEventListener("input", guncelleCihazlar));

  document.getElementById("btn-sayac-aktar").addEventListener("click", () => {
    if (!sonSayac) return;
    els.elektrik.value = Math.min(650, Math.max(40, Math.round(sonSayac.ay_sonu_tahmin.elektrik_kwh)));
    els.dogalgaz.value = Math.min(420, Math.max(10, Math.round(sonSayac.ay_sonu_tahmin.dogalgaz_sm3)));
    els.su.value = Math.min(45, Math.max(3, Math.round(sonSayac.ay_sonu_tahmin.su_m3)));
    els.gun.value = document.getElementById("m-gun").value;
    guncelleGenel();
    switchTab("overview");
  });

  document.getElementById("btn-tb-aktar").addEventListener("click", () => {
    if (!sonTersine) return;
    els.butce.value = sonTersine.toplam_butce_tl;
    els.kisi.value = sonTersine.kisi_sayisi;
    els.elektrik.value = Math.min(650, Math.max(40, Math.round(sonTersine.elektrik.max_kwh)));
    els.dogalgaz.value = Math.min(420, Math.max(10, Math.round(sonTersine.dogalgaz.max_sm3)));
    els.su.value = Math.min(45, Math.max(3, Math.round(sonTersine.su.max_m3)));
    guncelleGenel();
    switchTab("overview");
  });

  document.getElementById("btn-yesil-kaydir").addEventListener("click", () => {
    ["camasir", "bulasik", "kurutma", "firin"].forEach((id) => {
      const sel = document.querySelector(`.dev-dilim[data-id="${id}"]`);
      if (sel) sel.value = "gece";
    });
    guncelleCihazlar();
  });

  document.getElementById("btn-cihaz-aktar").addEventListener("click", () => {
    if (!sonCihaz) return;
    els.elektrik.value = Math.min(650, Math.max(40, Math.round(sonCihaz.toplam_aylik_kwh)));
    els.dogalgaz.value = Math.min(420, Math.max(10, Math.round(sonCihaz.kombi.yeni_sm3)));
    els.tarife.value = "uc_zamanli";
    guncelleGenel();
    switchTab("overview");
  });

  document.querySelectorAll(".scale-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".scale-pill").forEach((x) => x.classList.remove("active"));
      pill.classList.add("active");
      els.katilim.value = pill.dataset.katilim;
      guncelleGenel();
    });
  });

  const [analiz, katalog] = await Promise.all([
    fetch("/api/analiz").then((r) => r.json()),
    fetch("/api/cihaz-katalogu").then((r) => r.json()),
  ]);
  cihazKatalog = katalog;
  renderCihazTablosu();
  renderEpiasChart(analiz.epias_saatlik);
  renderOwidChart(analiz.owid_yillik);
  renderIstanbulChart(analiz.istanbul_iklim);

  await Promise.all([guncelleGenel(), guncelleSayac(), guncelleTersineButce(), guncelleCihazlar()]);
}

init();
