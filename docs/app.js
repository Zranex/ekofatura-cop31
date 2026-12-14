// EkoFatura v3 — Minimal Liquid Glass Client

const fmt = (n, d = 0) => Number(n || 0).toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtTL = (n) => `${fmt(n, 0)} TL`;

const SINIFLAR = ["A+++", "A++", "A+", "A", "B", "C", "D"];
const sinifRenk = (k) => (k === "A+++" || k === "A++" ? "#10a37f" : k === "A+" || k === "A" ? "#65a30d" : k === "B" ? "#d97706" : "#dc2626");
const EXCL_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="7" x2="12" y2="13"/><circle cx="12" cy="17" r="0.8" fill="currentColor"/></svg>`;

let profiller = [];
let seciliId = "aile";
let katalog = [];
let katilimPct = 5;
let sonSayac = null;
let sonTersine = null;
let sonCihaz = null;
let sonAksiyonlar = [];
let undoSnapshot = null;
let toastTimer = null;
let liveTimer = null;
let liveActive = false;
let liveDelta = { el: 0, dg: 0, su: 0 };
let liveBaseTotal = null;
let liveLoads = { w: 420, dgSa: 0.34, suSa: 18 };

const elIn = {
  butce: document.getElementById("in-butce"),
  el: document.getElementById("in-el"),
  dg: document.getElementById("in-dg"),
  su: document.getElementById("in-su"),
  ay: document.getElementById("in-ay"),
  kisi: document.getElementById("in-kisi"),
};

const TAB_ORDER = ["ozet", "cihaz", "veri"];
let currentTab = "ozet";

function updateSegIndicator(targetBtn = null, instant = false) {
  const nav = document.getElementById("seg-nav");
  const ind = document.getElementById("seg-indicator");
  const active = targetBtn || nav?.querySelector(".seg-btn.active");
  if (!nav || !ind || !active || active.offsetWidth === 0) return;
  if (instant) ind.style.transition = "none";
  ind.style.width = `${active.offsetWidth}px`;
  ind.style.transform = `translateX(${active.offsetLeft}px)`;
  if (instant) {
    ind.getBoundingClientRect();
    ind.style.transition = "";
  }
}

function setTab(id) {
  const prevIdx = TAB_ORDER.indexOf(currentTab);
  const nextIdx = TAB_ORDER.indexOf(id);
  const dirClass = nextIdx > prevIdx ? "slide-right" : nextIdx < prevIdx ? "slide-left" : "";
  currentTab = id;

  let activeBtn = null;
  document.querySelectorAll(".seg-btn").forEach((b) => {
    const isAct = b.dataset.tab === id;
    b.classList.toggle("active", isAct);
    if (isAct) activeBtn = b;
  });
  updateSegIndicator(activeBtn, false);

  document.querySelectorAll(".panel").forEach((p) => {
    p.classList.remove("active", "slide-right", "slide-left");
    if (p.id === `tab-${id}`) {
      void p.offsetWidth; // trigger smooth slide keyframes cleanly
      p.classList.add("active");
      if (dirClass) p.classList.add(dirClass);
    }
  });
}

function renderAuth() {
  const wrap = document.getElementById("auth-profiles");
  wrap.innerHTML = "";
  profiller.forEach((p) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `prof-item ${p.id === seciliId ? "selected" : ""}`;
    b.innerHTML = `<div><b>${p.ad}</b><small>${p.etiket}</small></div><span class="prof-budget">${fmtTL(p.butce)}</span>`;
    b.addEventListener("click", () => { seciliId = p.id; renderAuth(); });
    wrap.appendChild(b);
  });
}

function uygulaProfil(p, guest = false) {
  elIn.butce.value = p.butce;
  elIn.el.value = p.elektrik;
  elIn.dg.value = p.dogalgaz;
  elIn.su.value = p.su;
  elIn.ay.value = p.ay;
  elIn.kisi.value = p.kisi;
  if (p.sayac) {
    document.getElementById("m-el-ilk").value = p.sayac.el_ilk;
    document.getElementById("m-el-son").value = p.sayac.el_son;
    document.getElementById("m-dg-ilk").value = p.sayac.dg_ilk;
    document.getElementById("m-dg-son").value = p.sayac.dg_son;
    document.getElementById("m-su-ilk").value = p.sayac.su_ilk;
    document.getElementById("m-su-son").value = p.sayac.su_son;
    document.getElementById("m-gun").value = p.gun;
  }
  document.getElementById("tb-butce").value = p.butce;
  document.getElementById("tb-kisi").value = p.kisi;
  document.getElementById("hero-greet").textContent = guest ? "Merhaba, Misafir" : `Merhaba, ${p.ad}`;
  document.getElementById("nav-user-name").textContent = guest ? "Misafir" : p.ad;
}

async function baglanEDevlet() {
  const btn = document.getElementById("btn-connect");
  const sync = document.getElementById("auth-sync");
  btn.disabled = true;
  sync.classList.add("visible");
  await new Promise((r) => setTimeout(r, 750));
  const p = profiller.find((x) => x.id === seciliId) || profiller[0];
  uygulaProfil(p, false);
  await Promise.all([guncelleOzet(), guncelleSayac(), guncelleTersine(), guncelleCihazlar()]);
  document.getElementById("auth-wrap").classList.add("hidden");
  document.getElementById("app-main").classList.add("visible");
  requestAnimationFrame(() => updateSegIndicator(null, true));
  btn.disabled = false;
  sync.classList.remove("visible");
}

async function guncelleOzet() {
  const curEl = Number(elIn.el.value) + liveDelta.el;
  const curDg = Number(elIn.dg.value) + liveDelta.dg;
  const curSu = Number(elIn.su.value) + liveDelta.su;

  document.getElementById("lbl-butce").textContent = fmtTL(elIn.butce.value);
  document.getElementById("lbl-el").textContent = `${fmt(curEl, liveDelta.el > 0 ? 1 : 0)} kWh`;
  document.getElementById("lbl-dg").textContent = `${fmt(curDg, liveDelta.dg > 0 ? 1 : 0)} Sm³`;
  document.getElementById("lbl-su").textContent = `${fmt(curSu, liveDelta.su > 0 ? 2 : 0)} m³`;

  const qs = new URLSearchParams({
    elektrik: curEl.toFixed(2),
    dogalgaz: curDg.toFixed(2),
    su: curSu.toFixed(3),
    butce: elIn.butce.value,
    ay: elIn.ay.value,
    kisi: elIn.kisi.value,
    gun: document.getElementById("m-gun").value || 14,
    katilim: katilimPct,
  });
  const d = await (await fetch(`/api/hesapla?${qs}`)).json();
  const { elektrik: el, dogalgaz: dg, su, ozet, tasarruf_simulasyonu: ts, istanbul_etki: ist, aksiyonlu_oneriler = [] } = d;
  sonAksiyonlar = aksiyonlu_oneriler;

  // Canlı Anlık Toplam + Ayrı Elektrik / Doğalgaz / Su Kartları
  if (liveBaseTotal === null) liveBaseTotal = ozet.toplam_tl;
  const oturumFark = Math.max(0, ozet.toplam_tl - liveBaseTotal);
  const saatlikTl = ozet.gunluk_mevcut_hiz_tl / 24;
  document.getElementById("live-rate").textContent = `${fmt(saatlikTl, 2)} TL/saat`;
  document.getElementById("lv-top-tl").innerHTML = `${fmt(ozet.toplam_tl, 2)}<span>TL</span>`;
  document.getElementById("lv-top-delta").textContent = liveActive ? `+${fmt(oturumFark, 2)} TL akış` : (oturumFark > 0 ? `+${fmt(oturumFark, 2)} TL` : "Anlık");
  document.getElementById("lv-top-sub").textContent = `Günlük hız: ${fmt(ozet.gunluk_mevcut_hiz_tl, 1)} TL/gün`;

  const elWatt = liveActive ? liveLoads.w : Math.round((curEl * 1000) / 720);
  const dgSa = liveActive ? liveLoads.dgSa : +(curDg / 720).toFixed(2);
  const suSa = liveActive ? liveLoads.suSa : Math.round((curSu * 1000) / 720);
  document.getElementById("lv-el-tl").innerHTML = `${fmt(el.tutar_tl, 2)}<span>TL</span>`;
  document.getElementById("lv-el-load").textContent = `${fmt(elWatt)} W`;
  document.getElementById("lv-el-qty").textContent = `${fmt(curEl, 1)} kWh · ${el.kwh > 240 ? "2. kademe" : "1. kademe"}`;

  document.getElementById("lv-dg-tl").innerHTML = `${fmt(dg.tutar_tl, 2)}<span>TL</span>`;
  document.getElementById("lv-dg-load").textContent = `${fmt(dgSa, 2)} Sm³/sa`;
  document.getElementById("lv-dg-qty").textContent = `${fmt(curDg, 1)} Sm³ · ${dg.kademe_ucurum_farki_tl > 0 ? "Üst kademe!" : "1. kademe"}`;

  document.getElementById("lv-su-tl").innerHTML = `${fmt(su.tutar_tl, 2)}<span>TL</span>`;
  document.getElementById("lv-su-load").textContent = `${fmt(suSa)} L/sa`;
  document.getElementById("lv-su-qty").textContent = `${fmt(curSu, 2)} m³ · ${su.m3 > 15 ? "2. kademe" : "1. kademe"}`;

  document.getElementById("hero-tl").innerHTML = `${fmt(ozet.toplam_tl)}<span>TL</span>`;
  const st = document.getElementById("hero-status");
  st.textContent = ozet.butce_durum === "AŞILDI" ? "Bütçe Aşıldı" : ozet.butce_durum === "RİSKLİ" ? "Sınıra Yakın" : "Güvenli";
  st.className = "status-pill " + (ozet.butce_durum === "AŞILDI" ? "danger" : ozet.butce_durum === "RİSKLİ" ? "warn" : "");

  document.getElementById("budget-ratio-txt").textContent = `Bütçe kullanımı %${fmt(ozet.butce_orani_pct, 1)}`;
  document.getElementById("budget-rem-txt").textContent =
    ozet.kalan_butce_tl >= 0 ? `${fmtTL(ozet.kalan_butce_tl)} pay kaldı` : `${fmtTL(Math.abs(ozet.kalan_butce_tl))} aşım`;
  const bar = document.getElementById("budget-bar");
  bar.style.width = `${Math.min(ozet.butce_orani_pct, 100)}%`;
  bar.style.background = ozet.butce_durum === "AŞILDI" ? "#dc2626" : ozet.butce_durum === "RİSKLİ" ? "#ee6a33" : "#10a37f";

  document.getElementById("st-kota").innerHTML = `${fmt(ozet.kalan_gunluk_kota_tl)}<span>TL</span>`;
  document.getElementById("st-co2").innerHTML = `${fmt(ozet.toplam_co2_kg)}<span>kg</span>`;
  document.getElementById("st-tasarruf").innerHTML = `${fmt(ts.aylik_kazanc_tl)}<span>TL/ay</span>`;

  // Baloncuklar ve TL / % dağılım satırları
  const top = Math.max(ozet.toplam_tl, 1);
  const pDg = Math.round((dg.tutar_tl / top) * 100);
  const pEl = Math.round((el.tutar_tl / top) * 100);
  const pSu = Math.max(0, 100 - pDg - pEl);
  document.getElementById("bub-total").textContent = fmtTL(ozet.toplam_tl);
  document.getElementById("bub-dg").innerHTML = `${fmt(dg.tutar_tl)}<em>TL</em>`;
  document.getElementById("bub-el").innerHTML = `${fmt(el.tutar_tl)}<em>TL</em>`;
  document.getElementById("bub-su").innerHTML = `${fmt(su.tutar_tl)}<em>TL</em>`;
  document.getElementById("tl-dg").textContent = fmtTL(dg.tutar_tl);
  document.getElementById("tl-el").textContent = fmtTL(el.tutar_tl);
  document.getElementById("tl-su").textContent = fmtTL(su.tutar_tl);
  document.getElementById("pct-dg").textContent = `(%${pDg})`;
  document.getElementById("pct-el").textContent = `(%${pEl})`;
  document.getElementById("pct-su").textContent = `(%${pSu})`;
  document.getElementById("bar-dg").style.width = `${pDg}%`;
  document.getElementById("bar-el").style.width = `${pEl}%`;
  document.getElementById("bar-su").style.width = `${pSu}%`;
  document.getElementById("lim-dg").textContent = dg.kademe_ucurum_farki_tl > 0 ? "Sınır aşıldı" : `${fmt(dg.sinira_kalan_sm3)} Sm³ kaldı`;
  document.getElementById("lim-el").textContent = el.kwh > 240 ? "2. kademe" : `${fmt(240 - el.kwh)} kWh kaldı`;
  document.getElementById("lim-su").textContent = su.m3 > 15 ? "2. kademe" : `${fmt(15 - su.m3)} m³ kaldı`;

  // Mini Kademe Radar Göstergeleri
  const setGauge = (prefix, ratio, valTxt, subTxt, isDanger, isWarn) => {
    document.getElementById(`${prefix}-val`).textContent = valTxt;
    document.getElementById(`${prefix}-sub`).textContent = subTxt;
    const fill = document.getElementById(`${prefix}-bar`);
    fill.style.width = `${Math.min(100, Math.max(4, ratio))}%`;
    fill.style.background = isDanger ? "#dc2626" : isWarn ? "#ee6a33" : "#10a37f";
  };
  const dgSinir = dg.ay_siniri_sm3 || 259.35;
  setGauge(
    "rg-dg",
    (dg.sm3 / dgSinir) * 100,
    `${fmt(dg.sm3)} / ${fmt(dgSinir)} Sm³`,
    dg.kademe_ucurum_farki_tl > 0 ? `Üst kademe (+${fmtTL(dg.kademe_ucurum_farki_tl)})` : `1. kademede · ${fmt(dg.sinira_kalan_sm3)} Sm³ pay`,
    dg.kademe_ucurum_farki_tl > 0,
    dg.kademe_asim_riski
  );
  setGauge(
    "rg-el",
    (el.kwh / 240) * 100,
    `${fmt(el.kwh)} / 240 kWh`,
    el.kwh > 240 ? `2. kademe · +${fmt(el.kwh - 240)} kWh zamlı` : `1. kademede · ${fmt(240 - el.kwh)} kWh pay`,
    el.kwh > 240,
    el.kwh >= 210
  );
  setGauge(
    "rg-su",
    (su.m3 / 15) * 100,
    `${fmt(su.m3)} / 15 m³`,
    su.m3 > 15 ? `2. kademe · %52 zamlı dilim` : `1. kademede · ${fmt(15 - su.m3)} m³ pay`,
    su.m3 > 15,
    su.m3 >= 13
  );

  // Canlı Aksiyonlu Kademe Radarı ve Öneriler Kartları (Sol Soft Ünlem + Dikey Ayrım + 1 Tıkla Uygula)
  let seriousCount = 0;
  let hasBulkFix = false;
  const grid = document.getElementById("alert-grid");
  grid.innerHTML = "";
  aksiyonlu_oneriler.forEach((item) => {
    const serious = item.seviye === "kritik" || item.seviye === "dikkat";
    if (serious) seriousCount += 1;
    if (item.aksiyon_tipi === "set_values") hasBulkFix = true;

    const div = document.createElement("div");
    div.className = `alert-item ${serious ? "danger" : "safe"}`;
    const co2Pill = item.etki_co2_kg > 0 ? `<span class="alert-co2-pill">-${fmt(item.etki_co2_kg, 1)} kg CO₂e</span>` : "";
    div.innerHTML = `
      <div class="alert-left">
        <span class="excl-ic ${serious ? "red" : "green"}">${EXCL_SVG}</span>
      </div>
      <div class="alert-sep" aria-hidden="true"></div>
      <div class="alert-body">
        <div class="alert-top">
          <span class="alert-title">${item.baslik}</span>
          <span class="alert-tag ${serious ? "red" : "green"}">${item.etiket}</span>
        </div>
        <p class="alert-desc">${item.aciklama}</p>
        <div class="alert-footer">
          <span class="alert-src">${item.kaynak} ${co2Pill}</span>
          <button type="button" class="alert-act-btn" data-aid="${item.id}">${item.aksiyon_etiket}</button>
        </div>
      </div>`;
    div.querySelector(".alert-act-btn").addEventListener("click", () => uygulaAksiyon(item));
    grid.appendChild(div);
  });

  const sumPill = document.getElementById("radar-count-pill");
  sumPill.textContent = seriousCount > 0 ? `${seriousCount} aktif kademe uyarısı` : "Tüm kademeler güvenli";
  sumPill.className = `radar-summary-pill ${seriousCount > 0 ? "warn" : ""}`;

  const allBtn = document.getElementById("btn-apply-all-radar");
  allBtn.style.display = hasBulkFix ? "inline-flex" : "none";

  // İstanbul Etkisi
  document.getElementById("ist-badge").textContent = `${fmt(ist.katilim_hane)} hane (%${ist.katilim_pct})`;
  document.getElementById("i-mwh").innerHTML = `${fmt(ist.yillik_elektrik_tasarruf_mwh)}<span>MWh</span>`;
  document.getElementById("i-dg").innerHTML = `${fmt(ist.yillik_dogalgaz_tasarruf_sm3)}<span>Sm³</span>`;
  document.getElementById("i-su").innerHTML = `${fmt(ist.yillik_su_tasarruf_m3)}<span>m³</span>`;
  document.getElementById("i-co2").innerHTML = `${fmt(ist.yillik_co2_azaltim_ton)}<span>ton</span>`;
  document.getElementById("i-agac").textContent = `~${fmt(ist.esdeger_agac)} ağaç / yıl`;
}

function showToast(msg, showUndo = true) {
  const toast = document.getElementById("action-toast");
  document.getElementById("toast-msg").textContent = msg;
  document.getElementById("btn-toast-undo").style.display = showUndo ? "inline-block" : "none";
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 6500);
}

function flashSliders(ids) {
  ids.forEach((id) => {
    const box = document.getElementById(id)?.closest(".s-item");
    if (!box) return;
    box.classList.remove("pulse-hit");
    void box.offsetWidth;
    box.classList.add("pulse-hit");
    setTimeout(() => box.classList.remove("pulse-hit"), 1200);
  });
}

function uygulaAksiyon(item) {
  if (item.aksiyon_tipi === "apply_yesil_saat") {
    ["camasir", "bulasik", "kurutma", "firin"].forEach((id) => {
      const s = document.querySelector(`.d-dilim[data-id="${id}"]`);
      if (s) s.value = "gece";
    });
    guncelleCihazlar();
    setTab("cihaz");
    showToast(`Kaydırılabilir cihazlar Gece saatine (3,26 TL) alındı · Aylık ~${fmtTL(item.etki_tl)} fırsat`, false);
    return;
  }

  undoSnapshot = { el: elIn.el.value, dg: elIn.dg.value, su: elIn.su.value };
  liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
  const touched = [];
  if (item.hedef?.elektrik != null) { elIn.el.value = Math.min(600, Math.max(40, item.hedef.elektrik)); touched.push("in-el"); }
  if (item.hedef?.dogalgaz != null) { elIn.dg.value = Math.min(400, Math.max(10, item.hedef.dogalgaz)); touched.push("in-dg"); }
  if (item.hedef?.su != null) { elIn.su.value = Math.min(40, Math.max(3, item.hedef.su)); touched.push("in-su"); }

  flashSliders(touched);
  guncelleOzet();
  guncelleCihazlar();
  showToast(`${item.baslik} uygulandı · Ayda ~${fmtTL(item.etki_tl)} ve ${fmt(item.etki_co2_kg, 1)} kg CO₂e kazanç`, true);
}

function uygulaTumAksiyonlar() {
  const fixes = sonAksiyonlar.filter((a) => a.aksiyon_tipi === "set_values");
  if (!fixes.length) return;
  undoSnapshot = { el: elIn.el.value, dg: elIn.dg.value, su: elIn.su.value };
  liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
  const touched = [];
  fixes.forEach((a) => {
    if (a.hedef?.elektrik != null) { elIn.el.value = Math.min(600, Math.max(40, a.hedef.elektrik)); touched.push("in-el"); }
    if (a.hedef?.dogalgaz != null) { elIn.dg.value = Math.min(400, Math.max(10, a.hedef.dogalgaz)); touched.push("in-dg"); }
    if (a.hedef?.su != null) { elIn.su.value = Math.min(40, Math.max(3, a.hedef.su)); touched.push("in-su"); }
  });
  flashSliders(touched);
  guncelleOzet();
  guncelleCihazlar();
  showToast("Tüm kademe önlemleri canlı uygulandı · Faturan güvenli sınıra çekildi", true);
}

function geriAlAksiyon() {
  if (!undoSnapshot) return;
  elIn.el.value = undoSnapshot.el;
  elIn.dg.value = undoSnapshot.dg;
  elIn.su.value = undoSnapshot.su;
  undoSnapshot = null;
  document.getElementById("action-toast").classList.remove("show");
  guncelleOzet();
  guncelleCihazlar();
}

async function guncelleSayac() {
  const qs = new URLSearchParams({
    el_ilk: document.getElementById("m-el-ilk").value,
    el_son: document.getElementById("m-el-son").value,
    dg_ilk: document.getElementById("m-dg-ilk").value,
    dg_son: document.getElementById("m-dg-son").value,
    su_ilk: document.getElementById("m-su-ilk").value,
    su_son: document.getElementById("m-su-son").value,
    gun: document.getElementById("m-gun").value,
    ay: elIn.ay.value,
  });
  sonSayac = await (await fetch(`/api/sayac?${qs}`)).json();
  const p = sonSayac.ay_sonu_tahmin;
  document.getElementById("sayac-ozet").textContent =
    `Ay sonu tahmini: ${fmtTL(p.toplam_tl)} (${p.elektrik_kwh} kWh · ${p.dogalgaz_sm3} Sm³ · ${p.su_m3} m³)`;
}

async function guncelleTersine() {
  const qs = new URLSearchParams({
    butce: document.getElementById("tb-butce").value,
    kisi: document.getElementById("tb-kisi").value,
    ay: elIn.ay.value,
  });
  sonTersine = await (await fetch(`/api/tersine-butce?${qs}`)).json();
  document.getElementById("tersine-ozet").innerHTML =
    `<strong>${fmtTL(sonTersine.toplam_butce_tl)}</strong> bütçeyle (kişi başı ${fmtTL(sonTersine.kisi_basi_tl)}, günlük ${fmtTL(sonTersine.gunluk_max_tl)}): en fazla <strong>${sonTersine.elektrik.max_kwh} kWh</strong> elektrik, <strong>${sonTersine.dogalgaz.max_sm3} Sm³</strong> doğalgaz ve <strong>${sonTersine.su.max_m3} m³</strong> su harcayabilirsin.`;
}

function renderCihazlar() {
  const tbody = document.getElementById("dev-tbody");
  tbody.innerHTML = "";
  katalog.forEach((c) => {
    const defS = c.varsayilan_sinif || "A+";
    const opts = SINIFLAR.map((s) => `<option value="${s}" ${s === defS ? "selected" : ""}>${s}</option>`).join("");
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${c.ad}</td>
      <td><select class="d-sinif" data-id="${c.id}" style="border-left:3px solid ${sinifRenk(defS)};">${opts}</select></td>
      <td><input type="number" class="d-adet" data-id="${c.id}" min="0" max="80" value="${c.varsayilan_adet}" /></td>
      <td>
        <select class="d-dilim" data-id="${c.id}">
          <option value="puant" ${c.varsayilan_dilim === "puant" ? "selected" : ""}>Puant (7,00)</option>
          <option value="gunduz" ${c.varsayilan_dilim === "gunduz" ? "selected" : ""}>Gündüz (4,92)</option>
          <option value="gece" ${c.varsayilan_dilim === "gece" ? "selected" : ""}>Gece (3,26)</option>
        </select>
      </td>
      <td id="d-out-${c.id}">—</td>`;
    tbody.appendChild(tr);
  });
  tbody.querySelectorAll("input, select").forEach((x) => {
    x.addEventListener("input", guncelleCihazlar);
    x.addEventListener("change", () => {
      if (x.classList.contains("d-sinif")) x.style.borderLeftColor = sinifRenk(x.value);
      guncelleCihazlar();
    });
  });
}

