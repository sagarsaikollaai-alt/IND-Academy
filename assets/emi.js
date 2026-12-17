/* =====================================================================
   Fee / EMI display and the WhatsApp-group redirect (register.html and thank-you.html).
   Settings live in config.js → offer, emi, groupRedirectSeconds. Load this BEFORE main.js.
   Kept in its own file so the .preview patch scripts never touch it.

   Pricing rules (user, Dec 2026):
   - Pay the balance in full: 10% off the BALANCE while the offer runs (₹14,000 → ₹12,600).
   - 2-month EMI (IND Academy's own instalment plan): regular fee, no discount.
     The site only says "2-month EMI available"; the team collects the balance (no balance payment on the site).
   ===================================================================== */
(function () {
  var BASE = window.SITE || {};
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var inr = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var isPlaceholder = function (v) { return !v || /PASTE|XXXX/i.test(String(v)); };
  var link = function (v) { return isPlaceholder(v) ? "" : v; };
  var body = document.body;

  /* Which course? register.html?c=video-editing / thank-you.html?c=… ; none = Digital Marketing */
  var m = location.search.match(/[?&]c=([\w-]+)/);
  var key = body.getAttribute("data-course") || (m ? m[1] : "");
  var C = key && BASE.courses ? BASE.courses[key] : null;
  // register.html: let main.js use the same course settings (fee, batch, payment link)
  if (C && body.getAttribute("data-page") === "register") body.setAttribute("data-course", key);
  var S = {}, k;
  for (k in BASE) S[k] = BASE[k];
  if (C) for (k in C) S[k] = C[k];
  var E = S.emi || {};
  var courseName = C ? C.name : "AI Growth Marketing";
  // v23: "17 December" instead of "December 17"
  var dmDate = function (s) { var m = String(s || "").trim().match(/^([A-Za-z]+)\s+(\d{1,2})$/); return m ? m[2] + " " + m[1] : s; };
  if (C && C.name) document.title = document.title.replace("AI Growth Marketing", C.name);
  // register.html?c=…: "Talk to a Counsellor" asks about this course; the Programs menu marks it.
  if (body.getAttribute("data-page") === "register") {
    $$("[data-callback-open]").forEach(function (b) { b.setAttribute("data-callback-open", courseName); });
    $$(".menu-pop a").forEach(function (a) { if (a.getAttribute("href") === (key || "digital-marketing") + ".html") a.setAttribute("aria-current", "page"); });
  }

  /* Fees */
  var fee = +S.courseFee || 0, reg = +S.registrationFee || 0;
  var OF = BASE.offer || {}, pct = +OF.percent || 0, end = OF.endsAt ? Date.parse(OF.endsAt) : NaN;
  // The 10% offer is for AI Growth Marketing only (user, Dec 2026); never on ?c= course pages.
  var offerOn = !!(!C && fee && pct > 0 && pct < 100 && end > Date.now());
  var emiBalance = Math.max(fee - reg, 0);                                               // ₹14,000
  var fullBalance = offerOn ? Math.round(emiBalance * (100 - pct) / 100) : emiBalance;    // ₹12,600
  var emiOn = !!(E.enabled && fee && emiBalance);
  var months = Math.max(+E.months || 0, 0);

  var vals = {
    course: courseName,
    fee: inr(fee),
    fullFee: inr(reg + fullBalance),
    fullFeeOld: offerOn ? inr(fee) : "",
    reg: inr(reg),
    fullBalance: inr(fullBalance),
    fullBalanceOld: offerOn ? inr(emiBalance) : "",
    emiBalance: inr(emiBalance),
    save: offerOn ? inr(emiBalance - fullBalance) : "",
    pct: offerOn ? pct + "%" : "",
    offerEnds: offerOn ? (OF.endsLabel || "the deadline") : "",
    months: String(months || 2)
  };
  $$("[data-emi]").forEach(function (el) {
    var v = vals[el.getAttribute("data-emi")];
    if (v === undefined) return;
    if (v === "") { el.hidden = true; return; }
    el.textContent = v;
  });

  var show = function (sel, on) { $$(sel).forEach(function (el) { el.hidden = !on; }); };
  show("[data-if-emi]", emiOn);
  show("[data-if-no-emi]", !emiOn);
  show("[data-if-offer]", offerOn);
  show("[data-if-no-offer]", !offerOn);
  show("[data-if-emi-offer]", emiOn && offerOn);
  show("[data-if-dm]", !C);                                 // Digital Marketing-only content
  $$("[data-only-course]").forEach(function (el) { el.hidden = el.getAttribute("data-only-course") !== (C ? key : "digital-marketing"); });
  if (!S.seats) show("[data-seats-wrap]", false);           // course with no seat count yet: no "Only  seats" line

  /* Only courses with a batch date (and onlineBooking not false) take registrations. Right now that's
     AI Growth Marketing only (user, 2026-12-08); the others show "Batch not started yet" + call/WhatsApp. */
  // v24 (user, 2026-12-14): a program with no start date but applicationsOpen (Product Deployment Engineer,
  // Motion Systems Designer: "January") also gets the application form; submit opens its own WhatsApp group.
  var bookingOpen = !!(fee && (S.batchStart ? (!C || C.onlineBooking !== false || C.applicationsOpen) : (C && C.applicationsOpen)));
  show("[data-if-booking]", bookingOpen);
  show("[data-if-notyet]", !bookingOpen);
  // Call / WhatsApp buttons (register.html takes no online payment): reserve a seat (open batch) or ask about the next one.
  var ph = String(BASE.phone || "").replace(/[^\d+]/g, "");
  var contactMsg = bookingOpen
    ? "Hi IND Academy, I want to reserve a seat in the " + courseName + " program" + (S.batchStart ? " (founding intake, " + dmDate(S.batchStart) + ")" : "") + "."
    : "Hi IND Academy, I'd like to join the waitlist for the " + courseName + " program (January intake).";
  $$("[data-contact-call]").forEach(function (a) { if (ph) { a.href = "tel:" + ph; a.textContent = "Call " + BASE.phone; } });
  $$("[data-contact-wa]").forEach(function (a) {
    var w = isPlaceholder(BASE.whatsapp) ? "" : "https://wa.me/" + BASE.whatsapp + "?text=" + encodeURIComponent(contactMsg);
    if (w) a.href = w; else a.hidden = true;
  });
  if (!bookingOpen) {
    body.classList.add("notyet");
    $$("[data-dm-start]").forEach(function (el) { el.textContent = dmDate(BASE.batchStart || ""); });
    if (!BASE.batchStart) $$(".rp-notyet-dm").forEach(function (el) { el.hidden = true; });
  }

  var wa = function (text) {
    return isPlaceholder(BASE.whatsapp) ? "" : "https://wa.me/" + BASE.whatsapp + "?text=" + encodeURIComponent(text);
  };
  var API_ON = !!(BASE.payments || {}).api;

  /* Thank-you page: go straight to the batch WhatsApp group after groupRedirectSeconds (default 3).
     API mode: the group link comes ONLY from the server's verified-payment answer (sessionStorage ind_paid),
     never from config.js, so opening thank-you.html directly doesn't reveal it.
     main.js has its own 10-second redirect tied to #redirectIn; this page uses #groupIn instead. */
  var paid = null; try { paid = JSON.parse(sessionStorage.getItem("ind_paid") || "null"); } catch (x) {}
  if (paid && paid.type !== "booking") paid = null;
  if (API_ON) {
    // main.js would fill [data-group] from config.js; take those buttons over before it runs.
    $$("[data-group]").forEach(function (a) { a.removeAttribute("data-group"); a.setAttribute("data-vgroup", ""); });
    var vg = paid && paid.group ? paid.group : "";
    $$("[data-vgroup]").forEach(function (a) { if (vg) a.href = vg; else a.hidden = true; });
    show("[data-if-verified]", !!paid);
    show("[data-if-unverified]", !paid);
    show("[data-if-group]", !paid || !!vg);              // no group link yet (new course): the team adds them
    show("[data-if-nogroup]", !!paid && !vg);
    $$("[data-payid]").forEach(function (el) { if (paid) el.textContent = paid.paymentId; });
    show("[data-if-emailed]", !!(paid && paid.emailed && paid.email));
    $$("[data-paid-email]").forEach(function (el) { if (paid && paid.email) el.textContent = paid.email; });
  }
  var groupIn = document.getElementById("groupIn");
  if (groupIn) {
    var group = API_ON ? (paid && paid.group) || "" : link(S.whatsappGroup);
    var secs = BASE.groupRedirectSeconds != null ? Math.max(0, +BASE.groupRedirectSeconds || 0) : 3;
    if (!group) groupIn.parentNode.hidden = true;
    else {
      groupIn.textContent = secs;
      var left = secs, timer = setInterval(function () {
        left--; if (left > 0) { groupIn.textContent = left; return; }
        clearInterval(timer); groupIn.parentNode.textContent = "Opening WhatsApp…"; location.href = group;
      }, 1000);
    }
  }

  /* "If you weren't redirected, contact the team": WhatsApp to the team, with the details they typed in the form */
  var who = {}; try { who = JSON.parse(sessionStorage.getItem("ind_reg") || "{}") || {}; } catch (x) {}
  var teamMsg = "Hi IND Academy, I paid " + inr(reg) + " for the " + courseName + " program" +
    (S.batchStart ? " (" + S.batchStart + " batch)" : "") + " but wasn't added to the WhatsApp group." +
    (who.name ? "\nName: " + who.name : "") + (who.mobile ? "\nMobile: " + who.mobile : "") +
    (paid && paid.paymentId ? "\nPayment ID: " + paid.paymentId : "");
  var teamHref = wa(teamMsg);
  $$("[data-wa-team]").forEach(function (a) {
    if (!teamHref) { (a.closest("[data-team-wrap]") || a).hidden = true; return; }
    a.href = teamHref; a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", function () { if (window.fbq) window.fbq("track", "Contact"); });
  });
})();
