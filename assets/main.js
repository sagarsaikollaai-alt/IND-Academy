(function () {
  var S = window.SITE || {}, BASE = S;
  var inr = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var isPlaceholder = function (v) { return !v || /PASTE|XXXX/i.test(String(v)); };

  /* ---------- Which course is this page for? ----------
     digital-marketing.html = AI Growth Marketing (top-level settings).
     Other course pages set <body data-course="...">; the thank-you page uses ?c=... */
  var page = document.body.getAttribute("data-page") || "";
  var cParam = page === "thanks" ? location.search.match(/[?&]c=([\w-]+)/) : null;
  var courseKey = document.body.getAttribute("data-course") || (cParam ? cParam[1] : "");
  var C = courseKey && S.courses ? S.courses[courseKey] : null;
  if (C) { var merged = {}; for (var k1 in S) merged[k1] = S[k1]; for (var k2 in C) merged[k2] = C[k2]; S = merged; }
  var courseName = C ? C.name : "AI Growth Marketing";
  // "open" = fee and batch date are known, so the fee card and Register buttons show.
  // Until the course has a payment link, Register opens WhatsApp instead of the payment form.
  // v16: a course with a fee but no batch date is "not started yet": details and fee show, but its Register buttons
  // only open a "contact us" message (motion.js data-notyet) and no payment is taken.
  var notYet = !!(C && S.courseFee && !S.batchStart);
  var open = !!(S.courseFee && (S.batchStart || notYet));
  var canPay = !isPlaceholder(S.razorpayLink);
  $$("[data-if-open]").forEach(function (el) { el.hidden = !open; });
  $$("[data-if-closed]").forEach(function (el) { el.hidden = open; });
  $$("[data-if-seats]").forEach(function (el) { el.hidden = !S.seats; });
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* ---------- Meta Pixel ---------- */
  // Pixel runs only on the live site, so local testing never adds fake events to Meta.
  if (S.pixelId && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", S.pixelId);
    fbq("track", "PageView");
  }
  var track = function (ev, data) { if (window.fbq) fbq("track", ev, data || {}); };

  /* ---------- Fill values from config ---------- */
  var year = S.year || 2026;
  // v23: show dates as "17 December" (config and the countdown keep "December 17")
  var dm = function (s) { var m = String(s || "").trim().match(/^([A-Za-z]+)\s+(\d{1,2})$/); return m ? m[2] + " " + m[1] : s; };
  var vals = {
    regFee: inr(S.registrationFee),
    fee: S.courseFee ? inr(S.courseFee) : undefined,
    balance: S.courseFee ? inr(S.courseFee - S.registrationFee) : undefined,
    batchStart: S.batchStart ? dm(S.batchStart) : undefined,
    batchStartFull: S.batchStart ? dm(S.batchStart) + " " + year : undefined,
    balanceDueBy: S.balanceDueBy || undefined,
    balanceDueFull: S.balanceDueBy ? S.balanceDueBy + ", " + year : undefined,
    seats: S.seats || undefined,
    duration: S.courseDuration,
    businessName: S.businessName,
    legalName: S.legalName || S.businessName,
    city: S.city,
    email: S.email,
    phone: S.phone,
    address: S.address
  };
  $$("[data-v]").forEach(function (el) {
    var k = el.getAttribute("data-v"), v = vals[k];
    if (v === undefined) return;
    if (isPlaceholder(v)) {            // never show placeholder contact details
      var holder = el.closest(".ci");
      if (holder) holder.remove(); else el.textContent = "";
      return;
    }
    el.textContent = v;
  });

  /* ---------- Course cards and Modules menu: next batch per course ---------- */
  // "digital-marketing" = the top-level settings; others come from SITE.courses.
  var courseCfg = function (key) { return key === "digital-marketing" ? BASE : (BASE.courses || {})[key]; };
  $$("[data-cbatch]").forEach(function (el) {
    var c = courseCfg(el.getAttribute("data-cbatch"));
    if (c && c.batchStart) { el.textContent = "Founding intake: " + dm(c.batchStart); el.classList.add("on"); }
  });
  // Site-wide announcement: always the Digital Marketing (top-level) batch, on every page.
  $$("[data-base-v]").forEach(function (el) { var k = el.getAttribute("data-base-v"), v = BASE[k]; if (v) el.textContent = k === "batchStart" ? dm(v) : v; });
  $$("[data-cbatch-date]").forEach(function (el) {
    var c = courseCfg(el.getAttribute("data-cbatch-date"));
    if (c && c.batchStart) el.textContent = dm(c.batchStart);
  });
  $$("[data-cfee]").forEach(function (el) {
    var c = courseCfg(el.getAttribute("data-cfee"));
    if (c && c.courseFee) { el.textContent = inr(c.courseFee); el.hidden = false; }
  });

  /* ---------- "Modules" menu in the header ---------- */
  $$("[data-menu]").forEach(function (m) {
    var btn = $(".menu-btn", m);
    var set = function (on) { m.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); };
    btn.addEventListener("click", function (e) { e.stopPropagation(); set(!m.classList.contains("open")); });
    document.addEventListener("click", function (e) { if (!m.contains(e.target)) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    var here = location.pathname.split("/").pop() || "index.html";
    $$(".menu-pop a", m).forEach(function (a) { if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page"); });
  });

  /* ---------- YouTube thumbnails (hero, bento, player) ---------- */
  var thumbCss = function (id) {
    return "url(https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg), url(https://i.ytimg.com/vi/" + id + "/hqdefault.jpg)";
  };
  if (S.youtubeId) {
    var hm = $(".hero-media");
    if (hm && !hm.hasAttribute("data-static")) hm.style.backgroundImage = S.heroImage ? "url(" + S.heroImage + ")" : thumbCss(S.youtubeId);
    $$("[data-thumb]").forEach(function (el) { el.style.backgroundImage = thumbCss(el.getAttribute("data-thumb") || S.youtubeId); });
  }

  /* ---------- Video players: load YouTube only when tapped ---------- */
  var mountPlayer = function (box, id, label, onPlay) {
    var play = function () {
      if (box.classList.contains("playing")) return;
      box.insertAdjacentHTML("beforeend", '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
        '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + esc(label) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>');
      box.classList.add("playing");
      if (onPlay) onPlay();
    };
    box.addEventListener("click", play);
    box.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } });
  };
  var demo = $("#video");
  if (demo && S.youtubeId) mountPlayer(demo, S.youtubeId, "IND Academy course demo", function () { track("ViewContent", { content_name: "Demo video" }); });

  /* ---------- WhatsApp chat links ---------- */
  var waText = encodeURIComponent(
    page === "courses" ? "Hi IND Academy, I'd like to know more about your courses." :
    C && !open ? "Hi IND Academy, please share the fee and intake date for the " + courseName + " program." :
    "Hi IND Academy, I have a question about the " + courseName + " course.");
  $$("[data-wa]").forEach(function (a) {
    if (isPlaceholder(S.whatsapp)) { (a.closest("[data-wa-wrap]") || a).hidden = true; return; }
    a.href = "https://wa.me/" + S.whatsapp + "?text=" + waText;
    a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", function () { track("Contact"); });
  });

  /* ---------- Header + sticky bar ---------- */
  var nav = $("#nav");
  var onScroll = function () { if (nav) nav.classList.toggle("solid", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var sticky = $("#sticky"), hero = $("#top");
  if (sticky) document.body.classList.add("has-sticky");
  if (sticky && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { sticky.classList.toggle("show", !e[0].isIntersecting); }).observe(hero);
  }

  var reduceMotion = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasIO = "IntersectionObserver" in window;
  // Run fn once when el scrolls into view.
  var onView = function (els, fn, opts) {
    if (!hasIO) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { fn(en.target); io.unobserve(en.target); } });
    }, opts || { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  };

  /* ---------- Doodles: hand-drawn strokes built from data-doodle ---------- */
  var NS = "http://www.w3.org/2000/svg";
  var DOODLES = {
    underline: { vb: "0 0 200 20", d: "M3 13 C 40 6, 80 16, 120 10 S 180 8, 197 12", stretch: true },
    double:    { vb: "0 0 200 22", d: "M3 9 C 60 3, 140 3, 197 8 M14 17 C 70 12, 130 13, 186 16", stretch: true },
    circle:    { vb: "0 0 200 80", d: "M112 7 C 60 2, 8 14, 6 40 C 4 66, 60 77, 110 74 C 166 71, 197 57, 194 35 C 191 13, 150 3, 90 10", stretch: true },
    arrow:     { vb: "0 0 120 80", d: "M8 12 C 44 2, 92 18, 100 62 M84 50 L100 65 L110 47" },
    arrowL:    { vb: "0 0 120 80", d: "M112 12 C 76 2, 28 18, 20 62 M36 50 L20 65 L10 47" },
    sparkle:   { vb: "0 0 40 40", d: "M20 3 L20 14 M20 26 L20 37 M3 20 L14 20 M26 20 L37 20 M8 8 L14 14 M26 26 L32 32 M32 8 L26 14 M14 26 L8 32" },
    star:      { vb: "0 0 40 40", d: "M20 4 L24.5 15 L36 16 L27 24 L30 36 L20 29.5 L10 36 L13 24 L4 16 L15.5 15 Z" },
    swirl:     { vb: "0 0 40 40", d: "M6 32 C 4 12, 34 6, 33 22 C 32 34, 14 32, 17 21 C 20 12, 33 14, 37 4" },
    zigzag:    { vb: "0 0 40 40", d: "M3 28 L10 14 L17 28 L24 14 L31 28 L38 14" },
    // Friendly sketches (floating decorations and icons)
    plane:     { vb: "0 0 40 40", d: "M4 19 L36 5 L27 34 L19 23 Z M19 23 L36 5 M19 23 L18 31 L23 28" },
    bulb:      { vb: "0 0 40 40", d: "M20 4 C 11 4, 7 12, 11 19 C 13 23, 15 25, 15 29 L25 29 C 25 25, 27 23, 29 19 C 33 12, 29 4, 20 4 M16 33 L24 33 M17.5 36.5 L22.5 36.5" },
    heart:     { vb: "0 0 40 40", d: "M20 34 C 8 26, 3 18, 7 11 C 10 6, 17 6, 20 12 C 23 6, 30 6, 33 11 C 37 18, 32 26, 20 34 Z" },
    chat:      { vb: "0 0 40 40", d: "M7 7 L33 7 C 35 7, 37 9, 37 11 L37 24 C 37 26, 35 28, 33 28 L17 28 L9 35 L10 28 L7 28 C 5 28, 3 26, 3 24 L3 11 C 3 9, 5 7, 7 7 M11 15 L29 15 M11 21 L23 21" },
    cap:       { vb: "0 0 40 40", d: "M3 15 L20 7 L37 15 L20 23 Z M10 18.5 L10 27 C 15 31, 25 31, 30 27 L30 18.5 M37 15 L37 25" },
    loop:      { vb: "0 0 40 40", d: "M3 27 C 10 27, 14 8, 21 10 C 28 12, 19 31, 13 25 C 8 20, 26 14, 37 20" },
    play:      { vb: "0 0 40 40", d: "M36 20 C 36 29, 29 36, 20 36 C 11 36, 4 29, 4 20 C 4 11, 11 4, 20 4 C 29 4, 36 11, 36 20 Z M16 13 L28 20 L16 27 Z" },
    tag:       { vb: "0 0 40 40", d: "M4 21 L19 6 L34 6 L34 21 L19 36 Z M26 11 C 28 11, 29 12, 29 14 C 29 16, 28 17, 26 17 C 24 17, 23 16, 23 14 C 23 12, 24 11, 26 11 Z" },
    shield:    { vb: "0 0 40 40", d: "M20 4 L34 9 L34 20 C 34 28, 28 34, 20 37 C 12 34, 6 28, 6 20 L6 9 Z M13 20 L18 25 L27 15" },
    pin:       { vb: "0 0 40 40", d: "M20 37 C 20 37, 8 24, 8 15 C 8 8, 13.5 4, 20 4 C 26.5 4, 32 8, 32 15 C 32 24, 20 37, 20 37 Z M20 11 C 22.5 11, 24 12.5, 24 15 C 24 17.5, 22.5 19, 20 19 C 17.5 19, 16 17.5, 16 15 C 16 12.5, 17.5 11, 20 11 Z" },
    lock:      { vb: "0 0 40 40", d: "M9 18 L31 18 L31 36 L9 36 Z M14 18 L14 12 C 14 4, 26 4, 26 12 L26 18 M20 25 L20 30" }
  };
  var mkDoodle = function (type, extra) {
    var t = DOODLES[type]; if (!t) return null;
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", t.vb);
    svg.setAttribute("preserveAspectRatio", t.stretch ? "none" : "xMidYMid meet");
    svg.setAttribute("class", "doodle doodle-" + type + (extra ? " " + extra : ""));
    svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", t.d); p.setAttribute("pathLength", "1");
    svg.appendChild(p);
    return svg;
  };
  // Highlight words/arrows marked in the HTML: <span data-doodle="underline">word</span>
  // Word highlights (underline, circle…) keep redrawing every few seconds.
  $$("[data-doodle]").forEach(function (el) {
    var word = !el.classList.contains("dz");
    if (word) el.classList.add("dd");
    var d = mkDoodle(el.getAttribute("data-doodle"), word ? "loop" : ""); if (d) el.appendChild(d);
  });
  /* ---------- Tool logos: each course page shows only its own tools ---------- */
  var DVI = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/", SIC = "https://cdn.simpleicons.org/";
  var dvi = function (n) { return DVI + n + "/" + n + "-original.svg"; };
  var TOOLS = {
    meta:          { n: "Meta Ads", s: SIC + "meta" },
    instagram:     { n: "Instagram", s: SIC + "instagram" },
    facebook:      { n: "Facebook", s: dvi("facebook") },
    youtube:       { n: "YouTube", s: SIC + "youtube" },
    googleads:     { n: "Google Ads", s: SIC + "googleads" },
    google:        { n: "Google", s: dvi("google") },
    linkedin:      { n: "LinkedIn", s: dvi("linkedin") },
    analytics:     { n: "Google Analytics", s: SIC + "googleanalytics" },
    searchconsole: { n: "Search Console", s: SIC + "googlesearchconsole" },
    chatgpt:       { n: "ChatGPT", s: "https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/openai.svg" },
    claude:        { n: "Claude", s: SIC + "claude" },
    python:        { n: "Python", s: dvi("python") },
    java:          { n: "Java", s: dvi("java") },
    csharp:        { n: "C#", s: dvi("csharp") },
    aspnet:        { n: "ASP.NET", s: dvi("dotnetcore") },
    sql:           { n: "SQL", s: dvi("microsoftsqlserver") },
    react:         { n: "React", s: dvi("react") },
    html:          { n: "HTML", s: dvi("html5") },
    css:           { n: "CSS", s: dvi("css3") },
    js:            { n: "JavaScript", s: dvi("javascript") },
    vscode:        { n: "VS Code", s: dvi("vscode") },
    git:           { n: "Git", s: dvi("git") },
    github:        { n: "GitHub", s: dvi("github") },
    premiere:      { n: "Adobe Premiere Pro", s: dvi("premierepro") },
    higgsfield:    { n: "Higgsfield", w: "Higgsfield" },
    flow:          { n: "Google Flow", w: "Google Flow" },
    elevenlabs:    { n: "ElevenLabs", s: SIC + "elevenlabs" },
    gemini:        { n: "Gemini", s: SIC + "googlegemini" },
    perplexity:    { n: "Perplexity", s: SIC + "perplexity" },
    canva:         { n: "Canva", s: "https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/canva.svg" },
    copilot:       { n: "GitHub Copilot", s: SIC + "githubcopilot" },
    cursor:        { n: "Cursor", s: SIC + "cursor" },
    node:          { n: "Node.js", s: dvi("nodejs") },
    express:       { n: "Express", s: DVI + "express/express-original.svg" },
    mongodb:       { n: "MongoDB", s: dvi("mongodb") },
    fastapi:       { n: "FastAPI", s: dvi("fastapi") },
    docker:        { n: "Docker", s: dvi("docker") },
    linux:         { n: "Linux", s: dvi("linux") },
    ghactions:     { n: "GitHub Actions", s: dvi("githubactions") },
    langgraph:     { n: "LangGraph", w: "LangGraph" },
    // AI video generation (no public logo files: clean name tiles)
    veo:           { n: "Google Veo", w: "Google Veo" },
    runway:        { n: "Runway", w: "Runway" },
    kling:         { n: "Kling AI", w: "Kling AI" },
    sora:          { n: "Sora", w: "Sora" },
    pika:          { n: "Pika", w: "Pika" },
    luma:          { n: "Luma Dream Machine", w: "Luma" },
    hailuo:        { n: "Hailuo AI", w: "Hailuo" },
    heygen:        { n: "HeyGen", w: "HeyGen" },
    midjourney:    { n: "Midjourney", w: "Midjourney" },
    capcut:        { n: "CapCut", w: "CapCut" }
  };
  var COURSE_TOOLS = {
    // AI tools near the front so they show in the hero and on the home cards (v22)
    "digital-marketing":    ["meta", "instagram", "chatgpt", "googleads", "claude", "facebook", "youtube", "analytics", "linkedin", "google", "searchconsole", "gemini", "perplexity", "canva", "higgsfield"],
    "software-development": ["python", "react", "chatgpt", "claude", "docker", "fastapi", "js", "sql", "html", "css", "github", "ghactions", "vscode", "git", "linux", "copilot", "cursor", "gemini", "langgraph"],
    // (wide name tiles from the 5th on, so in the hero they sit under the mock screen instead of the clipped right edge;
    // the home card shows the first 6)
    "video-editing":        ["premiere", "youtube", "instagram", "elevenlabs", "higgsfield", "flow", "chatgpt", "claude", "veo", "runway", "kling", "sora", "pika", "luma", "hailuo", "heygen", "midjourney", "capcut"]
  };
  var WORD_STYLED = { higgsfield: 1, flow: 1 };
  var plainWord = function (k) { return !!(TOOLS[k] && TOOLS[k].w && !WORD_STYLED[k]); };
  var toolByName = {};
  Object.keys(TOOLS).forEach(function (k) { toolByName[TOOLS[k].n.toLowerCase()] = k; });
  // A logo tile. Brands without a public logo file get a clean name tile; a logo that
  // fails to load falls back to its name, so a tile is never empty.
  var toolEl = function (key, cls) {
    var t = TOOLS[key]; if (!t) return null;
    var el = document.createElement("span");
    el.className = "tool tool-" + key + (cls ? " " + cls : "");
    el.title = t.n;
    var word = function (txt) { el.classList.add("word"); el.innerHTML = ""; var b = document.createElement("b"); b.textContent = txt; el.appendChild(b); };
    if (t.s) {
      var img = new Image(); img.alt = ""; img.decoding = "async"; img.src = t.s;
      img.onerror = function () { word(t.n); };
      el.appendChild(img);
    } else word(t.w);
    return el;
  };
  var toolKey = document.body.getAttribute("data-tools") || courseKey;
  var myTools = COURSE_TOOLS[toolKey] || null;
  var floatVars = function (el, i) {
    el.style.setProperty("--fd", (6.5 + (i % 4) * 1.3) + "s");
    el.style.setProperty("--fr", (i % 2 ? -7 : 6) + "deg");
    el.style.animationDelay = (-i * 1.1) + "s";
  };

  // 1) Hero: the course's tools orbit the mock screen.
  var artEl = $(".hero.split .art");
  if (S.heroOrbit && myTools && artEl) {   // off: calmer premium hero (user, 2026-12-17)
    var artWrap = document.createElement("div"); artWrap.className = "art-wrap";
    artEl.parentNode.insertBefore(artWrap, artEl); artWrap.appendChild(artEl);
    var ORBIT = [[72, -3], [101, 16], [102, 58], [93, 101], [58, 103], [22, 101], [-2, 60], [101, 86]];
    myTools.slice(0, ORBIT.length).forEach(function (k, i) {
      var t = toolEl(k, "orbit-t"); if (!t) return;
      t.style.setProperty("--x", ORBIT[i][0]); t.style.setProperty("--y", ORBIT[i][1]);
      floatVars(t, i); artWrap.appendChild(t);
      setTimeout(function () { t.classList.add("on"); }, 500 + i * 120);
    });
  }

  // 2) Endless strip of tool logos: under a course hero, or wherever [data-all-tools] sits (home).
  var fillMarquee = function (mq, keys) {
    var tmTrack = document.createElement("div"); tmTrack.className = "tm-track";
    var tmList = []; while (tmList.length < 14) tmList = tmList.concat(keys);
    tmList.concat(tmList).forEach(function (k) {
      var chip = document.createElement("span"); chip.className = "tm-chip";
      if (!TOOLS[k]) return;
      if (!plainWord(k)) { var t = toolEl(k); if (!t) return; chip.appendChild(t); }
      chip.appendChild(document.createTextNode(TOOLS[k].n));
      tmTrack.appendChild(chip);
    });
    tmTrack.style.setProperty("--tm", (tmList.length * 3.2) + "s");
    mq.appendChild(tmTrack);
  };
  var heroSec = $(".hero.split");
  if (S.heroToolStrip && myTools && heroSec) {   // off: tools are listed once, in the Tools section
    var mq = document.createElement("div"); mq.className = "tool-marquee"; mq.setAttribute("aria-hidden", "true");
    fillMarquee(mq, myTools); heroSec.insertAdjacentElement("afterend", mq);
  }
  $$("[data-all-tools]").forEach(function (box) {
    // interleave the three courses so the strip mixes marketing, code and video tools
    var all = [], seen = {}, lists = Object.keys(COURSE_TOOLS).map(function (k) { return COURSE_TOOLS[k]; });
    for (var r = 0; r < 20; r++) lists.forEach(function (l) { var k = l[r]; if (k && !seen[k]) { seen[k] = 1; all.push(k); } });
    fillMarquee(box, all);
  });
  // Home hero: a few logos floating around the photo.
  $$("[data-float-tools]").forEach(function (box) {
    box.getAttribute("data-float-tools").split(",").forEach(function (k, i) {
      var t = toolEl(k.trim()); if (!t) return;
      floatVars(t, i); box.appendChild(t);
    });
  });

  // 3) "Tools" section: put the logo next to each tool name.
  $$(".tools li").forEach(function (li) {
    var k = toolByName[li.textContent.trim().toLowerCase()];
    if (plainWord(k)) return;
    var t = k && toolEl(k); if (!t) return;
    li.classList.add("has-logo"); li.insertBefore(t, li.firstChild);
  });

  // 4) Home course cards: a floating cluster of that course's tool logos.
  var CARD = [[22, 32, 1], [48, 24, 1.15], [76, 33, 1], [86, 70, .85], [60, 70, 1.1], [34, 72, 1], [12, 70, .8]];
  // Video Editing has two wide name tiles, so they get a row of their own.
  var CARD_FOR = { "video-editing": [[17, 32, 1], [40, 24, 1.1], [63, 32, 1], [85, 26, .9], [30, 72, .85], [70, 72, .85]] };
  $$("[data-card-tools]").forEach(function (box) {
    var key = box.getAttribute("data-card-tools"), spots = CARD_FOR[key] || CARD;
    (COURSE_TOOLS[key] || []).slice(0, Math.min(spots.length, 5)).forEach(function (k, i) {
      var t = toolEl(k, "card-t"); if (!t) return;
      t.style.setProperty("--x", spots[i][0]); t.style.setProperty("--y", spots[i][1]); t.style.setProperty("--k", spots[i][2]);
      floatVars(t, i); box.appendChild(t);
    });
  });

  // Floating decorations in the side margins of each section (wide screens only):
  // tool logos on course pages, hand-drawn sketches elsewhere.
  var SKETCH = ["plane", "bulb", "heart", "chat", "cap", "loop", "play", "star", "swirl", "sparkle"];
  var SPOTS = [["left:var(--sk-x)", "top:16%"], ["right:var(--sk-x)", "bottom:14%"], ["right:var(--sk-x)", "top:12%"], ["left:var(--sk-x)", "bottom:18%"]];
  var sk = 0, clean = document.body.hasAttribute("data-clean");
  if (!clean) $$("main > .sec").forEach(function (sec, i) {
    for (var j = 0; j < 2; j++) {
      var spot = SPOTS[(i * 2 + j) % SPOTS.length];
      var d = myTools ? toolEl(myTools[sk % myTools.length], "drift") : mkDoodle(SKETCH[sk % SKETCH.length], "sketch");
      if (!d) continue;
      d.setAttribute("style", spot[0] + ";" + spot[1] + ";--fd:" + (8 + (sk % 4) * 1.6) + "s;--fr:" + (sk % 2 ? -10 : 9) + "deg;--dd-delay:" + (.2 + j * .35) + "s");
      sec.appendChild(d); sk++;
    }
  });
  // A small hand-drawn mark after each section heading, rotating through shapes.
  var decos = ["sparkle", "star", "swirl", "zigzag"];
  if (!clean) $$(".sec-head h2, .why-head h2, .faq-head h2, .final-h").forEach(function (h, i) {
    if (h.querySelector(".doodle")) return;
    var d = mkDoodle(decos[i % decos.length], "doodle-deco"); if (d) h.appendChild(d);
  });
  // Measure each stroke so the "drawing" animation covers exactly one full line, and keep the
  // on-screen line thickness the same whether a doodle is stretched (underline) or shrunk (icon).
  var fitDoodle = function (svg) {
    var p = svg.querySelector("path"); if (!p) return;
    if (!svg.style.getPropertyValue("--len")) svg.style.setProperty("--len", (p.getTotalLength() + 1).toFixed(1));
    var m = svg.getScreenCTM && svg.getScreenCTM(); if (!m || !m.a || !m.d) return;
    var px = parseFloat(getComputedStyle(svg).strokeWidth) || 3;
    p.style.strokeWidth = (px / Math.sqrt(Math.abs(m.a * m.d))).toFixed(2);
  };
  var fitAll = function () { $$(".doodle").forEach(fitDoodle); };
  fitAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  var fitT; window.addEventListener("resize", function () { clearTimeout(fitT); fitT = setTimeout(fitAll, 150); });
  onView($$(".doodle"), function (d) { d.classList.add("drawn"); }, { threshold: .5 });
  onView($$(".hand-note"), function (n) { n.classList.add("in"); }, { threshold: .5 });

  /* ---------- Fade-in on scroll (siblings appear one after another) ---------- */
  var reveals = $$("[data-reveal]");
  reveals.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.hasAttribute("data-reveal"); });
    var idx = sibs.indexOf(el);
    if (idx > 0) el.style.transitionDelay = Math.min(idx, 6) * 90 + "ms";
  });
  onView(reveals, function (el) {
    el.classList.add("in");
    // Clear the stagger delay afterwards so hover effects stay instant.
    if (el.style.transitionDelay) setTimeout(function () { el.style.transitionDelay = ""; }, 1400);
  });

  /* ---------- Charts grow when they come into view ---------- */
  $$(".bars").forEach(function (b) { $$("i", b).forEach(function (bar, n) { bar.style.setProperty("--n", n); }); });
  onView($$(".bars"), function (b) { b.classList.add("grown"); }, { threshold: .3 });

  /* ---------- Scroll progress bar + gentle parallax ---------- */
  var bar = document.createElement("div"); bar.className = "scroll-bar"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var homeMedia = $(".hero.home .hero-media"), heroArt = $(".hero.split .art-wrap") || $(".hero.split .art"), ticking = false;
  var frame = function () {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", max > 0 ? Math.min(1, y / max) : 0);
    if (!reduceMotion && y < innerHeight * 1.3) {
      /* parallax now lives on the icons only (see v3 MOTION below) */
    }
    ticking = false;
  };
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener("resize", frame); frame();

  /* ---------- Curriculum tabs (auto-play, pausable) ---------- */
  var tabWrap = $(".tabs"), tabs = $$(".tab"), panels = $$(".panel");
  if (tabWrap && tabs.length) {
    var cur = 0, timer = null, paused = false;
    var show = function (i) {
      cur = i;
      tabs.forEach(function (t, j) { t.classList.toggle("on", j === i); t.setAttribute("aria-selected", j === i); });
      panels.forEach(function (p, j) { p.classList.toggle("on", j === i); });
      var b = $(".bar", tabs[i]); if (b) { b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; }
    };
    var schedule = function () { clearInterval(timer); if (!paused) timer = setInterval(function () { show((cur + 1) % tabs.length); }, 7000); };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); schedule(); if (tabWrap.scrollWidth > tabWrap.clientWidth) t.scrollIntoView({ block: "nearest", inline: "start", behavior: "smooth" }); });
    });
    var pb = $("#pause");
    if (pb) pb.addEventListener("click", function () {
      paused = !paused; tabWrap.classList.toggle("paused", paused);
      pb.textContent = paused ? "Resume auto-play" : "Pause auto-play"; schedule();
    });
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { paused = true; tabWrap.classList.add("paused"); if (pb) pb.hidden = true; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) schedule(); else clearInterval(timer); }, { threshold: .3 }).observe($("#curriculum"));
    }
  }

  /* ---------- FAQ: one open at a time ---------- */
  $$(".faq details").forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) $$(".faq details").forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* ---------- Testimonials (only real ones from config) ---------- */
  var tList = (S.testimonials || []).filter(function (t) { return t && t.youtubeId; });
  var tSec = $("#testimonials"), track_ = $("#tTrack");
  if (tSec && track_ && tList.length) {
    tSec.hidden = false;
    tList.forEach(function (t) {
      var card = document.createElement("div");
      card.className = "t-card";
      card.innerHTML = '<div class="player" role="button" tabindex="0" aria-label="Play testimonial from ' + esc(t.name) + '"><div class="thumb"></div>' +
        '<span class="play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 5 3.5z"/></svg></span></div>' +
        "<p>" + esc(t.name) + (t.detail ? "<span>" + esc(t.detail) + "</span>" : "") + "</p>";
      $(".thumb", card).style.backgroundImage = thumbCss(t.youtubeId);
      mountPlayer($(".player", card), t.youtubeId, "Testimonial: " + t.name);
      track_.appendChild(card);
    });
    var cards = $$(".t-card", track_);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("on", e.intersectionRatio > .6); }); }, { root: track_, threshold: [0, .6, 1] });
    cards.forEach(function (c) { io.observe(c); });
    var step = function (dir) { track_.scrollBy({ left: dir * (cards[0].offsetWidth + 18), behavior: "smooth" }); };
    $(".car-btn.prev", tSec).addEventListener("click", function () { step(-1); });
    $(".car-btn.next", tSec).addEventListener("click", function () { step(1); });
  }

  /* ---------- Student projects (only real ones from config) ---------- */
  var pList = (S.projects || []).filter(function (p) { return p && p.image; });
  var pSec = $("#projects"), pGrid = $("#pGrid");
  if (pSec && pGrid && pList.length) {
    pSec.hidden = false;
    if (S.projectsAreExamples) {
      $("h2", pSec).textContent = "Course Project Examples";
      $("#projectsNote").textContent = "Examples of the kind of work you'll create during the course.";
    }
    pList.forEach(function (p) {
      var el = document.createElement("figure");
      el.className = "proj";
      el.innerHTML = '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy"><div>' +
        (p.label ? "<small>" + esc(p.label) + "</small>" : "") + "<b>" + esc(p.title) + "</b>" + (p.description ? "<span>" + esc(p.description) + "</span>" : "") + "</div>";
      pGrid.appendChild(el);
    });
  }

  /* ---------- About gallery (only real photos from config) ---------- */
  var gList = (S.aboutPhotos || []).filter(function (g) { return g && g.image; });
  var gal = $("#gallery");
  if (gal && gList.length) {
    gal.hidden = false;
    gList.forEach(function (g) {
      gal.insertAdjacentHTML("beforeend", '<figure><img src="' + esc(g.image) + '" alt="' + esc(g.caption || "IND Academy") + '" loading="lazy">' +
        (g.caption ? "<figcaption>" + esc(g.caption) + "</figcaption>" : "") + "</figure>");
    });
  }

  /* ---------- Mentors (only real people from config) ---------- */
  var team = (BASE.team || []).filter(function (m) { return m && m.name && m.photo; });
  var teamSec = $("#mentors"), teamGrid = $("#teamGrid");
  if (teamSec && teamGrid && team.length) {
    teamSec.hidden = false;
    team.forEach(function (m) {
      var li = m.linkedin && !isPlaceholder(m.linkedin) ? ' <a href="' + esc(m.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' : "";
      teamGrid.insertAdjacentHTML("beforeend", '<article class="mentor"><div class="mentor-photo"><img src="' + esc(m.photo) + '" alt="' + esc(m.name) + '" loading="lazy"></div>' +
        '<div class="mentor-body"><h3><span>' + esc(m.name) + "</span>" + li + "</h3>" + (m.role ? '<p class="mentor-role">' + esc(m.role) + "</p>" : "") +
        (m.bio ? '<p class="mentor-bio">' + esc(m.bio) + "</p>" : "") +
        ((m.worked || []).length ? '<div class="mentor-worked">' + m.worked.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("") + "</div>" : "") + "</div></article>");
    });
  }

  /* ---------- Request a Callback (popup + inline form) → Google Sheet, else WhatsApp ---------- */
  var cbModal = $("#cbModal"), cbLast = null;
  var cbOpen = function (course) {
    if (!cbModal) return;
    cbLast = document.activeElement;
    var f = $("form", cbModal);
    if (f) {
      f.reset(); var done = $(".cb-done", f); if (done) done.hidden = true;
      $$("label.bad", f).forEach(function (l) { l.classList.remove("bad"); });
      $$("em", f).forEach(function (m) { m.textContent = ""; });
      if (course && f.elements.course) f.elements.course.value = course;
    }
    cbModal.hidden = false; document.body.classList.add("modal-open");
    setTimeout(function () { var i = $("input", cbModal); if (i) i.focus(); }, 60);
  };
  var cbClose = function () { if (!cbModal || cbModal.hidden) return; cbModal.hidden = true; document.body.classList.remove("modal-open"); if (cbLast) cbLast.focus(); };
  $$("[data-callback-open]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); cbOpen(b.getAttribute("data-callback-open")); }); });
  $$("[data-cb-close]").forEach(function (b) { b.addEventListener("click", cbClose); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cbClose(); });
  var cbRules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
    mobile: function (v) { return /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")) ? "" : "Enter a valid 10-digit mobile number."; }
  };
  $$("form[data-callback]").forEach(function (f) {
    var chk = function (input) {
      var rule = cbRules[input.name]; if (!rule) return true;
      var msg = rule(input.value), label = input.closest("label");
      label.classList.toggle("bad", !!msg); $("em", label).textContent = msg; return !msg;
    };
    $$("input", f).forEach(function (i) { i.addEventListener("blur", function () { if (i.value) chk(i); }); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!$$("input", f).map(chk).every(Boolean)) { var bad = $("label.bad input", f); if (bad) bad.focus(); return; }
      var d = { type: "callback", name: f.elements.name.value.trim(), mobile: f.elements.mobile.value.replace(/\D/g, "").slice(-10),
        email: "", course: f.elements.course ? f.elements.course.value : "", page: location.href, time: new Date().toISOString() };
      track("Lead", { content_name: d.course || "Callback" });
      var hook = BASE.leadWebhook && !isPlaceholder(BASE.leadWebhook) ? BASE.leadWebhook : "";
      if (hook) { try { fetch(hook, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify(d) }); } catch (x) {} }
      else if (!isPlaceholder(BASE.whatsapp)) {
        // No Google Sheet connected yet: send the request to the team on WhatsApp instead.
        window.open("https://wa.me/" + BASE.whatsapp + "?text=" + encodeURIComponent("Hi IND Academy, please call me back.\nName: " + d.name + "\nMobile: " + d.mobile + "\nProgram: " + d.course), "_blank", "noopener");
      }
      var done = $(".cb-done", f); if (done) done.hidden = false;
    });
  });

  /* ---------- Registration form → Razorpay ---------- */
  var modal = $("#reg"), form = $("#regForm"), lastFocus = null;
  var openModal = function () {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false; document.body.classList.add("modal-open");
    setTimeout(function () { var f = $("input", modal); if (f) f.focus(); }, 50);
  };
  var closeModal = function () {
    if (!modal) return;
    modal.hidden = true; document.body.classList.remove("modal-open");
    if (lastFocus) lastFocus.focus();
  };
  // No payment link yet → Register opens WhatsApp with a ready registration message.
  var regWa = !canPay && !isPlaceholder(S.whatsapp) ? "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(
    "Hi IND Academy, I want to register for the " + courseName + " program" + (S.batchStart ? " (founding intake, " + dm(S.batchStart) + ")" : "") + ".") : "";
  $$("[data-book]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      if (regWa) { track("Contact", { content_name: courseName + " registration" }); window.open(regWa, "_blank", "noopener"); return; }
      openModal();
    });
  });
  $$("[data-close]").forEach(function (b) { b.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal && !modal.hidden) closeModal(); });

  if (form) {
    var rules = {
      name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your full name."; },
      mobile: function (v) { return /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")) ? "" : "Enter a valid 10-digit Indian mobile number."; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address."; }
    };
    var check = function (input) {
      var msg = rules[input.name](input.value);
      var label = input.closest("label");
      label.classList.toggle("bad", !!msg); $("em", label).textContent = msg;
      return !msg;
    };
    $$("input", form).forEach(function (i) { i.addEventListener("blur", function () { if (i.value) check(i); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = $$("input", form).map(check).every(Boolean);
      if (!ok) { var bad = $("label.bad input", form); if (bad) bad.focus(); return; }
      var err = $("#regErr");
      if (isPlaceholder(S.razorpayLink)) { err.textContent = "Online payment isn't set up yet. Please message us on WhatsApp to register."; err.hidden = false; return; }
      var data = {
        name: form.elements["name"].value.trim(),
        mobile: form.elements["mobile"].value.replace(/\D/g, "").slice(-10),
        email: form.elements["email"].value.trim(),
        page: location.href, time: new Date().toISOString()
      };
      try { sessionStorage.setItem("ind_reg", JSON.stringify(data)); } catch (x) {}
      track("InitiateCheckout", { value: S.registrationFee, currency: "INR", content_name: courseName + " seat registration" });
      if (S.leadWebhook && !isPlaceholder(S.leadWebhook)) {
        try { fetch(S.leadWebhook, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify(data) }); } catch (x) {}
      }
      $("button[type=submit]", form).textContent = "Opening secure payment…";
      setTimeout(function () { location.href = S.razorpayLink; }, 250);
    });
  }

  /* ---------- Thank-you page ---------- */
  if (page === "thanks") {
    track("Purchase", { value: S.registrationFee, currency: "INR", content_name: courseName + " seat registration" });
    var group = isPlaceholder(S.whatsappGroup) ? "" : S.whatsappGroup;
    $$("[data-group]").forEach(function (a) { if (group) a.href = group; else a.hidden = true; });
    var sec = $("#redirectIn");
    if (group && sec) {
      var left = 10;
      var t = setInterval(function () { left--; sec.textContent = left; if (left <= 0) { clearInterval(t); location.href = group; } }, 1000);
    } else if (sec) sec.parentNode.hidden = true;
  }

  /* ---------- Footer: phone, map and social links ---------- */
  $$("[data-tel]").forEach(function (a) { a.href = "tel:" + String(S.phone || "").replace(/[^\d+]/g, ""); });
  $$("[data-map]").forEach(function (a) { a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(S.address || S.city || ""); });
  // Embedded map (home "Visit us" section), loaded only when it is about to scroll into view.
  var mapFrame = $("[data-mapframe]");
  if (mapFrame && (S.address || S.city)) {
    onView([mapFrame], function (f) {
      f.src = "https://maps.google.com/maps?q=" + encodeURIComponent(S.address || S.city) + "&z=16&output=embed";
    }, { rootMargin: "400px 0px" });
  }
  $$("[data-social]").forEach(function (a) {
    var url = (S.social || {})[a.getAttribute("data-social")];
    var on = !!(url && !isPlaceholder(url));
    if (on) a.href = url;
    a.hidden = !on;
    var row = a.closest("[data-social-row]"); if (row) row.hidden = !on;
  });

  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Batch countdown (real batch dates from config; hides itself once the batch starts) ---------- */
  var MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  var batchTime = function (cfg) {
    var m = String(cfg.batchStart || "").trim().match(/^([a-z]+)\s+(\d{1,2})$/i);
    var mi = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1;
    if (mi < 0 || !cfg.year) return 0;
    return Date.UTC(cfg.year, mi, +m[2], 4, 30); // classes start 10:00 AM IST (UTC+5:30)
  };
  var cds = $$("[data-countdown]").map(function (el) { return { el: el, t: batchTime(el.hasAttribute("data-cd-base") ? BASE : S), full: el.getAttribute("data-countdown") === "full" }; })
    .filter(function (c) { return c.t; });
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var tick = function () {
    var now = Date.now();
    cds.forEach(function (c) {
      var left = Math.floor((c.t - now) / 1000), wrap = c.el.closest("[data-cd-wrap]") || c.el;
      if (left <= 0) { wrap.hidden = true; return; }
      wrap.hidden = false;
      var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), mn = Math.floor(left % 3600 / 60), sc = left % 60;
      if (c.full) {
        c.el.innerHTML = [[d, "Days"], [h, "Hrs"], [mn, "Min"], [sc, "Sec"]].map(function (p) { return '<span class="cd-u"><b>' + pad(p[0]) + "</b><small>" + p[1] + "</small></span>"; }).join("");
      } else c.el.textContent = d > 0 ? d + "d " + h + "h " + mn + "m" : h + "h " + mn + "m " + sc + "s";
    });
  };
  if (cds.length) { tick(); setInterval(tick, 1000); }

  /* ---------- Program finder: 3 taps → a recommended program ---------- */
  var finder = $("[data-finder]");
  if (finder) {
    var PROG = {
      dm: { key: "", name: "AI Growth Marketing", url: "digital-marketing.html", open: ["student", "fresher", "pro"] },
      sd: { key: "software-development", name: "Full Stack AI Engineer", url: "software-development.html", open: ["student", "fresher", "pro"] },
      ve: { key: "video-editing", name: "Motion Systems Designer", url: "video-editing.html", open: ["student", "fresher", "pro"] }
    };
    var WHY = {
      dm: { job: "Companies of every size need people who can run Meta and Google Ads, SEO and social media. You'll run real campaigns from week one.",
            freelance: "Local businesses pay for ads and social media help. You'll learn to run campaigns and show results with AI tools.",
            grow: "Learn to bring customers to your own business with Meta Ads, Google Ads, SEO and Instagram, and use AI to do it faster." },
      sd: { job: "Learn Python, React and SQL, add AI agents and RAG, deploy real projects, and use AI coding tools the way developers do at work.",
            freelance: "Build websites and AI-powered apps for clients with Python, React and AI tools, and a GitHub portfolio to show your work.",
            grow: "Learn to build the websites and tools your business or idea needs, with AI to help you code faster." },
      ve: { job: "Every brand and creator needs editors. Learn Premiere Pro and AI video tools, and build a reel that gets you hired.",
            freelance: "Creators and brands pay for Reels, Shorts and YouTube edits. You'll learn fast, AI-assisted editing and build a portfolio.",
            grow: "Edit your own Reels, Shorts and YouTube videos like a pro, with AI tools that save hours." }
    };
    var ans = {}, qs = $$(".fq", finder), res = $(".fq-result", finder), bar = $(".finder-bar i", finder);
    var show = function (i) {
      qs.forEach(function (q, n) { q.hidden = n !== i; });
      res.hidden = i < qs.length;
      bar.style.width = Math.round(i / qs.length * 100) + "%";
    };
    qs.forEach(function (q, i) {
      $$("button", q).forEach(function (b) {
        b.addEventListener("click", function () {
          ans[q.getAttribute("data-q")] = b.getAttribute("data-a");
          if (i + 1 < qs.length) { show(i + 1); var nb = $("button", qs[i + 1]); if (nb) nb.focus(); return; }
          var p = PROG[ans.interest], cfg = p.key && BASE.courses ? BASE.courses[p.key] || {} : BASE;
          var why = WHY[ans.interest][ans.goal];
          if (p.open.indexOf(ans.stage) < 0) why += " This program is planned for students, freshers and job switchers, so talk to us first and we'll tell you honestly if it fits you.";
          $("[data-fr-name]", res).textContent = p.name;
          $("[data-fr-why]", res).textContent = why;
          $("[data-fr-batch]", res).textContent = cfg.batchStart ? dm(cfg.batchStart) : "Applications open: January";
          var frDur = $("[data-fr-dur]", res); if (frDur) frDur.textContent = cfg.courseDuration || BASE.courseDuration || "";
          var frFee = $("[data-fr-fee]", res); if (frFee) frFee.textContent = cfg.courseFee ? inr(cfg.courseFee) : "Ask us";   // v18: no fee on the page
          $("[data-fr-link]", res).href = p.url;
          $("[data-fr-cb]", res).setAttribute("data-course", p.name);
          show(qs.length);
          track("ViewContent", { content_name: "Finder: " + p.name });
        });
      });
    });
    $("[data-fr-cb]", res).addEventListener("click", function (e) { cbOpen(e.currentTarget.getAttribute("data-course")); });
    $("[data-fr-again]", res).addEventListener("click", function () { ans = {}; show(0); });
    show(0);
  }

  /* ---------- v3 MOTION: doodles that draw + loop, floating icons, icon-only parallax ---------- */
  (function () {
    // one shared gradient for doodle strokes (blue to green, and a light pair for navy sections)
    document.body.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="ddGrad" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#1d5bd8"/><stop offset="1" stop-color="#0ea56b"/></linearGradient>' +
      '<linearGradient id="ddGradL" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8fb6ff"/><stop offset="1" stop-color="#5ee9b5"/></linearGradient></defs></svg>');
    var DARK = ".inaction,.final-in,.cb-band,.finder,.p-right,.on-navy";
    var put = function (host, type, cls, style) {
      var d = mkDoodle(type, cls); if (!d) return null;
      if (host.closest(DARK)) d.classList.add("on-dark");
      if (style) d.setAttribute("style", style);
      host.appendChild(d); return d;
    };

    // 1) Highlighted words get a hand-drawn underline that keeps redrawing (v13: the Netlify look is back;
    // the centred .hx hero keeps its single underline and no burst/plane).
    $$("h1 .hl, h2 .hl").forEach(function (hl, i) {
      hl.classList.add("dd");
      put(hl, hl.closest(".hx") || i % 3 !== 2 ? "underline" : "double", "loop");
    });
    var h1hl = $(".hero:not(.hx) h1 .hl");
    if (h1hl) put(h1hl, "sparkle", "dz dz-burst");
    var hero0 = $(".hero:not(.hx)");
    if (hero0) put(hero0, "plane", "dz dz-float dz-hero-plane wide-only");

    // 3) Sketches in the margins beside centred section headings.
    var SIDE = { programs: ["cap", "sparkle"], roles: ["plane", "star"], why: ["bulb", "heart"], inaction: ["chat", "sparkle"],
      campus: ["pin", "swirl"], how: ["loop", "star"], about: ["heart", "chat"], mentors: ["bulb", "star"] };
    var CYCLE = [["bulb", "sparkle"], ["cap", "star"], ["chat", "swirl"], ["plane", "heart"], ["tag", "loop"], ["shield", "sparkle"]];
    $$(".sec-head.center").forEach(function (head, i) {
      var sec = head.closest("section"), pair = (sec && SIDE[sec.id]) || CYCLE[i % CYCLE.length];
      head.classList.add("has-dz");
      put(head, pair[0], "dz dz-float dz-side dz-l wide-only");
      put(head, pair[1], "dz dz-float dz-side dz-r wide-only");
    });

    // 4) Program finder: an arrow from the intro to the quiz card.
    var fi = $(".finder-intro");
    if (fi) put(fi, "arrow", "dz dz-arrow wide-only");
    // 5) Final call to action: a few light sketches floating in the corners.
    $$(".final-in").forEach(function (f) {
      put(f, "star", "dz dz-float dz-c1");
      put(f, "swirl", "dz dz-float dz-c2 wide-only");
      put(f, "sparkle", "dz dz-float dz-c3");
    });

    // Draw each doodle when it scrolls into view (loops are CSS).
    onView($$(".doodle"), function (d) { d.classList.add("dd-on"); }, { threshold: .2 });

    // 3a) Live-class card: the class clips and the class photo play in turn.
    $$(".hc-show").forEach(function (box) {
      var items = $$("video, img", box); if (!items.length) return;
      var i = 0, timer;
      var still = items.filter(function (el) { return el.tagName === "IMG"; })[0];
      if (reduceMotion) { items.forEach(function (el) { el.classList.toggle("on", el === (still || items[0])); }); return; }
      var next = function () { i = (i + 1) % items.length; show(i); };
      var show = function (n) {
        clearTimeout(timer);
        items.forEach(function (el, k) { el.classList.toggle("on", k === n); if (k !== n && el.tagName === "VIDEO") el.pause(); });
        var el = items[n];
        if (el.tagName === "VIDEO") {
          el.preload = "auto";
          try { el.currentTime = 0; } catch (e) {}
          var p = el.play(); if (p && p.catch) p.catch(function () { timer = setTimeout(next, 6000); });
        } else timer = setTimeout(next, (+el.getAttribute("data-hold") || 6) * 1000);
        var nx = items[(n + 1) % items.length];
        if (nx.tagName === "VIDEO" && nx.preload === "none") nx.preload = "metadata";
      };
      items.forEach(function (el) { if (el.tagName === "VIDEO") { el.loop = false; el.addEventListener("ended", next); } });
      show(0);
    });

    // 3a2) Gallery videos: load and play only while on screen (saves mobile data); pause when scrolled away.
    var inv = $$("video[data-inview]");
    if (inv.length && !reduceMotion && hasIO) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { threshold: .25 });
      inv.forEach(function (v) { vio.observe(v); });
    }

    // 3a3) Second phone number (config: phone2) next to the main one in the contact spots.
    var phone2 = String((BASE || S).phone2 || "").trim();
    var tel2 = phone2 ? "tel:" + phone2.replace(/[^\d+]/g, "") : "";
    if (phone2) {
      $$('.foot-contact [data-v="phone"], .cp-list [data-v="phone"], .cb-alt [data-v="phone"], .ci [data-v="phone"], .callbar p [data-v="phone"]').forEach(function (el) {
        var after = el.closest("a[data-tel]") || el, a = document.createElement("a");
        a.href = tel2; a.className = "tel2"; a.textContent = phone2;
        after.insertAdjacentElement("afterend", a);
        after.insertAdjacentText("afterend", " / ");
      });
    }

    // 3a4) Limited-time offer (config: offer). One fixed deadline for everyone: a ticking bar at the top,
    // offer prices where fees show, and everything goes back to normal by itself when the deadline passes.
    (function () {
      var OF = (BASE || S).offer || {}, pct = +OF.percent || 0, end = OF.endsAt ? Date.parse(OF.endsAt) : NaN;
      if (!(pct > 0 && pct < 100) || !(end > Date.now())) return;
      // User (2026-12-08): the offer is ONLY for AI Growth Marketing. Pages of the other courses
      // (their course page, register.html?c=…, thank-you.html?c=…) get no bar and no saving row.
      if (S !== BASE) return;
      var onDM = !!$("#fee .p-right") || /digital-marketing/.test(location.pathname);
      var root = document.documentElement, undo = [];
      // User (2026-12-07): the 10% is taken off the BALANCE (fee − ₹999 registration), e.g. 10% of ₹14,000 = ₹1,400.
      var regFee = +(BASE || S).registrationFee || 0;
      var cut = function (fee) { return regFee + Math.round((fee - regFee) * (100 - pct) / 100); };
      var baseFee = +(BASE || S).courseFee || 0, label = OF.endsLabel || "the deadline";
      var swapHTML = function (el, html) { var old = el.innerHTML; el.innerHTML = html; undo.push(function () { el.innerHTML = old; }); };
      var add = function (el) { el.classList.add("of-x"); return el; };
      root.classList.add("offer-on");

      // 1) Top bar with a live countdown
      var ann = $(".announce");
      if (ann && baseFee) {
        // v15b: Register always goes to the Digital Marketing registration landing page (pay ₹999 there by Razorpay)
        var onReg = !!$("#book"), go = onReg ? "#book" : "register.html";
        var bar = add(document.createElement("div"));
        bar.className += " wrap of-bar";
        bar.innerHTML = '<span class="of-tag">' + pct + '% off</span>' +
          '<span class="of-long"><b>AI Growth Marketing:</b> register by <b>' + label + '</b> and pay in full to <b>save ' + inr(baseFee - cut(baseFee)) + '</b> · ends in</span>' +
          '<span class="of-short">Digital Mktg</span>' +
          '<span class="of-cd" role="timer" aria-label="Offer ends in"><b data-of="d">00</b><i>d</i><b data-of="h">00</b><i>h</i><b data-of="m">00</b><i>m</i><b data-of="s">00</b><i>s</i></span>' +
          '<a class="of-go" href="' + go + '"' + (onReg ? "" : ' target="_blank" rel="noopener"') + '>Register <span aria-hidden="true">→</span></a>';
        ann.appendChild(bar);
      }

      // 2) Prices stay at the course fee (₹14,999) everywhere; the offer is shown as a saving, not a new price.
      // 3) Course page fee box: an offer row under the fee, and when it ends
      var fee = +S.courseFee || 0, box = $("#fee .p-right");
      if (box && fee) {
        var tot = $(".pay .tot", box);
        if (tot) {
          var tr = add(document.createElement("tr"));
          tr.className += " of-row";
          tr.innerHTML = "<td>" + pct + "% off when you pay in full by " + label + "</td><td>save " + inr(fee - cut(fee)) + "</td>";
          tot.parentNode.insertBefore(tr, tot.nextSibling);
        }
        var facts = $(".pfacts", box);
        if (facts) { var li = add(document.createElement("li")); li.innerHTML = "<span>" + pct + "% offer ends</span><b>" + label + ", 11:59 PM</b>"; facts.insertBefore(li, facts.firstChild); }
      }
      $$("#fee .sec-head .sub").forEach(function (el) { swapHTML(el, "One clear fee, no hidden charges. " + pct + "% off when you register by " + label + " and pay in full. No discount on EMI."); });

      // 4) Tick every second; at the deadline put everything back
      var cells = {}; $$("[data-of]").forEach(function (b) { cells[b.getAttribute("data-of")] = b; });
      var pad = function (n) { return (n < 10 ? "0" : "") + n; }, iv;
      var tick = function () {
        var left = Math.floor((end - Date.now()) / 1000);
        if (left <= 0) {
          clearInterval(iv); root.classList.remove("offer-on");
          $$(".of-x").forEach(function (el) { el.parentNode && el.parentNode.removeChild(el); });
          undo.forEach(function (f) { f(); }); return;
        }
        if (cells.d) cells.d.textContent = pad(Math.floor(left / 86400));
        if (cells.h) cells.h.textContent = pad(Math.floor(left % 86400 / 3600));
        if (cells.m) cells.m.textContent = pad(Math.floor(left % 3600 / 60));
        if (cells.s) cells.s.textContent = pad(left % 60);
      };
      tick(); iv = setInterval(tick, 1000);
    })();

    // 3a5) Launch price (config: regularFee). The course fee is the launch price for the current batch only;
    // the next batch pays regularFee. Shown until the batch starts, then hidden by itself.
    (function () {
      var MON = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
      var live = function (c) {
        var fee = +(c && c.courseFee) || 0, reg = +(c && c.regularFee) || 0, m = String(c && c.batchStart || "").toLowerCase().match(/([a-z]+)\s+(\d+)/);
        if (!(fee && reg > fee) || !m || MON.indexOf(m[1]) < 0) return null;
        var starts = new Date(+(c.year || (BASE || S).year), MON.indexOf(m[1]), +m[2]);
        return starts > new Date() ? { fee: fee, reg: reg, batch: c.batchStart } : null;
      };
      var note = function (L) { return '<span class="lp-tag">Launch offer</span> Only for the ' + L.batch + " batch. " + inr(L.reg) + " from the next batch."; };
      // home page program cards
      $$("[data-cfee]").forEach(function (el) {
        var L = live(courseCfg(el.getAttribute("data-cfee"))); if (!L) return;
        el.innerHTML = '<b class="lp-new">' + inr(L.fee) + '</b> <s class="lp-old">' + inr(L.reg) + "</s>";
        var meta = el.closest(".pmeta");
        if (meta) { var p = document.createElement("p"); p.className = "lp-note"; p.innerHTML = note(L); meta.parentNode.insertBefore(p, meta.nextSibling); }
      });
      // course page: hero fee fact + fee box
      var L = live(S); if (!L) return;
      $$('.facts [data-v="fee"]').forEach(function (el) { el.innerHTML = inr(L.fee) + ' <s class="lp-old">' + inr(L.reg) + "</s>"; var t = el.nextElementSibling; if (t) t.textContent = "Launch fee, this batch only"; });
      $$('#fee .p-amt[data-v="fee"]').forEach(function (el) {
        el.innerHTML = inr(L.fee) + ' <s class="lp-old">' + inr(L.reg) + "</s>";
        var p = document.createElement("p"); p.className = "lp-note on-dark"; p.innerHTML = note(L); el.parentNode.insertBefore(p, el.nextSibling);
      });
    })();

    // 3b) Real seats left (config: seatsLeft). Shown only when the number is filled in.
    var seatsLeft = Math.floor(+((BASE || S).seatsLeft) || 0);
    if (seatsLeft > 0) {
      var word = seatsLeft === 1 ? "seat" : "seats";
      var isBase = S === BASE || S.batchStart === (BASE || S).batchStart;
      // the seat count belongs to the Digital Marketing batch: never print it on another course's page
      if (isBase) $$("[data-seats-line]").forEach(function (el) {
        el.innerHTML = "Only <b>" + seatsLeft + "</b> " + word + " left for " + ((BASE || S).batchStart ? dm((BASE || S).batchStart) : "the founding intake");
      });
      $$('.announce [data-base-v="seats"]' + (isBase ? ', [data-v="seats"]' : "")).forEach(function (el) {
        el.textContent = seatsLeft;
        var t = el.nextSibling; if (t && t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/seats?/, word + " left");
      });
    }

    // 3c) Program cards: a thumbnail made of that course's tool icons (two neat rows).
    var ROW1 = [[17, 38, 1.12], [39, 34, 1], [61, 38, 1], [83, 34, 1]], ROW2 = [[50, 74, .92], [21, 74, .92], [79, 74, .92]];
    $$("[data-thumb-tools]").forEach(function (box) {
      var spots = ROW1.concat(ROW2);
      box.getAttribute("data-thumb-tools").split(",").slice(0, spots.length).forEach(function (k, n) {
        var t = toolEl(k.trim(), "card-t pt-t"); if (!t) return;
        t.style.setProperty("--x", spots[n][0]); t.style.setProperty("--y", spots[n][1]); t.style.setProperty("--k", spots[n][2]);
        floatVars(t, n); box.appendChild(t);
      });
    });

    // 4) Phones + tablets: a menu button that opens every nav link in a sheet under the header.
    (function () {
      var nav = $(".nav"), navIn = $(".nav-in"), links = $(".nav .links"); if (!navIn || !links) return;
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "nav-burger";
      btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "mnav"); btn.setAttribute("aria-label", "Open menu");
      btn.innerHTML = "<span></span><span></span><span></span>";
      navIn.appendChild(btn);
      var html = "", pop = $(".menu-pop", links), ph = $(".nav-phone");
      if (pop) html += '<p class="mnav-h">Programs</p><div class="mnav-progs">' + pop.innerHTML + "</div>";
      var as = $$(".links > a", nav);
      if (as.length) html += '<p class="mnav-h">Explore</p><div class="mnav-links">' + as.map(function (a) {
        var x = document.createElement("a"); x.href = a.getAttribute("href"); x.textContent = a.textContent.trim(); return x.outerHTML;
      }).join("") + "</div>";
      html += '<div class="mnav-cta"><button class="btn btn-gold lg" type="button" data-mnav-cb>Talk to a Counsellor</button>';
      if (ph && ph.getAttribute("href") && ph.getAttribute("href") !== "#") {
        var c = document.createElement("a"); c.className = "btn btn-line lg"; c.href = ph.getAttribute("href"); c.textContent = "Call " + ph.textContent.trim();
        html += c.outerHTML;
      }
      if (phone2) {
        var c2 = document.createElement("a"); c2.className = "btn btn-line lg"; c2.href = tel2; c2.textContent = "Call " + phone2;
        html += c2.outerHTML;
      }
      html += "</div>";
      var sheet = document.createElement("div");
      sheet.className = "mnav"; sheet.id = "mnav"; sheet.hidden = true;
      sheet.innerHTML = '<div class="mnav-in" role="navigation" aria-label="Menu">' + html + "</div>";
      document.body.appendChild(sheet);
      var open = function (on) {
        if (on) sheet.style.top = Math.max(0, (nav || navIn).getBoundingClientRect().bottom) + "px";
        sheet.hidden = !on;
        btn.setAttribute("aria-expanded", on ? "true" : "false");
        btn.setAttribute("aria-label", on ? "Close menu" : "Open menu");
        document.documentElement.classList.toggle("mnav-open", on);
      };
      btn.addEventListener("click", function () { open(sheet.hidden); });
      sheet.addEventListener("click", function (e) {
        if (e.target.closest("[data-mnav-cb]")) { open(false); var o = $("[data-callback-open]"); if (o) o.click(); return; }
        if (e.target.closest("a") || e.target === sheet) open(false);
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) { open(false); btn.focus(); } });
      window.addEventListener("resize", function () { if (innerWidth > 900 && !sheet.hidden) open(false); });
      window.addEventListener("scroll", function () { if (!sheet.hidden) open(false); }, { passive: true });
    })();

    // 5) v6 hero: cards and app icons follow the mouse and spread out on scroll, each at its own depth.
    (function () {
      var hx = $(".hx"); if (!hx || reduceMotion) return;
      var DEPTH = [1.35, .9, 1.55, 1.05, 1.45, .85, 1.25];
      $$(".hx-tools .tool", hx).forEach(function (t, i) { t.setAttribute("data-depth", DEPTH[i % DEPTH.length]); });
      var L = $$("[data-depth]", hx).map(function (el) { return { el: el, d: +el.getAttribute("data-depth") || 1, side: 0 }; });
      var mx = 0, my = 0, cx = 0, cy = 0, lastSp = -1, running = false;
      var measure = function () {
        var h = hx.getBoundingClientRect(), mid = h.left + h.width / 2;
        L.forEach(function (l) { var r = l.el.getBoundingClientRect(); l.side = (r.left + r.width / 2) < mid ? -1 : 1; });
      };
      var step = function () {
        cx += (mx - cx) * .07; cy += (my - cy) * .07;
        var r = hx.getBoundingClientRect(), sp = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
        var wide = innerWidth > 1000, k = wide ? 1 : .35;
        L.forEach(function (l) {
          if (!l.el.offsetParent) return;
          var x = (-cx * 30 + l.side * sp * 70 * k) * l.d, y = (-cy * 22 - sp * 110 * k) * l.d;
          l.el.style.setProperty("--hx", x.toFixed(1) + "px");
          l.el.style.setProperty("--hy", y.toFixed(1) + "px");
        });
        var settled = Math.abs(mx - cx) < .0015 && Math.abs(my - cy) < .0015 && sp === lastSp;
        lastSp = sp;
        if (settled) running = false; else requestAnimationFrame(step);
      };
      var kick = function () { if (!running) { running = true; requestAnimationFrame(step); } };
      if (window.matchMedia && matchMedia("(pointer:fine)").matches) {
        hx.addEventListener("pointermove", function (e) {
          var r = hx.getBoundingClientRect();
          mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; kick();
        });
        hx.addEventListener("pointerleave", function () { mx = my = 0; kick(); });
      }
      window.addEventListener("scroll", kick, { passive: true });
      window.addEventListener("resize", function () { measure(); kick(); });
      measure(); kick();
    })();

    // 5b) v11 hero life: lines from the logo to each card draw in, flow, wiggle and follow the parallax;
    // a pulse runs down each line and the card "pings" when it arrives. Plus a cursor glow and a headline intro.
    (function () {
      var hx = $(".hx"); if (!hx) return;
      var svg = $(".hx-rays", hx), logo = $(".hx-logo", hx), NS = "http://www.w3.org/2000/svg";
      // cursor glow over the dotted background
      var glow = document.createElement("div"); glow.className = "hx-glow"; glow.setAttribute("aria-hidden", "true");
      var dots = $(".hx-dots", hx); if (dots) dots.parentNode.insertBefore(glow, dots.nextSibling); else hx.insertBefore(glow, hx.firstChild);
      hx.addEventListener("pointermove", function (e) {
        var r = hx.getBoundingClientRect();
        glow.style.setProperty("--gx", (e.clientX - r.left).toFixed(0) + "px"); glow.style.setProperty("--gy", (e.clientY - r.top).toFixed(0) + "px");
      });
      // every card and app icon bobs on its own rhythm
      $$(".hx-card", hx).forEach(function (c, i) { c.style.setProperty("--bd", (6 + (i % 3) * 1.4) + "s"); c.style.setProperty("--bdl", (-i * 1.7) + "s"); });
      $$(".hx-tools .tool", hx).forEach(function (t, i) { t.style.setProperty("--bd", (4.6 + (i % 4) * .8) + "s"); t.style.setProperty("--bdl", (-i * .9) + "s"); });
      // headline words rise in one by one; the rest of the hero follows
      if (!reduceMotion) {
        var h1 = $("h1", hx), n = 0;
        var split = function (node) {
          Array.prototype.slice.call(node.childNodes).forEach(function (c) {
            if (c.nodeType === 3) {
              if (!c.nodeValue.trim()) return;
              var frag = document.createDocumentFragment();
              c.nodeValue.split(/(\s+)/).forEach(function (p) {
                if (!p) return;
                if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
                var s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", n++); s.textContent = p; frag.appendChild(s);
              });
              node.replaceChild(frag, c);
            } else if (c.nodeType === 1 && c.tagName !== "BR" && !(c.classList && c.classList.contains("doodle")) && c.namespaceURI !== NS) split(c);
          });
        };
        if (h1) split(h1);
        $$(".hx-in > *", hx).forEach(function (el, i) { if (el !== h1) { el.classList.add("hx-intro"); el.style.setProperty("--i", i); } });
      }
      if (!svg || !logo) return;
      var cards = $$(".hc-c1, .hc-c2, .hc-c3, .hc-c4, .hc-video, .hc-ads", hx);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.innerHTML = "";
      var mk = function (tag, cls, g) { var e = document.createElementNS(NS, tag); e.setAttribute("class", cls); g.appendChild(e); return e; };
      var L = cards.map(function (card, i) {
        var g = document.createElementNS(NS, "g"); svg.appendChild(g);
        var l = { card: card, p: mk("path", "hx-ln", g), node: mk("circle", "hx-node", g), dot: mk("circle", "hx-pulse", g), ph: (i * .37) % 1, t0: i * 150, last: 0 };
        l.node.setAttribute("r", "4.5"); l.dot.setAttribute("r", "4");
        return l;
      });
      var q = function (a, c, b, t) { var u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
      var f = function (v) { return v.toFixed(1); };
      var t0 = performance.now(), visible = true, raf = 0;
      var frame = function (now) {
        var H = svg.getBoundingClientRect(); if (!H.width) return;
        svg.setAttribute("viewBox", "0 0 " + Math.round(H.width) + " " + Math.round(H.height));
        var lr = logo.getBoundingClientRect(), S0 = [lr.left + lr.width / 2 - H.left, lr.top + lr.height / 2 - H.top];
        var el = reduceMotion ? 1e9 : now - t0;
        L.forEach(function (l, i) {
          if (!l.card.offsetParent) { l.p.setAttribute("d", ""); l.dot.style.opacity = 0; l.node.classList.remove("on"); return; }
          var r = l.card.getBoundingClientRect(), left = r.left + r.width / 2 < S0[0] + H.left;
          var E = [(left ? r.right : r.left) - H.left, Math.max(r.top + 18, Math.min(S0[1] + H.top, r.bottom - 18)) - H.top];
          var C = [E[0] + (S0[0] - E[0]) * .12, S0[1]];
          if (!reduceMotion) { C[0] += Math.cos(el / 1150 + i) * 12; C[1] += Math.sin(el / 900 + i * 1.7) * 16; }
          var d = Math.max(0, Math.min(1, (el - 350 - l.t0) / 950)), e = 1 - Math.pow(1 - d, 3);
          var c1 = [S0[0] + (C[0] - S0[0]) * e, S0[1] + (C[1] - S0[1]) * e], P = q(S0, C, E, e);
          l.p.setAttribute("d", "M" + f(S0[0]) + " " + f(S0[1]) + " Q" + f(c1[0]) + " " + f(c1[1]) + " " + f(P[0]) + " " + f(P[1]));
          l.node.setAttribute("cx", f(E[0])); l.node.setAttribute("cy", f(E[1]));
          l.node.classList.toggle("on", d >= 1);
          if (d < 1 || reduceMotion) { l.dot.style.opacity = 0; return; }
          var cyc = ((el - 1300 - l.t0) / 2800 + l.ph) % 1, k = cyc / .72;
          if (k <= 1) {
            var D = q(S0, C, E, k);
            l.dot.setAttribute("cx", f(D[0])); l.dot.setAttribute("cy", f(D[1]));
            l.dot.style.opacity = Math.min(1, k * 6).toFixed(2);
          } else {
            l.dot.style.opacity = 0;
            if (l.last <= 1) { l.card.classList.add("ping"); setTimeout(function () { l.card.classList.remove("ping"); }, 90); }
          }
          l.last = k;
        });
      };
      var shown = function () { return getComputedStyle(svg).display !== "none"; };
      var loop = function (now) { raf = 0; frame(now); if (visible && !reduceMotion && shown()) raf = requestAnimationFrame(loop); };
      var start = function () { if (!raf && shown()) raf = requestAnimationFrame(loop); };
      if (hasIO) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(hx);
      window.addEventListener("resize", start);
      start();
    })();

    // 7) Program cards tilt toward the mouse and the icons in the thumbnail shift at different depths.
    if (!reduceMotion && window.matchMedia && matchMedia("(pointer:fine)").matches) {
      var TD = [.6, -.9, 1.2, -.5, .8, -1.1, .4];
      $$(".program").forEach(function (card) {
        var icons = $$(".pt-icons .card-t", card);
        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          card.classList.add("tilt");
          card.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg"); card.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
          icons.forEach(function (t, i) { t.style.setProperty("--tx", (x * 22 * TD[i % 7]).toFixed(1) + "px"); t.style.setProperty("--ty", (y * 16 * TD[i % 7]).toFixed(1) + "px"); });
        });
        card.addEventListener("pointerleave", function () {
          card.classList.remove("tilt"); card.style.removeProperty("--rx"); card.style.removeProperty("--ry");
          icons.forEach(function (t) { t.style.removeProperty("--tx"); t.style.removeProperty("--ty"); });
        });
      });
    }

    // 8) Items in the same row reveal one after another; the delay is dropped once shown so hovers stay instant.
    if (!reduceMotion) $$("[data-reveal]").forEach(function (el) {
      var sib = Array.prototype.filter.call(el.parentNode ? el.parentNode.children : [], function (c) { return c.hasAttribute("data-reveal"); });
      if (sib.length < 2) return;
      el.style.setProperty("--rd", Math.min(sib.indexOf(el), 6) * 90 + "ms");
      el.addEventListener("transitionend", function done(e) { if (e.propertyName === "opacity") { el.style.setProperty("--rd", "0ms"); el.removeEventListener("transitionend", done); } });
    });

    // 6) Icons only: scroll parallax (each icon drifts at its own depth) + a small tilt with scroll speed.
    if (reduceMotion) return;
    var PX = [];
    var addPx = function (el, d, max, tilt) {
      el.classList.add("px");
      PX.push({ el: el, ref: el.parentNode, d: d, m: max, t: tilt * (PX.length % 2 ? -1 : 1), y: 0, r: 0, first: true });
    };
    var DEP = [.14, -.09, .18, -.06, .11, -.15, .08];
    $$(".hero-tools .tool").forEach(function (el, i) { addPx(el, DEP[i % 7] * 1.3, 64, 1); });
    $$(".orbit-t").forEach(function (el, i) { addPx(el, DEP[i % 7], 36, 1); });
    $$(".card-t:not(.pt-t)").forEach(function (el, i) { addPx(el, DEP[(i + 2) % 7] * .6, 20, .8); });
    $$(".pi, .promises svg, .role-col h3 .mi").forEach(function (el, i) { addPx(el, i % 2 ? .05 : -.05, 10, .5); });
    if (!PX.length) return;
    var lastY = window.scrollY, vel = 0, running = false;
    var step = function () {
      var vh = innerHeight, y = window.scrollY, moving = false, k = innerWidth < 700 ? .3 : 1; // phones: smaller drift so icons never cover text
      vel += ((y - lastY) - vel) * .25; lastY = y;
      var tilt = Math.max(-10, Math.min(10, vel * .4));
      var rects = PX.map(function (p) { return p.ref._pxOff ? null : p.ref.getBoundingClientRect(); });
      PX.forEach(function (p, i) {
        var rc = rects[i]; if (!rc) return;
        var ty = Math.max(-p.m * k, Math.min(p.m * k, (rc.top + rc.height / 2 - vh / 2) * p.d)), tr = tilt * p.t;
        if (p.first) { p.y = ty; p.first = false; } else { p.y += (ty - p.y) * .12; }
        p.r += (tr - p.r) * .14;
        if (Math.abs(ty - p.y) > .15 || Math.abs(tr - p.r) > .05) moving = true;
        p.el.style.setProperty("--py", p.y.toFixed(2) + "px");
        p.el.style.setProperty("--pr", p.r.toFixed(2) + "deg");
      });
      if (moving || Math.abs(vel) > .05) requestAnimationFrame(step); else running = false;
    };
    var kick = function () { if (!running) { running = true; requestAnimationFrame(step); } };
    if (hasIO) {
      // only icons near the screen are measured each frame
      var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._pxOff = !e.isIntersecting; }); kick(); }, { rootMargin: "120px 0px" });
      PX.forEach(function (p) { pio.observe(p.ref); });
    }
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    kick();
  })();

  /* ---------- v15 TALK TO A COUNSELLOR: every counselling button opens a chooser with WhatsApp (opens the chat
     with a ready message), Call (opens the phone's dial pad) and, since v18 (user, 2026-12-08: "keep both options"),
     a Request-a-Callback form (name + mobile → Google Sheet, type "callback"). The same form is on the page too. ---------- */
  (function () {
    var C = BASE || S, wa = String(C.whatsapp || "").replace(/\D/g, ""), tels = [C.phone, C.phone2].filter(function (p) { return p && String(p).trim(); });
    var telHref = function (p) { return "tel:" + String(p).replace(/[^\d+]/g, ""); };
    var waHref = function (course) {
      var t = course ? "Hi IND Academy, I'm interested in the " + course + " program. Can you tell me more about the next intake, fees and timings?"
                     : "Hi IND Academy, I'd like free counselling to choose the right program for me.";
      return "https://wa.me/" + wa + "?text=" + encodeURIComponent(t);
    };
    // the Call / WhatsApp options already on the page (where the old callback form was)
    $$("[data-ct]").forEach(function (a) {
      var k = a.getAttribute("data-ct");
      if (k === "wa") { if (wa) a.href = waHref(a.getAttribute("data-course") || ""); else a.hidden = true; }
      else { var p = tels[k === "tel2" ? 1 : 0]; if (p) { a.href = telHref(p); var n = $("[data-ct-num]", a); if (n) n.textContent = p; } else a.hidden = true; }
    });
    var I_WA = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.8-.1 1.4z"/></svg>';
    var I_CALL = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
    var I_CB = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2h8v8"/><path d="m22 2-7 7"/><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3"/></svg>';
    var m = document.createElement("div");
    m.className = "modal ct-modal"; m.id = "ctModal"; m.hidden = true;
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "ctTitle");
    m.innerHTML = '<div class="modal-bg" data-ct-close></div><div class="modal-box ct-box">' +
      '<button class="modal-x" type="button" data-ct-close aria-label="Close">×</button>' +
      '<h3 id="ctTitle">Talk to a Counsellor</h3><p class="ct-sub" data-ct-sub></p>' +
      (wa ? '<a class="cbc-opt cbc-wa" data-ct-wa target="_blank" rel="noopener" href="#"><span class="cbc-ic">' + I_WA + '</span><span><b>Chat on WhatsApp</b><small>Opens WhatsApp with a ready message</small></span><i aria-hidden="true">→</i></a>' : "") +
      tels.map(function (p) { return '<a class="cbc-opt cbc-call" href="' + telHref(p) + '"><span class="cbc-ic">' + I_CALL + '</span><span><b>Call ' + p + '</b><small>Opens your phone\'s dial pad</small></span><i aria-hidden="true">→</i></a>'; }).join("") +
      '<button class="cbc-opt cbc-cb" type="button" data-ct-cb aria-expanded="false"><span class="cbc-ic">' + I_CB + '</span><span><b>Request a callback</b><small>Leave your number and we\'ll call you</small></span><i aria-hidden="true">→</i></button>' +
      '<form class="cb-form plain cbx" data-cbx novalidate hidden>' +
        '<label><span>Full name</span><input name="name" autocomplete="name" required><em></em></label>' +
        '<label><span>Mobile number</span><input name="mobile" type="tel" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile" required><em></em></label>' +
        '<input type="hidden" name="course" value="">' +
        '<button class="btn btn-gold" type="submit">Request a Callback</button>' +
        '<div class="cb-done" hidden><b>Thank you!</b><p>Our team will call you soon.</p></div>' +
      '</form>' +
      '<p class="cbc-note">Free counselling in Telugu or English.</p></div>';
    document.body.appendChild(m);
    var last = null;
    var close = function () { m.hidden = true; document.documentElement.classList.remove("ct-open"); if (last && last.focus) last.focus(); };
    var openCt = function (course, from, notYet) {
      last = from;
      var w = $("[data-ct-wa]", m);
      if (w) w.href = notYet ? "https://wa.me/" + wa + "?text=" + encodeURIComponent("Hi IND Academy, I'd like to join the waitlist for the " + course + " program (January intake).") : waHref(course);
      $("#ctTitle", m).textContent = notYet ? "Join the Waitlist" : "Talk to a Counsellor";
      $("[data-ct-sub]", m).innerHTML = notYet
        ? "Applications for " + course + " are open for the January intake. Call or WhatsApp us on <b>" + (tels[0] || "") + "</b>, or request a callback, and we'll hold your place."
        : course ? "Questions about " + course + "? Reach us directly, whichever is easier for you."
                 : "Not sure which program fits you? Reach us directly, whichever is easier for you.";
      // the callback form starts closed and empty each time; it carries the course of the button that opened it
      var cf = $("[data-cbx]", m), cb = $("[data-ct-cb]", m);
      if (cf) { cf.reset(); cf.hidden = true; cf.elements.course.value = course || ""; var dn = $(".cb-done", cf); if (dn) dn.hidden = true;
        $$("label.bad", cf).forEach(function (l) { l.classList.remove("bad"); $("em", l).textContent = ""; }); }
      if (cb) { cb.hidden = false; cb.setAttribute("aria-expanded", "false"); }
      m.hidden = false; document.documentElement.classList.add("ct-open");
      var f = $(".cbc-opt", m); if (f) f.focus();
    };
    // capture phase: runs before main.js's old callback pop-up, so that pop-up never opens
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-callback-open],[data-fr-cb],[data-notyet]");
      if (!b) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var ny = b.getAttribute("data-notyet");
      openCt(ny || b.getAttribute("data-callback-open") || b.getAttribute("data-course") || "", b, !!ny);
      if (b.hasAttribute("data-cb-form")) { var cbo = $("[data-ct-cb]", m); if (cbo) cbo.click(); }   // "Request a Callback" buttons
    }, true);
    m.addEventListener("click", function (e) {
      if (e.target.closest("[data-ct-close]")) close();
      else if (e.target.closest("[data-ct-cb]")) {
        var cf = $("[data-cbx]", m), cb = e.target.closest("[data-ct-cb]");
        cf.hidden = false; cb.hidden = true; cb.setAttribute("aria-expanded", "true");
        cf.elements.name.focus();
      }
      else if (e.target.closest("a.cbc-opt")) setTimeout(close, 300);
    });

    // Request-a-Callback forms (the one in the chooser above and the one in each page's #callback section)
    var cbxRules = {
      name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
      mobile: function (v) { return /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")) ? "" : "Enter a valid 10-digit mobile number."; }
    };
    $$("form[data-cbx]").forEach(function (f) {
      var chk = function (input) {
        var rule = cbxRules[input.name]; if (!rule) return true;
        var msg = rule(input.value), label = input.closest("label");
        label.classList.toggle("bad", !!msg); $("em", label).textContent = msg; return !msg;
      };
      $$("input:not([type=hidden])", f).forEach(function (i) { i.addEventListener("blur", function () { if (i.value) chk(i); }); });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!$$("input:not([type=hidden])", f).map(chk).every(Boolean)) { var bad = $("label.bad input", f); if (bad) bad.focus(); return; }
        var course = f.elements.course ? f.elements.course.value : "";
        if (course === "Help me choose") course = "";
        var d = { type: "callback", name: f.elements.name.value.trim(), mobile: f.elements.mobile.value.replace(/\D/g, "").slice(-10),
          email: "", course: course, source: "callback-form", page: location.href, time: new Date().toISOString() };
        track("Lead", { content_name: (course || "Help me choose") + " callback" });
        var hook = C.leadWebhook && !/YOUR_|PASTE|CHANGE|example/i.test(C.leadWebhook) ? C.leadWebhook : "";
        if (hook) {
          try { fetch(hook, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }); } catch (x) {}
        } else if (wa) {
          // no Google Sheet connected: send the request to the team on WhatsApp instead
          window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent("Hi IND Academy, please call me back.\nName: " + d.name + "\nMobile: " + d.mobile + (course ? "\nProgram: " + course : "")), "_blank", "noopener");
        }
        var done = $(".cb-done", f); if (done) { done.hidden = false; done.setAttribute("tabindex", "-1"); done.focus(); }
      });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !m.hidden) close(); });
  })();

})();
