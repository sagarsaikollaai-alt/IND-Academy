/* =====================================================================
   Razorpay Checkout on the page (config.js → payments.api).
   The ₹999 form (#regForm on register.html, and the registration pop-up on any page that loads
   this file): opens Razorpay, the server verifies the payment, then → thank-you.html → WhatsApp group.
   The balance (pay in full or 2-month EMI) is collected by the team, not on the site.
   The server decides the amount; this file never sends one.
   Load AFTER emi.js and BEFORE main.js.
   ===================================================================== */
(function () {
  var S = window.SITE || {}, P = S.payments || {};
  var API_ON = !!P.api;
  var API = String(P.apiBase || "/api").replace(/\/$/, "");
  var isPlaceholder = function (v) { return !v || /PASTE|XXXX/i.test(String(v)); };
  var realLink = !isPlaceholder(S.razorpayLink) ? S.razorpayLink : "";
  // Lets main.js open its registration pop-up (it only does when a payment link exists); the submit is handled here.
  if (API_ON && !realLink) S.razorpayLink = "#api";
  // Other courses: main.js merges SITE.courses[key] over SITE, so the course's own razorpayLink decides.
  // Registration is always paid on the website (user, 2026-12-08), so every course uses the pop-up.
  if (API_ON && S.courses) for (var ck in S.courses) {
    var cc = S.courses[ck];
    if (cc && cc.onlineBooking !== false && isPlaceholder(cc.razorpayLink)) cc.razorpayLink = "#api";
  }

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var track = function (ev, d) { if (window.fbq) window.fbq("track", ev, d || {}); };
  var setJSON = function (store, k, v) { try { store.setItem(k, JSON.stringify(v)); } catch (x) {} };
  var courseKey = function () {
    var m = location.search.match(/[?&]c=([\w-]+)/);
    return document.body.getAttribute("data-course") || (m ? m[1] : "") || "digital-marketing";
  };
  var courseCfg = function (key) {
    var c = key !== "digital-marketing" && S.courses ? S.courses[key] : null, o = {}, k;
    for (k in S) o[k] = S[k];
    if (c) for (k in c) o[k] = c[k];
    return o;
  };
  var wa = function (text) { return isPlaceholder(S.whatsapp) ? "" : "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text); };

  /* ---------- form checks (same rules as main.js) ---------- */
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your full name."; },
    mobile: function (v) { return /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")) ? "" : "Enter a valid 10-digit Indian mobile number."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address."; }
  };
  var check = function (input) {
    var rule = rules[input.name]; if (!rule) return true;
    var msg = rule(input.value), label = input.closest("label"), em = label && $("em", label);
    if (label) label.classList.toggle("bad", !!msg);
    if (em) em.textContent = msg;
    return !msg;
  };
  // <select name="mode"> (Online / Offline) is required when the form has it.
  var checkSelect = function (sel) {
    var msg = sel.value ? "" : "Please choose " + (sel.name === "mode" ? "online or offline." : "a course.");
    var label = sel.closest("label"), em = label && $("em", label);
    if (label) label.classList.toggle("bad", !!msg);
    if (em) em.textContent = msg;
    return !msg;
  };
  var readForm = function (f) {
    var inputs = $$("input[name=name], input[name=mobile], input[name=email]", f);
    var ok = inputs.map(check).every(Boolean);
    var selects = $$("select[name=mode], select[name=course]", f);
    ok = selects.map(checkSelect).every(Boolean) && ok;
    if (!ok) { var bad = $("label.bad input, label.bad select", f); if (bad) bad.focus(); return null; }
    return {
      name: f.elements.name.value.trim(), mobile: f.elements.mobile.value.replace(/\D/g, "").slice(-10), email: f.elements.email.value.trim(),
      mode: f.elements.mode ? f.elements.mode.value : "", course: f.elements.course ? f.elements.course.value : courseKey()
    };
  };
  var regMsg = function (C, who) {
    return "Hi IND Academy, I want to register for the " + (C.name || "course") + " course" + (C.batchStart ? " (" + C.batchStart + " batch)" : "") + "." +
      "\nName: " + who.name + "\nMobile: " + who.mobile + "\nEmail: " + who.email + (who.mode ? "\nMode: " + who.mode : "");
  };
  var sendLead = function (who, C, type) {
    if (isPlaceholder(S.leadWebhook)) return;
    try {
      fetch(S.leadWebhook, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify({
        type: type, name: who.name, mobile: who.mobile, email: who.email, mode: who.mode || "", course: C.name || "", courseKey: who.course || "", page: location.href }) });
    } catch (x) {}
  };
  var busy = function (btn, text) { if (!btn) return; if (!btn.__html) btn.__html = btn.innerHTML; btn.disabled = true; btn.textContent = text; };
  var idle = function (btn) { if (btn && btn.__html) { btn.innerHTML = btn.__html; btn.disabled = false; } };
  var showErr = function (el, msg, waText) {
    if (!el) { alert(msg); return; }
    var w = waText ? wa(waText) : "";
    el.innerHTML = esc(msg) + (w ? ' <a href="' + esc(w) + '" target="_blank" rel="noopener">Message us on WhatsApp</a>' : "");
    el.hidden = false;
  };

  /* ---------- API + Razorpay ---------- */
  var post = function (path, data) {
    var unreachable = function () { var e = new Error("Online payment isn't available right now. Please try again in a minute, or message us on WhatsApp."); e.unreachable = true; return e; };
    return fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .catch(function () { throw unreachable(); })
      .then(function (r) {
        return r.json().catch(function () { throw unreachable(); }).then(function (j) {
          if (!r.ok || j.error) { var e = new Error(j.error || "Something went wrong. Please try again."); if (r.status === 503) e.unreachable = true; throw e; }
          return j;
        });
      });
  };
  var loadRzp = function () {
    return new Promise(function (ok, bad) {
      if (window.Razorpay) return ok();
      var s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = ok;
      s.onerror = function () { bad(new Error("Couldn't load the secure payment window. Check your internet connection and try again.")); };
      document.head.appendChild(s);
    });
  };
  // create order → Razorpay Checkout → verify on the server. Resolves with the verified result.
  var pay = function (req) {
    var order;
    return post("/create-order", req).then(function (o) {
      order = o;
      return loadRzp();
    }).then(function () {
      return new Promise(function (ok, bad) {
        var opts = {
          key: order.key,
          name: "IND Academy",
          description: order.description,
          image: location.origin + "/assets/icon-512.png",
          prefill: { name: req.name, email: req.email, contact: "+91" + req.mobile },
          notes: { course: req.course, type: "booking" },
          theme: { color: "#1d5bd8" },
          handler: function (r) { ok(r); },
          modal: { confirm_close: true, ondismiss: function () { var e = new Error(""); e.dismissed = true; bad(e); } }
        };
        opts.order_id = order.order_id;
        // ₹999 booking: no card EMI / cardless EMI / pay later.
        opts.config = { display: { hide: [{ method: "emi" }, { method: "cardless_emi" }, { method: "paylater" }], preferences: { show_default_blocks: true } } };
        var rz = new window.Razorpay(opts);
        rz.open();
      });
    }).then(function (r) {
      return post("/verify-payment", { order_id: r.razorpay_order_id, payment_id: r.razorpay_payment_id, signature: r.razorpay_signature });
    });
  };
  window.IND_PAY = { pay: pay, post: post };

  /* ---------- 1) ₹999 booking form ---------- */
  if (API_ON) document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || f.id !== "regForm") return;
    e.preventDefault(); e.stopImmediatePropagation();       // main.js's Payment-Page handler must not run
    var who = readForm(f); if (!who) return;
    var err = $("#regErr") || $(".form-err", f), btn = $("button[type=submit]", f);
    if (err) err.hidden = true;
    var key = who.course || courseKey(), C = courseCfg(key);
    var d = { course: key, name: who.name, mobile: who.mobile, email: who.email, mode: who.mode };
    setJSON(sessionStorage, "ind_reg", { name: who.name, mobile: who.mobile, email: who.email, mode: who.mode, course: key, page: location.href, time: new Date().toISOString() });
    sendLead(who, C, "registration");
    track("InitiateCheckout", { value: C.registrationFee, currency: "INR", content_name: (C.name || "Course") + " seat registration" });
    busy(btn, "Opening secure payment…");
    pay(d).then(function (v) {
      setJSON(sessionStorage, "ind_paid", v);
      busy(btn, "Payment received ✓ Opening your seat confirmation…");
      location.href = "thank-you.html" + (v.course && v.course !== "digital-marketing" ? "?c=" + v.course : "");
    }).catch(function (x) {
      idle(btn);
      if (x.dismissed) return;
      if (x.unreachable && realLink) { location.href = realLink; return; }
      showErr(err, x.message, regMsg(C, who));
    });
  }, true);

  /* ---------- 2) register.html: course picker, mode, button text ---------- */
  var rf = $("#regForm"), csel = rf && $("[data-course-select]", rf);
  if (rf && csel) {
    var here = courseKey();
    // Courses with no batch date (or onlineBooking: false) aren't open: label them and don't let them be picked.
    $$("option", csel).forEach(function (o) {
      var c = courseCfg(o.value);
      if (!(c.batchStart && c.courseFee && c.onlineBooking !== false) && o.value !== here) { o.disabled = true; o.textContent += " (batch not started yet)"; }
    });
    if ($("option[value='" + here + "']", csel)) csel.value = here;
    // Bring back what was typed before switching course (the page reloads with ?c=)
    try {
      var draft = JSON.parse(sessionStorage.getItem("ind_reg_draft") || "null");
      sessionStorage.removeItem("ind_reg_draft");
      if (draft) ["name", "mobile", "email", "mode"].forEach(function (n) { if (draft[n] && rf.elements[n]) rf.elements[n].value = draft[n]; });
    } catch (x) {}
    csel.addEventListener("change", function () {
      var k = csel.value;
      setJSON(sessionStorage, "ind_reg_draft", { name: rf.elements.name.value, mobile: rf.elements.mobile.value, email: rf.elements.email.value, mode: rf.elements.mode ? rf.elements.mode.value : "" });
      location.replace("register.html" + (k === "digital-marketing" ? "" : "?c=" + k) + "#book");
    });
    $$("select", rf).forEach(function (s) { s.addEventListener("change", function () { if (s.closest("label.bad")) checkSelect(s); }); });
  }
})();
