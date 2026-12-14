// EkoFatura v2 — Architectural Liquid Glass (Outfit + Minimal Icons + Real EPİAŞ/OWID/ERA5)

const fmtNum = (n, dec = 0) =>
  Number(n || 0).toLocaleString("tr-TR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
const fmtTL = (n) => `${fmtNum(n, 0)} TL`;

let profiller = [];
let seciliProfilId = "aile";
let cihazKatalog = [];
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

function switchView(viewId) {
  document.querySelectorAll(".nav-item[data-view]").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === viewId)
  );
  document.querySelectorAll(".view-panel").forEach((p) =>
    p.classList.toggle("active", p.id === `view-${viewId}`)
  );
}

function toggleTheme() {
  const html = document.documentElement;
  const dark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", dark ? "light" : "dark");
  document.getElementById("theme-lbl").textContent = dark ? "Koyu" : "Açık";
}

function renderAuthProfiller() {
  const list = document.getElementById("auth-profile-list");
  list.innerHTML = "";
  profiller.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `profile-option ${p.id === seciliProfilId ? "selected" : ""}`;
    btn.innerHTML = `
      <div class="po-top">
        <span>${p.ad}</span>
        <span style="color:var(--edevlet); font-size:12.5px; font-weight:400;">Bütçe ${fmtTL(p.butce)}</span>
      </div>
      <div class="po-sub">${p.etiket} · ${p.ilce}</div>
      <div class="po-tags">${p.abonelikler.map((a) => `<span class="po-tag">${a}</span>`).join("")}</div>
    `;
    btn.addEventListener("click", () => {
      seciliProfilId = p.id;
      renderAuthProfiller();
    });
    list.appendChild(btn);
  });
}

function yukleProfil(profil, isGuest = false) {
  els.elektrik.value = profil.elektrik;
  els.dogalgaz.value = profil.dogalgaz;
  els.su.value = profil.su;
  els.butce.value = profil.butce;
  els.kisi.value = profil.kisi;
  els.ay.value = profil.ay;
  els.gun.value = profil.gun;
  els.tarife.value = profil.tarife;

  if (profil.sayac) {
    document.getElementById("m-el-ilk").value = profil.sayac.el_ilk;
    document.getElementById("m-el-son").value = profil.sayac.el_son;
    document.getElementById("m-dg-ilk").value = profil.sayac.dg_ilk;
    document.getElementById("m-dg-son").value = profil.sayac.dg_son;
    document.getElementById("m-su-ilk").value = profil.sayac.su_ilk;
    document.getElementById("m-su-son").value = profil.sayac.su_son;
    document.getElementById("m-gun").value = profil.gun;
  }

  document.getElementById("tb-butce").value = profil.butce;
  document.getElementById("tb-kisi").value = profil.kisi;

  const initials = profil.ad.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  document.getElementById("top-avatar").textContent = isGuest ? "MS" : initials;
  document.getElementById("top-user-name").textContent = isGuest ? "Misafir Hane (Sayaç Girişi)" : profil.ad;
  document.getElementById("top-user-sub").textContent = `${profil.ilce} · ${profil.kisi} Kişi`;
  document.getElementById("top-auth-badge").textContent = isGuest ? "Manuel Sayaç" : "e-Devlet Bağlı (Demo)";
  document.getElementById("hero-greet").textContent = isGuest ? "Merhaba, Misafir" : `Merhaba, ${profil.ad.replace(" (Demo)", "")}`;

  document.querySelectorAll(".glass-btn[data-quick]").forEach((b) =>
    b.classList.toggle("active", b.dataset.quick === profil.id)
  );
}

async function baslatEDevletGiris() {
  if (!document.getElementById("auth-consent").checked) {
    alert("Devam etmek için demo abonelik okuma onay kutusunu işaretleyin.");
    return;
  }
  const btn = document.getElementById("btn-edevlet-connect");
  const steps = document.getElementById("sync-steps");
  btn.disabled = true;
  btn.textContent = "Abonelikler doğrulanıyor...";
  steps.classList.add("visible");

  ["step-1", "step-2", "step-3"].forEach((id) => document.getElementById(id).classList.remove("done"));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(300); document.getElementById("step-1").classList.add("done");
  await wait(340); document.getElementById("step-2").classList.add("done");
  await wait(340); document.getElementById("step-3").classList.add("done");
  await wait(220);

  const p = profiller.find((x) => x.id === seciliProfilId) || profiller[0];
  yukleProfil(p, false);
  await Promise.all([guncelleGenel(), guncelleSayac(), guncelleTersineButce(), guncelleCihazlar()]);

  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.add("visible");
  switchView("overview");
  btn.disabled = false;
  btn.innerHTML = `<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>e-Devlet ile Güvenli Bağlan (Demo)</span>`;
}

async function misafirGiris() {
  yukleProfil(profiller[0], true);
  await Promise.all([guncelleGenel(), guncelleSayac(), guncelleTersineButce(), guncelleCihazlar()]);
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.add("visible");
  switchView("meter");
}