async function guncelleCihazlar() {
  const girdiler = katalog.map((c) => ({
    id: c.id,
    adet: Number(document.querySelector(`.d-adet[data-id="${c.id}"]`).value || 0),
    dilim: document.querySelector(`.d-dilim[data-id="${c.id}"]`).value,
    sinif: document.querySelector(`.d-sinif[data-id="${c.id}"]`).value,
  }));
  const kDeg = Number(document.getElementById("in-kombi").value);
  const dDk = Number(document.getElementById("in-dus").value);
  document.getElementById("v-kombi").textContent = kDeg.toFixed(1);
  document.getElementById("v-dus").textContent = dDk;

  sonCihaz = await (await fetch("/api/cihazlar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cihazlar: girdiler, kombi_derece: kDeg, dogalgaz_sm3: Number(elIn.dg.value), dus_dakika: dDk, kisi: Number(elIn.kisi.value), ay: Number(elIn.ay.value) }),
  })).json();

  sonCihaz.cihazlar.forEach((c) => {
    document.getElementById(`d-out-${c.id}`).innerHTML = `${fmtTL(c.mevcut_tl)}<br><small style="color:var(--muted);">${c.aylik_kwh} kWh</small>`;
  });
  const v = sonCihaz.verimlilik_yukseltme;
  document.getElementById("c-gece-tl").innerHTML = `${fmt(sonCihaz.elektrik_saat_kaydirma_kazanc_tl)}<span>TL</span>`;
  document.getElementById("c-a3-tl").innerHTML = `${fmt(v.aylik_kazanc_tl)}<span>TL</span>`;
  document.getElementById("c-co2").innerHTML = `${fmt(sonCihaz.toplam_aylik_co2_kazanc_kg + v.aylik_co2_kazanc_kg)}<span>kg</span>`;
  document.getElementById("k-tl").textContent = `+${fmtTL(sonCihaz.kombi.kazanc_tl)}/ay`;
  document.getElementById("d-tl").textContent = `+${fmtTL(sonCihaz.dus.kazanc_tl)}/ay`;
  document.getElementById("c-not").innerHTML = `
    <div class="alert-left"><span class="excl-ic green">${EXCL_SVG}</span></div>
    <div class="alert-sep" aria-hidden="true"></div>
    <div class="alert-body">
      <div class="alert-top">
        <span class="alert-title">Yıllık Tasarruf Özeti</span>
        <span class="alert-tag green">COP31</span>
      </div>
      <p class="alert-desc">Toplam cihaz yükün <strong>${sonCihaz.toplam_aylik_kwh} kWh/ay</strong>. Gece saatine kaydırma, kombi ve duş optimizasyonuyla yılda <strong>${fmtTL(sonCihaz.toplam_yillik_kazanc_tl)}</strong>, A+++ verimlilikle ek <strong>${fmtTL(v.yillik_kazanc_tl)}/yıl</strong> kazanılabilir.</p>
    </div>`;
}

