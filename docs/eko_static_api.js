// EkoFatura — GitHub Pages Statik İstemci Motoru (engine/fatura_motoru.py 1-e-1 JS portu)
// Bu dosya yalnızca GitHub Pages statik yayını (docs/) için /api/* çağrılarını yerel tarayıcıda çözer.
(function (globalScope) {
  const r1 = (n) => Math.round(n * 10) / 10;
  const r2 = (n) => Math.round(n * 100) / 100;
  const r0 = (n) => Math.round(n);

  const ENERJI_SINIFLARI = {
    "A+++": { carpan: 0.72, etiket: "A+++ (-%28)" },
    "A++":  { carpan: 0.85, etiket: "A++ (-%15)" },
    "A+":   { carpan: 1.00, etiket: "A+ (Baz)" },
    "A":    { carpan: 1.15, etiket: "A (+%15)" },
    "B":    { carpan: 1.32, etiket: "B (+%32)" },
    "C":    { carpan: 1.50, etiket: "C (+%50)" },
    "D":    { carpan: 1.70, etiket: "D (+%70)" },
  };

  const CIHAZ_KATALOGU = [
    { id: "camasir", ad: "Çamaşır Makinesi",  birim: "program/hafta", kwh_birim: 1.15, varsayilan_adet: 4,  varsayilan_dilim: "puant",  varsayilan_sinif: "A+" },
    { id: "bulasik", ad: "Bulaşık Makinesi",  birim: "program/hafta", kwh_birim: 1.25, varsayilan_adet: 5,  varsayilan_dilim: "puant",  varsayilan_sinif: "A+" },
    { id: "kurutma", ad: "Kurutma Makinesi",  birim: "program/hafta", kwh_birim: 2.40, varsayilan_adet: 2,  varsayilan_dilim: "puant",  varsayilan_sinif: "B"  },
    { id: "firin",   ad: "Elektrikli Fırın",  birim: "saat/hafta",    kwh_birim: 1.80, varsayilan_adet: 3,  varsayilan_dilim: "puant",  varsayilan_sinif: "A"  },
    { id: "klima",   ad: "Klima / Isıtıcı",   birim: "saat/hafta",    kwh_birim: 1.30, varsayilan_adet: 6,  varsayilan_dilim: "gunduz", varsayilan_sinif: "A+" },
    { id: "supurge", ad: "Elektrikli Süpürge",birim: "kullanım/hafta",kwh_birim: 0.85, varsayilan_adet: 3,  varsayilan_dilim: "gunduz", varsayilan_sinif: "B"  },
    { id: "tv_pc",   ad: "TV + Bilgisayar",   birim: "saat/hafta",    kwh_birim: 0.25, varsayilan_adet: 35, varsayilan_dilim: "puant",  varsayilan_sinif: "A+" },
  ];
  const SABIT_BAZ_YUK_KWH_AY = 95.0;

  const DEMO_PROFILLER_V3 = [
    {
      id: "aile", ad: "Yılmaz Ailesi", etiket: "4 Kişilik Aile · Kadıköy", ilce: "Kadıköy, İstanbul",
      abonelikler: ["BEDAŞ Mesken · Tek Zamanlı", "İGDAŞ Konut · Kombi", "İSKİ Mesken · 4 Kişi"],
      elektrik: 265, dogalgaz: 245, su: 15, butce: 6500, kisi: 4, ay: 12, gun: 14, tarife: "tek_zamanli",
      sayac: { el_ilk: 12400, el_son: 12524, dg_ilk: 4800, dg_son: 4914, su_ilk: 310, su_son: 317 },
    },
    {
      id: "ogrenci", ad: "Beşiktaş Öğrenci Evi", etiket: "3 Kişi · Sabit Bütçe", ilce: "Beşiktaş, İstanbul",
      abonelikler: ["BEDAŞ Mesken · 3 Zamanlı", "İGDAŞ Konut · Kombi", "İSKİ Mesken · 3 Kişi"],
      elektrik: 185, dogalgaz: 165, su: 10, butce: 4200, kisi: 3, ay: 12, gun: 14, tarife: "uc_zamanli",
      sayac: { el_ilk: 6120, el_son: 6206, dg_ilk: 2100, dg_son: 2177, su_ilk: 145, su_son: 149.7 },
    },
    {
      id: "ucurum", ad: "Kademe Alarmı Hanesi", etiket: "4 Kişi · 272 Sm³ Sınır Aşımı", ilce: "Üsküdar, İstanbul",
      abonelikler: ["BEDAŞ Mesken · 2. Kademe", "İGDAŞ Konut · 259 Sm³ Aşımı!", "İSKİ Mesken · 2. Kademe"],
      elektrik: 335, dogalgaz: 272, su: 22, butce: 6500, kisi: 4, ay: 12, gun: 18, tarife: "tek_zamanli",
      sayac: { el_ilk: 18900, el_son: 19101, dg_ilk: 7400, dg_son: 7563, su_ilk: 520, su_son: 533.2 },
    },
  ];

  function hesaplaElektrik(aylikKwh, tarifeTipi, tarifeler) {
    const el = tarifeler.elektrik_epdk;
    const ef = tarifeler.emisyon_faktorleri.elektrik_dagitim_kg_co2e_kwh;
    const kwh = Math.max(0, Number(aylikKwh) || 0);
    let tutar = 0, kademeDurum = "", ustKademeyeKalan = null, risk = false;

    if (tarifeTipi === "uc_zamanli") {
      const pP = 0.35, gP = 0.45, nP = 0.20;
      tutar = kwh * pP * el.uc_zamanli.puant.tl_kwh + kwh * gP * el.uc_zamanli.gunduz.tl_kwh + kwh * nP * el.uc_zamanli.gece.tl_kwh;
      kademeDurum = "Üç Zamanlı Tarife (Gece 3,26 / Gündüz 4,92 / Puant 7,00 TL)";
      risk = pP > 0.30;
    } else {
      const sinir = el.tek_zamanli.aylik_kademe_siniri_kwh;
      const f1 = el.tek_zamanli.kademe_1_tl_kwh;
      const f2 = el.tek_zamanli.kademe_2_tl_kwh;
      const k1 = Math.min(kwh, sinir);
      const k2 = Math.max(0, kwh - sinir);
      tutar = k1 * f1 + k2 * f2;
      if (k2 > 0) {
        kademeDurum = `2. Kademe Aşıldı (+${Math.round(k2)} kWh yüksek tarife)`;
        ustKademeyeKalan = 0.0;
        risk = true;
      } else {
        const kalan = sinir - kwh;
        kademeDurum = `1. Kademe (Üst kademeye ${Math.round(kalan)} kWh kaldı)`;
        ustKademeyeKalan = r1(kalan);
        risk = kalan <= 35.0;
      }
    }

    const puantKazanc = kwh * 0.30 * (el.uc_zamanli.puant.tl_kwh - el.uc_zamanli.gece.tl_kwh);
    return {
      kwh: r1(kwh),
      tutar_tl: r2(tutar),
      co2_kg: r2(kwh * ef),
      kademe_durum: kademeDurum,
      ust_kademeye_kalan_kwh: ustKademeyeKalan,
      kademe_asim_riski: risk,
      puant_kaydirma_kazanc_tl: r2(puantKazanc),
      ortalama_birim_tl: kwh > 0 ? r2(tutar / kwh) : 0.0,
    };
  }

  function hesaplaDogalgaz(aylikSm3, ay, tarifeler) {
    const dg = tarifeler.dogalgaz_igdas;
    const ef = tarifeler.emisyon_faktorleri.dogalgaz_yanma_kg_co2e_sm3;
    const sm3 = Math.max(0, Number(aylikSm3) || 0);
    const sinir = Number(dg.istanbul_aylik_sinir_sm3[String(parseInt(ay, 10) || 12)] ?? 259.35);
    const f1 = dg.kademe_1_tl_sm3, f2 = dg.kademe_2_tl_sm3;

    let tutar, ekstra = 0, kalan = 0, risk = false, durum = "";
    if (sm3 > sinir) {
      tutar = sm3 * f2;
      ekstra = tutar - sm3 * f1;
      durum = `2. Kademe Uçurumu! (${Math.round(sinir)} Sm³ aşıldı, +${Math.round(ekstra)} TL ek yük)`;
      risk = true;
    } else {
      tutar = sm3 * f1;
      kalan = sinir - sm3;
      durum = `1. Kademe (Sınıra ${kalan.toFixed(1)} Sm³ kaldı)`;
      risk = kalan <= sinir * 0.15;
    }
    return {
      sm3: r1(sm3), ay_siniri_sm3: sinir, tutar_tl: r2(tutar), co2_kg: r2(sm3 * ef),
      kademe_durum: durum, sinira_kalan_sm3: r1(kalan), kademe_asim_riski: risk, kademe_ucurum_farki_tl: r2(ekstra),
    };
  }

  function hesaplaSu(aylikM3, tarifeler) {
    const su = tarifeler.su_iski;
    const ef = tarifeler.emisyon_faktorleri.su_aritma_pompa_kg_co2e_m3;
    const m3 = Math.max(0, Number(aylikM3) || 0);
    const k1 = Math.min(m3, 15.0);
    const k2 = Math.min(Math.max(0, m3 - 15.0), 15.0);
    const k3 = Math.max(0, m3 - 30.0);
    const ara = k1 * su.kademeler[0].tl_m3 + k2 * su.kademeler[1].tl_m3 + k3 * su.kademeler[2].tl_m3;
    const tutar = ara * (1.0 + su.kdv_orani);

    let durum = "", kalan = 0, risk = false;
    if (k3 > 0) {
      durum = `3. Kademe Aşıldı (+${k3.toFixed(1)} m³ en yüksek tarife)`;
      risk = true;
    } else if (k2 > 0) {
      kalan = 30.0 - m3; risk = true;
      durum = `2. Kademe (3. kademeye ${kalan.toFixed(1)} m³ kaldı)`;
    } else {
      kalan = 15.0 - m3; risk = kalan <= 3.0;
      durum = `1. Kademe (2. kademeye ${kalan.toFixed(1)} m³ kaldı)`;
    }
    return {
      m3: r1(m3), tutar_tl: r2(tutar), co2_kg: r2(m3 * ef),
      kademe_durum: durum, ust_kademeye_kalan_m3: r1(kalan), kademe_asim_riski: risk,
    };
  }

  function hesaplaSayac(p, t) {
    const gun = Math.min(Math.max(parseInt(p.gun, 10) || 14, 1), 30);
    const carpan = 30.0 / gun;
    const elS = Math.max(0, (Number(p.el_son) || 0) - (Number(p.el_ilk) || 0));
    const dgS = Math.max(0, (Number(p.dg_son) || 0) - (Number(p.dg_ilk) || 0));
    const suS = Math.max(0, (Number(p.su_son) || 0) - (Number(p.su_ilk) || 0));
    const elA = r1(elS * carpan), dgA = r1(dgS * carpan), suA = r1(suS * carpan);
    const ay = parseInt(p.ay, 10) || 12;
    const tarife = p.tarife || "tek_zamanli";

    const sEl = hesaplaElektrik(elS, tarife, t), sDg = hesaplaDogalgaz(dgS, ay, t), sSu = hesaplaSu(suS, t);
    const pEl = hesaplaElektrik(elA, tarife, t), pDg = hesaplaDogalgaz(dgA, ay, t), pSu = hesaplaSu(suA, t);
    return {
      gecen_gun: gun, kalan_gun: Math.max(30 - gun, 0),
      gerceklesen: {
        elektrik_kwh: r1(elS), dogalgaz_sm3: r1(dgS), su_m3: r1(suS),
        toplam_tl: r2(sEl.tutar_tl + sDg.tutar_tl + sSu.tutar_tl),
        toplam_co2_kg: r2(sEl.co2_kg + sDg.co2_kg + sSu.co2_kg),
      },
      ay_sonu_tahmin: {
        elektrik_kwh: elA, dogalgaz_sm3: dgA, su_m3: suA,
        elektrik_tl: pEl.tutar_tl, dogalgaz_tl: pDg.tutar_tl, su_tl: pSu.tutar_tl,
        toplam_tl: r2(pEl.tutar_tl + pDg.tutar_tl + pSu.tutar_tl),
        toplam_co2_kg: r2(pEl.co2_kg + pDg.co2_kg + pSu.co2_kg),
        dogalgaz_ucurum_riski: pDg.kademe_ucurum_farki_tl > 0,
      },
    };
  }

  function hesaplaTersineButce(p, t) {
    const butce = Math.max(300, Number(p.butce) || 4200);
    const kisi = Math.max(1, parseInt(p.kisi, 10) || 3);
    const ay = parseInt(p.ay, 10) || 12;
    const elPay = Number(p.el_pay) || 22, dgPay = Number(p.dg_pay) || 60, suPay = Number(p.su_pay) || 18;
    const payTop = Math.max(elPay + dgPay + suPay, 1);
    const bEl = butce * (elPay / payTop), bDg = butce * (dgPay / payTop), bSu = butce * (suPay / payTop);

    const elT = t.elektrik_epdk.tek_zamanli;
    const k1Max = elT.aylik_kademe_siniri_kwh * elT.kademe_1_tl_kwh;
    let maxKwh, elNot;
    if (bEl <= k1Max) { maxKwh = bEl / elT.kademe_1_tl_kwh; elNot = "1. Kademe içinde (Güvenli)"; }
    else { maxKwh = elT.aylik_kademe_siniri_kwh + (bEl - k1Max) / elT.kademe_2_tl_kwh; elNot = "2. Kademeye geçiyor (Tasarrufla 240 kWh altında tut)"; }

    const dgT = t.dogalgaz_igdas;
    const sinir = Number(dgT.istanbul_aylik_sinir_sm3[String(ay)] ?? 259.35);
    const f1 = dgT.kademe_1_tl_sm3, f2 = dgT.kademe_2_tl_sm3;
    const k1Tavan = sinir * f1, k2Taban = sinir * f2;
    let maxSm3, dgNot;
    if (bDg <= k1Tavan) { maxSm3 = bDg / f1; dgNot = "1. Kademe içinde (Güvenli)"; }
    else if (bDg < k2Taban) { maxSm3 = sinir; dgNot = `KRİTİK: ${Math.round(sinir)} Sm³ sınırında durmalısın (aşarsan fatura ${Math.round(k2Taban)} TL'ye fırlar!)`; }
    else { maxSm3 = bDg / f2; dgNot = "2. Kademe bölgesi (Mümkünse sınır altında kal)"; }

    const suT = t.su_iski;
    const kdv = 1.0 + suT.kdv_orani;
    const p1 = suT.kademeler[0].tl_m3 * kdv, p2 = suT.kademeler[1].tl_m3 * kdv, p3 = suT.kademeler[2].tl_m3 * kdv;
    const t1Max = 15 * p1, t2Max = t1Max + 15 * p2;
    let maxM3, suNot;
    if (bSu <= t1Max) { maxM3 = bSu / p1; suNot = "1. Kademe içinde (Güvenli)"; }
    else if (bSu <= t2Max) { maxM3 = 15 + (bSu - t1Max) / p2; suNot = "2. Kademe (15 m³ altında tutmak %52 avantajlı)"; }
    else { maxM3 = 30 + (bSu - t2Max) / p3; suNot = "3. Kademe (Yüksek su tüketimi)"; }

    const ef = t.emisyon_faktorleri;
    const maxCo2 = maxKwh * ef.elektrik_dagitim_kg_co2e_kwh + maxSm3 * ef.dogalgaz_yanma_kg_co2e_sm3 + maxM3 * ef.su_aritma_pompa_kg_co2e_m3;
    return {
      toplam_butce_tl: r2(butce), gunluk_max_tl: r2(butce / 30), kisi_basi_tl: r2(butce / kisi), kisi_sayisi: kisi,
      elektrik: { butce_tl: r2(bEl), max_kwh: r1(maxKwh), gunluk_max_kwh: r2(maxKwh / 30), not: elNot },
      dogalgaz: { butce_tl: r2(bDg), max_sm3: r2(maxSm3), gunluk_max_sm3: r2(maxSm3 / 30), ay_siniri_sm3: sinir, not: dgNot },
      su:       { butce_tl: r2(bSu), max_m3: r1(maxM3), gunluk_max_litre: r0((maxM3 * 1000) / 30), not: suNot },
      max_co2_kg: r1(maxCo2),
    };
  }

  function hesaplaCihazlar(payload, t) {
    const u3 = t.elektrik_epdk.uc_zamanli;
    const fiyatMap = { puant: u3.puant.tl_kwh, gunduz: u3.gunduz.tl_kwh, gece: u3.gece.tl_kwh };
    const efEl = t.emisyon_faktorleri.elektrik_dagitim_kg_co2e_kwh;
    const efDg = t.emisyon_faktorleri.dogalgaz_yanma_kg_co2e_sm3;
    const efSu = t.emisyon_faktorleri.su_aritma_pompa_kg_co2e_m3;
    const katMap = Object.fromEntries(CIHAZ_KATALOGU.map((c) => [c.id, c]));
    const a3Carpan = ENERJI_SINIFLARI["A+++"].carpan;

    const detay = [];
    let topKwh = 0, mevTl = 0, optTl = 0, a3KwhTop = 0, a3TlTop = 0, puantKwh = 0;
    for (const item of payload.cihazlar || []) {
      const meta = katMap[item.id];
      if (!meta) continue;
      const haftalik = Math.max(0, Number(item.adet ?? meta.varsayilan_adet));
      const dilim = fiyatMap[item.dilim] ? item.dilim : "gunduz";
      const sinif = ENERJI_SINIFLARI[item.sinif] ? item.sinif : "A+";
      const carpan = ENERJI_SINIFLARI[sinif].carpan;
      const bazKwh = haftalik * 4.33 * meta.kwh_birim;
      const ayKwh = bazKwh * carpan;
      const a3Kwh = bazKwh * a3Carpan;
      const mTl = ayKwh * fiyatMap[dilim];
      const a3Tl = a3Kwh * fiyatMap[dilim];
      const hedefDilim = ["camasir", "bulasik", "kurutma", "firin"].includes(item.id) ? "gece" : dilim;
      const oTl = ayKwh * fiyatMap[hedefDilim];

      topKwh += ayKwh; a3KwhTop += a3Kwh; mevTl += mTl; a3TlTop += a3Tl; optTl += oTl;
      if (dilim === "puant") puantKwh += ayKwh;
      detay.push({
        id: item.id, ad: meta.ad, sinif, carpan, dilim, hedef_dilim: hedefDilim,
        aylik_kwh: r1(ayKwh), mevcut_tl: r2(mTl), optimize_tl: r2(oTl),
        kazanc_tl: r2(mTl - oTl), verimlilik_fark_tl: r2(Math.max(0, mTl - a3Tl)), co2_kg: r1(ayKwh * efEl),
      });
    }

    const bazTl = SABIT_BAZ_YUK_KWH_AY * (0.20 * 7.00 + 0.45 * 4.92 + 0.35 * 3.26);
    const toplamKwhAy = r1(topKwh + SABIT_BAZ_YUK_KWH_AY);
    const elKazanc = r2(mevTl - optTl);
    const vKwh = r1(Math.max(0, topKwh - a3KwhTop));
    const vTl = r2(Math.max(0, mevTl - a3TlTop));
    const vCo2 = r1(vKwh * efEl);

    const derece = Math.max(0, Math.min(Number(payload.kombi_derece ?? 1.0), 4.0));
    const mevDg = Number(payload.dogalgaz_sm3 ?? 245.0);
    const ay = parseInt(payload.ay, 10) || 12;
    const dgEski = hesaplaDogalgaz(mevDg, ay, t);
    const yeniSm3 = Math.max(0, mevDg * (1 - derece * 0.065));
    const dgYeni = hesaplaDogalgaz(yeniSm3, ay, t);
    const kKazanc = r2(dgEski.tutar_tl - dgYeni.tutar_tl);
    const kCo2 = r1((mevDg - yeniSm3) * efDg);

    const dusDk = Math.max(0, Math.min(Number(payload.dus_dakika ?? 2.0), 8.0));
    const kisi = Math.max(1, parseInt(payload.kisi, 10) || 4);
    const suM3 = r1(dusDk * 0.25 * kisi);
    const suTl = r2(suM3 * 97.91 * 1.01);
    const suCo2 = r1(suM3 * efSu);

    const topAyKaz = r2(elKazanc + kKazanc + suTl);
    const topAyCo2 = r1(kCo2 + suCo2 + puantKwh * 0.045);

    return {
      cihazlar: detay, enerji_siniflari: ENERJI_SINIFLARI, sabit_baz_yuk_kwh: SABIT_BAZ_YUK_KWH_AY,
      toplam_aylik_kwh: toplamKwhAy, mevcut_elektrik_3z_tl: r2(mevTl + bazTl), optimize_elektrik_3z_tl: r2(optTl + bazTl),
      elektrik_saat_kaydirma_kazanc_tl: elKazanc,
      verimlilik_yukseltme: { aylik_kazanc_kwh: vKwh, aylik_kazanc_tl: vTl, yillik_kazanc_tl: r0(vTl * 12), aylik_co2_kazanc_kg: vCo2 },
      kombi: { derece_dusurme: derece, eski_sm3: r1(mevDg), yeni_sm3: r1(yeniSm3), kazanc_tl: kKazanc, co2_kazanc_kg: kCo2 },
      dus: { dakika_kisaltma: dusDk, kazanc_m3: suM3, kazanc_tl: suTl, co2_kazanc_kg: suCo2 },
      toplam_aylik_kazanc_tl: topAyKaz, toplam_yillik_kazanc_tl: r0(topAyKaz * 12), toplam_aylik_co2_kazanc_kg: topAyCo2,
    };
  }

  function hesaplaTamHane(p, t) {
    const elKwh = Number(p.elektrik ?? 265), dgSm3 = Number(p.dogalgaz ?? 245), suM3 = Number(p.su ?? 15);
    const butce = Math.max(100, Number(p.butce ?? 6500));
    const ay = parseInt(p.ay, 10) || 12;
    const gun = Math.min(Math.max(parseInt(p.gun, 10) || 14, 1), 30);
    const kisi = Math.max(1, parseInt(p.kisi, 10) || 4);
    const tarife = p.tarife || "tek_zamanli";
    const tasarrufPct = Math.max(0, Math.min(Number(p.tasarruf ?? 15), 50));
    const katilimPct = Math.max(0.0005, Math.min(Number(p.katilim ?? 5), 100));

    const el = hesaplaElektrik(elKwh, tarife, t);
    const dg = hesaplaDogalgaz(dgSm3, ay, t);
    const su = hesaplaSu(suM3, t);

    const toplamTl = r2(el.tutar_tl + dg.tutar_tl + su.tutar_tl);
    const toplamCo2 = r2(el.co2_kg + dg.co2_kg + su.co2_kg);
    const butceOrani = r1((toplamTl / butce) * 100);
    const kalanButce = r2(butce - toplamTl);
    const kalanGun = Math.max(30 - gun, 1);
    const buguneKadar = r2(toplamTl * (gun / 30));
    const kalanGunluk = r2(Math.max(0, butce - buguneKadar) / kalanGun);

    const hOran = tasarrufPct / 100;
    const tEl = hesaplaElektrik(elKwh * (1 - hOran), tarife, t);
    const tDg = hesaplaDogalgaz(dgSm3 * (1 - hOran), ay, t);
    const tSu = hesaplaSu(suM3 * (1 - hOran), t);
    const tasTop = r2(tEl.tutar_tl + tDg.tutar_tl + tSu.tutar_tl);
    const tasCo2 = r2(tEl.co2_kg + tDg.co2_kg + tSu.co2_kg);
    const ayKaz = r2(toplamTl - tasTop), ayCo2 = r2(toplamCo2 - tasCo2);
    const yilKaz = r0(ayKaz * 12), yilCo2 = r1(ayCo2 * 12);

    const istHane = t.istanbul_olcek.yaklasik_hane_sayisi;
    const katHane = Math.floor(istHane * (katilimPct / 100));
    const agacKg = t.emisyon_faktorleri.bir_agacin_yillik_co2_emilimi_kg;
    const istTon = r1((yilCo2 * katHane) / 1000);

    const oneriler = [];
    const aksiyonlu = [];

    if (dg.kademe_ucurum_farki_tl > 0) {
      const hedefSm3 = Math.max(10, Math.floor(dg.ay_siniri_sm3) - 2);
      const yDg = hesaplaDogalgaz(hedefSm3, ay, t);
      const farkTl = r0(Math.max(0, dg.tutar_tl - yDg.tutar_tl));
      const farkCo2 = r1(Math.max(0, dg.co2_kg - yDg.co2_kg));
      oneriler.push(`KRİTİK DOĞALGAZ UÇURUMU: ${Math.round(dg.ay_siniri_sm3)} Sm³ sınırını aştınız! Tüketimi sınır altına çekmek ~${Math.round(dg.kademe_ucurum_farki_tl)} TL kademe farkını önler.`);
      aksiyonlu.push({
        id: "dg_ucurum", seviye: "kritik", etiket: "Kritik",
        kaynak: `İGDAŞ 2026 (${dg.ay_siniri_sm3.toFixed(2)} Sm³ eşiği)`,
        baslik: "Doğalgaz Kademe Uçurumu Aşıldı",
        aciklama: `Tüketimi ${hedefSm3} Sm³ altına çekmek tüm faturayı tekrar 17,22 TL/Sm³ kademesine indirerek ayda ${farkTl} TL ve ${farkCo2.toFixed(1)} kg CO₂e kurtarır.`,
        etki_tl: farkTl, etki_co2_kg: farkCo2, aksiyon_tipi: "set_values",
        aksiyon_etiket: `${hedefSm3} Sm³'e Çek (-${farkTl} TL)`, hedef: { dogalgaz: hedefSm3 },
      });
    } else if (dg.kademe_asim_riski) {
      const hedefSm3 = Math.max(10, Math.round(dgSm3 * 0.935));
      const yDg = hesaplaDogalgaz(hedefSm3, ay, t);
      const farkTl = r0(Math.max(0, dg.tutar_tl - yDg.tutar_tl));
      const farkCo2 = r1(Math.max(0, dg.co2_kg - yDg.co2_kg));
      oneriler.push(`DOĞALGAZ SINIRA YAKIN: Üst kademeye sadece ${dg.sinira_kalan_sm3.toFixed(1)} Sm³ kaldı.`);
      aksiyonlu.push({
        id: "dg_yakin", seviye: "dikkat", etiket: "Dikkat",
        kaynak: "İGDAŞ 2026 · ERA5 Isıtma",
        baslik: "Doğalgaz Üst Kademeye Çok Yakın",
        aciklama: `Sınıra yalnızca ${dg.sinira_kalan_sm3.toFixed(1)} Sm³ kaldı. Kombiyi 1°C düşürmek tüketimi ${hedefSm3} Sm³'e çekerek ${farkTl} TL ve ${farkCo2.toFixed(1)} kg CO₂e kazandırır.`,
        etki_tl: farkTl, etki_co2_kg: farkCo2, aksiyon_tipi: "set_values",
        aksiyon_etiket: `Kombi -1°C Uygula (-${farkTl} TL)`, hedef: { dogalgaz: hedefSm3 },
      });
    }

    if (el.kademe_asim_riski) {
      const hedefKwh = elKwh > 240 ? 235 : Math.max(40, Math.round(elKwh * 0.9));
      const yEl = hesaplaElektrik(hedefKwh, tarife, t);
      const farkTl = r0(Math.max(0, el.tutar_tl - yEl.tutar_tl));
      const farkCo2 = r1(Math.max(0, el.co2_kg - yEl.co2_kg));
      if (tarife === "tek_zamanli") oneriler.push("ELEKTRİK KADEME UYARISI: 240 kWh üstü %50 zamlı (4,86 TL/kWh).");
      aksiyonlu.push({
        id: "el_kademe", seviye: elKwh > 240 ? "kritik" : "dikkat", etiket: "Dikkat",
        kaynak: "EPDK 2026 (240 kWh eşiği)",
        baslik: "Elektrik 2. Kademe Eşiği Uyarısı",
        aciklama: `240 kWh üstü %50 zamlı (4,86 TL/kWh). Tüketimi ${hedefKwh} kWh seviyesine indirmek ayda ${farkTl} TL ve ${farkCo2.toFixed(1)} kg CO₂e tasarruf sağlar.`,
        etki_tl: farkTl, etki_co2_kg: farkCo2, aksiyon_tipi: "set_values",
        aksiyon_etiket: `${hedefKwh} kWh'e İndir (-${farkTl} TL)`, hedef: { elektrik: hedefKwh },
      });
    }

    if (su.kademe_asim_riski) {
      const dusM3 = Math.max(2, Math.round(kisi * 0.5));
      const hedefSu = Math.max(3, Math.min(14, Math.round(suM3 - dusM3)));
      const ySu = hesaplaSu(hedefSu, t);
      const farkTl = r0(Math.max(0, su.tutar_tl - ySu.tutar_tl));
      const farkCo2 = r1(Math.max(0, su.co2_kg - ySu.co2_kg));
      oneriler.push("SU KADEME UYARISI: İSKİ 2. kademede su fiyatı %52 artıyor (64,26 → 97,91 TL/m³).");
      aksiyonlu.push({
        id: "su_kademe", seviye: suM3 > 15 ? "kritik" : "dikkat", etiket: "Dikkat",
        kaynak: "İSKİ 2026 (15 m³ eşiği)",
        baslik: "Su (İSKİ) 2. Kademe Riski",
        aciklama: `15 m³ üstünde birim fiyat %52 artar (97,91 TL/m³). Duşu 2 dk kısaltarak ${hedefSu} m³'e inmek ayda ${farkTl} TL kazandırır.`,
        etki_tl: farkTl, etki_co2_kg: farkCo2, aksiyon_tipi: "set_values",
        aksiyon_etiket: `Duş -2 dk → ${hedefSu} m³ (-${farkTl} TL)`, hedef: { su: hedefSu },
      });
    }

    const butceDurum = kalanButce < 0 ? "AŞILDI" : butceOrani >= 85 ? "RİSKLİ" : "GÜVENLİ";
    if (butceDurum === "AŞILDI") {
      const tb = hesaplaTersineButce({ butce, kisi, ay }, t);
      const asimTl = r0(Math.abs(kalanButce));
      aksiyonlu.push({
        id: "butce_asimi", seviye: "kritik", etiket: "Bütçe Aşımı",
        kaynak: "Tersine Bütçe Çözücü",
        baslik: `Aylık Bütçe ${asimTl} TL Aşılıyor`,
        aciklama: `${Math.round(butce)} TL sınırında kalmak için en fazla ${Math.round(tb.elektrik.max_kwh)} kWh elektrik, ${Math.floor(tb.dogalgaz.max_sm3)} Sm³ doğalgaz ve ${Math.round(tb.su.max_m3)} m³ su hedefleyin.`,
        etki_tl: asimTl, etki_co2_kg: r1(Math.max(0, toplamCo2 - tb.max_co2_kg)), aksiyon_tipi: "set_values",
        aksiyon_etiket: `Bütçeye Sığdır (${Math.round(butce)} TL)`,
        hedef: {
          elektrik: Math.max(40, Math.round(tb.elektrik.max_kwh)),
          dogalgaz: Math.max(10, Math.floor(tb.dogalgaz.max_sm3)),
          su: Math.max(3, Math.round(tb.su.max_m3)),
        },
      });
    }

    const ysTl = r0(el.puant_kaydirma_kazanc_tl);
    oneriler.push(`YEŞİL SAAT FIRSATI (EPİAŞ 52.584 SAAT): Kaydırılabilir cihazları geceye (3,26 TL) almak ayda ~${ysTl} TL kazandırır.`);
    aksiyonlu.push({
      id: "yesil_saat", seviye: "oneri", etiket: "Öneri",
      kaynak: "EPİAŞ 52.584 Saat · EPDK 3Z",
      baslik: "Yeşil Saat Fırsatı (Geceye Kaydır)",
      aciklama: `20:00 puantı (7,00 TL/kWh; toptan +%55) yerine çamaşır, bulaşık, kurutma ve fırını gece 22–06 (3,26 TL) dilimine kaydırmak ayda ~${ysTl} TL kazandırır.`,
      etki_tl: ysTl, etki_co2_kg: r1(elKwh * 0.25 * 0.045), aksiyon_tipi: "apply_yesil_saat",
      aksiyon_etiket: `Gece Saatine Kaydır (-${ysTl} TL/ay)`, hedef: {},
    });

    return {
      elektrik: el, dogalgaz: dg, su,
      ozet: {
        toplam_tl: toplamTl, kisi_sayisi: kisi, kisi_basi_tl: r2(toplamTl / kisi),
        butce_limiti_tl: butce, butce_orani_pct: butceOrani, kalan_butce_tl: kalanButce,
        butce_durum: butceDurum, gunluk_mevcut_hiz_tl: r2(toplamTl / 30),
        kalan_gunluk_kota_tl: kalanGunluk, bugune_kadar_tl: buguneKadar,
        kalan_gun: kalanGun, toplam_co2_kg: toplamCo2,
        hane_agac_esdegeri_yillik: r1((toplamCo2 * 12) / agacKg),
      },
      tasarruf_simulasyonu: {
        hedef_pct: tasarrufPct, yeni_toplam_tl: tasTop, aylik_kazanc_tl: ayKaz,
        yillik_kazanc_tl: yilKaz, aylik_co2_azaltim_kg: ayCo2, yillik_co2_azaltim_kg: yilCo2,
      },
      istanbul_etki: {
        katilim_pct: katilimPct, katilim_hane: katHane,
        yillik_elektrik_tasarruf_mwh: r1((elKwh * hOran * 12 * katHane) / 1000),
        yillik_dogalgaz_tasarruf_sm3: r0(dgSm3 * hOran * 12 * katHane),
        yillik_su_tasarruf_m3: r0(suM3 * hOran * 12 * katHane),
        yillik_co2_azaltim_ton: istTon,
        esdeger_agac: r0((istTon * 1000) / agacKg),
      },
      oneriler,
      aksiyonlu_oneriler: aksiyonlu,
    };
  }

  // Node.js test doğrulaması için dışa aktarım
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      CIHAZ_KATALOGU, ENERJI_SINIFLARI,
      hesaplaElektrik, hesaplaDogalgaz, hesaplaSu,
      hesaplaSayac, hesaplaTersineButce, hesaplaCihazlar, hesaplaTamHane,
    };
    return;
  }

  // Tarayıcı (GitHub Pages) için /api/* fetch yakalayıcısı
  const origFetch = globalScope.fetch.bind(globalScope);
  const dataBase = globalScope.__EKO_DATA_BASE || "./data";
  let cachePromise = null;

  function loadData() {
    if (!cachePromise) {
      cachePromise = Promise.all([
        origFetch(`${dataBase}/tarifeler_2026.json`).then((r) => r.json()),
        origFetch(`${dataBase}/analiz_ozeti.json`).then((r) => r.json()),
      ]).then(([tarifeler, analiz]) => ({ tarifeler, analiz }));
    }
    return cachePromise;
  }

  function jsonResponse(obj) {
    return new Response(JSON.stringify(obj), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  globalScope.fetch = async function (input, init) {
    const urlStr = typeof input === "string" ? input : input?.url || "";
    if (!urlStr.startsWith("/api/")) {
      return origFetch(input, init);
    }
    const { tarifeler, analiz } = await loadData();
    const u = new URL(urlStr, globalScope.location.origin);
    const params = Object.fromEntries(u.searchParams.entries());

    if (u.pathname === "/api/profiller") return jsonResponse(DEMO_PROFILLER_V3);
    if (u.pathname === "/api/analiz") return jsonResponse(analiz);
    if (u.pathname === "/api/tarifeler") return jsonResponse(tarifeler);
    if (u.pathname === "/api/cihaz-katalogu") return jsonResponse(CIHAZ_KATALOGU);
    if (u.pathname === "/api/hesapla") return jsonResponse(hesaplaTamHane(params, tarifeler));
    if (u.pathname === "/api/sayac") return jsonResponse(hesaplaSayac(params, tarifeler));
    if (u.pathname === "/api/tersine-butce") return jsonResponse(hesaplaTersineButce(params, tarifeler));
    if (u.pathname === "/api/cihazlar") {
      const body = init?.body ? JSON.parse(init.body) : {};
      return jsonResponse(hesaplaCihazlar(body, tarifeler));
    }
    return jsonResponse({ error: "Bulunamadı" });
  };
})(typeof window !== "undefined" ? window : globalThis);