async function guncelleGenel() {
  const curEl = Number(els.elektrik.value) + liveDelta.el;
  const curDg = Number(els.dogalgaz.value) + liveDelta.dg;
  const curSu = Number(els.su.value) + liveDelta.su;

  document.getElementById("val-el").textContent = fmtNum(curEl, liveDelta.el > 0 ? 1 : 0);
  document.getElementById("val-dg").textContent = fmtNum(curDg, liveDelta.dg > 0 ? 1 : 0);
  document.getElementById("val-su").textContent = fmtNum(curSu, liveDelta.su > 0 ? 2 : 0);
  document.getElementById("val-katilim").textContent = els.katilim.value;

  const qs = new URLSearchParams({
    elektrik: curEl.toFixed(2),
    dogalgaz: curDg.toFixed(2),
    su: curSu.toFixed(3),
    butce: els.butce.value,
    kisi: els.kisi.value,
    ay: els.ay.value,
    gun: els.gun.value,
    tarife: els.tarife.value,
    tasarruf: els.tasarruf.value,
    katilim: els.katilim.value,
  });

  const d = await (await fetch(`/api/hesapla?${qs}`)).json();
  const { elektrik: el, dogalgaz: dg, su, ozet, tasarruf_simulasyonu: ts, istanbul_etki: ist, aksiyonlu_oneriler = [] } = d;
  sonAksiyonlar = aksiyonlu_oneriler;

  // Canlı Anlık Toplam + Ayrı Elektrik / Doğalgaz / Su Kartları
  if (liveBaseTotal === null) liveBaseTotal = ozet.toplam_tl;
  const oturumFark = Math.max(0, ozet.toplam_tl - liveBaseTotal);
  const saatlikTl = ozet.gunluk_mevcut_hiz_tl / 24;
  document.getElementById("live-rate").textContent = `${fmtNum(saatlikTl, 2)} TL/saat`;
  document.getElementById("lv-top-tl").innerHTML = `${fmtNum(ozet.toplam_tl, 2)}<span>TL</span>`;
  document.getElementById("lv-top-delta").textContent = liveActive ? `+${fmtNum(oturumFark, 2)} TL akış` : (oturumFark > 0 ? `+${fmtNum(oturumFark, 2)} TL` : "Anlık");
  document.getElementById("lv-top-sub").textContent = `Günlük hız: ${fmtNum(ozet.gunluk_mevcut_hiz_tl, 1)} TL/gün`;

  const elWatt = liveActive ? liveLoads.w : Math.round((curEl * 1000) / 720);
  const dgSa = liveActive ? liveLoads.dgSa : +(curDg / 720).toFixed(2);
  const suSa = liveActive ? liveLoads.suSa : Math.round((curSu * 1000) / 720);
  document.getElementById("lv-el-tl").innerHTML = `${fmtNum(el.tutar_tl, 2)}<span>TL</span>`;
  document.getElementById("lv-el-load").textContent = `${fmtNum(elWatt)} W`;
  document.getElementById("lv-el-qty").textContent = `${fmtNum(curEl, 1)} kWh · ${el.kwh > 240 ? "2. kademe" : "1. kademe"}`;

  document.getElementById("lv-dg-tl").innerHTML = `${fmtNum(dg.tutar_tl, 2)}<span>TL</span>`;
  document.getElementById("lv-dg-load").textContent = `${fmtNum(dgSa, 2)} Sm³/sa`;
  document.getElementById("lv-dg-qty").textContent = `${fmtNum(curDg, 1)} Sm³ · ${dg.kademe_ucurum_farki_tl > 0 ? "Üst kademe!" : "1. kademe"}`;

  document.getElementById("lv-su-tl").innerHTML = `${fmtNum(su.tutar_tl, 2)}<span>TL</span>`;
  document.getElementById("lv-su-load").textContent = `${fmtNum(suSa)} L/sa`;
  document.getElementById("lv-su-qty").textContent = `${fmtNum(curSu, 2)} m³ · ${su.m3 > 15 ? "2. kademe" : "1. kademe"}`;

  let skor = 92;
  if (ozet.butce_orani_pct > 100) skor -= 28;
  else if (ozet.butce_orani_pct > 85) skor -= 12;
  if (el.kademe_asim_riski) skor -= 8;
  if (dg.kademe_ucurum_farki_tl > 0) skor -= 22;
  else if (dg.kademe_asim_riski) skor -= 9;
  if (su.kademe_asim_riski) skor -= 7;
  skor = Math.max(25, Math.min(98, skor));

  const orb = document.getElementById("energy-orb");
  orb.className = "energy-orb " + (ozet.butce_durum === "AŞILDI" || dg.kademe_ucurum_farki_tl > 0 ? "danger" : ozet.butce_durum === "RİSKLİ" ? "" : "safe");
  document.getElementById("orb-score").textContent = skor;
  const durumEtiket = ozet.butce_durum === "AŞILDI" ? "Aşıldı" : ozet.butce_durum === "RİSKLİ" ? "Riskli" : "Güvenli";
  document.getElementById("float-status").textContent = durumEtiket;
  document.getElementById("float-kota").innerHTML = `${fmtNum(ozet.kalan_gunluk_kota_tl)}<span>TL</span>`;
  document.getElementById("hero-sub").textContent =
    ozet.kalan_butce_tl >= 0
      ? `Aylık ${fmtTL(ozet.butce_limiti_tl)} bütçende ${fmtTL(ozet.kalan_butce_tl)} pay var. Kalan ${ozet.kalan_gun} günde günlük en fazla ${fmtNum(ozet.kalan_gunluk_kota_tl)} TL harcayabilirsin.`
      : `Aylık ${fmtTL(ozet.butce_limiti_tl)} bütçen ${fmtTL(Math.abs(ozet.kalan_butce_tl))} aşılıyor. Kademe önerilerini inceleyerek faturayı dengeleyebilirsin.`;

  document.getElementById("t-toplam").innerHTML = `${fmtNum(ozet.toplam_tl)}<span>TL</span>`;
  document.getElementById("t-toplam-sub").textContent = `Bütçe kullanımı: %${fmtNum(ozet.butce_orani_pct, 1)} · ${durumEtiket}`;
  document.getElementById("t-kazanc").innerHTML = `${fmtNum(ts.aylik_kazanc_tl)}<span>TL</span>`;
  document.getElementById("t-kazanc-sub").textContent = `Yılda ${fmtTL(ts.yillik_kazanc_tl)} · ${fmtNum(ts.yillik_co2_azaltim_kg)} kg CO₂e`;

  // Detaylı Karbon Ayak İzi Kartı
  const topCo2 = Math.max(ozet.toplam_co2_kg, 0.1);
  const cDgPct = Math.round((dg.co2_kg / topCo2) * 100);
  const cElPct = Math.round((el.co2_kg / topCo2) * 100);
  const cSuPct = Math.max(0, 100 - cDgPct - cElPct);
  const carKm = Math.round(ozet.toplam_co2_kg / 0.24);
  document.getElementById("t-co2").innerHTML = `${fmtNum(ozet.toplam_co2_kg)}<span>kg CO₂e / ay</span>`;
  document.getElementById("t-co2-tree").textContent = `Yıllık ~${fmtNum(ozet.hane_agac_esdegeri_yillik)} ağaç`;
  document.getElementById("t-co2-km").textContent = `≈ ${fmtNum(carKm)} km araç sürüşü`;
  document.getElementById("t-co2-save").textContent = `%${ts.hedef_pct} hedefle -${fmtNum(ts.aylik_co2_azaltim_kg)} kg / ay`;
  document.getElementById("co2-bar-dg").style.width = `${cDgPct}%`;
  document.getElementById("co2-bar-el").style.width = `${cElPct}%`;
  document.getElementById("co2-bar-su").style.width = `${Math.max(cSuPct, 2)}%`;
  document.getElementById("co2-dg").textContent = `${fmtNum(dg.co2_kg)} kg (%${cDgPct})`;
  document.getElementById("co2-el").textContent = `${fmtNum(el.co2_kg)} kg (%${cElPct})`;
  document.getElementById("co2-su").textContent = `${fmtNum(su.co2_kg)} kg (%${cSuPct})`;

  const top = Math.max(ozet.toplam_tl, 1);
  const pDg = Math.round((dg.tutar_tl / top) * 100);
  const pEl = Math.round((el.tutar_tl / top) * 100);
  const pSu = Math.max(0, 100 - pDg - pEl);
  document.getElementById("bubble-total-pill").textContent = fmtTL(ozet.toplam_tl);
  document.getElementById("bub-dg").innerHTML = `${fmtNum(dg.tutar_tl)}<em>TL</em>`;
  document.getElementById("bub-el").innerHTML = `${fmtNum(el.tutar_tl)}<em>TL</em>`;
  document.getElementById("bub-su").innerHTML = `${fmtNum(su.tutar_tl)}<em>TL</em>`;

  document.getElementById("dist-tl-dg").textContent = fmtTL(dg.tutar_tl);
  document.getElementById("dist-tl-el").textContent = fmtTL(el.tutar_tl);
  document.getElementById("dist-tl-su").textContent = fmtTL(su.tutar_tl);
  document.getElementById("pct-dg").textContent = `(%${pDg})`;
  document.getElementById("pct-el").textContent = `(%${pEl})`;
  document.getElementById("pct-su").textContent = `(%${pSu})`;
  document.getElementById("bar-dg").style.width = `${pDg}%`;
  document.getElementById("bar-el").style.width = `${pEl}%`;
  document.getElementById("bar-su").style.width = `${pSu}%`;
  document.getElementById("lim-dg").textContent = dg.kademe_ucurum_farki_tl > 0 ? "Sınır aşıldı" : `${fmtNum(dg.sinira_kalan_sm3, 0)} Sm³ kaldı`;
  document.getElementById("lim-el").textContent = el.kwh > 240 ? "2. kademe" : `${fmtNum(240 - el.kwh)} kWh kaldı`;
  document.getElementById("lim-su").textContent = su.m3 > 15 ? "2. kademe" : `${fmtNum(15 - su.m3)} m³ kaldı`;

  document.getElementById("tl-el").textContent = fmtTL(el.tutar_tl);
  document.getElementById("tl-dg").textContent = fmtTL(dg.tutar_tl);
  document.getElementById("tl-su").textContent = fmtTL(su.tutar_tl);

  const alarmSayisi = (el.kademe_asim_riski ? 1 : 0) + (dg.kademe_asim_riski ? 1 : 0) + (su.kademe_asim_riski ? 1 : 0);
  document.getElementById("nav-alarm-count").textContent = alarmSayisi;
  document.getElementById("bell-count").textContent = alarmSayisi;
  document.getElementById("side-promo-text").textContent =
    `%${ts.hedef_pct} tasarruf ile yılda ${fmtTL(ts.yillik_kazanc_tl)} ve ${fmtNum(ts.yillik_co2_azaltim_kg)} kg CO₂e kurtarabilirsin.`;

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
    `${fmtNum(dg.sm3)}/${fmtNum(dgSinir)}`,
    dg.kademe_ucurum_farki_tl > 0 ? `Üst kademe (+${fmtTL(dg.kademe_ucurum_farki_tl)})` : `${fmtNum(dg.sinira_kalan_sm3)} Sm³ kaldı`,
    dg.kademe_ucurum_farki_tl > 0,
    dg.kademe_asim_riski
  );
  setGauge(
    "rg-el",
    (el.kwh / 240) * 100,
    `${fmtNum(el.kwh)}/240`,
    el.kwh > 240 ? `2. kademe (+${fmtNum(el.kwh - 240)} kWh)` : `${fmtNum(240 - el.kwh)} kWh kaldı`,
    el.kwh > 240,
    el.kwh >= 210
  );
  setGauge(
    "rg-su",
    (su.m3 / 15) * 100,
    `${fmtNum(su.m3)}/15 m³`,
    su.m3 > 15 ? `2. kademe (%52 zam)` : `${fmtNum(15 - su.m3)} m³ kaldı`,
    su.m3 > 15,
    su.m3 >= 13
  );

  // Canlı Aksiyonlu Kademe Radarı ve Öneriler Kartları (Sol Soft Ünlem + Dikey Ayrım + 1 Tıkla Uygula)
  let seriousCount = 0;
  let hasBulkFix = false;
  const list = document.getElementById("alert-list");
  list.innerHTML = "";
  const exclSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="7" x2="12" y2="13"/><circle cx="12" cy="17" r="0.8" fill="currentColor"/></svg>`;
  aksiyonlu_oneriler.forEach((item) => {
    const isSerious = item.seviye === "kritik" || item.seviye === "dikkat";
    if (isSerious) seriousCount += 1;
    if (item.aksiyon_tipi === "set_values") hasBulkFix = true;

    const co2Pill = item.etki_co2_kg > 0 ? `<span class="alert-co2-pill">-${fmtNum(item.etki_co2_kg, 1)} kg CO₂e</span>` : "";
    const div = document.createElement("div");
    div.className = "radar-card " + (isSerious ? "danger" : "safe");
    div.innerHTML = `
      <div class="alert-left">
        <span class="alert-badge-ic ${isSerious ? "red" : "green"}">${exclSvg}</span>
      </div>
      <div class="alert-sep" aria-hidden="true"></div>
      <div class="alert-body">
        <div class="alert-top">
          <span class="alert-title">${item.baslik}</span>
          <span class="alert-tag ${isSerious ? "red" : "green"}">${item.etiket}</span>
        </div>
        <p class="alert-desc">${item.aciklama}</p>
        <div class="alert-footer">
          <span class="alert-src">${item.kaynak} ${co2Pill}</span>
          <button type="button" class="alert-act-btn" data-aid="${item.id}">${item.aksiyon_etiket}</button>
        </div>
      </div>`;
    div.querySelector(".alert-act-btn").addEventListener("click", () => uygulaAksiyon(item));
    list.appendChild(div);
  });

  const sumPill = document.getElementById("radar-count-pill");
  sumPill.textContent = seriousCount > 0 ? `${seriousCount} aktif uyarı` : "Tüm kademeler güvenli";
  sumPill.className = `radar-summary-pill ${seriousCount > 0 ? "warn" : ""}`;

  const allBtn = document.getElementById("btn-apply-all-radar");
  allBtn.style.display = hasBulkFix ? "inline-flex" : "none";

  document.getElementById("ist-hane-badge").textContent = `${fmtNum(ist.katilim_hane)} hane (%${ist.katilim_pct})`;
  document.getElementById("val-katilim-hane").textContent = fmtNum(ist.katilim_hane);
  document.getElementById("ist-mwh").textContent = fmtNum(ist.yillik_elektrik_tasarruf_mwh);
  document.getElementById("ist-dg").textContent = fmtNum(ist.yillik_dogalgaz_tasarruf_sm3);
  document.getElementById("ist-su").textContent = fmtNum(ist.yillik_su_tasarruf_m3);
  document.getElementById("ist-co2").innerHTML = `${fmtNum(ist.yillik_co2_azaltim_ton)}<span>ton</span>`;
  document.getElementById("ist-agac").textContent = `~${fmtNum(ist.esdeger_agac)} ağaç / yıl`;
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
    const box = document.getElementById(id)?.closest(".slider-box");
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
      const sel = document.querySelector(`.dev-dilim[data-id="${id}"]`);
      if (sel) sel.value = "gece";
    });
    els.tarife.value = "uc_zamanli";
    guncelleGenel();
    guncelleCihazlar();
    switchView("appliances");
    showToast(`Cihazlar Gece saatine (3,26 TL) kaydırıldı · Aylık ~${fmtTL(item.etki_tl)} fırsat`, false);
    return;
  }

  undoSnapshot = { el: els.elektrik.value, dg: els.dogalgaz.value, su: els.su.value };
  liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
  const touched = [];
  if (item.hedef?.elektrik != null) { els.elektrik.value = Math.min(650, Math.max(40, item.hedef.elektrik)); touched.push("in-el"); }
  if (item.hedef?.dogalgaz != null) { els.dogalgaz.value = Math.min(420, Math.max(10, item.hedef.dogalgaz)); touched.push("in-dg"); }
  if (item.hedef?.su != null) { els.su.value = Math.min(45, Math.max(3, item.hedef.su)); touched.push("in-su"); }

  flashSliders(touched);
  guncelleGenel();
  guncelleCihazlar();
  showToast(`${item.baslik} uygulandı · Ayda ~${fmtTL(item.etki_tl)} ve ${fmtNum(item.etki_co2_kg, 1)} kg CO₂e kazanç`, true);
}

function uygulaTumAksiyonlar() {
  const fixes = sonAksiyonlar.filter((a) => a.aksiyon_tipi === "set_values");
  if (!fixes.length) return;
  undoSnapshot = { el: els.elektrik.value, dg: els.dogalgaz.value, su: els.su.value };
  liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
  const touched = [];
  fixes.forEach((a) => {
    if (a.hedef?.elektrik != null) { els.elektrik.value = Math.min(650, Math.max(40, a.hedef.elektrik)); touched.push("in-el"); }
    if (a.hedef?.dogalgaz != null) { els.dogalgaz.value = Math.min(420, Math.max(10, a.hedef.dogalgaz)); touched.push("in-dg"); }
    if (a.hedef?.su != null) { els.su.value = Math.min(45, Math.max(3, a.hedef.su)); touched.push("in-su"); }
  });
  flashSliders(touched);
  guncelleGenel();
  guncelleCihazlar();
  showToast("Tüm kademe önlemleri canlı uygulandı · Faturan güvenli sınıra çekildi", true);
}

function geriAlAksiyon() {
  if (!undoSnapshot) return;
  els.elektrik.value = undoSnapshot.el;
  els.dogalgaz.value = undoSnapshot.dg;
  els.su.value = undoSnapshot.su;
  undoSnapshot = null;
  document.getElementById("action-toast").classList.remove("show");
  guncelleGenel();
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
    ay: els.ay.value,
    tarife: els.tarife.value,
  });
  sonSayac = await (await fetch(`/api/sayac?${qs}`)).json();
  const g = sonSayac.gerceklesen, p = sonSayac.ay_sonu_tahmin;
  document.getElementById("m-simdi-tl").textContent = fmtTL(g.toplam_tl);
  document.getElementById("m-simdi-detay").textContent = `${g.elektrik_kwh} kWh · ${g.dogalgaz_sm3} Sm³ · ${g.su_m3} m³`;
  document.getElementById("m-proj-tl").textContent = fmtTL(p.toplam_tl);
  document.getElementById("m-proj-detay").textContent = `${p.elektrik_kwh} kWh · ${p.dogalgaz_sm3} Sm³ · ${p.su_m3} m³`;
  const u = document.getElementById("m-ucurum-uyari");
  u.style.display = p.dogalgaz_ucurum_riski ? "block" : "none";
  if (p.dogalgaz_ucurum_riski) u.textContent = `Mevcut hızla ay sonunda ${p.dogalgaz_sm3} Sm³ ile doğalgaz kademe sınırını aşıyorsunuz; tüm fatura 26,33 TL/Sm³ üzerinden hesaplanabilir.`;
}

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
  document.getElementById("tb-gun-tl").textContent = `${fmtNum(sonTersine.gunluk_max_tl)} TL`;
  document.getElementById("tb-co2").textContent = `${fmtNum(sonTersine.max_co2_kg)} kg`;
  document.getElementById("tb-el-out").innerHTML = `<strong>Elektrik (${fmtTL(sonTersine.elektrik.butce_tl)}):</strong> En fazla <strong>${sonTersine.elektrik.max_kwh} kWh/ay</strong> — ${sonTersine.elektrik.not}`;
  document.getElementById("tb-dg-out").innerHTML = `<strong>Doğalgaz (${fmtTL(sonTersine.dogalgaz.butce_tl)}):</strong> En fazla <strong>${sonTersine.dogalgaz.max_sm3} Sm³/ay</strong> — ${sonTersine.dogalgaz.not}`;
  document.getElementById("tb-su-out").innerHTML = `<strong>Su (${fmtTL(sonTersine.su.butce_tl)}):</strong> En fazla <strong>${sonTersine.su.max_m3} m³/ay</strong> (${fmtNum(sonTersine.su.gunluk_max_litre)} L/gün) — ${sonTersine.su.not}`;
}

const ENERJI_SINIF_SECENEKLERI = [
  { kod: "A+++", etiket: "A+++ (-%28)" },
  { kod: "A++",  etiket: "A++ (-%15)" },
  { kod: "A+",   etiket: "A+ (Baz)" },
  { kod: "A",    etiket: "A (+%15)" },
  { kod: "B",    etiket: "B (+%32)" },
  { kod: "C",    etiket: "C (+%50)" },
  { kod: "D",    etiket: "D (+%70)" },
];

function sinifRenk(kod) {
  if (kod === "A+++" || kod === "A++") return "#10a37f";
  if (kod === "A+" || kod === "A") return "#65a30d";
  if (kod === "B") return "#d97706";
  return "#dc2626";
}

function renderCihazTablosu() {
  const tbody = document.getElementById("device-tbody");
  tbody.innerHTML = "";
  cihazKatalog.forEach((c) => {
    const defSinif = c.varsayilan_sinif || "A+";
    const opts = ENERJI_SINIF_SECENEKLERI.map(
      (s) => `<option value="${s.kod}" ${s.kod === defSinif ? "selected" : ""}>${s.etiket}</option>`
    ).join("");
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span style="font-weight:500;">${c.ad}</span><br><small style="color:var(--muted); font-weight:300;">Baz ${c.kwh_birim} kWh</small></td>
      <td>
        <select class="dev-sinif" data-id="${c.id}" style="border-left:3px solid ${sinifRenk(defSinif)};">
          ${opts}
        </select>
      </td>
      <td><input type="number" class="dev-adet" data-id="${c.id}" min="0" max="80" value="${c.varsayilan_adet}" /></td>
      <td>
        <select class="dev-dilim" data-id="${c.id}">
          <option value="puant" ${c.varsayilan_dilim === "puant" ? "selected" : ""}>Puant 17–22 (7,00)</option>
          <option value="gunduz" ${c.varsayilan_dilim === "gunduz" ? "selected" : ""}>Gündüz 06–17 (4,92)</option>
          <option value="gece" ${c.varsayilan_dilim === "gece" ? "selected" : ""}>Gece 22–06 (3,26)</option>
        </select>
      </td>
      <td id="dev-kwh-${c.id}">—</td>
      <td id="dev-tl-${c.id}">—</td>`;
    tbody.appendChild(tr);
  });
  tbody.querySelectorAll("input, select").forEach((x) => {
    x.addEventListener("input", guncelleCihazlar);
    x.addEventListener("change", () => {
      if (x.classList.contains("dev-sinif")) {
        x.style.borderLeftColor = sinifRenk(x.value);
      }
      guncelleCihazlar();
    });
  });
}