function renderEpiasDot(epias) {
  const rows = epias.saatlik_profil;
  const W = 440, H = 205, padL = 14, padR = 14, padB = 24;
  const minP = Math.min(...rows.map((r) => r.avg_ptf_try_mwh_2023));
  const maxP = Math.max(...rows.map((r) => r.avg_ptf_try_mwh_2023));
  const stepX = (W - padL - padR) / rows.length;
  let svg = `<svg viewBox="0 0 ${W} ${H}" style="font-family:var(--font);">`;
  rows.forEach((r, i) => {
    const cx = padL + i * stepX + stepX / 2;
    const dots = 2 + Math.round(((r.avg_ptf_try_mwh_2023 - minP) / Math.max(maxP - minP, 1)) * 6);
    const col = r.epdk_2026_tl_kwh >= 7 ? "#ee6a33" : r.epdk_2026_tl_kwh >= 4 ? "#f3925e" : "#10a37f";
    for (let d = 0; d < dots; d++) {
      svg += `<circle cx="${cx.toFixed(1)}" cy="${H - padB - 10 - d * 18}" r="5.3" fill="${col}" opacity="${(0.42 + (d / dots) * 0.58).toFixed(2)}"><title>${r.label} · ${fmt(r.avg_ptf_try_mwh_2023)} TL/MWh · Yenilenebilir %${r.renewables_share_2023_pct}</title></circle>`;
    }
    if (i % 4 === 0) svg += `<text x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10" font-weight="300" fill="var(--muted)">${r.hour}:00</text>`;
  });
  svg += `</svg>`;
  document.getElementById("chart-epias").innerHTML = svg;
}

