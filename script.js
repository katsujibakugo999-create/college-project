/* APEX MOTO — vanilla showroom studio, catalog, cart, compare, wishlist & test ride */
(() => {
  "use strict";

  /* ---------- Data ---------- */
  const RATE = 0.105 / 12;
  const CART_KEY = "apexMotoCart_v2", WISH_KEY = "apexMotoWishlist_v2", LISTINGS_KEY = "apex_user_listings";
  const MAX_PS = 47.4, MAX_NM = 52.3;

  const BIKES = [
    {
      id: "guerrilla-450", name: "RE Guerrilla 450", brand: "Royal Enfield", cat: "Roadster", cooling: "Liquid-Cooled",
      cc: 452, ps: 40, nm: 40, weight: 185, seat: 780, mileage: 29.5, abs: "Dual-Channel ABS",
      variants: [["Analogue", 259000], ["Dash", 272000], ["Flash", 284000]],
      colors: [["Smoke Silver", "#2E3138"], ["Playa Black", "#15171C"], ["Brava Blue", "#F97A1F"]],
      img: "https://images.pexels.com/photos/29235287/pexels-photo-29235287.jpeg?auto=compress&cs=tinysrgb&w=1200"
    },
    {
      id: "speed-400", name: "Triumph Speed 400", brand: "Triumph", cat: "Roadster", cooling: "Liquid-Cooled",
      cc: 349, ps: 37, nm: 32, weight: 179, seat: 790, mileage: 28, abs: "Dual-Channel ABS",
      variants: [["Standard", 235000]],
      colors: [["Phantom Black", "#15171C"], ["Carnival Red", "#F97A1F"], ["Caspian Blue", "#2E3138"]],
      img: "https://images.pexels.com/photos/112473/pexels-photo-112473.jpeg?auto=compress&cs=tinysrgb&w=1200"
    },
    {
      id: "svartpilen-401", name: "Husqvarna Svartpilen 401", brand: "Husqvarna", cat: "Scrambler", cooling: "Liquid-Cooled",
      cc: 398.6, ps: 46, nm: 39, weight: 171, seat: 820, mileage: 29, abs: "Dual-Channel ABS",
      variants: [["Standard", 300000]],
      colors: [["Matte Obsidian", "#15171C"], ["Dark Silver", "#2E3138"]],
      img: "https://images.pexels.com/photos/19684606/pexels-photo-19684606.jpeg?auto=compress&cs=tinysrgb&w=1200"
    },
    {
      id: "gt-650", name: "RE Continental GT 650", brand: "Royal Enfield", cat: "Cafe Racer", cooling: "Air-Oil Cooled",
      cc: 648, ps: 47.4, nm: 52.3, weight: 214, seat: 804, mileage: 27, abs: "Dual-Channel ABS",
      variants: [["Rocker Red", 358000], ["Mr Clean", 388000]],
      colors: [["Apex Grey", "#2E3138"], ["Chrome", "#15171C"], ["British Green", "#F97A1F"]],
      img: "https://images.pexels.com/photos/22845860/pexels-photo-22845860.jpeg?auto=compress&cs=tinysrgb&w=1200"
    },
    {
      id: "x440", name: "Harley-Davidson X440", brand: "Harley-Davidson", cat: "Roadster", cooling: "Oil-Cooled",
      cc: 440, ps: 27.4, nm: 38, weight: 190.5, seat: 805, mileage: 35, abs: "Dual-Channel ABS",
      variants: [["Vivid", 235000], ["S", 260000]],
      colors: [["Matte Black", "#15171C"], ["Metallic Red", "#F97A1F"], ["Mustard", "#2E3138"]],
      img: "https://images.pexels.com/photos/26866368/pexels-photo-26866368.jpeg?auto=compress&cs=tinysrgb&w=1200"
    },
    {
      id: "duke-390", name: "KTM 390 Duke", brand: "KTM", cat: "Naked", cooling: "Liquid-Cooled",
      cc: 349.3, ps: 41.5, nm: 33.5, weight: 168.3, seat: 800, mileage: 28, abs: "Dual-Channel ABS",
      variants: [["Standard", 287000]],
      colors: [["Electronic Orange", "#F97A1F"], ["Atlantic Blue", "#2E3138"]],
      img: "https://images.pexels.com/photos/29235287/pexels-photo-29235287.jpeg?auto=compress&cs=tinysrgb&w=1200"
    }
  ];

  const SHOWROOMS = ["APEX MOTO — Bengaluru", "APEX MOTO — Mumbai", "APEX MOTO — Delhi NCR", "APEX MOTO — Hyderabad"];
  const SLOTS = ["10:00 – 12:00", "12:00 – 14:00", "14:00 – 16:00", "16:00 – 18:00", "18:00 – 20:00"];

  /* ---------- Helpers ---------- */
  const $ = (id) => document.getElementById(id);
  const up = (t, sel) => (t && typeof t.closest === "function" ? t.closest(sel) : null);
  const bikeById = (id) => BIKES.find((b) => b.id === id) || null;
  const pad2 = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");
  const lakh = (n) => (n >= 100000 ? "₹" + (n / 100000).toFixed(2) + "L" : money(n));
  const kfmt = (n) => (n >= 1000 ? "₹" + (n / 1000).toFixed(1) + "K" : "₹" + Math.round(n));
  const emiFor = (price, months) => {
    const f = Math.pow(1 + RATE, months);
    return Math.round((price * RATE * f) / (f - 1));
  };
  const isoDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayISO = () => isoDate(new Date());
  const tomorrowISO = () => { const d = new Date(); d.setDate(d.getDate() + 1); return isoDate(d); };
  const prettyDate = (iso) => {
    const p = iso.split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  };

  const svg = (inner, size) => `<svg viewBox="0 0 24 24" width="${size || 16}" height="${size || 16}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const I = {
    plus: svg('<path d="M12 5v14M5 12h14"/>', 13),
    minus: svg('<path d="M5 12h14"/>', 13),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 16),
    trash: svg('<path d="M4 7h16M9 7V5h6v2M6 7l1 12h10l1-12M10 11v5M14 11v5"/>', 15),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 24),
    arrow: svg('<path d="M5 12h14m-6-6 6 6-6 6"/>', 15),
    wish: svg('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>', 26),
    compare: svg('<path d="M8 4v16M8 20l-3-3m3 3 3-3M16 20V4m0 0-3 3m3-3 3 3"/>', 16),
    cart: svg('<path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8a2 2 0 0 0 2-1.55L21 7.5H6"/><circle cx="10" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>', 26)
  };

  const els = {};
  ["topbar", "stage", "catalog", "heroTitle", "heroSub", "heroPrice", "heroImg", "heroCount", "heroPrev", "heroNext",
    "variantPills", "colorDots", "colorName", "specEngine", "specPower", "specTorque", "specWeight", "addToCart", "testRideBtn",
    "perfValue", "perfSub", "barPower", "barTorque", "effValue", "sparkArea", "sparkLine", "sparkDot", "chassisWeight", "chassisSeat",
    "absPill", "emiValue", "emiTenure", "emiHist", "tenureRange", "filterPills", "resultCount", "catalogGrid", "catalogEmpty",
    "resetFilters", "searchInput", "cartTrigger", "cartCountTop", "cartCountRail", "scrim", "cartDrawer", "cartClose", "drawerCount",
    "cartBody", "cartFoot", "modal", "modalCard", "modalClose", "modalEyebrow", "modalTitle", "modalBody", "toast", "year",
    "sell", "sellForm", "sellName", "sellCategory", "sellYear", "sellCc", "sellKms", "sellOwner", "sellCondition",
    "sellOriginal", "sellExpected", "sellCity", "sellPhoto", "sellPhotoName", "sellPhotoPreview", "sellPhotoPreviewImg",
    "sellPhotoClear", "sellError", "valuationRange", "valuationNote", "valuationDep", "valuationAdj", "useEstimate",
    "myListings", "listingsCount"
  ].forEach((id) => { els[id] = $(id); });

  /* ---------- State & storage ---------- */
  const state = { index: 0, variant: 0, color: 0, cat: "All", query: "", cart: [], wishlist: [], compare: [], modal: null, drawerOpen: false, confirmed: null, listings: [], sellPhoto: null, valuation: null };

  function loadCart() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      const out = [];
      raw.forEach((it) => {
        if (!it || typeof it !== "object") return;
        const b = bikeById(it.id);
        if (!b) return;
        const vn = b.variants.some((v) => v[0] === it.variant) ? it.variant : b.variants[0][0];
        const cn = b.colors.some((c) => c[0] === it.color) ? it.color : b.colors[0][0];
        const qty = Math.max(1, Math.min(9, Math.floor(Number(it.qty)) || 1));
        const ex = out.find((o) => o.id === b.id && o.variant === vn && o.color === cn);
        if (ex) ex.qty = Math.min(9, ex.qty + qty); else out.push({ id: b.id, variant: vn, color: cn, qty });
      });
      return out;
    } catch (e) { return []; }
  }
  function saveCart() {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); } catch (e) { /* storage unavailable */ }
  }
  function loadWishlist() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(WISH_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      const out = [];
      raw.forEach((id) => { if (typeof id === "string" && bikeById(id) && !out.includes(id)) out.push(id); });
      return out;
    } catch (e) { return []; }
  }
  function saveWishlist() {
    try { window.localStorage.setItem(WISH_KEY, JSON.stringify(state.wishlist)); } catch (e) { /* storage unavailable */ }
  }
  function normalizeListing(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !raw.id.startsWith("user-")) return null;
    const name = String(raw.name || "").trim().slice(0, 60);
    if (!name || !Array.isArray(raw.variants) || !raw.variants.length) return null;
    const price = Math.max(1, Math.round(Number(raw.variants[0][1]) || 0));
    const cc = Math.max(50, Math.round(Number(raw.cc) || 400));
    const p = raw.preowned && typeof raw.preowned === "object" ? raw.preowned : {};
    return {
      id: raw.id, name, brand: "Pre-Owned",
      cat: ["Roadster", "Naked", "Scrambler", "Cafe Racer"].includes(raw.cat) ? raw.cat : "Roadster",
      cooling: "Liquid-Cooled", cc,
      ps: Math.max(1, Number(raw.ps) || Math.round(cc * 0.085)),
      nm: Math.max(1, Number(raw.nm) || Math.round(cc * 0.08)),
      weight: Number(raw.weight) || 170, seat: Number(raw.seat) || 790, mileage: Number(raw.mileage) || 30,
      abs: "Dual-Channel ABS", variants: [["Pre-Owned", price]], colors: [["As Listed", "#F97A1F"]],
      img: typeof raw.img === "string" && raw.img ? raw.img : BIKES[0].img,
      preowned: {
        year: Math.round(Number(p.year) || 2020), kms: Math.max(0, Math.round(Number(p.kms) || 0)),
        owner: ["1st Owner", "2nd Owner", "3rd+"].includes(p.owner) ? p.owner : "1st Owner",
        city: String(p.city || "").trim().slice(0, 40) || "India",
        condition: ["Mint", "Good", "Fair"].includes(p.condition) ? p.condition : "Good",
        original: Math.max(0, Math.round(Number(p.original) || 0))
      }
    };
  }
  function loadListings() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(LISTINGS_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      const out = [];
      raw.forEach((it) => {
        const b = normalizeListing(it);
        if (!b || out.some((o) => o.id === b.id) || BIKES.some((o) => o.id === b.id)) return;
        out.push(b); BIKES.push(b);
      });
      return out;
    } catch (e) { return []; }
  }
  function saveListings() {
    try { window.localStorage.setItem(LISTINGS_KEY, JSON.stringify(state.listings)); return true; }
    catch (e) { return false; }
  }

  /* ---------- Sell your bike ---------- */
  function calcValuation(original, year, kms, owner, condition) {
    const orig = Number(original);
    if (!orig || orig <= 0) return null;
    const age = Math.max(0, Math.min(30, new Date().getFullYear() - Number(year)));
    let baseFactor = 1;
    if (age >= 1) baseFactor *= 0.80;
    if (age >= 2) baseFactor *= 0.85;
    if (age > 2) baseFactor *= Math.pow(0.90, age - 2);
    const kmBase = Math.max(8000, age * 10000);
    const excess = Math.max(0, (Number(kms) || 0) - kmBase);
    const kmPenalty = Math.min(0.18, (excess / 10000) * 0.015);
    const ownerAdj = { "1st Owner": 1, "2nd Owner": 0.94, "3rd+": 0.86 }[owner] || 1;
    const condAdj = { "Mint": 1.06, "Good": 1, "Fair": 0.88 }[condition] || 1;
    const adjFactor = (1 - kmPenalty) * ownerAdj * condAdj;
    const mid = Math.min(orig * 0.98, orig * baseFactor * adjFactor);
    const low = Math.max(0, Math.round((mid * 0.94) / 500) * 500);
    const high = Math.max(low, Math.min(orig, Math.round((mid * 1.06) / 500) * 500));
    return { low, high, age, baseFactor, adjPct: Math.round((adjFactor - 1) * 100), depPct: Math.round((1 - baseFactor) * 100) };
  }
  function updateValuation() {
    if (!els.sellOriginal) return;
    const v = calcValuation(els.sellOriginal.value, els.sellYear.value, els.sellKms.value, els.sellOwner.value, els.sellCondition.value);
    state.valuation = v;
    if (!v) {
      els.valuationRange.textContent = "₹—";
      els.valuationNote.textContent = "Enter original price, year and kilometres to see an estimated resale range.";
      els.valuationDep.textContent = "—";
      els.valuationAdj.textContent = "—";
      els.useEstimate.disabled = true;
      return;
    }
    els.valuationRange.textContent = `${lakh(v.low)} – ${lakh(v.high)}`;
    els.valuationNote.textContent = `Indicative resale range for a ${v.age === 0 ? "current-year" : v.age + "-year-old"} bike in ${els.sellCondition.value} condition.`;
    els.valuationDep.textContent = v.age === 0 ? "0% · current year" : `-${v.depPct}% over ${v.age} yr`;
    els.valuationAdj.textContent = `${v.adjPct >= 0 ? "+" : ""}${v.adjPct}%`;
    els.useEstimate.disabled = false;
  }
  function applyEstimate() {
    const v = state.valuation || calcValuation(els.sellOriginal.value, els.sellYear.value, els.sellKms.value, els.sellOwner.value, els.sellCondition.value);
    if (!v) { toast("Enter an original price to calculate an estimate"); try { els.sellOriginal.focus(); } catch (e) {} return; }
    const mid = Math.max(1, Math.round(((v.low + v.high) / 2) / 500) * 500);
    els.sellExpected.value = String(mid);
    els.sellExpected.classList.remove("invalid");
    try { els.sellExpected.focus(); } catch (e) {}
    toast("Estimate applied to expected price");
  }
  function setSellPhoto(data, label) {
    state.sellPhoto = data || null;
    if (data) {
      els.sellPhotoPreviewImg.src = data;
      els.sellPhotoPreview.hidden = false;
      els.sellPhotoName.textContent = label || "Photo ready";
    } else {
      els.sellPhotoPreview.hidden = true;
      els.sellPhotoPreviewImg.removeAttribute("src");
      els.sellPhotoName.textContent = "Uses catalog photo if left empty";
    }
  }
  function readPhotoFile(file) {
    if (!file || !/^image\//.test(file.type)) { setSellPhoto(null); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || "");
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, 900 / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          setSellPhoto(canvas.toDataURL("image/jpeg", 0.82), file.name);
        } catch (err) { setSellPhoto(raw, file.name); }
      };
      img.onerror = () => setSellPhoto(raw, file.name);
      img.src = raw;
    };
    reader.onerror = () => { setSellPhoto(null); toast("Could not read that photo"); };
    reader.readAsDataURL(file);
  }

  state.listings = loadListings();
  state.cart = loadCart();
  state.wishlist = loadWishlist();

  /* ---------- Toast ---------- */
  let toastTimer = 0;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 2400);
  }

  /* ---------- Hero & bento rendering ---------- */
  const swapEls = [document.querySelector(".studio-head"), document.querySelector(".bike-frame"), document.querySelector(".stage-foot"),
    document.querySelector(".config"), ...document.querySelectorAll(".bcard")].filter(Boolean);
  let swapRaf = 0;
  function pulse() {
    swapEls.forEach((el) => el.classList.add("swap-in"));
    void els.stage.offsetWidth;
    if (swapRaf) cancelAnimationFrame(swapRaf);
    swapRaf = requestAnimationFrame(() => {
      swapEls.forEach((el) => el.classList.remove("swap-in"));
      swapRaf = 0;
    });
  }
  function popPrice() {
    els.heroPrice.classList.remove("pop");
    void els.heroPrice.offsetWidth;
    els.heroPrice.classList.add("pop");
  }

  function renderHero() {
    const b = BIKES[state.index], v = b.variants[state.variant], c = b.colors[state.color];
    els.heroTitle.textContent = b.name;
    els.heroSub.textContent = `${b.cc}cc · ${b.cooling} ${b.cat}`;
    els.heroPrice.textContent = lakh(v[1]);
    els.heroCount.textContent = `${pad2(state.index + 1)} / ${pad2(BIKES.length)}`;

    if (els.heroImg.getAttribute("src") !== b.img) {
      els.heroImg.classList.remove("img-error");
      els.heroImg.src = b.img;
    }
    els.heroImg.alt = b.name;

    els.variantPills.innerHTML = b.variants.map((x, i) =>
      `<button class="pill ${i === state.variant ? "is-active" : ""}" type="button" data-variant="${esc(x[0])}" aria-pressed="${i === state.variant}">${esc(x[0])}</button>`
    ).join("");

    els.colorName.textContent = c[0];
    els.colorDots.innerHTML = b.colors.map((x, i) =>
      `<button class="color-dot ${i === state.color ? "is-active" : ""}" type="button" data-color="${esc(x[0])}" style="--dot:${x[1]}" aria-label="${esc(x[0])}" aria-pressed="${i === state.color}" title="${esc(x[0])}"></button>`
    ).join("");

    els.specEngine.textContent = `${b.cc} cc`;
    els.specPower.textContent = `${b.ps} PS`;
    els.specTorque.textContent = `${b.nm} Nm`;
    els.specWeight.textContent = `${b.weight} kg`;

    renderStats(b);
  }

  function renderStats(b) {
    const price = b.variants[state.variant][1];
    els.perfValue.textContent = `${b.ps} PS`;
    els.perfSub.textContent = `${b.nm} Nm · ${b.cc} cc`;
    els.barPower.style.width = Math.min(100, (b.ps / MAX_PS) * 100).toFixed(1) + "%";
    els.barTorque.style.width = Math.min(100, (b.nm / MAX_NM) * 100).toFixed(1) + "%";

    els.effValue.textContent = `${b.mileage} kmpl`;
    renderSpark(b.mileage);

    els.chassisWeight.textContent = `${b.weight} kg`;
    els.chassisSeat.textContent = `Seat height · ${b.seat} mm`;
    els.absPill.textContent = b.abs;

    renderEmi(price);
  }

  function smoothPath(pts) {
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function renderSpark(mileage) {
    const factors = [0.84, 0.91, 0.87, 0.95, 1.03, 1];
    const vals = factors.map((f) => mileage * f);
    const mn = Math.min(...vals), mx = Math.max(...vals);
    const pts = vals.map((val, i) => ({ x: 8 + i * 40.8, y: 36 - ((val - mn) / ((mx - mn) || 1)) * 28 }));
    const d = smoothPath(pts);
    els.sparkLine.setAttribute("d", d);
    els.sparkArea.setAttribute("d", `${d} L212 44 L8 44 Z`);
    els.sparkDot.setAttribute("cx", pts[5].x.toFixed(1));
    els.sparkDot.setAttribute("cy", pts[5].y.toFixed(1));
  }

  const EMI_TERMS = [12, 20, 28, 36, 44, 52, 60];
  function renderEmi(price) {
    const months = Math.max(12, Math.min(60, Math.round(Number(els.tenureRange.value) || 36)));
    els.emiValue.textContent = kfmt(emiFor(price, months));
    els.emiTenure.textContent = `${months} mo`;
    els.tenureRange.style.setProperty("--fill", (((months - 12) / 48) * 100).toFixed(1) + "%");

    const emis = EMI_TERMS.map((t) => emiFor(price, t));
    const mn = Math.min(...emis), mx = Math.max(...emis);
    let active = 0, best = Infinity;
    EMI_TERMS.forEach((t, i) => { const diff = Math.abs(t - months); if (diff < best) { best = diff; active = i; } });
    els.emiHist.innerHTML = EMI_TERMS.map((t, i) => {
      const h = Math.round(10 + ((emis[i] - mn) / ((mx - mn) || 1)) * 22);
      return `<i class="${i === active ? "is-on" : ""}" style="height:${h}px"></i>`;
    }).join("");
  }

  function selectVariant(name) {
    const b = BIKES[state.index];
    const i = b.variants.findIndex((v) => v[0] === name);
    if (i < 0 || i === state.variant) return;
    state.variant = i;
    renderHero();
    popPrice();
  }

  function selectColor(name) {
    const b = BIKES[state.index];
    const i = b.colors.findIndex((c) => c[0] === name);
    if (i < 0 || i === state.color) return;
    state.color = i;
    els.colorName.textContent = name;
    els.colorDots.querySelectorAll("[data-color]").forEach((btn) => {
      const on = btn.dataset.color === name;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function setBike(index, opts) {
    const o = opts || {};
    const next = Math.max(0, Math.min(BIKES.length - 1, index));
    const changed = next !== state.index;
    if (changed) { state.index = next; state.variant = 0; state.color = 0; }
    renderHero();
    if (changed) { renderCatalog(); pulse(); popPrice(); }
    if (o.scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function step(dir) {
    const n = BIKES.length;
    setBike((state.index + dir + n) % n);
  }

  /* ---------- Catalog ---------- */
  function cardHTML(b, idx) {
    const active = idx === state.index;
    const wished = state.wishlist.includes(b.id);
    const compared = state.compare.includes(b.id);
    return `<article class="bike-card glass ${active ? "is-current" : ""}" data-bike="${b.id}" tabindex="0" role="button" aria-label="${esc(b.name)} — load in showroom">
      <div class="card-media">
        <img src="${b.img}" alt="${esc(b.name)}" loading="lazy" decoding="async">
        <div class="card-shade"></div>
        <span class="chip card-cat">${esc(b.cat)}</span>
        <div class="card-actions">
          <button class="icon-toggle ${wished ? "is-on" : ""}" type="button" data-wish="${b.id}" aria-pressed="${wished}" aria-label="${wished ? "Remove from" : "Add to"} wishlist" title="Wishlist">${I.wish}</button>
          <button class="icon-toggle ${compared ? "is-on" : ""}" type="button" data-compare="${b.id}" aria-pressed="${compared}" aria-label="${compared ? "Remove from" : "Add to"} compare" title="Compare">${I.compare}</button>
        </div>
        ${b.preowned ? `<span class="chip card-preowned">PRE-OWNED · ${esc(b.preowned.year)} · ${esc(Number(b.preowned.kms).toLocaleString("en-IN"))} km · ${esc(b.preowned.owner)} · ${esc(b.preowned.city)}</span>` : (active ? '<span class="chip card-live">On stage</span>' : "")}
      </div>
      <div class="card-body">
        <div class="card-top">
          <div><h3>${esc(b.name)}</h3><p class="card-sub">${esc(b.brand)} · ${esc(b.cat)}</p></div>
          <span class="card-price num">${lakh(b.variants[0][1])}</span>
        </div>
        <div class="card-specs">
          <div><span>Power</span><strong class="num">${b.ps} PS</strong></div>
          <div><span>Torque</span><strong class="num">${b.nm} Nm</strong></div>
          <div><span>Mileage</span><strong class="num">${b.mileage} kmpl</strong></div>
          <div><span>Weight</span><strong class="num">${b.weight} kg</strong></div>
        </div>
        <div class="card-foot">
          <span class="card-variants">${b.variants.length} ${b.variants.length > 1 ? "variants" : "variant"} · ${b.colors.length} colours</span>
          <span class="card-view">Configure <span aria-hidden="true">→</span></span>
        </div>
      </div>
    </article>`;
  }

  function renderCatalog() {
    const q = state.query.trim().toLowerCase();
    const list = BIKES.map((b, i) => ({ b, i })).filter(({ b }) => {
      if (state.cat !== "All" && b.cat !== state.cat) return false;
      if (!q) return true;
      const hay = `${b.name} ${b.brand} ${b.cat} ${b.variants.map((v) => v[0]).join(" ")}`.toLowerCase();
      return q.split(/\s+/).every((part) => hay.includes(part));
    });
    els.catalogGrid.innerHTML = list.map(({ b, i }) => cardHTML(b, i)).join("");
    els.catalogGrid.hidden = list.length === 0;
    els.catalogEmpty.hidden = list.length > 0;
    els.resultCount.textContent = `${list.length} ${list.length === 1 ? "machine" : "machines"}${state.cat !== "All" || q ? " of " + BIKES.length : ""}`;
    els.filterPills.querySelectorAll("[data-filter]").forEach((btn) => {
      const on = btn.dataset.filter === state.cat;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function makeListingFromForm(d) {
    const q = d.name.toLowerCase();
    const pool = BIKES.filter((b) => !b.preowned);
    const byName = pool.find((b) => b.name.toLowerCase().includes(q) || q.includes(b.name.toLowerCase()));
    const byCat = pool.find((b) => b.cat === d.category);
    const fallback = (byName || byCat || pool[0] || BIKES[0]).img;
    return {
      id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: d.name, brand: "Pre-Owned", cat: d.category, cooling: "Liquid-Cooled", cc: d.cc,
      ps: Math.max(1, Math.round(d.cc * 0.085)), nm: Math.max(1, Math.round(d.cc * 0.08)),
      weight: 170, seat: 790, mileage: 30, abs: "Dual-Channel ABS",
      variants: [["Pre-Owned", Math.round(d.expected)]], colors: [["As Listed", "#F97A1F"]],
      img: state.sellPhoto || fallback,
      preowned: { year: d.year, kms: Math.round(d.kms), owner: d.owner, city: d.city, condition: d.condition, original: Math.round(d.original) }
    };
  }
  function handleSellSubmit(e) {
    e.preventDefault();
    if (!els.sellForm) return;
    const name = els.sellName.value.trim();
    const cc = Number(els.sellCc.value);
    const kms = Number(els.sellKms.value);
    const original = Number(els.sellOriginal.value);
    const expected = Number(els.sellExpected.value);
    const city = els.sellCity.value.trim();
    const checks = [
      [!name || name.length < 2, els.sellName, "Enter the bike name."],
      [!(cc >= 50 && cc <= 3000), els.sellCc, "Enter engine CC between 50 and 3000."],
      [els.sellKms.value === "" || !(kms >= 0), els.sellKms, "Enter kilometres driven."],
      [!(original > 0), els.sellOriginal, "Enter a valid original price."],
      [!(expected > 0), els.sellExpected, "Enter a valid expected price or use the estimate."],
      [!city, els.sellCity, "Enter your city."]
    ];
    [els.sellName, els.sellCc, els.sellKms, els.sellOriginal, els.sellExpected, els.sellCity].forEach((f) => f.classList.remove("invalid"));
    const bad = checks.find((c) => c[0]);
    if (bad) {
      els.sellError.textContent = bad[2];
      els.sellError.hidden = false;
      bad[1].classList.add("invalid");
      try { bad[1].focus(); } catch (err) {}
      return;
    }
    els.sellError.hidden = true;
    const listing = makeListingFromForm({
      name, category: els.sellCategory.value, year: Number(els.sellYear.value), cc, kms,
      owner: els.sellOwner.value, condition: els.sellCondition.value, original, expected, city
    });
    state.listings.push(listing);
    BIKES.push(listing);
    const saved = saveListings();
    els.sellForm.reset();
    setSellPhoto(null);
    els.sellError.hidden = true;
    els.sellYear.value = String(Math.min(2026, Math.max(2018, new Date().getFullYear())));
    updateValuation();
    renderMyListings();
    renderCatalog();
    renderCart();
    updateBadges(false);
    toast(saved ? `Listed — ${listing.name} is now live in the catalog` : `Listed for this session — storage is full`);
  }
  function renderMyListings() {
    if (!els.myListings) return;
    const list = state.listings;
    els.listingsCount.textContent = `${list.length} live`;
    if (!list.length) {
      els.myListings.innerHTML = `<p class="my-listings-empty">No listings yet. Fill in the form to publish your first bike in the catalog.</p>`;
      return;
    }
    els.myListings.innerHTML = list.map((b) => {
      const p = b.preowned || {};
      return `<div class="listing-item">
        <div class="listing-thumb"><img src="${esc(b.img)}" alt="${esc(b.name)}" loading="lazy" decoding="async"></div>
        <div class="listing-info">
          <strong>${esc(b.name)}</strong>
          <small>${esc(p.year || "")} · ${Number(p.kms || 0).toLocaleString("en-IN")} km · ${esc(p.owner || "")}</small>
          <span class="listing-price num">${money(b.variants[0][1])}</span>
        </div>
        <button class="listing-remove" type="button" data-remove-listing="${esc(b.id)}">Remove</button>
      </div>`;
    }).join("");
  }
  function removeListing(id) {
    const b = bikeById(id);
    if (!b || !b.preowned) return;
    const bi = BIKES.findIndex((x) => x.id === id);
    if (bi >= 0) {
      BIKES.splice(bi, 1);
      if (bi < state.index) state.index -= 1;
      else if (bi === state.index) {
        state.variant = 0; state.color = 0;
        if (state.index >= BIKES.length) state.index = 0;
      }
    }
    state.listings = state.listings.filter((x) => x.id !== id);
    saveListings();
    if (state.compare.includes(id)) state.compare = state.compare.filter((x) => x !== id);
    if (state.wishlist.includes(id)) { state.wishlist = state.wishlist.filter((x) => x !== id); saveWishlist(); }
    if (state.cart.some((x) => x.id === id)) { state.cart = state.cart.filter((x) => x.id !== id); saveCart(); }
    renderHero();
    renderCatalog();
    renderCart();
    updateBadges(false);
    renderMyListings();
    if (state.modal === "compare") { els.modalBody.innerHTML = compareHTML(); els.modalBody.scrollTop = 0; }
    if (state.modal === "wishlist") { els.modalBody.innerHTML = wishlistHTML(); els.modalBody.scrollTop = 0; }
    syncChrome();
    toast(`${b.name} removed from listings`);
  }

  /* ---------- Cart ---------- */
  const cartKey = (it) => `${it.id}|${it.variant}|${it.color}`;

  function cartTotals() {
    let sub = 0, count = 0;
    state.cart.forEach((it) => {
      const b = bikeById(it.id);
      if (!b) return;
      const v = b.variants.find((x) => x[0] === it.variant) || b.variants[0];
      sub += v[1] * it.qty;
      count += it.qty;
    });
    const rto = sub ? Math.round((sub * 0.08) / 100) * 100 : 0;
    const ins = sub ? Math.round((sub * 0.04) / 100) * 100 : 0;
    return { sub, rto, ins, total: sub + rto + ins, count };
  }

  function updateBadges(bump) {
    const n = cartTotals().count;
    els.cartCountRail.textContent = String(n);
    els.cartCountTop.textContent = String(n);
    els.cartCountRail.classList.toggle("is-zero", n === 0);
    els.cartCountTop.classList.toggle("is-zero", n === 0);
    if (bump && n > 0) {
      els.cartCountTop.classList.remove("bump");
      void els.cartCountTop.offsetWidth;
      els.cartCountTop.classList.add("bump");
    }
  }

  function addBike(id, vn, cn) {
    const b = bikeById(id);
    if (!b) return;
    const v = b.variants.find((x) => x[0] === vn) || b.variants[0];
    const c = b.colors.find((x) => x[0] === cn) || b.colors[0];
    const ex = state.cart.find((it) => it.id === b.id && it.variant === v[0] && it.color === c[0]);
    if (ex) {
      if (ex.qty >= 9) { toast(`Maximum 9 units of ${b.name} · ${v[0]}`); return; }
      ex.qty += 1;
    } else {
      state.cart.push({ id: b.id, variant: v[0], color: c[0], qty: 1 });
    }
    saveCart();
    renderCart();
    updateBadges(true);
    toast(`${b.name} · ${v[0]} added to cart`);
  }

  function addCurrentToCart() {
    const b = BIKES[state.index], v = b.variants[state.variant], c = b.colors[state.color];
    addBike(b.id, v[0], c[0]);
  }

  function changeQty(key, delta) {
    const it = state.cart.find((x) => cartKey(x) === key);
    if (!it) return;
    const next = it.qty + delta;
    if (next > 9) { toast("Maximum 9 units per configuration"); return; }
    if (next < 1) return;
    it.qty = next;
    saveCart();
    renderCart();
    updateBadges(true);
  }

  function removeItem(key) {
    const i = state.cart.findIndex((x) => cartKey(x) === key);
    if (i < 0) return;
    const b = bikeById(state.cart[i].id);
    state.cart.splice(i, 1);
    saveCart();
    renderCart();
    updateBadges(true);
    if (b) toast(`${b.name} removed from cart`);
  }

  function cartItemHTML(it) {
    const b = bikeById(it.id);
    if (!b) return "";
    const v = b.variants.find((x) => x[0] === it.variant) || b.variants[0];
    const key = esc(cartKey(it));
    return `<li class="cart-item">
      <div class="cart-thumb"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy" decoding="async"></div>
      <div class="cart-info">
        <div class="cart-row">
          <span class="cart-name">${esc(b.name)}</span>
          <button class="item-remove" type="button" data-cart="remove" data-key="${key}" aria-label="Remove ${esc(b.name)}">${I.trash}</button>
        </div>
        <span class="cart-meta">${esc(it.variant)} · ${esc(it.color)} · ${lakh(v[1])}</span>
        <div class="cart-row">
          <div class="qty" role="group" aria-label="Quantity for ${esc(b.name)}">
            <button class="qty-btn" type="button" data-cart="dec" data-key="${key}" aria-label="Decrease quantity" ${it.qty <= 1 ? "disabled" : ""}>${I.minus}</button>
            <span class="qty-val num">${it.qty}</span>
            <button class="qty-btn" type="button" data-cart="inc" data-key="${key}" aria-label="Increase quantity" ${it.qty >= 9 ? "disabled" : ""}>${I.plus}</button>
          </div>
          <strong class="cart-line num">${money(v[1] * it.qty)}</strong>
        </div>
      </div>
    </li>`;
  }

  function renderCart() {
    if (state.confirmed) {
      const o = state.confirmed;
      els.drawerCount.textContent = String(o.count);
      els.cartBody.innerHTML = `<div class="confirm">
        <span class="confirm-icon">${I.check}</span>
        <h3>Booking confirmed</h3>
        <p class="confirm-sub">Your machines are reserved. A showroom specialist will call to arrange paperwork and delivery.</p>
        <span class="confirm-id num">${esc(o.id)}</span>
        <div class="confirm-list">
          ${o.items.map((i) => `<div class="confirm-row"><span>${esc(i.name)} × ${i.qty}<br><small>${esc(i.meta)}</small></span><strong class="num">${money(i.line)}</strong></div>`).join("")}
          <div class="confirm-row"><span>Ex-showroom subtotal</span><strong class="num">${money(o.t.sub)}</strong></div>
          <div class="confirm-row"><span>RTO + Insurance (est.)</span><strong class="num">${money(o.t.rto + o.t.ins)}</strong></div>
          <div class="confirm-row total"><span>Total estimate</span><strong class="num">${money(o.t.total)}</strong></div>
        </div>
        <p class="checkout-note">Demo booking — no payment was processed. Quote this ID at your showroom.</p>
      </div>`;
      els.cartFoot.innerHTML = `<button class="btn btn-primary btn-block" type="button" data-cart="continue"><span>Continue browsing</span></button>`;
      return;
    }

    const t = cartTotals();
    els.drawerCount.textContent = String(t.count);

    if (!state.cart.length) {
      els.cartBody.innerHTML = `<div class="cart-empty">
        <span class="empty-icon">${I.cart}</span>
        <h3>Your cart is empty</h3>
        <p>Configure a machine in the studio and add it to your cart to see an on-road estimate.</p>
        <button class="btn btn-glass btn-sm" type="button" data-cart="browse"><span>Explore the catalog</span></button>
      </div>`;
      els.cartFoot.innerHTML = "";
      return;
    }

    els.cartBody.innerHTML = `<ul class="cart-items">${state.cart.map(cartItemHTML).join("")}</ul>`;
    els.cartFoot.innerHTML = `<div class="summary">
      <div class="sum-row"><span>Ex-showroom subtotal</span><span class="num">${money(t.sub)}</span></div>
      <div class="sum-row"><span>RTO &amp; registration (est. 8%)</span><span class="num">${money(t.rto)}</span></div>
      <div class="sum-row"><span>Insurance (est. 4%)</span><span class="num">${money(t.ins)}</span></div>
      <div class="sum-row sum-total"><span>Total estimate</span><span class="num">${money(t.total)}</span></div>
    </div>
    <button class="btn btn-primary btn-block" type="button" data-cart="checkout"><span>Proceed to Booking</span>${I.arrow}</button>
    <p class="checkout-note">RTO &amp; insurance are indicative estimates on bikes only. Cart is saved on this device.</p>`;
  }

  function checkout() {
    if (!state.cart.length || state.confirmed) return;
    const t = cartTotals();
    const items = [];
    state.cart.forEach((it) => {
      const b = bikeById(it.id);
      if (!b) return;
      const v = b.variants.find((x) => x[0] === it.variant) || b.variants[0];
      items.push({ name: b.name, meta: `${it.variant} · ${it.color}`, qty: it.qty, line: v[1] * it.qty });
    });
    const now = new Date();
    const id = `APX-${String(now.getFullYear()).slice(-2)}-${Math.floor(100000 + Math.random() * 900000)}`;
    state.confirmed = { id, items, t, count: t.count };
    state.cart = [];
    saveCart();
    renderCart();
    updateBadges(false);
    toast(`Booking ${id} confirmed`);
  }

  /* ---------- Drawer & modal managers ---------- */
  let drawerFocus = null, modalFocus = null;
  const lockScroll = () => document.documentElement.classList.toggle("no-scroll", !!state.modal || state.drawerOpen);

  function openDrawer() {
    if (state.drawerOpen) return;
    drawerFocus = document.activeElement;
    state.drawerOpen = true;
    els.cartDrawer.classList.add("is-open");
    els.scrim.classList.add("is-open");
    els.cartDrawer.setAttribute("aria-hidden", "false");
    lockScroll();
    syncChrome();
    setTimeout(() => {
      if (state.drawerOpen) { try { els.cartClose.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
    }, 80);
  }

  function closeDrawer() {
    if (!state.drawerOpen) return;
    state.drawerOpen = false;
    els.cartDrawer.classList.remove("is-open");
    els.scrim.classList.remove("is-open");
    els.cartDrawer.setAttribute("aria-hidden", "true");
    lockScroll();
    if (state.confirmed) { state.confirmed = null; renderCart(); }
    syncChrome();
    if (drawerFocus && document.contains(drawerFocus)) { try { drawerFocus.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
    drawerFocus = null;
  }

  function openModal(type, eyebrow, title, html, size) {
    if (!state.modal) modalFocus = document.activeElement;
    state.modal = type;
    els.modalEyebrow.textContent = eyebrow;
    els.modalTitle.textContent = title;
    els.modalCard.className = "modal-card glass" + (size === "lg" ? " modal-lg" : "");
    els.modalBody.innerHTML = html;
    els.modalBody.scrollTop = 0;
    els.modal.classList.add("is-open");
    els.modal.setAttribute("aria-hidden", "false");
    lockScroll();
    syncChrome();
    setTimeout(() => {
      if (state.modal) { try { els.modalClose.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
    }, 70);
  }

  function closeModal() {
    if (!state.modal) return;
    state.modal = null;
    els.modal.classList.remove("is-open");
    els.modal.setAttribute("aria-hidden", "true");
    lockScroll();
    syncChrome();
    if (modalFocus && document.contains(modalFocus)) { try { modalFocus.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
    modalFocus = null;
  }

  /* ---------- Compare ---------- */
  const ROWS = [
    { label: "Ex-showroom", get: (b) => b.variants[0][1], fmt: lakh, better: "low" },
    { label: "Engine", get: (b) => b.cc, fmt: (v) => `${v} cc`, better: "high" },
    { label: "Max power", get: (b) => b.ps, fmt: (v) => `${v} PS`, better: "high" },
    { label: "Max torque", get: (b) => b.nm, fmt: (v) => `${v} Nm`, better: "high" },
    { label: "Mileage", get: (b) => b.mileage, fmt: (v) => `${v} kmpl`, better: "high" },
    { label: "Kerb weight", get: (b) => b.weight, fmt: (v) => `${v} kg`, better: "low" },
    { label: "Seat height", get: (b) => b.seat, fmt: (v) => `${v} mm`, better: null },
    { label: "ABS", get: (b) => b.abs, fmt: (v) => v, better: null },
    { label: "Category", get: (b) => b.cat, fmt: (v) => v, better: null }
  ];

  function compareHTML() {
    const picked = state.compare.map(bikeById).filter(Boolean).slice(0, 2);
    const picker = `<div class="picker-wrap">
      <span>Pick two machines</span>
      <div class="pill-row">${BIKES.map((b) => {
        const on = state.compare.includes(b.id);
        return `<button class="pill pick-chip ${on ? "is-active" : ""}" type="button" data-pick="${b.id}" aria-pressed="${on}">${esc(b.name)}</button>`;
      }).join("")}</div>
    </div>`;

    if (!picked.length) {
      return picker + `<div class="empty"><p>Select any two machines above to see the head-to-head. The stronger figure in every row is highlighted in teal.</p></div>`;
    }

    const head = [0, 1].map((slot) => {
      const b = picked[slot];
      if (!b) return `<div class="cmp-cell cmp-empty head"><span>Pick a second machine above.</span></div>`;
      return `<div class="cmp-cell cmp-head">
        <div class="cmp-media"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy" decoding="async"></div>
        <span class="cmp-cat">${esc(b.cat)}</span>
        <h3 class="cmp-name">${esc(b.name)}</h3>
      </div>`;
    }).join("");

    const rows = ROWS.map((row) => {
      const vals = picked.map(row.get);
      let best = null;
      if (picked.length === 2 && row.better && vals[0] !== vals[1]) {
        best = row.better === "low" ? Math.min(vals[0], vals[1]) : Math.max(vals[0], vals[1]);
      }
      const cells = [0, 1].map((slot) => {
        const b = picked[slot];
        if (!b) return `<div class="cmp-cell cmp-empty">—</div>`;
        const win = best !== null && vals[slot] === best;
        return `<div class="cmp-cell ${win ? "is-best" : ""}"><span class="cmp-val num">${esc(row.fmt(vals[slot]))}</span>${win ? '<span class="cmp-best">Better</span>' : ""}</div>`;
      }).join("");
      return `<div class="cmp-label">${esc(row.label)}</div>${cells}`;
    }).join("");

    const actions = `<div class="cmp-actions">
      ${picked.map((b) => `<button class="btn btn-glass btn-sm" type="button" data-modal-action="view" data-id="${b.id}"><span>View ${esc(b.name)}</span></button>`).join("")}
      <button class="btn btn-glass btn-sm" type="button" data-modal-action="clear-compare"><span>Clear compare</span></button>
    </div>`;

    return picker + `<div class="compare-scroll"><div class="compare-table">
      <div class="cmp-label" aria-hidden="true"></div>${head}${rows}
    </div></div>
    <p class="cmp-note">Best figures are highlighted in teal. Prices are base ex-showroom, India, and exclude RTO and insurance.</p>
    ${actions}`;
  }

  function openCompare() {
    openModal("compare", "Head-to-head", "Compare machines", compareHTML(), "lg");
  }

  let compareTimer = 0;
  function toggleCompare(id) {
    const b = bikeById(id);
    if (!b) return;
    const i = state.compare.indexOf(id);
    if (i >= 0) {
      state.compare.splice(i, 1);
      toast(`${b.name} removed from compare`);
    } else {
      if (state.compare.length >= 2) { toast("Compare holds two bikes — remove one first"); return; }
      state.compare.push(id);
      toast(`${b.name} added to compare`);
    }
    renderCatalog();
    if (state.modal === "compare") {
      els.modalBody.innerHTML = compareHTML();
      els.modalBody.scrollTop = 0;
      syncChrome();
    }
    if (state.compare.length === 2 && !state.modal) {
      clearTimeout(compareTimer);
      compareTimer = setTimeout(() => { if (state.compare.length === 2 && !state.modal) openCompare(); }, 380);
    }
  }

  /* ---------- Wishlist ---------- */
  function wishlistHTML() {
    const list = state.wishlist.map(bikeById).filter(Boolean);
    if (!list.length) {
      return `<div class="empty"><span class="empty-icon">${I.wish}</span><h3>Your wishlist is empty</h3><p>Tap the heart on any machine in the catalog to keep it here for later.</p><button class="btn btn-primary btn-sm" type="button" data-modal-action="browse">Explore catalog</button></div>`;
    }
    return `<p class="modal-lead">${list.length} saved ${list.length === 1 ? "machine" : "machines"}. Stored on this device.</p>
    <ul class="wish-list">${list.map((b) => {
      const price = b.variants.length > 1 ? `${lakh(b.variants[0][1])} – ${lakh(b.variants[b.variants.length - 1][1])}` : lakh(b.variants[0][1]);
      return `<li class="wish-item">
        <div class="wish-thumb"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy" decoding="async"></div>
        <div class="wish-info"><strong>${esc(b.name)}</strong><small>${esc(b.cat)} · ${esc(b.variants.map((v) => v[0]).join(" / "))}</small><span class="wish-price num">${esc(price)}</span></div>
        <div class="wish-actions">
          <button class="btn btn-glass btn-sm" type="button" data-modal-action="view" data-id="${b.id}">View</button>
          <button class="btn btn-primary btn-sm" type="button" data-modal-action="add" data-id="${b.id}">Add</button>
          <button class="icon-btn" type="button" data-modal-action="unwish" data-id="${b.id}" aria-label="Remove ${esc(b.name)} from wishlist">${I.x}</button>
        </div>
      </li>`;
    }).join("")}</ul>`;
  }

  function openWishlist() {
    openModal("wishlist", "Saved rides", "Your Wishlist", wishlistHTML(), "");
  }

  function toggleWish(id) {
    const b = bikeById(id);
    if (!b) return;
    const i = state.wishlist.indexOf(id);
    const added = i < 0;
    if (added) state.wishlist.push(id); else state.wishlist.splice(i, 1);
    saveWishlist();
    renderCatalog();
    if (state.modal === "wishlist") {
      els.modalBody.innerHTML = wishlistHTML();
      els.modalBody.scrollTop = 0;
    }
    toast(`${b.name} ${added ? "saved to wishlist" : "removed from wishlist"}`);
  }

  /* ---------- Test ride ---------- */
  function testRideHTML() {
    const b = BIKES[state.index], v = b.variants[state.variant];
    return `<form id="testRideForm" novalidate>
      <div class="form-grid">
        <div class="field"><label for="trName">Full name</label><input id="trName" name="name" type="text" placeholder="e.g. Arjun Mehta" autocomplete="name" maxlength="60" required></div>
        <div class="field"><label for="trPhone">Mobile number</label><input id="trPhone" name="phone" type="tel" inputmode="numeric" placeholder="10-digit mobile" autocomplete="tel" maxlength="16" required></div>
        <div class="field"><label for="trBike">Motorcycle</label><input id="trBike" type="text" value="${esc(b.name)} · ${esc(v[0])}" readonly></div>
        <div class="field"><label for="trShowroom">Showroom</label><select id="trShowroom" name="showroom" required><option value="">Choose showroom</option>${SHOWROOMS.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("")}</select></div>
        <div class="field"><label for="trDate">Preferred date</label><input id="trDate" name="date" type="date" min="${todayISO()}" value="${tomorrowISO()}" required></div>
        <div class="field"><label for="trSlot">Time slot</label><select id="trSlot" name="slot" required><option value="">Choose slot</option>${SLOTS.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("")}</select></div>
      </div>
      <p class="form-error" id="trError" role="alert" hidden></p>
      <div class="form-actions">
        <button class="btn btn-primary" type="submit"><span>Confirm test ride</span></button>
        <button class="btn btn-glass" type="button" data-close-modal><span>Cancel</span></button>
      </div>
      <p class="form-note">Demo booking only. Slots depend on showroom availability and a valid riding licence.</p>
    </form>`;
  }

  function openTestRide() {
    openModal("testRide", "Showroom experience", "Book a Test Ride", testRideHTML(), "");
    const form = $("testRideForm");
    if (form) form.addEventListener("submit", handleTestRide);
    setTimeout(() => {
      if (state.modal === "testRide") {
        const first = $("trName");
        if (first) { try { first.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
      }
    }, 130);
  }

  function handleTestRide(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.querySelector("#trName"), phone = form.querySelector("#trPhone"), showroom = form.querySelector("#trShowroom");
    const date = form.querySelector("#trDate"), slot = form.querySelector("#trSlot"), err = form.querySelector("#trError");
    [name, phone, showroom, date, slot].forEach((f) => f.classList.remove("invalid"));
    const fail = (msg, field) => {
      err.textContent = msg;
      err.hidden = false;
      field.classList.add("invalid");
      try { field.focus(); } catch (_) { /* noop */ }
    };

    const nm = name.value.trim();
    if (nm.length < 2) return fail("Please enter your full name (at least 2 characters).", name);

    let digits = phone.value.replace(/\D/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);
    else if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);
    if (!/^[6-9]\d{9}$/.test(digits)) return fail("Enter a valid 10-digit Indian mobile number.", phone);

    if (!showroom.value) return fail("Choose a showroom.", showroom);
    if (!date.value) return fail("Pick a preferred date.", date);
    if (date.value < todayISO()) return fail("Pick today or a future date.", date);
    if (!slot.value) return fail("Choose a time slot.", slot);
    err.hidden = true;

    const b = BIKES[state.index], v = b.variants[state.variant];
    const bookingId = `TR-${Math.floor(100000 + Math.random() * 900000)}`;
    els.modalBody.innerHTML = `<div class="confirm">
      <span class="confirm-icon">${I.check}</span>
      <h3>Test ride requested</h3>
      <p class="confirm-sub">Thanks, ${esc(nm)}. Your slot is pencilled in — our showroom team will call to confirm.</p>
      <span class="confirm-id num">${bookingId}</span>
      <div class="confirm-list">
        <div class="confirm-row"><span>Motorcycle</span><strong>${esc(b.name)} · ${esc(v[0])}</strong></div>
        <div class="confirm-row"><span>Showroom</span><strong>${esc(showroom.value)}</strong></div>
        <div class="confirm-row"><span>Date</span><strong class="num">${esc(prettyDate(date.value))}</strong></div>
        <div class="confirm-row"><span>Time slot</span><strong class="num">${esc(slot.value)}</strong></div>
        <div class="confirm-row"><span>Mobile</span><strong class="num">${esc(phone.value.trim())}</strong></div>
      </div>
      <button class="btn btn-primary btn-block" type="button" data-close-modal><span>Done</span></button>
      <p class="form-note">Demo booking only — no slot is actually reserved.</p>
    </div>`;
    els.modalBody.scrollTop = 0;
    const done = els.modalBody.querySelector("[data-close-modal]");
    if (done) { try { done.focus({ preventScroll: true }); } catch (_) { /* noop */ } }
    toast(`Test ride request ${bookingId} created`);
  }

  /* ---------- Chrome sync (header, nav, rail) ---------- */
  let compareCloseArmed = false;
  function syncChrome() {
    els.topbar.classList.toggle("is-stuck", window.scrollY > 24);
    const atCatalog = els.catalog.getBoundingClientRect().top < window.innerHeight * 0.45;
    const atSell = els.sell ? els.sell.getBoundingClientRect().top < window.innerHeight * 0.45 : false;
    let navActive = atSell ? "sell" : (atCatalog ? "catalog" : "showroom");
    let railActive = atSell ? "" : (atCatalog ? "catalog" : "showroom");
    if (state.modal === "compare") { navActive = "compare"; railActive = "compare"; }
    else if (state.modal === "wishlist") railActive = "wishlist";
    else if (state.drawerOpen) railActive = "cart";
    document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("is-active", b.dataset.nav === navActive));
    document.querySelectorAll(".rail-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.rail === railActive));
    compareCloseArmed = state.modal === "compare";
  }

  function scrollToEl(target) {
    const y = target.getBoundingClientRect().top + window.scrollY - 16;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }

  /* ---------- Events ---------- */
  function bind() {
    document.addEventListener("click", (e) => {
      const nav = up(e.target, "[data-nav]");
      if (nav) {
        const t = nav.dataset.nav;
        if (t === "showroom") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }
        else if (t === "catalog") { e.preventDefault(); scrollToEl(els.catalog); }
        else if (t === "compare") openCompare();
        else if (t === "sell") { e.preventDefault(); scrollToEl(els.sell); }
        return;
      }
      const rail = up(e.target, "[data-rail]");
      if (!rail) return;
      const r = rail.dataset.rail;
      if (r === "showroom") window.scrollTo({ top: 0, behavior: "smooth" });
      else if (r === "catalog") scrollToEl(els.catalog);
      else if (r === "compare") openCompare();
      else if (r === "wishlist") openWishlist();
      else if (r === "cart") openDrawer();
    });

    els.filterPills.addEventListener("click", (e) => {
      const btn = up(e.target, "[data-filter]");
      if (!btn) return;
      state.cat = btn.dataset.filter;
      renderCatalog();
    });

    let lastSearchJump = 0;
    els.searchInput.addEventListener("input", () => {
      state.query = els.searchInput.value;
      renderCatalog();
      const q = state.query.trim();
      const now = Date.now();
      if (q && now - lastSearchJump > 1500 && els.catalog.getBoundingClientRect().top > window.innerHeight * 0.7) {
        lastSearchJump = now;
        scrollToEl(els.catalog);
      }
    });

    els.resetFilters.addEventListener("click", () => {
      state.cat = "All";
      state.query = "";
      els.searchInput.value = "";
      renderCatalog();
    });

    els.catalogGrid.addEventListener("click", (e) => {
      const cmp = up(e.target, "[data-compare]");
      if (cmp) { toggleCompare(cmp.dataset.compare); return; }
      const wish = up(e.target, "[data-wish]");
      if (wish) { toggleWish(wish.dataset.wish); return; }
      const card = up(e.target, ".bike-card");
      if (!card) return;
      const i = BIKES.findIndex((b) => b.id === card.dataset.bike);
      if (i >= 0) setBike(i, { scrollTop: true });
    });
    els.catalogGrid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target && e.target.classList && e.target.classList.contains("bike-card")) {
        e.preventDefault();
        const i = BIKES.findIndex((b) => b.id === e.target.dataset.bike);
        if (i >= 0) setBike(i, { scrollTop: true });
      }
    });

    els.heroPrev.addEventListener("click", () => step(-1));
    els.heroNext.addEventListener("click", () => step(1));

    els.variantPills.addEventListener("click", (e) => {
      const btn = up(e.target, "[data-variant]");
      if (btn) selectVariant(btn.dataset.variant);
    });
    els.colorDots.addEventListener("click", (e) => {
      const btn = up(e.target, "[data-color]");
      if (btn) selectColor(btn.dataset.color);
    });
    els.addToCart.addEventListener("click", addCurrentToCart);
    els.testRideBtn.addEventListener("click", openTestRide);
    els.tenureRange.addEventListener("input", () => {
      const price = BIKES[state.index].variants[state.variant][1];
      renderEmi(price);
    });

    if (els.sellForm) {
      els.sellForm.addEventListener("submit", handleSellSubmit);
      els.sellForm.addEventListener("input", (e) => { if (e.target !== els.sellPhoto) updateValuation(); });
      els.sellForm.addEventListener("change", (e) => {
        if (e.target === els.sellPhoto) { readPhotoFile(e.target.files && e.target.files[0]); return; }
        updateValuation();
      });
      els.sellPhotoClear.addEventListener("click", () => { els.sellPhoto.value = ""; setSellPhoto(null); });
      els.useEstimate.addEventListener("click", applyEstimate);
      els.myListings.addEventListener("click", (e) => {
        const rm = up(e.target, "[data-remove-listing]");
        if (rm) removeListing(rm.dataset.removeListing);
      });
    }

    els.cartTrigger.addEventListener("click", openDrawer);
    els.cartClose.addEventListener("click", closeDrawer);
    els.scrim.addEventListener("click", closeDrawer);
    els.cartDrawer.addEventListener("click", (e) => {
      const btn = up(e.target, "[data-cart]");
      if (!btn) return;
      const act = btn.dataset.cart, key = btn.dataset.key;
      if (act === "inc") changeQty(key, 1);
      else if (act === "dec") changeQty(key, -1);
      else if (act === "remove") removeItem(key);
      else if (act === "checkout") checkout();
      else if (act === "continue") { state.confirmed = null; renderCart(); closeDrawer(); }
      else if (act === "browse") { closeDrawer(); scrollToEl(els.catalog); }
    });

    els.modal.addEventListener("click", (e) => {
      if (up(e.target, "[data-close-modal]")) { closeModal(); return; }
      const pick = up(e.target, "[data-pick]");
      if (pick) { toggleCompare(pick.dataset.pick); return; }
      const act = up(e.target, "[data-modal-action]");
      if (!act) return;
      const type = act.dataset.modalAction, id = act.dataset.id;
      if (type === "browse") { closeModal(); scrollToEl(els.catalog); }
      else if (type === "view") {
        const i = BIKES.findIndex((b) => b.id === id);
        closeModal();
        if (i >= 0) setBike(i, { scrollTop: true });
      } else if (type === "add") {
        const b = bikeById(id);
        if (b) addBike(b.id, b.variants[0][0], b.colors[0][0]);
      } else if (type === "unwish") toggleWish(id);
      else if (type === "clear-compare") {
        state.compare = [];
        renderCatalog();
        els.modalBody.innerHTML = compareHTML();
        els.modalBody.scrollTop = 0;
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (state.modal) closeModal();
      else if (state.drawerOpen) closeDrawer();
    });

    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; syncChrome(); });
    }, { passive: true });

    document.addEventListener("error", (e) => {
      if (e.target && e.target.tagName === "IMG") e.target.classList.add("img-error");
    }, true);
  }

  /* ---------- Init ---------- */
  function init() {
    els.year.textContent = String(new Date().getFullYear());
    els.tenureRange.value = "36";
    if (els.sellYear) els.sellYear.value = String(Math.min(2026, Math.max(2018, new Date().getFullYear())));
    renderHero();
    renderCatalog();
    renderCart();
    renderMyListings();
    updateValuation();
    updateBadges(false);
    bind();
    syncChrome();
  }

  init();
})();