async function guncelleCihazlar() {
  const girdiler = cihazKatalog.map((c) => ({
    id: c.id,
    adet: Number(document.querySelector(`.dev-adet[data-id="${c.id}"]`).value || 0),
    dilim: document.querySelector(`.dev-dilim[data-id="${c.id}"]`).value,
    sinif: document.querySelector(`.dev-sinif[data-id="${c.id}"]`).value,
  }));
  const kDeg = Number(document.getElementById("in-kombi").value);
  const dDk = Number(document.getElementById("in-dus").value);
  document.getElementById("val-kombi").textContent = kDeg.toFixed(1);
  document.getElementById("val-dus").textContent = dDk;

  sonCihaz = await (await fetch("/api/cihazlar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cihazlar: girdiler, kombi_derece: kDeg, dogalgaz_sm3: Number(els.dogalgaz.value), dus_dakika: dDk, kisi: Number(els.kisi.value), ay: Number(els.ay.value) }),
  })).json();

  sonCihaz.cihazlar.forEach((c) => {
    document.getElementById(`dev-kwh-${c.id}`).innerHTML =
      `${c.aylik_kwh} kWh<br><small style="color:${sinifRenk(c.sinif)}; font-weight:400;">${c.sinif} (×${c.carpan})</small>`;
    document.getElementById(`dev-tl-${c.id}`).innerHTML =
      `${fmtTL(c.mevcut_tl)}` + (c.kazanc_tl > 0 ? `<br><small style="color:var(--emerald)">-${fmtTL(c.kazanc_tl)} gece</small>` : "");
  });
  const v = sonCihaz.verimlilik_yukseltme;
  document.getElementById("kombi-sm3-sub").textContent = `${sonCihaz.kombi.eski_sm3} → ${sonCihaz.kombi.yeni_sm3} Sm³ (-${sonCihaz.kombi.co2_kazanc_kg} kg CO₂e)`;
  document.getElementById("kombi-tl-sub").textContent = `+${fmtTL(sonCihaz.kombi.kazanc_tl)}/ay`;
  document.getElementById("dus-m3-sub").textContent = `${sonCihaz.dus.kazanc_m3} m³/ay su tasarrufu`;
  document.getElementById("dus-tl-sub").textContent = `+${fmtTL(sonCihaz.dus.kazanc_tl)}/ay`;
  document.getElementById("cihaz-el-kazanc").textContent = fmtTL(sonCihaz.elektrik_saat_kaydirma_kazanc_tl);
  document.getElementById("cihaz-verim-kazanc").textContent = fmtTL(v.aylik_kazanc_tl);
  document.getElementById("cihaz-co2-kazanc").textContent = `${fmtNum(sonCihaz.toplam_aylik_co2_kazanc_kg + v.aylik_co2_kazanc_kg)} kg`;
  document.getElementById("cihaz-ozet-not").innerHTML =
    `<strong>Toplam Cihaz Yükü:</strong> ${sonCihaz.toplam_aylik_kwh} kWh/ay · Saat kaydırma + kombi + duş ile toplam <strong>${fmtTL(sonCihaz.toplam_aylik_kazanc_tl)}/ay</strong> (yılda ${fmtTL(sonCihaz.toplam_yillik_kazanc_tl)}) tasarruf.`;
  document.getElementById("cihaz-verim-not").innerHTML =
    v.aylik_kazanc_tl > 0
      ? `<strong>Enerji Sınıfı Etkisi (A+++):</strong> Mevcut cihazların tümü A+++ verimliliğinde olsaydı ayda ek <strong>${v.aylik_kazanc_kwh} kWh (${fmtTL(v.aylik_kazanc_tl)}/ay · yılda ${fmtTL(v.yillik_kazanc_tl)})</strong> ve <strong>${v.aylik_co2_kazanc_kg} kg CO₂e</strong> tasarruf sağlanırdı.`
      : `<strong>Maksimum Verimlilik:</strong> Seçili tüm cihazlarınız en yüksek A+++ enerji sınıfında çalışıyor.`;
}