function renderOwid(owid) {
  const rows = owid.filter((r) => r.year >= 2010);
  const W = 440, H = 205, padL = 34, padR = 14, padT = 16, padB = 26;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const stepX = plotW / Math.max(rows.length - 1, 1);
  let svg = `<svg viewBox="0 0 ${W} ${H}" style="font-family:var(--font);">`;
  for (let i = 0; i <= 3; i++) {
    const y = padT + (plotH * i) / 3;
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--grid)" />`;
    svg += `<text x="${padL - 5}" y="${y + 4}" text-anchor="end" font-size="9.5" font-weight="300" fill="var(--muted)">%${Math.round(60 * (1 - i / 3))}</text>`;
  }
  const renPts = [], solPts = [];
  rows.forEach((r, i) => {
    const x = padL + i * stepX;
    renPts.push(`${x.toFixed(1)},${(padT + plotH - (r.renewables_share_pct / 60) * plotH).toFixed(1)}`);
    solPts.push(`${x.toFixed(1)},${(padT + plotH - (r.solar_share_pct / 60) * plotH).toFixed(1)}`);
    if (i % 3 === 0 || i === rows.length - 1) svg += `<text x="${x.toFixed(1)}" y="${H - 7}" text-anchor="middle" font-size="9.5" font-weight="300" fill="var(--muted)">${r.year}</text>`;
  });
  svg += `<polygon points="${padL},${padT + plotH} ${solPts.join(" ")} ${(padL + plotW).toFixed(1)},${padT + plotH}" fill="rgba(213,246,88,0.45)" />`;
  svg += `<polyline fill="none" stroke="#10a37f" stroke-width="2.6" points="${renPts.join(" ")}" />`;
  svg += `<polyline fill="none" stroke="#ee6a33" stroke-width="2.2" points="${solPts.join(" ")}" />`;
  svg += `</svg>`;
  document.getElementById("chart-owid").innerHTML = svg;
  const last = rows[rows.length - 1];
  document.getElementById("owid-not").textContent =
    `Türkiye'de güneşin elektrik üretim payı 2021–${last.year} arasında %4,05'ten %${last.solar_share_pct}'e yükseldi; toplam yenilenebilir payı %${last.renewables_share_pct}.`;
}

