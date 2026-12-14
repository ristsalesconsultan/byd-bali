/* Google Analytics 4 (gtag.js): loader + small tracking API used by js/app.js (window.bydTrack).
   OFF by default. It only runs when ALL of these are true:
     - js/config.js has a valid gaId (build env GA_MEASUREMENT_ID, format G-XXXXXXXXXX)
     - the page is served from an allowed host (production host; Vercel previews and localhost never report)
     - the browser does not send Do-Not-Track / Global Privacy Control
     - the visitor accepted analytics (unless the build env GA_REQUIRE_CONSENT=false)
   Nothing is sent to Google, and gtag.js is not even downloaded, before consent.
   Events never carry names, phone numbers, e-mails or WhatsApp message text. No fingerprinting, no ad features. */
(function () {
  "use strict";
  var noop = function () {};
  var api = window.bydTrack = { on: false, event: noop, route: noop, calc: noop, hint: noop };
  var C = window.BYD_CONFIG || {};
  var ID = /^G-[A-Z0-9]{4,14}$/.test(C.gaId || "") ? C.gaId : "";
  if (!ID) return;
  if ((C.gaHosts || []).indexOf(location.hostname.toLowerCase()) < 0) return;
  var nv = navigator;
  if (nv.globalPrivacyControl === true || nv.doNotTrack === "1" || nv.doNotTrack === "yes" || window.doNotTrack === "1") return;

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch (e) {} return null }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v) } catch (e) {} return null }
  function idle(f) { var go = function () { window.requestIdleCallback ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 1200) }; document.readyState === "complete" ? go() : window.addEventListener("load", go) }

  /* optional switches for the site owner: ?ga_debug=1 (GA4 DebugView), ?ga_internal=1 (mark this device as staff traffic) */
  var qs = new URLSearchParams(location.search);
  if (qs.get("ga_debug") === "1") ss("byd-ga-debug", "1"); else if (qs.get("ga_debug") === "0") ss("byd-ga-debug", null);
  if (qs.get("ga_internal") === "1") ls("byd-ga-internal", "1"); else if (qs.get("ga_internal") === "0") ls("byd-ga-internal", null);
  /* campaign source from ?utm_source=..., kept for the visit so later events carry it too */
  var src = (function () { var u = (qs.get("utm_source") || "").toLowerCase(); if (/^[a-z0-9 _.\-]{1,60}$/.test(u)) { ss("byd-gsrc", u); return u } return ss("byd-gsrc") || "" })();

  var CK = "byd-consent", need = C.gaConsent !== "off";
  var state = need ? ls(CK) : "granted"; /* "granted" | "denied" | null = not asked yet */
  if (state !== "granted" && state !== "denied") state = null;
  var booted = false, queue = [], last = null, hint = null, hintAt = 0;

  function boot() {
    if (booted) return; booted = true;
    window["ga-disable-" + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments) };
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date());
    var cfg = { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false }; /* page_view is sent by route() */
    if (ss("byd-ga-debug") === "1") cfg.debug_mode = true;
    if (ls("byd-ga-internal") === "1") cfg.traffic_type = "internal";
    gtag("config", ID, cfg);
    idle(function () {
      if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) return; /* never load it twice */
      var s = document.createElement("script"); s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
      document.head.appendChild(s);
    });
  }
  function send(name, p) {
    if (state === "denied") return;
    if (state !== "granted") { if (queue.length < 40) queue.push([name, p]); return } /* held in memory only until the visitor chooses */
    gtag("event", name, p);
  }
  function loc() { return location.origin + location.pathname + location.search }
  function clean(o) { var r = {}, k, v; for (k in o) { v = o[k]; if (v !== undefined && v !== null && v !== "") r[k] = typeof v === "string" ? v.slice(0, 100) : v } return r }
  function evt(name, p) { var o = clean(p || {}); if (!o.page_location) o.page_location = loc(); if (src && !o.campaign_source) o.campaign_source = src; send(name, o) }
  function wipe() { document.cookie.split(";").forEach(function (c) { var n = c.split("=")[0].trim(); if (n === "_ga" || n.indexOf("_ga_") === 0) { var x = "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/"; document.cookie = n + x; document.cookie = n + x + ";domain=" + location.hostname; document.cookie = n + x + ";domain=." + location.hostname.replace(/^www\./, "") } }) }

  function grant() {
    state = "granted"; ls(CK, "granted"); boot(); window["ga-disable-" + ID] = false;
    var q = queue; queue = []; q.forEach(function (x) { gtag("event", x[0], x[1]) });
    if (last && !q.some(function (x) { return x[0] === "page_view" })) evt("page_view", { page_title: document.title, page_path: last });
    ui(false);
  }
  function deny() { state = "denied"; ls(CK, "denied"); queue = []; window["ga-disable-" + ID] = true; wipe(); ui(false) }

  /* consent banner (only when consent is required; text is translated by js/i18n.js) */
  function ui(show) {
    var d = document.getElementById("ckb");
    if (!show) { if (d) d.hidden = true; return }
    if (!d) {
      d = document.createElement("div"); d.id = "ckb"; d.className = "ckb"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Pengaturan analitik");
      d.innerHTML = '<p>Kami memakai Google Analytics untuk mengetahui halaman dan model BYD yang paling diminati. Data bersifat statistik; nama, nomor WhatsApp, dan email Anda tidak dikirim ke Google Analytics.</p><div><button type="button" class="btn p" data-c="y">Izinkan</button><button type="button" class="btn" data-c="n">Tolak</button></div>';
      d.addEventListener("click", function (e) { var b = e.target.closest("button[data-c]"); if (b) b.getAttribute("data-c") === "y" ? grant() : deny() });
      document.body.appendChild(d);
    }
    d.hidden = false;
  }
  function footerLink() {
    var col = document.querySelector("footer .cols > div:last-child");
    if (!need || !col || document.getElementById("cks")) return;
    var a = document.createElement("a"); a.href = "#"; a.id = "cks"; a.textContent = "Pengaturan analitik";
    a.addEventListener("click", function (e) { e.preventDefault(); ui(true) });
    col.appendChild(a);
  }

  function safe(f) { return function () { try { return f.apply(this, arguments) } catch (e) {} } }
  /* route(view, vehicleName): called by app.js after every navigation. One page_view per real page change:
     hash-only changes (#models, #technology ...) and re-clicking the current page are not new page views. */
  api.route = safe(function (view, vehicle) {
    var p = location.pathname.replace(/\/+$/, "") || "/";
    if (p === last) { hint = null; return }
    last = p;
    evt("page_view", { page_title: document.title, page_path: p });
    if (view === "detail" && vehicle) evt("view_vehicle", { vehicle_name: vehicle });
    if (view === "kredit") evt("credit_simulation", { vehicle_name: hint && Date.now() - hintAt < 3000 ? hint : "" });
    hint = null;
  });
  api.hint = safe(function (v) { hint = v; hintAt = Date.now() }); /* vehicle the visitor clicked before opening the simulator */
  var ct = null, cs = "";
  api.calc = safe(function (p) { /* debounced; the same vehicle/variant/tenor/DP is counted once in a row */
    var sig = [p.vehicle_name, p.vehicle_variant, p.tenor_months, p.dp_percent].join("|");
    clearTimeout(ct); ct = setTimeout(function () { if (sig !== cs) { cs = sig; evt("calculate_credit", p) } }, 800);
  });
  api.event = safe(function (n, p) { if (/^[a-z][a-z0-9_]{0,39}$/.test(n)) evt(n, p) });

  if (state === "granted") boot();
  var start = function () { footerLink(); if (state === null && need) ui(true) };
  document.body ? start() : document.addEventListener("DOMContentLoaded", start);
  api.on = true;
})();