// ui1 tarzı nokta-sütun EPİAŞ grafiği
function renderDotEpiasChart(epias) {
  const rows = epias.saatlik_profil;
  const W = 400, H = 190, padL = 14, padR = 14, padT = 14, padB = 24;
  const minP = Math.min(...rows.map((r) => r.avg_ptf_try_mwh_2023));
  const maxP = Math.max(...rows.map((r) => r.avg_ptf_try_mwh_2023));
  const stepX = (W - padL - padR) / rows.length;

  let svg = `<svg viewBox="0 0 ${W} ${H}" style="font-family:var(--font-main);">`;
  rows.forEach((r, idx) => {
    const cx = padL + idx * stepX + stepX / 2;
    const norm = (r.avg_ptf_try_mwh_2023 - minP) / Math.max(maxP - minP, 1);
    const dots = 2 + Math.round(norm * 6);
    const col = r.epdk_2026_tl_kwh >= 7 ? "#ee6a33" : r.epdk_2026_tl_kwh >= 4 ? "#f3925e" : "#10a37f";
    for (let d = 0; d < dots; d++) {
      const cy = H - padB - 10 - d * 17;
      const op = 0.42 + (d / dots) * 0.58;
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="5.1" fill="${col}" opacity="${op.toFixed(2)}">
        <title>${r.label} | PTF: ${fmtNum(r.avg_ptf_try_mwh_2023)} TL/MWh | EPDK: ${r.epdk_2026_tl_kwh} TL/kWh | Yenilenebilir: %${r.renewables_share_2023_pct}</title>
      </circle>`;
    }
    if (idx % 4 === 0) {
      svg += `<text x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="9.5" font-weight="300" fill="var(--muted)">${r.hour}:00</text>`;
    }
  });
  svg += `</svg>`;
  document.getElementById("chart-dot-epias").innerHTML = svg;
}

// ui2 tarzı Koyu Taralı + Lime/Lavanta İklim Grafiği
function renderDarkClimateChart(ist, targetId) {
  const rows = ist.aylik_iklim;
  const W = 400, H = 185, padL = 12, padR = 12, padT = 14, padB = 26;
  const maxHdd = Math.max(...rows.map((r) => r.heating_degree_days), 1);
  const stepX = (W - padL - padR) / rows.length;

  let svg = `<svg viewBox="0 0 ${W} ${H}" style="font-family:var(--font-main);">
    <defs>
      <pattern id="hatch-${targetId}" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(213,246,88,0.24)" stroke-width="2" />
      </pattern>
    </defs>`;

  rows.forEach((r, idx) => {
    const x = padL + idx * stepX + 3;
    const bw = Math.max(stepX - 7, 10);
    const bh = Math.max(14, (r.heating_degree_days / maxHdd) * (H - padT - padB - 10));
    const y = H - padB - bh;
    const isPeak = r.month === 12 || r.month === 1;
    const fill = r.month === 12 ? "#d5f658" : r.month === 1 ? "#b9afff" : `url(#hatch-${targetId})`;
    svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="7" fill="${fill}" stroke="${isPeak ? "none" : "rgba(255,255,255,0.1)"}">
      <title>${r.label} | Sıcaklık: ${r.avg_temp_c}°C | Isıtma HDD: ${r.heating_degree_days}</title>
    </rect>`;
    svg += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle" font-size="9.5" fill="${isPeak ? "#fff" : "#8c95a0"}" font-weight="${isPeak ? "500" : "300"}">${r.label}</text>`;
  });
  svg += `</svg>`;
  document.getElementById(targetId).innerHTML = svg;
}

// ui1 tarzı ECG / Nabız Dalga Formu
function renderEcgEpias(epias) {
  const rows = epias.saatlik_profil;
  const W = 520, H = 235, padL = 42, padR = 20, padT = 20, padB = 30;
  const minP = Math.min(...rows.map((r) => r.avg_ptf_try_mwh_2023)) * 0.92;
  const maxP = Math.max(...rows.map((r) => r.avg_ptf_try_mwh_2023)) * 1.06;
  const stepX = (W - padL - padR) / (rows.length - 1);

  let svg = `<svg viewBox="0 0 ${W} ${H}" style="font-family:var(--font-main);">`;
  for (let i = 0; i <= 4; i++) {
    const y = padT + ((H - padT - padB) * i) / 4;
    const val = Math.round(maxP - ((maxP - minP) * i) / 4);
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--grid-line)" />`;
    svg += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" font-weight="300" fill="var(--muted)">${val}</text>`;
  }

  const pts = rows.map((r, i) => ({
    x: padL + i * stepX,
    y: padT + (1 - (r.avg_ptf_try_mwh_2023 - minP) / (maxP - minP)) * (H - padT - padB),
    r,
  }));

  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  svg += `<path d="${pathD}" fill="none" stroke="#ee6a33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />`;
  pts.forEach((p, i) => {
    const isKey = p.r.hour === 12 || p.r.hour === 20;
    svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isKey ? 5.5 : 2.6}" fill="${p.r.hour === 12 ? "#10a37f" : "#ee6a33"}">
      <title>${p.r.label} | PTF: ${fmtNum(p.r.avg_ptf_try_mwh_2023)} TL/MWh | CO₂: ${p.r.co2_intensity_2023_g_kwh} g/kWh</title>
    </circle>`;
    if (i % 3 === 0) svg += `<text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" font-weight="300" fill="var(--muted)">${p.r.label}</text>`;
  });
  svg += `</svg>`;
  document.getElementById("chart-ecg-epias").innerHTML = svg;
  document.getElementById("ana-epias-note").innerHTML =
    `<strong style="font-weight:500; color:var(--text);">52.584 Saatlik Gerçek Analiz:</strong> Yeşil nokta (12:00) en ucuz toptan fiyat 1.731 TL/MWh; turuncu zirve (20:00) 2.681 TL/MWh (+%54,9).`;
}

