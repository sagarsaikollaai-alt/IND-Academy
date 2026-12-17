/* =====================================================================
   register.html: "Submit & Join the Group" (no payment; user, 2026-12-08).
   1. Checks the form (name, email, mobile, online/offline, course, and since 2026-12-09: age, where they're
      from, what they're doing now, why they want the course).
   2. Saves it to the Google Sheet: POST to config.js → leadWebhook (the Apps Script web app,
      netlify/google-sheet.gs). Plain-text body + no-cors, because Apps Script doesn't answer CORS preflight.
   3. Shows "Thank you" and opens the batch WhatsApp group (config.js → whatsappGroup) after 3 seconds,
      even if the sheet is down or leadWebhook is empty, so nobody gets stuck.
   Load AFTER emi.js and BEFORE main.js (it handles the submit before main.js's old payment handler).
   ===================================================================== */
(function () {
  var f = document.getElementById("regForm");
  if (!f) return;
  var BASE = window.SITE || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var isPlaceholder = function (v) { return !v || /PASTE|XXXX/i.test(String(v)); };
  var track = function (ev, d) { if (window.fbq) window.fbq("track", ev, d || {}); };

  var m = location.search.match(/[?&]c=([\w-]+)/);
  var here = document.body.getAttribute("data-course") || (m ? m[1] : "") || "digital-marketing";
  var cfg = function (key) {
    var c = key !== "digital-marketing" && BASE.courses ? BASE.courses[key] : null, o = {}, k;
    for (k in BASE) o[k] = BASE[k];
    if (c) for (k in c) o[k] = c[k];
    if (!c) o.name = "AI Growth Marketing";
    return o;
  };
  // open = a start date (and online booking on), or no date yet but applications open (v24)
  // A dated batch with online booking off but applications open (Product Deployment Engineer, user 2026-12-17) takes applications, not payments.
  var isOpen = function (c) { return !!(c.courseFee && (c.batchStart ? (c.onlineBooking !== false || c.applicationsOpen) : c.applicationsOpen)); };

  /* Course picker: only courses with a running batch can be picked */
  var csel = $("[data-course-select]", f);
  if (csel) {
    $$("option", csel).forEach(function (o) {
      if (!isOpen(cfg(o.value)) && o.value !== here) { o.disabled = true; o.textContent += " (applications open: January)"; }
    });
    if ($("option[value='" + here + "']", csel)) csel.value = here;
    csel.addEventListener("change", function () {
      if (csel.value !== here) location.replace("register.html" + (csel.value === "digital-marketing" ? "" : "?c=" + csel.value) + "#book");
    });
  }

  /* Checks (same rules as the rest of the site) */
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your full name."; },
    mobile: function (v) { return /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")) ? "" : "Enter a valid 10-digit Indian mobile number."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address."; },
    mode: function (v) { return v ? "" : "Please choose a mode."; },
    course: function (v) { return v ? "" : "Please choose a course."; },
    // About you (user, 2026-12-09)
    age: function (v) { var n = +String(v).trim(); return /^\d{1,2}$/.test(String(v).trim()) && n >= 14 && n <= 70 ? "" : "Please enter your age (14 to 70)."; },
    location: function (v) { return v.trim().length >= 2 ? "" : "Please enter your city or town."; },
    status: function (v) { return v ? "" : "Please choose what you're doing now."; },
    reason: function (v) { return v ? "" : "Please choose why you want to learn this course."; }
  };
  var check = function (el) {
    var rule = rules[el.name]; if (!rule) return true;
    var msg = rule(el.value), label = el.closest("label"), em = label && $("em", label);
    if (label) label.classList.toggle("bad", !!msg);
    if (em) em.textContent = msg;
    return !msg;
  };
  $$("select", f).forEach(function (s) { s.addEventListener("change", function () { if (s.closest("label.bad")) check(s); }); });

  /* Submit → sheet → thank you → WhatsApp group */
  var done = false;
  document.addEventListener("submit", function (e) {
    if (e.target !== f) return;
    e.preventDefault(); e.stopImmediatePropagation();         // main.js's old payment handler must not run
    if (done) return;
    var els = $$("input[name], select[name]", f);
    var ok = els.map(check).every(Boolean);
    if (!ok) { var bad = $("label.bad input, label.bad select", f); if (bad) bad.focus(); return; }
    done = true;

    var key = (csel && csel.value) || here, C = cfg(key);
    var who = {
      type: "registration",
      name: f.elements.name.value.trim(),
      mobile: f.elements.mobile.value.replace(/\D/g, "").slice(-10),
      email: f.elements.email.value.trim(),
      mode: f.elements.mode.value,
      age: String(f.elements.age.value).trim(),
      status: f.elements.status.value,
      reason: f.elements.reason.value,
      location: f.elements.location.value.trim(),
      course: C.name,
      courseKey: key,
      batch: C.batchStart || "",
      source: "register-form",
      page: location.href,
      time: new Date().toISOString()
    };
    try { sessionStorage.setItem("ind_reg", JSON.stringify(who)); } catch (x) {}
    track("Lead", { content_name: C.name + " registration" });

    var btn = $("[data-join-btn]", f);
    if (btn) { btn.disabled = true; btn.textContent = "Saving your details…"; }

    var hook = isPlaceholder(BASE.leadWebhook) ? "" : BASE.leadWebhook;
    var sent = hook ? new Promise(function (res) {
      var t = setTimeout(res, 4000);                           // never wait longer than this
      try {
        fetch(hook, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(who) })
          .then(function () { clearTimeout(t); res(); }, function () { clearTimeout(t); res(); });
      } catch (x) { clearTimeout(t); res(); }
    }) : Promise.resolve();

    sent.then(function () { thanks(C, who); });
  }, true);

  function thanks(C, who) {
    var group = isPlaceholder(C.whatsappGroup) ? "" : C.whatsappGroup;
    var step = $("[data-join-step]"), box = $("[data-joined]");
    if (step) step.hidden = true;
    if (box) box.hidden = false;
    $$("[data-joined-name]").forEach(function (el) { el.textContent = who.name.split(/\s+/)[0] || "there"; });
    $$("[data-if-joingroup]").forEach(function (el) { el.hidden = !group; });
    $$("[data-if-nojoingroup]").forEach(function (el) { el.hidden = !!group; });
    $$("[data-join-group]").forEach(function (a) { if (group) a.href = group; else a.hidden = true; });
    var help = isPlaceholder(BASE.whatsapp) ? "" : "https://wa.me/" + BASE.whatsapp + "?text=" + encodeURIComponent(
      "Hi IND Academy, I registered for the " + C.name + " program" + (C.batchStart ? " (founding intake)" : C.applicationsOpen ? " (" + C.applicationsOpen + " intake)" : "") +
      " on the website but couldn't join the WhatsApp group.\nName: " + who.name + "\nMobile: " + who.mobile);
    $$("[data-join-help]").forEach(function (a) { if (help) a.href = help; else a.closest("p").hidden = true; });
    if (box) { box.setAttribute("tabindex", "-1"); box.scrollIntoView({ block: "center", behavior: "smooth" }); box.focus({ preventScroll: true }); }
    if (!group) return;
    var left = BASE.groupRedirectSeconds != null ? Math.max(0, +BASE.groupRedirectSeconds || 0) : 3;
    var out = $("[data-join-in]");
    if (out) out.textContent = left;
    var timer = setInterval(function () {
      left--;
      if (left > 0) { if (out) out.textContent = left; return; }
      clearInterval(timer);
      if (out) out.parentNode.textContent = "Opening WhatsApp…";
      location.href = group;
    }, 1000);
  }
})();