async function init() {
  const [prof, analiz, kat] = await Promise.all([
    fetch("/api/profiller").then((r) => r.json()),
    fetch("/api/analiz").then((r) => r.json()),
    fetch("/api/cihaz-katalogu").then((r) => r.json()),
  ]);
  profiller = prof;
  katalog = kat;
  renderAuth();
  renderCihazlar();
  renderEpiasDot(analiz.epias_saatlik);
  renderOwid(analiz.owid_yillik);

  document.getElementById("btn-connect").addEventListener("click", baglanEDevlet);
  document.getElementById("btn-guest").addEventListener("click", async () => {
    uygulaProfil(profiller[0], true);
    await Promise.all([guncelleOzet(), guncelleSayac(), guncelleTersine(), guncelleCihazlar()]);
    document.getElementById("auth-wrap").classList.add("hidden");
    document.getElementById("app-main").classList.add("visible");
    document.getElementById("box-sayac").classList.add("open");
    requestAnimationFrame(() => updateSegIndicator(null, true));
  });
  document.getElementById("btn-switch-user").addEventListener("click", () => {
    document.getElementById("app-main").classList.remove("visible");
    document.getElementById("auth-wrap").classList.remove("hidden");
  });
  document.getElementById("btn-theme").addEventListener("click", () => {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    document.documentElement.setAttribute("data-theme", dark ? "light" : "dark");
    document.getElementById("theme-lbl").textContent = dark ? "Koyu" : "Açık";
  });

  document.querySelectorAll(".seg-btn").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
  window.addEventListener("resize", () => updateSegIndicator(null, true));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateSegIndicator(null, true));
  }

  Object.values(elIn).forEach((el) => {
    el.addEventListener("input", () => { liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null; guncelleOzet(); guncelleCihazlar(); });
    el.addEventListener("change", () => { liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null; guncelleOzet(); guncelleSayac(); guncelleTersine(); guncelleCihazlar(); });
  });

  document.getElementById("tog-sayac").addEventListener("click", () => {
    document.getElementById("box-tersine").classList.remove("open");
    document.getElementById("box-sayac").classList.toggle("open");
  });
  document.getElementById("tog-tersine").addEventListener("click", () => {
    document.getElementById("box-sayac").classList.remove("open");
    document.getElementById("box-tersine").classList.toggle("open");
  });

  ["m-el-ilk", "m-el-son", "m-dg-ilk", "m-dg-son", "m-su-ilk", "m-su-son", "m-gun"].forEach((id) =>
    document.getElementById(id).addEventListener("input", guncelleSayac)
  );
  ["tb-butce", "tb-kisi"].forEach((id) => document.getElementById(id).addEventListener("input", guncelleTersine));
  ["in-kombi", "in-dus"].forEach((id) => document.getElementById(id).addEventListener("input", guncelleCihazlar));

  document.getElementById("btn-sayac-uygula").addEventListener("click", () => {
    if (!sonSayac) return;
    liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
    elIn.el.value = Math.min(600, Math.max(40, Math.round(sonSayac.ay_sonu_tahmin.elektrik_kwh)));
    elIn.dg.value = Math.min(400, Math.max(10, Math.round(sonSayac.ay_sonu_tahmin.dogalgaz_sm3)));
    elIn.su.value = Math.min(40, Math.max(3, Math.round(sonSayac.ay_sonu_tahmin.su_m3)));
    document.getElementById("box-sayac").classList.remove("open");
    guncelleOzet();
  });

  document.getElementById("btn-tersine-uygula").addEventListener("click", () => {
    if (!sonTersine) return;
    liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
    elIn.butce.value = sonTersine.toplam_butce_tl;
    elIn.kisi.value = Math.min(5, Math.max(1, sonTersine.kisi_sayisi));
    elIn.el.value = Math.min(600, Math.max(40, Math.round(sonTersine.elektrik.max_kwh)));
    elIn.dg.value = Math.min(400, Math.max(10, Math.round(sonTersine.dogalgaz.max_sm3)));
    elIn.su.value = Math.min(40, Math.max(3, Math.round(sonTersine.su.max_m3)));
    document.getElementById("box-tersine").classList.remove("open");
    guncelleOzet();
  });

  document.getElementById("btn-all-a3").addEventListener("click", () => {
    document.querySelectorAll(".d-sinif").forEach((s) => { s.value = "A+++"; s.style.borderLeftColor = sinifRenk("A+++"); });
    guncelleCihazlar();
  });
  document.getElementById("btn-all-gece").addEventListener("click", () => {
    ["camasir", "bulasik", "kurutma", "firin"].forEach((id) => {
      const s = document.querySelector(`.d-dilim[data-id="${id}"]`);
      if (s) s.value = "gece";
    });
    guncelleCihazlar();
  });
  document.getElementById("btn-cihaz-uygula").addEventListener("click", () => {
    if (!sonCihaz) return;
    liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
    elIn.el.value = Math.min(600, Math.max(40, Math.round(sonCihaz.toplam_aylik_kwh)));
    elIn.dg.value = Math.min(400, Math.max(10, Math.round(sonCihaz.kombi.yeni_sm3)));
    guncelleOzet();
    setTab("ozet");
  });

  document.getElementById("btn-apply-all-radar").addEventListener("click", uygulaTumAksiyonlar);
  document.getElementById("btn-toast-undo").addEventListener("click", geriAlAksiyon);

  // Canlı Akıllı Sayaç Akışı (Örnek/Sentetik) Başlat / Durdur / Sıfırla
  const toggleBtn = document.getElementById("btn-live-toggle");
  const resetBtn = document.getElementById("btn-live-reset");
  const liveDot = document.getElementById("live-dot");

  function setLiveUI(on) {
    liveDot.classList.toggle("on", on);
    toggleBtn.classList.toggle("on", on);
    toggleBtn.textContent = on ? "Canlı Akışı Durdur" : "Canlı Akışı Başlat";
    document.querySelectorAll(".live-tile").forEach((t) => t.classList.toggle("ticking", on));
    resetBtn.style.display = (on || liveDelta.el > 0 || liveDelta.dg > 0 || liveDelta.su > 0) ? "inline-flex" : "none";
  }

  toggleBtn.addEventListener("click", () => {
    liveActive = !liveActive;
    if (liveActive) {
      if (liveDelta.el === 0 && liveDelta.dg === 0 && liveDelta.su === 0) liveBaseTotal = null;
      setLiveUI(true);
      liveTimer = setInterval(() => {
        const dEl = +(0.12 + Math.random() * 0.16).toFixed(2);
        const dDg = +(0.09 + Math.random() * 0.15).toFixed(2);
        const dSu = +(0.015 + Math.random() * 0.025).toFixed(3);
        liveDelta.el = +(liveDelta.el + dEl).toFixed(2);
        liveDelta.dg = +(liveDelta.dg + dDg).toFixed(2);
        liveDelta.su = +(liveDelta.su + dSu).toFixed(3);
        liveLoads = {
          w: Math.round(380 + Math.random() * 540),
          dgSa: +(0.32 + Math.random() * 0.34).toFixed(2),
          suSa: Math.round(16 + Math.random() * 24),
        };
        guncelleOzet();
      }, 1250);
    } else {
      clearInterval(liveTimer);
      setLiveUI(false);
      guncelleOzet();
    }
  });

  resetBtn.addEventListener("click", () => {
    clearInterval(liveTimer);
    liveActive = false;
    liveDelta = { el: 0, dg: 0, su: 0 };
    liveBaseTotal = null;
    setLiveUI(false);
    guncelleOzet();
  });

  document.querySelectorAll(".scale-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".scale-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      katilimPct = Number(b.dataset.k);
      guncelleOzet();
    });
  });
}

init();