function renderOwidFull(owid) {
  const rows = owid.filter((r) => r.year >= 2010);
  const W = 520, H = 235, padL = 38, padR = 20, padT = 20, padB = 30;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const stepX = plotW / Math.max(rows.length - 1, 1);

  let svg = `<svg viewBox="0 0 ${W} ${H}" style="font-family:var(--font-main);">`;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--grid-line)" />`;
    svg += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" font-weight="300" fill="var(--muted)">%${Math.round(60 * (1 - i / 4))}</text>`;
  }

  const renPts = [], solPts = [];
  rows.forEach((r, i) => {
    const x = padL + i * stepX;
    renPts.push(`${x.toFixed(1)},${(padT + plotH - (r.renewables_share_pct / 60) * plotH).toFixed(1)}`);
    solPts.push(`${x.toFixed(1)},${(padT + plotH - (r.solar_share_pct / 60) * plotH).toFixed(1)}`);
    if (i % 3 === 0 || i === rows.length - 1) svg += `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" font-weight="300" fill="var(--muted)">${r.year}</text>`;
  });
  svg += `<polygon points="${padL},${padT + plotH} ${solPts.join(" ")} ${(padL + plotW).toFixed(1)},${padT + plotH}" fill="rgba(213,246,88,0.42)" />`;
  svg += `<polyline fill="none" stroke="#10a37f" stroke-width="2.6" points="${renPts.join(" ")}" />`;
  svg += `<polyline fill="none" stroke="#ee6a33" stroke-width="2.2" points="${solPts.join(" ")}" />`;
  svg += `</svg>`;
  document.getElementById("chart-owid-full").innerHTML = svg;
  const last = rows[rows.length - 1];
  document.getElementById("ana-owid-note").innerHTML =
    `<strong style="font-weight:500; color:var(--text);">COP31 Dönüşümü:</strong> Türkiye'de güneş payı 2021–${last.year} arasında %4,05'ten %${last.solar_share_pct}'e çıktı; toplam yenilenebilir payı %${last.renewables_share_pct}.`;
}

async function init() {
  const [prof, analiz, katalog] = await Promise.all([
    fetch("/api/profiller").then((r) => r.json()),
    fetch("/api/analiz").then((r) => r.json()),
    fetch("/api/cihaz-katalogu").then((r) => r.json()),
  ]);
  profiller = prof;
  cihazKatalog = katalog;

  renderAuthProfiller();
  renderCihazTablosu();
  renderDotEpiasChart(analiz.epias_saatlik);
  renderDarkClimateChart(analiz.istanbul_iklim, "chart-ist-full");
  renderEcgEpias(analiz.epias_saatlik);
  renderOwidFull(analiz.owid_yillik);

  const cold = analiz.istanbul_iklim.aylik_iklim.reduce((a, b) => (a.heating_degree_days > b.heating_degree_days ? a : b));
  document.getElementById("ana-ist-note").innerHTML =
    `<strong style="font-weight:500; color:#fff;">İstanbul 8.760 Saatlik ERA5 Bulgusu:</strong> En yüksek ısıtma yükü ${cold.label} (${cold.avg_temp_c}°C, ${cold.heating_degree_days} HDD) ve Aralık ayında oluşur — İGDAŞ 259,35 Sm³ sınırı bu dönemde kritikleşir.`;

  document.getElementById("btn-edevlet-connect").addEventListener("click", baslatEDevletGiris);
  document.getElementById("btn-guest-enter").addEventListener("click", misafirGiris);
  document.getElementById("btn-reopen-auth").addEventListener("click", () => {
    document.getElementById("app-shell").classList.remove("visible");
    document.getElementById("auth-screen").classList.remove("hidden");
    document.getElementById("sync-steps").classList.remove("visible");
  });
  document.getElementById("btn-theme").addEventListener("click", toggleTheme);
  document.getElementById("btn-promo-go").addEventListener("click", () => switchView("appliances"));
  document.getElementById("btn-bell").addEventListener("click", () => {
    switchView("overview");
    document.getElementById("alerts-card").scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll(".nav-item[data-view]").forEach((b) =>
    b.addEventListener("click", () => switchView(b.dataset.view))
  );

  document.querySelectorAll(".glass-btn[data-quick]").forEach((b) =>
    b.addEventListener("click", async () => {
      const p = profiller.find((x) => x.id === b.dataset.quick);
      if (!p) return;
      liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
      yukleProfil(p, false);
      await Promise.all([guncelleGenel(), guncelleSayac(), guncelleTersineButce(), guncelleCihazlar()]);
    })
  );

  Object.values(els).forEach((el) => {
    el.addEventListener("input", () => { liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null; guncelleGenel(); guncelleTersineButce(); });
    el.addEventListener("change", () => { liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null; guncelleGenel(); guncelleSayac(); guncelleTersineButce(); guncelleCihazlar(); });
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
    liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
    els.elektrik.value = Math.min(650, Math.max(40, Math.round(sonSayac.ay_sonu_tahmin.elektrik_kwh)));
    els.dogalgaz.value = Math.min(420, Math.max(10, Math.round(sonSayac.ay_sonu_tahmin.dogalgaz_sm3)));
    els.su.value = Math.min(45, Math.max(3, Math.round(sonSayac.ay_sonu_tahmin.su_m3)));
    els.gun.value = document.getElementById("m-gun").value;
    guncelleGenel();
    switchView("overview");
  });

  document.getElementById("btn-tb-aktar").addEventListener("click", () => {
    if (!sonTersine) return;
    liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
    els.butce.value = sonTersine.toplam_butce_tl;
    els.kisi.value = sonTersine.kisi_sayisi;
    els.elektrik.value = Math.min(650, Math.max(40, Math.round(sonTersine.elektrik.max_kwh)));
    els.dogalgaz.value = Math.min(420, Math.max(10, Math.round(sonTersine.dogalgaz.max_sm3)));
    els.su.value = Math.min(45, Math.max(3, Math.round(sonTersine.su.max_m3)));
    guncelleGenel();
    switchView("overview");
  });

  document.getElementById("btn-tum-a3").addEventListener("click", () => {
    document.querySelectorAll(".dev-sinif").forEach((sel) => {
      sel.value = "A+++";
      sel.style.borderLeftColor = sinifRenk("A+++");
    });
    guncelleCihazlar();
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
    liveDelta = { el: 0, dg: 0, su: 0 }; liveBaseTotal = null;
    els.elektrik.value = Math.min(650, Math.max(40, Math.round(sonCihaz.toplam_aylik_kwh)));
    els.dogalgaz.value = Math.min(420, Math.max(10, Math.round(sonCihaz.kombi.yeni_sm3)));
    els.tarife.value = "uc_zamanli";
    guncelleGenel();
    switchView("overview");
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
        guncelleGenel();
      }, 1250);
    } else {
      clearInterval(liveTimer);
      setLiveUI(false);
      guncelleGenel();
    }
  });

  resetBtn.addEventListener("click", () => {
    clearInterval(liveTimer);
    liveActive = false;
    liveDelta = { el: 0, dg: 0, su: 0 };
    liveBaseTotal = null;
    setLiveUI(false);
    guncelleGenel();
  });

  document.querySelectorAll(".scale-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".scale-pill").forEach((x) => x.classList.remove("active"));
      pill.classList.add("active");
      els.katilim.value = pill.dataset.katilim;
      guncelleGenel();
    });
  });
}

init();
