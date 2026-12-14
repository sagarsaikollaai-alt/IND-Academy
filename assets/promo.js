/* IND Academy course films (v2, 2026-12-08): a 15 s looping "SaaS launch film" per course, in the light style of the
   user's references (white stage, soft blue glow, floating UI cards, a clicking cursor, 3D-tilted windows, toasts,
   big kinetic type). Built from DOM + CSS transforms inside the 16:9 video box (.player#video / #video-soon), so the
   text stays sharp at any size. Music and sound effects are synthesised in the browser (Web Audio) and start only
   when the visitor taps "Sound on". No video or audio files to host.
   Every frame is a pure function of time t (seek(t)). Clock: 128 BPM, 4/4, 8 bars = 15 s, loops.
   Course comes from <body data-course> or ?c=…; default AI Growth Marketing. Facts = what the course pages say.
   Old dark canvas version: .preview/promo/promo-v1-dark.js */
(function () {
  "use strict";
  var box = document.querySelector(".player#video, .player#video-soon");
  if (!box) return;
  var m = location.search.match(/[?&]c=([\w-]+)/);
  var key = document.body.getAttribute("data-course") || (m ? m[1] : "") || "digital-marketing";

  var COURSES = {
    "digital-marketing": {
      pre: "AI", name: "Growth Marketing", dur: "12 weeks", scene: "dm", open: true,
      learn: ["Meta Ads & Google Ads", "Digital Marketing Foundations", "AI & Performance Marketing"],
      win: "Ads Manager · New campaign", act: "Publish", toast: "Campaign published",
      prompt: "Write 3 ad headlines for my campaign",
      ai: ["ChatGPT & Claude", "AI creatives", "AI reports"],
      folio: ["Practice campaign", "Ad creatives", "Reports"]
    },
    "software-development": {
      pre: "Product", name: "Deployment Engineer", dur: "6 months", scene: "sd", open: false,
      learn: ["Python · Java · MERN", "Build & deploy full stack", "Git & GitHub"],
      win: "app.py", act: "Run", toast: "All tests passed",
      prompt: "Explain this error and fix it",
      ai: ["Coding with AI", "ChatGPT", "Claude"],
      folio: ["Practical projects", "GitHub portfolio", "Resume"]
    },
    "video-editing": {
      pre: "Motion", name: "Systems Designer", dur: "8 weeks", scene: "ve", open: false,
      learn: ["Adobe Premiere Pro", "Colour, audio & titles", "Reels, Shorts & YouTube"],
      win: "Premiere Pro · Reel edit", act: "Export", toast: "Reel exported · 9:16",
      prompt: "Add captions and cut the silences",
      ai: ["AI video generation", "AI captions", "AI voiceovers"],
      folio: ["Reels", "YouTube edits", "Showreel"]
    }
  };
  var C = COURSES[key] || COURSES["digital-marketing"];
  var CTA = C.open ? "Apply now" : "Join the waitlist";

  /* ---------- timeline (seconds). Picture and sound both read from here. ---------- */
  var BPM = 128, BEAT = 60 / BPM, BAR = 4 * BEAT, DUR = 8 * BAR;            // 0.46875 / 1.875 / 15
  var T = {
    hookOut: BAR - BEAT / 2,                                                   // 1.64
    learn: BAR, cards: [BAR, BAR + BEAT, BAR + 2 * BEAT], learnOut: 2 * BAR - .3,
    scene: 2 * BAR, act: [2 * BAR + BEAT, 2 * BAR + 2 * BEAT, 2 * BAR + 3 * BEAT], type: [2 * BAR + .3, 3 * BAR - .2],
    click: 3 * BAR, toast: 3 * BAR + .1, result: 3 * BAR + BEAT, sceneOut: 4 * BAR - .3,
    ai: 4 * BAR, aiType: [4 * BAR + .1, 4 * BAR + BEAT], chips: [4 * BAR + BEAT, 4 * BAR + 2 * BEAT, 4 * BAR + 2.5 * BEAT],
    spark: 4 * BAR + 2.75 * BEAT, aiOut: 4 * BAR + 3 * BEAT - .08, silence: 4 * BAR + 3 * BEAT - .06,
    hero: 5 * BAR, tiles: [5 * BAR + BEAT, 5 * BAR + 1.5 * BEAT, 5 * BAR + 2 * BEAT], heroOut: 6 * BAR - .3,
    sup: 6 * BAR, checks: [6 * BAR + BEAT, 6 * BAR + 2 * BEAT, 6 * BAR + 3 * BEAT, 7 * BAR - .02], supOut: 7 * BAR - .3,
    end: 7 * BAR, cta: 7 * BAR + BEAT, ctaClick: 7 * BAR + 2 * BEAT, seam: DUR - BEAT
  };

  /* ---------- maths ---------- */
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var P = function (t, a, d) { return cl((t - a) / d); };
  var eo = function (x) { return 1 - Math.pow(1 - x, 3); };
  var eo5 = function (x) { return 1 - Math.pow(1 - x, 5); };
  var ei = function (x) { return x * x * x; };
  var eio = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var lerp = function (a, b, x) { return a + (b - a) * x; };
  var spring = function (t, z, f) {
    if (t <= 0) return 0; var w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
  };
  // entrance (spring) and exit (ease-in) as one 0..1..0 envelope
  var life = function (t, a, b, dout) { return { i: t < a ? 0 : spring(t - a, .62, 1.9), o: ei(P(t, b, dout || .3)) }; };

  /* ---------- stage ---------- */
  var W = 1280, H = 720;
  var FONT = '"Satoshi",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var MONO = 'ui-monospace,SFMono-Regular,Consolas,"Cascadia Mono",monospace';
  var LOGO = '<svg viewBox="34 59 516 324" aria-hidden="true"><defs><clipPath id="pm-m"><circle cx="195" cy="221" r="156"/><circle cx="389" cy="221" r="157"/></clipPath></defs><g fill="#1d5bd8"><circle cx="195" cy="221" r="156"/><circle cx="389" cy="221" r="157"/></g><path clip-path="url(#pm-m)" d="M293.6 92.7 L419.6 188.2 A51 51 0 0 1 358 269.5 L235.5 176.6 A56.25 56.25 0 0 0 167.6 266.3 L283.7 354.3" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10.5 14.2 12.7 12 19 9.8 12.7 3.5 10.5 9.8 8.3z" fill="currentColor"/><path d="M19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z" fill="currentColor"/></svg>';
  var CURSOR = '<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M3 2l20 14.5-9.3 1.6 5.4 10.4-4 2-5.3-10.4L3 26.7z" fill="#0b1530" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.id = "video-promo";                       // main.js / player.js look for #video; this box is ours now
  box.className = "player promo";
  box.removeAttribute("tabindex");
  box.setAttribute("role", "img");
  box.setAttribute("aria-label", C.pre + " " + C.name + " at IND Academy: a " + C.dur + " program, live online classes in Telugu. You learn " +
    C.learn.join(", ") + ", build real projects, work faster with AI, and finish with a portfolio. Support until you get the job. Classes in Ameerpet, Hyderabad.");

  /* course window contents */
  var sceneHTML = function () {
    if (C.scene === "dm") return '' +
      '<div class="pm-dm">' +
        '<div class="pm-col">' +
          '<div class="pm-lab">Objective</div><div class="pm-seg"><span class="on">Leads</span><span>Traffic</span><span>Sales</span></div>' +
          '<div class="pm-lab">Audience</div><div class="pm-field">Hyderabad · 18–35 · Telugu</div>' +
          '<div class="pm-lab">Placements</div><div class="pm-tg"><span class="pm-t" data-i="0"><i></i>Instagram</span><span class="pm-t" data-i="1"><i></i>Facebook</span><span class="pm-t" data-i="2"><i></i>Google</span></div>' +
          '<div class="pm-lab">Daily budget</div><div class="pm-slide"><b class="pm-fill"></b><i class="pm-knob"></i></div>' +
        '</div>' +
        '<div class="pm-ad"><div class="pm-ad-h"><span class="pm-av"></span><div><b></b><i></i></div></div><div class="pm-ad-img"><span>Your ad</span></div><div class="pm-ad-l"><b></b><i></i></div><span class="pm-ad-cta">Learn more</span></div>' +
      '</div>';
    if (C.scene === "sd") return '' +
      '<div class="pm-sd"><div class="pm-gut">1<br>2<br>3<br>4<br>5</div><pre class="pm-code"></pre></div>';
    return '' +
      '<div class="pm-ve">' +
        '<div class="pm-prev"><div class="pm-prev-in"><span class="pm-play"></span><span class="pm-cap">Your reel</span></div></div>' +
        '<div class="pm-tl"><div class="pm-trk"><em>V2</em><b class="pm-clip c1"></b></div><div class="pm-trk"><em>V1</em><b class="pm-clip c0"></b><b class="pm-clip c2"></b></div><div class="pm-trk"><em>A1</em><b class="pm-wave"></b></div><i class="pm-head"></i></div>' +
      '</div>';
  };
  var resultHTML = function () {
    if (C.scene === "dm") return '<div class="pm-r-h"><b>Practice campaign</b><span>Results</span></div><svg class="pm-chart" viewBox="0 0 320 130" preserveAspectRatio="none"><defs><linearGradient id="pm-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8bff" stop-opacity=".35"/><stop offset="1" stop-color="#4f8bff" stop-opacity="0"/></linearGradient></defs><path class="pm-area" d="M0 118 C40 112 60 96 95 92 S150 70 180 62 S240 40 270 26 S305 14 320 10 L320 130 L0 130Z" fill="url(#pm-g)"/><path class="pm-line" d="M0 118 C40 112 60 96 95 92 S150 70 180 62 S240 40 270 26 S305 14 320 10" fill="none" stroke="#1d5bd8" stroke-width="4" stroke-linecap="round"/></svg>';
    if (C.scene === "sd") return '<div class="pm-r-h"><b>Terminal</b><span>Output</span></div><pre class="pm-term"><span class="d">$</span> python app.py\n<span class="pm-out"></span></pre>';
    return '<div class="pm-r-h"><b>Reel · 9:16</b><span>Ready</span></div><div class="pm-phone"><div class="pm-ph-in"><span class="pm-cap2"></span><span class="pm-cap3"></span></div></div>';
  };
  var bars = ""; for (var bi = 0; bi < 30; bi++) bars += '<i class="pm-bar" style="left:' + (bi * 43 + 4) + 'px"></i>';

  box.innerHTML = '<div class="pm-stage" aria-hidden="true">' +
    '<div class="pm-a pm-bg"></div><div class="pm-a pm-blob b1"></div><div class="pm-a pm-blob b2"></div>' +
    '<div class="pm-a pm-bars">' + bars + '</div>' +
    // hook / end (shared title)
    '<div class="pm-a pm-eyebrow"><span class="pm-mk">' + LOGO + '</span>IND Academy<span class="pm-dot"></span>' + C.dur + ' · Online · Live</div>' +
    '<div class="pm-a pm-endlogo"><span class="pm-mk">' + LOGO + '</span><b>IND Academy</b></div>' +
    '<div class="pm-a pm-title"><span class="pm-pre">' + C.pre + '</span> ' + esc(C.name) + '</div>' +
    '<div class="pm-a pm-sub">Taught in Telugu<span class="pm-dot"></span>Classes in Ameerpet, Hyderabad</div>' +
    '<div class="pm-a pm-cta"><span>' + esc(CTA) + '</span></div>' +
    // learn
    '<div class="pm-a pm-lh">You\'ll<br>learn</div>' +
    C.learn.map(function (s, i) { return '<div class="pm-a pm-card pm-lc" style="top:' + (150 + i * 148) + 'px"><span class="pm-n">' + (i + 1) + '</span>' + esc(s) + '</div>'; }).join("") +
    // scene
    '<div class="pm-a pm-persp"><div class="pm-win pm-card"><div class="pm-bar-top"><i></i><i></i><i></i><span>' + esc(C.win) + '</span><b class="pm-act">' + esc(C.act) + '</b></div>' + sceneHTML() +
      '<div class="pm-ring"></div><div class="pm-cur">' + CURSOR + '</div></div></div>' +
    '<div class="pm-a pm-card pm-toast"><span class="pm-ok">' + CHECK + '</span>' + esc(C.toast) + '</div>' +
    '<div class="pm-a pm-card pm-res">' + resultHTML() + '</div>' +
    // AI
    '<div class="pm-a pm-prompt"><span class="pm-sp">' + SPARK + '</span><span class="pm-ptx"></span><i class="pm-caret"></i><b class="pm-go">Ask AI</b></div>' +
    C.ai.map(function (s, i) { return '<div class="pm-a pm-chip" data-i="' + i + '"><span class="pm-sp">' + SPARK + '</span>' + esc(s) + '</div>'; }).join("") +
    '<div class="pm-a pm-burst"></div>' +
    // hero
    '<div class="pm-a pm-h1"><span>Job-ready</span><span class="pm-blue">in ' + C.dur + '</span></div>' +
    '<div class="pm-a pm-card pm-folio"><div class="pm-f-h"><b>Your portfolio</b><span>' + esc(C.pre + " " + C.name) + '</span></div><div class="pm-tiles">' +
      C.folio.map(function (s, i) { return '<div class="pm-tile t' + i + '"><div class="pm-th"></div><b>' + esc(s) + '</b></div>'; }).join("") + '</div></div>' +
    // support
    '<div class="pm-a pm-sh">Support until<br><span class="pm-blue">you get the job</span></div>' +
    '<div class="pm-a pm-card pm-steps">' + ["Learn the skill", "Build your proof", "Get interview-ready", "Get hired"].map(function (s, i) {
      return '<div class="pm-step" data-i="' + i + '"><span class="pm-ck">' + CHECK + '</span><b>' + s + '</b><i></i></div>'; }).join("") + '</div>' +
    '<div class="pm-a pm-cur2">' + CURSOR + '</div><div class="pm-a pm-ring2"></div>' +
    '</div>' +
    '<button class="promo-snd" type="button" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path class="promo-w" d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/><path class="promo-x" d="m22 9-6 6M16 9l6 6"/></svg><span>Sound on</span></button>';

  var st = document.createElement("style");
  st.textContent = '' +
    '.player.promo{cursor:default;background:#f4f8ff;overflow:hidden}' +
    '.pm-stage{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;font-family:' + FONT + ';color:#0b1530;overflow:hidden;--k:1;text-align:left;line-height:1.2;letter-spacing:0}' +
    '.pm-stage *{box-sizing:border-box}' +
    '.pm-a{position:absolute;will-change:transform,opacity}' +
    '.pm-bg{inset:0;background:linear-gradient(180deg,#fff 0%,#f5f8ff 55%,#e6efff 100%)}' +
    '.pm-blob{border-radius:50%;pointer-events:none}' +
    '.pm-blob.b1{width:1100px;height:1100px;left:-420px;top:330px;background:radial-gradient(closest-side,rgba(79,139,255,.55),rgba(79,139,255,.18) 55%,rgba(79,139,255,0))}' +
    '.pm-blob.b2{width:900px;height:900px;left:760px;top:-560px;background:radial-gradient(closest-side,rgba(29,91,216,.22),rgba(29,91,216,0))}' +
    '.pm-bars{left:0;top:0;width:1280px;height:720px}' +
    '.pm-bar{position:absolute;bottom:-20px;width:30px;height:420px;border-radius:16px;background:linear-gradient(0deg,rgba(29,91,216,.55),rgba(79,139,255,.18) 60%,rgba(79,139,255,0));transform-origin:50% 100%;filter:blur(5px)}' +
    '.pm-mk{display:inline-block;width:46px;height:29px;vertical-align:middle}.pm-mk svg{width:100%;height:100%;display:block}' +
    '.pm-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#9db6e8;margin:0 14px;vertical-align:middle}' +
    '.pm-eyebrow{left:0;width:1280px;top:178px;display:flex;justify-content:center;align-items:center;gap:12px;font-weight:700;font-size:calc(26px*var(--k));color:#1e2a47}' +
    '.pm-eyebrow .pm-mk{width:calc(46px*var(--k));height:calc(29px*var(--k))}' +
    '.pm-endlogo{left:0;width:1280px;top:150px;display:flex;justify-content:center;align-items:center;gap:18px;font-size:44px;font-weight:900;color:#0b1530}' +
    '.pm-endlogo .pm-mk{width:84px;height:53px}' +
    '.pm-title{left:0;width:1280px;top:262px;text-align:center;font-weight:900;font-size:92px;line-height:1.05;letter-spacing:-.025em;white-space:nowrap}' +
    '.pm-pre,.pm-blue{color:#1d5bd8}' +
    '.pm-sub{left:0;width:1280px;top:398px;display:flex;justify-content:center;align-items:center;font-weight:500;font-size:calc(28px*var(--k));color:#56607a}' +
    '.pm-cta{left:0;width:1280px;top:402px;display:flex;justify-content:center}' +
    '.pm-cta span{display:inline-block;padding:22px 44px;border-radius:999px;background:#1d5bd8;color:#fff;font-weight:700;font-size:calc(30px*var(--k));box-shadow:0 14px 34px rgba(29,91,216,.35)}' +
    '.pm-card{background:#fff;border-radius:24px;border:1px solid rgba(208,220,244,.95);box-shadow:0 1px 2px rgba(11,21,48,.06),0 26px 60px rgba(29,91,216,.16)}' +
    '.pm-lh{left:110px;top:220px;font-weight:900;font-size:104px;line-height:1;letter-spacing:-.03em}' +
    '.pm-lc{left:560px;width:620px;min-height:118px;display:flex;align-items:center;gap:24px;padding:22px 30px;font-weight:700;font-size:calc(34px*var(--k));line-height:1.15}' +
    '.pm-n{flex:none;width:58px;height:58px;border-radius:50%;background:#eaf1ff;color:#1d5bd8;display:grid;place-items:center;font-weight:900;font-size:28px}' +
    '.pm-persp{left:0;top:0;width:1280px;height:720px;perspective:1700px;perspective-origin:50% 40%}' +
    '.pm-win{position:absolute;left:120px;top:96px;width:780px;height:500px;overflow:hidden;transform-origin:50% 60%}' +
    '.pm-bar-top{height:62px;display:flex;align-items:center;gap:9px;padding:0 18px 0 22px;border-bottom:1px solid #e9eef8;background:#fbfcff}' +
    '.pm-bar-top i{width:13px;height:13px;border-radius:50%;background:#e3e8f2}' +
    '.pm-bar-top span{margin-left:12px;font-weight:700;font-size:20px;color:#1e2a47;flex:1}' +
    '.pm-act{padding:10px 24px;border-radius:12px;background:#1d5bd8;color:#fff;font-size:19px;font-weight:700;transform-origin:50% 50%}' +
    // DM
    '.pm-dm{display:flex;gap:26px;padding:24px 26px}.pm-col{flex:1}' +
    '.pm-lab{font-size:15px;font-weight:700;color:#7a849c;text-transform:uppercase;letter-spacing:.06em;margin:4px 0 8px}' +
    '.pm-seg{display:flex;gap:8px;margin-bottom:16px}.pm-seg span{padding:9px 16px;border-radius:10px;background:#f1f4fa;font-size:18px;font-weight:600;color:#56607a}.pm-seg .on{background:#eaf1ff;color:#1d5bd8;box-shadow:inset 0 0 0 2px #1d5bd8}' +
    '.pm-field{padding:12px 16px;border-radius:12px;border:1px solid #e1e7f2;font-size:18px;font-weight:600;margin-bottom:16px}' +
    '.pm-tg{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}.pm-t{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;background:#f1f4fa;font-size:17px;font-weight:600;color:#56607a}' +
    '.pm-t i{width:30px;height:18px;border-radius:9px;background:#d3d9e6;position:relative}.pm-t i:after{content:"";position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:none;transform:translateX(var(--tx,0))}' +
    '.pm-t.on{background:#eaf1ff;color:#1d5bd8}.pm-t.on i{background:#1d5bd8}' +
    '.pm-slide{position:relative;height:10px;border-radius:5px;background:#e6ebf5;margin:14px 0 6px}.pm-fill{position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:#1d5bd8}.pm-knob{position:absolute;top:-8px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(11,21,48,.25),inset 0 0 0 3px #1d5bd8}' +
    '.pm-ad{width:250px;flex:none;border-radius:18px;border:1px solid #e1e7f2;padding:14px;background:#fff}' +
    '.pm-ad-h{display:flex;gap:10px;align-items:center;margin-bottom:12px}.pm-av{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#4f8bff,#1d5bd8)}.pm-ad-h b,.pm-ad-l b{display:block;width:110px;height:10px;border-radius:5px;background:#dfe5f0}.pm-ad-h i,.pm-ad-l i{display:block;width:70px;height:8px;border-radius:4px;background:#eef1f7;margin-top:7px}' +
    '.pm-ad-img{height:190px;border-radius:12px;background:linear-gradient(135deg,#dbe8ff,#a9c6ff 55%,#4f8bff);display:grid;place-items:center;color:#fff;font-weight:900;font-size:26px;margin-bottom:12px}' +
    '.pm-ad-l b{width:180px}.pm-ad-cta{display:block;margin-top:12px;padding:9px;border-radius:10px;background:#eaf1ff;color:#1d5bd8;text-align:center;font-weight:700;font-size:16px}' +
    // SD
    '.pm-sd{display:flex;padding:26px 0;background:#fff;height:438px}.pm-gut{width:62px;text-align:right;padding-right:18px;color:#b3bccf;font:500 22px/1.9 ' + MONO + '}' +
    '.pm-code{margin:0;font:500 24px/1.9 ' + MONO + ';color:#1e2a47;white-space:pre}.pm-code .kw{color:#1d5bd8;font-weight:700}.pm-code .fn{color:#0ea56b}.pm-code .str{color:#c2410c}' +
    '.pm-caret,.pm-code .cr{display:inline-block;width:3px;height:1.1em;background:#1d5bd8;vertical-align:-.15em;margin-left:1px}' +
    // VE
    '.pm-ve{padding:20px 22px}.pm-prev{height:230px;border-radius:14px;background:#0b1530;display:grid;place-items:center;margin-bottom:16px;overflow:hidden}' +
    '.pm-prev-in{width:100%;height:100%;display:grid;place-items:center;position:relative;background:radial-gradient(60% 90% at 30% 20%,#4f8bff,transparent 70%),radial-gradient(60% 90% at 80% 90%,#0ea56b,transparent 70%),#10285f}' +
    '.pm-play{width:0;height:0;border-left:34px solid rgba(255,255,255,.95);border-top:21px solid transparent;border-bottom:21px solid transparent;margin-left:8px}' +
    '.pm-cap{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:8px;background:rgba(0,0,0,.55);color:#fff;font-weight:700;font-size:18px}' +
    '.pm-tl{position:relative;border-radius:12px;background:#f4f7fc;padding:10px 12px 10px 56px}' +
    '.pm-trk{position:relative;height:44px;margin:6px 0}.pm-trk em{position:absolute;left:-44px;top:12px;font:700 15px/1 ' + FONT + ';color:#7a849c;font-style:normal}' +
    '.pm-clip{position:absolute;top:4px;height:36px;border-radius:9px}.pm-clip.c0{left:0;width:250px;background:#4f8bff}.pm-clip.c2{left:256px;width:300px;background:#1d5bd8}.pm-clip.c1{left:120px;width:210px;background:#0ea56b}' +
    '.pm-wave{position:absolute;left:0;top:6px;width:640px;height:32px;border-radius:9px;background:repeating-linear-gradient(90deg,#9db6e8 0 3px,transparent 3px 7px);opacity:.9}' +
    '.pm-head{position:absolute;top:2px;bottom:2px;left:56px;width:3px;background:#e11d48;border-radius:2px}.pm-head:before{content:"";position:absolute;top:-4px;left:-6px;width:15px;height:12px;border-radius:3px;background:#e11d48}' +
    // cursor + ripple
    '.pm-cur,.pm-cur2{position:absolute;left:0;top:0;width:34px;height:40px;filter:drop-shadow(0 4px 6px rgba(11,21,48,.3));transform-origin:4px 3px}.pm-cur svg,.pm-cur2 svg{width:100%;height:100%;display:block}' +
    '.pm-ring,.pm-ring2{position:absolute;left:0;top:0;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:3px solid #1d5bd8;opacity:0}' +
    '.pm-toast{right:56px;top:196px;display:flex;align-items:center;gap:14px;padding:18px 26px 18px 18px;border-radius:18px;font-weight:700;font-size:calc(24px*var(--k));white-space:nowrap}' +
    '.pm-ok{width:40px;height:40px;border-radius:50%;background:#0ea56b;color:#fff;display:grid;place-items:center}.pm-ok svg{width:24px;height:24px}' +
    '.pm-res{left:800px;top:330px;width:400px;height:300px;padding:22px 24px;border-radius:22px}' +
    '.pm-r-h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px}.pm-r-h b{font-size:calc(24px*var(--k));font-weight:900}.pm-r-h span{font-size:17px;font-weight:700;color:#0ea56b}' +
    '.pm-chart{width:100%;height:190px;display:block}' +
    '.pm-term{margin:0;height:196px;border-radius:14px;background:#0b1530;color:#e6edff;padding:18px;font:500 22px/1.7 ' + MONO + ';white-space:pre}.pm-term .d{color:#4f8bff}.pm-out{color:#34d399;font-weight:700}' +
    '.pm-phone{width:118px;height:200px;margin:0 auto;border-radius:18px;padding:7px;background:#0b1530}.pm-ph-in{width:100%;height:100%;border-radius:12px;position:relative;background:radial-gradient(80% 60% at 30% 20%,#4f8bff,transparent 70%),radial-gradient(80% 60% at 70% 90%,#0ea56b,transparent 70%),#10285f}' +
    '.pm-cap2,.pm-cap3{position:absolute;left:14px;right:14px;height:9px;border-radius:5px;background:#fff}.pm-cap2{bottom:34px}.pm-cap3{bottom:20px;right:34px;background:#ffd84d}' +
    // AI
    '.pm-prompt{left:130px;top:200px;width:1020px;height:104px;border-radius:52px;background:#fff;display:flex;align-items:center;gap:16px;padding:0 16px 0 28px;font-weight:600;font-size:calc(28px*var(--k));white-space:nowrap;overflow:hidden;' +
      'box-shadow:0 0 0 2px rgba(124,92,255,.35),0 26px 70px rgba(124,92,255,.25),0 10px 30px rgba(29,91,216,.12)}' +
    '.pm-sp{flex:none;width:40px;height:40px;color:#7c5cff}.pm-sp svg{width:100%;height:100%;display:block}' +
    '.pm-ptx{overflow:hidden;text-overflow:clip}.pm-prompt .pm-caret{background:#7c5cff;flex:none}' +
    '.pm-go{margin-left:auto;flex:none;padding:18px 28px;border-radius:40px;color:#fff;font-size:24px;background:linear-gradient(90deg,#7c5cff,#4f8bff)}' +
    '.pm-chip{top:372px;display:flex;align-items:center;gap:12px;padding:20px 28px 20px 22px;border-radius:999px;background:#fff;font-weight:700;font-size:calc(28px*var(--k));white-space:nowrap;' +
      'border:1px solid rgba(124,92,255,.28);box-shadow:0 18px 40px rgba(124,92,255,.18)}' +
    '.pm-chip .pm-sp{width:30px;height:30px}' +
    '.pm-burst{left:640px;top:250px;width:10px;height:10px}' +
    '.pm-burst i{position:absolute;left:0;top:0;width:12px;height:12px;margin:-6px;border-radius:50%;background:#7c5cff}' +
    // hero
    '.pm-h1{left:0;width:1280px;top:72px;display:flex;flex-direction:column;align-items:center;font-weight:900;font-size:118px;line-height:1;letter-spacing:-.035em}' +
    '.pm-folio{left:250px;top:358px;width:780px;padding:22px 24px 24px;border-radius:26px}' +
    '.pm-f-h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px}.pm-f-h b{font-size:calc(28px*var(--k));font-weight:900}.pm-f-h span{font-size:18px;font-weight:700;color:#7a849c}' +
    '.pm-tiles{display:flex;gap:16px}.pm-tile{flex:1;border-radius:16px;background:#f4f7fc;padding:12px;font-size:calc(20px*var(--k));font-weight:700}' +
    '.pm-th{height:96px;border-radius:11px;margin-bottom:10px}.t0 .pm-th{background:linear-gradient(135deg,#dbe8ff,#4f8bff)}.t1 .pm-th{background:linear-gradient(135deg,#d5f5e6,#0ea56b)}.t2 .pm-th{background:linear-gradient(135deg,#e6ecf8,#1d5bd8)}' +
    // support
    '.pm-sh{left:100px;top:230px;font-weight:900;font-size:76px;line-height:1.05;letter-spacing:-.03em}' +
    '.pm-steps{left:720px;top:120px;width:470px;padding:16px 26px;border-radius:26px}' +
    '.pm-step{display:flex;align-items:center;gap:18px;padding:20px 0;border-bottom:1px solid #edf1f8;font-size:calc(28px*var(--k))}.pm-step:last-child{border-bottom:0}.pm-step b{font-weight:700;color:#9aa3b8}' +
    '.pm-ck{flex:none;width:46px;height:46px;border-radius:50%;border:3px solid #d3d9e6;color:#fff;display:grid;place-items:center}.pm-ck svg{width:26px;height:26px;opacity:0}' +
    '.pm-step.on .pm-ck{background:#0ea56b;border-color:#0ea56b}.pm-step.on .pm-ck svg{opacity:1}.pm-step.on b{color:#0b1530}' +
    // sound button
    '.promo-snd{position:absolute;right:12px;bottom:12px;z-index:2;display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;border:0;background:rgba(11,21,48,.82);color:#fff;font:700 13px/1 ' + FONT + ';cursor:pointer;box-shadow:0 6px 18px rgba(11,21,48,.25)}' +
    '.promo-snd:hover,.promo-snd:focus-visible{background:#1d5bd8;outline:0}' +
    '.promo-snd .promo-w{display:none}.promo-snd[aria-pressed=true] .promo-w{display:inline}.promo-snd[aria-pressed=true] .promo-x{display:none}' +
    '@media (max-width:600px){.promo-snd{right:8px;bottom:8px;padding:6px 10px;font-size:12px}}';
  document.head.appendChild(st);

  var $ = function (s) { return box.querySelector(s); }, $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };
  var stage = $(".pm-stage"), btn = $(".promo-snd");
  var E = {
    b1: $(".b1"), b2: $(".b2"), bars: $$(".pm-bar"), barsWrap: $(".pm-bars"),
    eyebrow: $(".pm-eyebrow"), endlogo: $(".pm-endlogo"), title: $(".pm-title"), sub: $(".pm-sub"), cta: $(".pm-cta"), ctaPill: $(".pm-cta span"),
    lh: $(".pm-lh"), lc: $$(".pm-lc"),
    persp: $(".pm-persp"), win: $(".pm-win"), act: $(".pm-act"), cur: $(".pm-cur"), ring: $(".pm-ring"), toast: $(".pm-toast"), res: $(".pm-res"),
    prompt: $(".pm-prompt"), ptx: $(".pm-ptx"), caret: $(".pm-prompt .pm-caret"), chips: $$(".pm-chip"), burst: $(".pm-burst"),
    h1: $(".pm-h1"), h1a: $(".pm-h1 span"), h1b: $(".pm-h1 .pm-blue"), folio: $(".pm-folio"), tiles: $$(".pm-tile"),
    sh: $(".pm-sh"), steps: $(".pm-steps"), step: $$(".pm-step"),
    cur2: $(".pm-cur2"), ring2: $(".pm-ring2")
  };
  // AI sparkle burst particles (fixed directions: deterministic)
  for (var pi = 0; pi < 10; pi++) E.burst.appendChild(document.createElement("i"));
  var burstI = [].slice.call(E.burst.children);
  // scene parts
  var S = {
    tg: $$(".pm-t"), fill: $(".pm-fill"), knob: $(".pm-knob"), line: $(".pm-line"), area: $(".pm-area"),
    code: $(".pm-code"), out: $(".pm-out"), clips: $$(".pm-clip"), head: $(".pm-head"), cap2: $(".pm-cap2"), cap3: $(".pm-cap3")
  };

  /* ---------- writing styles (only when a value changes) ---------- */
  // put(): position + fade. Children of an animated element use kid() (no visibility, so the parent can hide them)
  var put = function (el, o, x, y, s, extra, child) {
    if (!el) return;
    var v = o <= 0.002 ? "hidden" : "visible";
    if (!child) { if (el._v !== v) { el.style.visibility = v; el._v = v; } if (v === "hidden") return; }
    var tr = "translate3d(" + (x || 0).toFixed(2) + "px," + (y || 0).toFixed(2) + "px,0) scale(" + (s == null ? 1 : s).toFixed(4) + ")" + (extra || "");
    if (el._t !== tr) { el.style.transform = tr; el._t = tr; }
    var op = (o >= 1 ? 1 : o).toFixed(3);
    if (el._o !== op) { el.style.opacity = op; el._o = op; }
  };
  var kid = function (el, o, x, y, s) { put(el, o, x, y, s, "", true); };
  var blur = function (el, px) { var f = px > .05 ? "blur(" + px.toFixed(1) + "px)" : ""; if (el._f !== f) { el.style.filter = f; el._f = f; } };
  var html = function (el, s) { if (el && el._h !== s) { el.innerHTML = s; el._h = s; } };
  var cls = function (el, c, on) { if (el && !!el["_" + c] !== on) { el.classList.toggle(c, on); el["_" + c] = on; } };

  /* typed text with syntax colours (SD) */
  var CODE = [
    [["kw", "def "], ["fn", "greet"], ["", "(name):"]],
    [["", "    "], ["kw", "return "], ["str", 'f"Hello, {name}!"']],
    [],
    [["fn", "print"], ["", "(greet("], ["str", '"Hyderabad"'], ["", "))"]]
  ];
  var codeLen = CODE.reduce(function (n, l) { return n + l.reduce(function (k, s) { return k + s[1].length; }, 0) + 1; }, 0);
  var codeHTML = function (n, caret) {
    var out = "", left = n;
    for (var i = 0; i < CODE.length && left >= 0; i++) {
      for (var j = 0; j < CODE[i].length && left > 0; j++) {
        var s = CODE[i][j], part = s[1].slice(0, left); left -= part.length;
        out += s[0] ? '<span class="' + s[0] + '">' + esc(part) + "</span>" : esc(part);
      }
      if (left > 0) { out += "\n"; left--; } else break;
    }
    return out + (caret ? '<i class="cr"></i>' : "");
  };

  /* ---------- the film ---------- */
  var K = 1;
  var draw = function (t) {
    t = ((t % DUR) + DUR) % DUR;
    var x, p, q, s, L;

    // background: slow drift, a breath on every bar
    var ph = t / DUR * Math.PI * 2;
    put(E.b1, 1, 60 * Math.sin(ph), 30 * Math.cos(ph), 1 + .04 * Math.sin(ph * 2));
    put(E.b2, 1, -50 * Math.sin(ph), 20 * Math.sin(ph * 2));

    // light bars: rise on the hero, pulse with the beat, gone by the support card
    p = t >= T.hero - .02 ? eo5(P(t, T.hero - .02, .5)) : 0; q = ei(P(t, T.heroOut - .1, .45));
    var bAmp = p * (1 - q);
    put(E.barsWrap, bAmp, 0, 0, 1);
    if (bAmp > 0) {
      var beatPh = ((t - T.hero) / BEAT) % 1, pulse = Math.exp(-beatPh * 5);
      E.bars.forEach(function (b, i) {
        var hgt = .35 + .45 * (.5 + .5 * Math.sin(i * 1.7 + t * 3.1)) * (.6 + .4 * pulse) + .2 * Math.exp(-Math.pow((i - 14.5) / 6, 2));
        var tr = "scaleY(" + (hgt * bAmp).toFixed(3) + ")";
        if (b._t !== tr) { b.style.transform = tr; b._t = tr; }
      });
    }

    /* HOOK (frame 0) and END (answers it). The title is shared: on screen in both, and across the loop seam. */
    var seamP = t >= T.seam ? eio(P(t, T.seam, DUR - T.seam)) : 0;
    var hookOut = P(t, T.hookOut, .32);
    // eyebrow + sub: hook only (and fading back in on the seam)
    var hookA = t < T.end ? 1 - ei(hookOut) : seamP;
    put(E.eyebrow, hookA, 0, t < T.end ? -40 * ei(hookOut) : 16 * (1 - seamP));
    put(E.sub, hookA, 0, t < T.end ? -30 * ei(hookOut) : 16 * (1 - seamP));
    // title: hook → out (up + blur); end → in (spring up), stays through the seam into frame 0
    if (t < T.end) {
      put(E.title, 1 - ei(hookOut), 0, -70 * ei(hookOut), 1 + .02 * (t / T.hookOut));
      blur(E.title, 14 * ei(hookOut));
    } else {
      var ti = spring(t - T.end - .1, .7, 1.6);
      put(E.title, cl(ti * 1.4), 0, 60 * (1 - ti), lerp(.92, 1, ti) + .02 * seamP);
      blur(E.title, 10 * (1 - cl(ti * 1.2)));
    }
    // end logo + CTA (out on the seam)
    var eIn = t >= T.end ? spring(t - T.end, .62, 1.9) : 0;
    put(E.endlogo, cl(eIn * 1.3) * (1 - seamP), 0, -40 * (1 - eIn) - 20 * seamP, lerp(.8, 1, eIn));
    var cIn = t >= T.cta ? spring(t - T.cta, .55, 2.1) : 0;
    var press = t >= T.ctaClick ? 1 - .06 * Math.exp(-(t - T.ctaClick) * 9) * Math.sin(Math.min(1, (t - T.ctaClick) * 6) * Math.PI) : 1;
    put(E.cta, cl(cIn * 1.3) * (1 - seamP), 0, 30 * (1 - cIn) + 10 * seamP, lerp(.85, 1, cIn) * press);
    // cursor clicking the CTA
    var c2a = P(t, T.cta + .05, T.ctaClick - T.cta - .05), c2x = lerp(1040, 690, eio(c2a)), c2y = lerp(640, 450, eio(c2a));
    var c2press = t >= T.ctaClick ? 1 - .18 * Math.sin(P(t, T.ctaClick, .18) * Math.PI) : 1;
    put(E.cur2, (t >= T.cta ? cl((t - T.cta) * 5) : 0) * (1 - seamP * 1.6 > 0 ? 1 - seamP : 0), c2x, c2y + (t > T.ctaClick ? 30 * eo(P(t, T.ctaClick + .25, .4)) : 0), c2press);
    var r2 = P(t, T.ctaClick, .45);
    put(E.ring2, r2 > 0 && r2 < 1 ? 1 - r2 : 0, c2x + 4, c2y + 3, .3 + 1.6 * eo(r2));

    /* LEARN */
    L = life(t, T.learn, T.learnOut, .3);
    put(E.lh, cl(L.i * 1.3) * (1 - L.o), -60 * (1 - L.i) - 80 * L.o, 0, 1);
    blur(E.lh, 8 * L.o);
    E.lc.forEach(function (el, i) {
      var li = t >= T.cards[i] ? spring(t - T.cards[i], .6, 2) : 0;
      var lo = ei(P(t, T.learnOut + i * .04, .28));
      put(el, cl(li * 1.4) * (1 - lo), 140 * (1 - li) + 60 * lo, -50 * lo, lerp(.9, 1, li),
        " rotate(" + ((1 - li) * 4).toFixed(2) + "deg)");
    });

    /* SCENE: a tilted window, the cursor does the work */
    p = t >= T.scene - .15 ? spring(t - T.scene + .15, .7, 1.4) : 0;
    q = ei(P(t, T.sceneOut, .32));
    var push = eio(P(t, T.scene, T.sceneOut - T.scene));                   // slow camera settle across the scene
    var rx = lerp(24, 8, push) * (1 - q) + q * 20, ry = lerp(-26, -10, push) - 10 * q;
    put(E.persp, cl(p * 1.5) * (1 - q), 0, 260 * (1 - p) - 120 * q, lerp(.9, 1, p) * (1 - .08 * q));
    var wtr = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateZ(" + lerp(-60, 20, push).toFixed(1) + "px)";
    if (E.win._t !== wtr) { E.win.style.transform = wtr; E.win._t = wtr; }
    if (p > 0 && q < 1) drawScene(t);
    // toast + result
    var tI = t >= T.toast ? spring(t - T.toast, .55, 2.2) : 0, tO = ei(P(t, T.sceneOut - .05, .28));
    put(E.toast, cl(tI * 1.5) * (1 - tO), 160 * (1 - tI) + 80 * tO, 0, lerp(.9, 1, tI));
    var rI = t >= T.result ? spring(t - T.result, .62, 1.8) : 0, rO = ei(P(t, T.sceneOut, .3));
    put(E.res, cl(rI * 1.4) * (1 - rO), 40 * rO, 120 * (1 - rI) - 30 * rO, lerp(.88, 1, rI));

    /* AI: type a prompt, answers pop in faster and faster */
    var aI = t >= T.ai - .05 ? spring(t - T.ai + .05, .6, 2) : 0, aO = ei(P(t, T.aiOut, .22));
    put(E.prompt, cl(aI * 1.4) * (1 - aO), 0, 70 * (1 - aI) - 30 * aO, lerp(.9, 1, aI) * (1 - .06 * aO));
    blur(E.prompt, 10 * aO);
    if (aI > 0 && aO < 1) {
      var n = Math.round(C.prompt.length * P(t, T.aiType[0], T.aiType[1] - T.aiType[0] - .05));
      html(E.ptx, esc(C.prompt.slice(0, n)));
      E.caret.style.opacity = (t < T.aiType[1] || Math.floor(t * 4) % 2 === 0) ? 1 : 0;
    }
    // chips in a centred row (positions from their real widths)
    var widths = E.chips.map(function (c) { return c._w || (c._w = c.offsetWidth); }), gap = 18;
    var tot = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (widths.length - 1), sc = Math.min(1, 1180 / tot);
    var cx0 = 640 - tot * sc / 2;
    E.chips.forEach(function (el, i) {
      var ci = t >= T.chips[i] ? spring(t - T.chips[i], .5, 2.4) : 0;
      var left = cx0 + (widths.slice(0, i).reduce(function (a, b) { return a + b; }, 0) + gap * i) * sc;
      el.style.left = "0px";
      put(el, cl(ci * 1.6) * (1 - aO), left, 40 * (1 - ci) - 20 * aO, lerp(.6, 1, ci) * sc * (1 - .1 * aO));
    });
    var bp = P(t, T.spark, .45);
    put(E.burst, bp > 0 && bp < 1 ? 1 - bp : 0, 0, 0, 1);
    if (bp > 0 && bp < 1) burstI.forEach(function (d, i) {
      var ang = i / burstI.length * Math.PI * 2 + .3, r = 40 + 420 * eo(bp) * (i % 2 ? .8 : 1.15);
      d.style.transform = "translate(" + (Math.cos(ang) * r * 1.4).toFixed(1) + "px," + (Math.sin(ang) * r * .5).toFixed(1) + "px) scale(" + (1 - bp * .7).toFixed(2) + ")";
      d.style.background = i % 3 ? "#7c5cff" : "#4f8bff";
    });

    /* HERO: the loudest moment. Job-ready in 2 months, and the portfolio that proves it */
    var hI = t >= T.hero ? spring(t - T.hero, .5, 2.2) : 0, hO = ei(P(t, T.heroOut, .3));
    put(E.h1, cl(hI * 2) * (1 - hO), 0, -40 * hO, lerp(.72, 1, hI) * (1 + .03 * P(t, T.hero, T.heroOut - T.hero)) * (1 - .05 * hO));
    blur(E.h1, 18 * (1 - cl(hI * 1.5)) + 10 * hO);
    var h2 = t >= T.hero + BEAT / 2 ? spring(t - T.hero - BEAT / 2, .55, 2) : 0;
    kid(E.h1b, cl(h2 * 2), 0, 30 * (1 - h2), 1);
    var fI = t >= T.hero + .12 ? spring(t - T.hero - .12, .6, 1.7) : 0;
    put(E.folio, cl(fI * 1.4) * (1 - hO), 0, 200 * (1 - fI) + 60 * hO, lerp(.86, 1, fI), " rotateX(" + ((1 - fI) * 30).toFixed(2) + "deg)");
    E.tiles.forEach(function (el, i) {
      var ti = t >= T.tiles[i] ? spring(t - T.tiles[i], .55, 2.3) : 0;
      kid(el, cl(ti * 1.5), 0, 40 * (1 - ti), lerp(.8, 1, ti));
    });

    /* SUPPORT: the four career steps tick off on the beat */
    var sI = t >= T.sup ? spring(t - T.sup, .62, 1.8) : 0, sO = ei(P(t, T.supOut, .3));
    put(E.sh, cl(sI * 1.4) * (1 - sO), -90 * (1 - sI) - 60 * sO, 0, 1);
    blur(E.sh, 8 * sO);
    var kI = t >= T.sup + .12 ? spring(t - T.sup - .12, .62, 1.8) : 0;
    put(E.steps, cl(kI * 1.4) * (1 - sO), 140 * (1 - kI) + 80 * sO, 0, lerp(.92, 1, kI), " rotateY(" + ((1 - kI) * -18).toFixed(2) + "deg)");
    E.step.forEach(function (el, i) {
      var on = t >= T.checks[i] && t < T.end;
      cls(el, "on", on);
      var ck = el.firstChild, kk = on ? spring(t - T.checks[i], .45, 3) : 0;
      var tr = "scale(" + (on ? lerp(.6, 1, kk) : 1).toFixed(3) + ")";
      if (ck._t !== tr) { ck.style.transform = tr; ck._t = tr; }
    });
  };

  /* course scene, inside the 3D window */
  var drawScene = function (t) {
    // cursor: enters, works, clicks the action button, moves off toward the toast
    var start = { x: 700, y: 470 }, mid, btnPt = { x: 712, y: 31 };
    if (C.scene === "dm") mid = { x: 330, y: 300 }; else if (C.scene === "sd") mid = { x: 560, y: 260 }; else mid = { x: 380, y: 420 };
    var a1 = eio(P(t, T.scene + .1, .7)), a2 = eio(P(t, T.click - .75, .62)), a3 = eo(P(t, T.click + .25, .6));
    var cx = lerp(lerp(lerp(start.x, mid.x, a1), btnPt.x, a2), 760, a3), cy = lerp(lerp(lerp(start.y, mid.y, a1), btnPt.y, a2), 120, a3);
    var press = t >= T.click ? 1 - .2 * Math.sin(P(t, T.click, .16) * Math.PI) : 1;
    put(E.cur, 1, cx, cy, press);
    var rp = P(t, T.click, .45);
    put(E.ring, rp > 0 && rp < 1 ? 1 - rp : 0, btnPt.x + 4, btnPt.y + 3, .3 + 1.5 * eo(rp));
    var bp = t >= T.click ? 1 - .1 * Math.sin(P(t, T.click, .2) * Math.PI) : 1;
    var btr = "scale(" + bp.toFixed(3) + ")";
    if (E.act._t !== btr) { E.act.style.transform = btr; E.act._t = btr; }
    E.act.style.background = t >= T.click + .08 ? "#0ea56b" : "#1d5bd8";

    if (C.scene === "dm") {
      S.tg.forEach(function (el, i) {
        var on = t >= T.act[i]; cls(el, "on", on);
        var k = on ? eo(P(t, T.act[i], .18)) : 0, knob = el.firstChild;
        knob.style.setProperty("--tx", (12 * k).toFixed(1) + "px");
      });
      var f = eio(P(t, T.scene + .3, 1.3)) * .62;
      S.fill.style.width = (f * 100).toFixed(1) + "%"; S.knob.style.left = (f * 100).toFixed(1) + "%";
      var d = eio(P(t, T.result + .1, 1.0));
      S.line.style.strokeDasharray = "420"; S.line.style.strokeDashoffset = (420 * (1 - d)).toFixed(1);
      S.area.style.opacity = d.toFixed(3);
    } else if (C.scene === "sd") {
      var n = Math.round(codeLen * P(t, T.type[0], T.type[1] - T.type[0]));
      var typing = t < T.type[1] + .05;
      html(S.code, codeHTML(n, typing || Math.floor(t * 4) % 2 === 0));
      var o = "Hello, Hyderabad!", k2 = Math.round(o.length * P(t, T.result + .15, .4));
      html(S.out, esc(o.slice(0, k2)));
    } else {
      S.clips.forEach(function (el, i) {
        var ci = t >= T.act[i] ? spring(t - T.act[i], .5, 2.6) : 0;
        var tr = "translate(" + (260 * (1 - ci)).toFixed(1) + "px," + (-30 * (1 - ci)).toFixed(1) + "px)";
        if (el._t !== tr) { el.style.transform = tr; el._t = tr; } el.style.opacity = cl(ci * 2).toFixed(2);
      });
      var hp = P(t, T.scene + .2, T.sceneOut - T.scene - .2);
      S.head.style.left = (56 + 600 * hp).toFixed(1) + "px";
      var cp = eo(P(t, T.result + .1, .4));
      S.cap2.style.transform = "scaleX(" + cp.toFixed(3) + ")"; S.cap3.style.transform = "scaleX(" + eo(P(t, T.result + .25, .4)).toFixed(3) + ")";
      S.cap2.style.transformOrigin = S.cap3.style.transformOrigin = "0 50%";
    }
  };

  /* ---------- sizing ---------- */
  var fitTitle = function () {
    E.title.style.fontSize = "92px";
    var w = E.title.scrollWidth; if (w > 1160) E.title.style.fontSize = Math.floor(92 * 1160 / w) + "px";
    E.chips.forEach(function (c) { c._w = 0; });
  };
  var size = function () {
    var r = box.getBoundingClientRect(), k = r.width / W;
    var tr = "scale(" + k.toFixed(5) + ")";
    if (stage._t !== tr) { stage.style.transform = tr; stage._t = tr; }
    var nk = r.width < 600 ? 1.32 : r.width < 860 ? 1.15 : 1;
    if (nk !== K) { K = nk; stage.style.setProperty("--k", K); E.chips.forEach(function (c) { c._w = 0; }); }
  };

  /* ---------- sound: music + effects on the same clock (Web Audio, after a tap) ---------- */
  var ac = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null, soundOn = false, audioBase = 0, schedUntil = 0, timer = 0;
  var mtof = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
  // F – G – Am – G – F – C(hero) – F – G
  var CH = [[65, 69, 72, 76], [67, 71, 74, 77], [69, 72, 76, 79], [67, 71, 74, 79], [65, 69, 72, 76], [64, 67, 72, 76], [65, 69, 72, 77], [67, 71, 74, 79]];
  var BS = [41, 43, 45, 43, 41, 36, 41, 43];
  var EV = [];
  (function build() {
    var ev = function (t, k, a, b) { EV.push([t, k, a, b]); };
    var quiet = function (x) { return (x >= T.silence - .001 && x < T.hero - .001) || x >= T.seam - .001; };
    // bar 1: calm intro (pad + soft arpeggio)
    ev(0, "pad", CH[0], BAR - .05);
    for (var i = 0; i < 8; i++) ev(i * BEAT / 2, "pluck", CH[0][i % 4] + (i >= 4 ? 12 : 0), .7);
    for (var b = 1; b < 8; b++) {
      var b0 = b * BAR;
      for (var qb = 0; qb < 4; qb++) {
        var bt = b0 + qb * BEAT;
        if (!quiet(bt) && !(b === 5 && qb === 0)) ev(bt, "kick", b >= 5 ? 1 : .85);
        if (!quiet(bt + BEAT / 2)) { ev(bt + BEAT / 2, "hat", b >= 2 ? .6 : .35); ev(bt + BEAT / 2, "bass", BS[b]); }
        if (b >= 2 && (qb === 1 || qb === 3) && !quiet(bt)) ev(bt, "clap", 1);
      }
      [0, 1.5, 3].forEach(function (o) { var x = b0 + o * BEAT; if (!quiet(x)) ev(x, "stab", CH[b], b === 4 ? .8 : 1); });
    }
    ev(T.seam, "pad", CH[7], DUR - T.seam);                             // soft hand-off into the loop
    ev(T.hero, "hit", CH[5]);
    // effects
    [T.hookOut, T.scene - .15, T.ai - .1, T.heroOut, T.supOut, T.end - .08].forEach(function (x, i) { ev(x, "whoosh", i === 0 ? .8 : 1); });
    T.cards.forEach(function (x, i) { ev(x, "pop", 72 + [0, 4, 7][i]); });
    if (C.scene !== "sd") T.act.forEach(function (x, i) { ev(x, "pop", 76 + [0, 2, 4][i], .7); });
    else for (var y = T.type[0]; y < T.type[1]; y += .07) ev(y, "tick", 1);
    for (var z = T.aiType[0]; z < T.aiType[1] - .05; z += .06) ev(z, "tick", .8);
    ev(T.click, "click", 1); ev(T.toast + .02, "ding", 1); ev(T.result, "pop", 67, .8);
    T.chips.forEach(function (x, i) { ev(x, "pop", 79 + [0, 3, 7][i], 1); });
    ev(T.spark, "shimmer", 1);
    ev(T.ai + BEAT, "riser", T.silence - T.ai - BEAT);
    T.tiles.forEach(function (x, i) { ev(x, "pop", 72 + [0, 4, 7][i], .6); });
    T.checks.forEach(function (x, i) { ev(x, "pop", 74 + [0, 2, 4, 7][i], .9); });
    ev(T.ctaClick, "click", 1); ev(T.ctaClick + .06, "ding", .9);
  })();
  var nz = function () { var s = ac.createBufferSource(); s.buffer = noiseBuf; return s; };
  var play = function (e, at) {
    var k = e[1], o, gn, f, s, i;
    if (k === "pad") {
      e[2].forEach(function (n) { [-.08, .08].forEach(function (det) {
        o = ac.createOscillator(); o.type = "triangle"; o.frequency.value = mtof(n - 12) * (1 + det / 100);
        f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1300;
        gn = ac.createGain(); gn.gain.setValueAtTime(0, at); gn.gain.linearRampToValueAtTime(.03, at + .3); gn.gain.setTargetAtTime(0, at + e[3] - .2, .15);
        o.connect(f); f.connect(gn); gn.connect(musicBus); o.start(at); o.stop(at + e[3] + .8); }); });
    } else if (k === "pluck") {
      o = ac.createOscillator(); o.type = "triangle"; o.frequency.value = mtof(e[2]);
      gn = ac.createGain(); gn.gain.setValueAtTime(.07 * e[3], at); gn.gain.exponentialRampToValueAtTime(.001, at + .4);
      o.connect(gn); gn.connect(musicBus); o.start(at); o.stop(at + .45);
    } else if (k === "kick") {
      o = ac.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(45, at + .16);
      gn = ac.createGain(); gn.gain.setValueAtTime(.7 * e[2], at); gn.gain.exponentialRampToValueAtTime(.001, at + .3);
      o.connect(gn); gn.connect(musicBus); o.start(at); o.stop(at + .32);
    } else if (k === "hat") {
      s = nz(); f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 8000;
      gn = ac.createGain(); gn.gain.setValueAtTime(.06 * e[2], at); gn.gain.exponentialRampToValueAtTime(.001, at + .05);
      s.connect(f); f.connect(gn); gn.connect(musicBus); s.start(at, (at * 997) % .5); s.stop(at + .06);
    } else if (k === "clap") {
      s = nz(); f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1600; f.Q.value = .8;
      gn = ac.createGain();
      [0, .012, .024].forEach(function (d, j) { gn.gain.setValueAtTime(j === 2 ? .2 : .14, at + d); gn.gain.exponentialRampToValueAtTime(.01, at + d + (j === 2 ? .16 : .01)); });
      s.connect(f); f.connect(gn); gn.connect(musicBus); s.start(at, .2); s.stop(at + .2);
    } else if (k === "bass") {
      o = ac.createOscillator(); o.type = "triangle"; o.frequency.value = mtof(e[2]);
      f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 500;
      gn = ac.createGain(); gn.gain.setValueAtTime(0, at); gn.gain.linearRampToValueAtTime(.2, at + .01); gn.gain.exponentialRampToValueAtTime(.001, at + BEAT / 2 - .02);
      o.connect(f); f.connect(gn); gn.connect(musicBus); o.start(at); o.stop(at + BEAT / 2);
    } else if (k === "stab") {                                                // soft electric-piano chord
      e[2].forEach(function (n) {
        o = ac.createOscillator(); o.type = "sine"; o.frequency.value = mtof(n);
        var o2 = ac.createOscillator(); o2.type = "triangle"; o2.frequency.value = mtof(n) * 2.001;
        gn = ac.createGain(); gn.gain.setValueAtTime(.045 * e[3], at); gn.gain.exponentialRampToValueAtTime(.001, at + .42);
        var g2 = ac.createGain(); g2.gain.value = .25;
        o.connect(gn); o2.connect(g2); g2.connect(gn); gn.connect(musicBus); o.start(at); o2.start(at); o.stop(at + .45); o2.stop(at + .45);
      });
    } else if (k === "hit") {                                                 // the loudest moment: the hero
      o = ac.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(160, at); o.frequency.exponentialRampToValueAtTime(40, at + .25);
      gn = ac.createGain(); gn.gain.setValueAtTime(1.1, at); gn.gain.exponentialRampToValueAtTime(.001, at + .5);
      o.connect(gn); gn.connect(musicBus); o.start(at); o.stop(at + .55);
      s = nz(); f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 4500;
      var g3 = ac.createGain(); g3.gain.setValueAtTime(.22, at); g3.gain.exponentialRampToValueAtTime(.001, at + 1.4);
      s.connect(f); f.connect(g3); g3.connect(musicBus); s.start(at); s.stop(at + 1.5);
      e[2].forEach(function (n) { [0, 12].forEach(function (oc) {
        var ox = ac.createOscillator(); ox.type = "sawtooth"; ox.frequency.value = mtof(n + oc);
        var fx = ac.createBiquadFilter(); fx.type = "lowpass"; fx.frequency.setValueAtTime(5000, at); fx.frequency.exponentialRampToValueAtTime(600, at + 1.3);
        var gx = ac.createGain(); gx.gain.setValueAtTime(.05, at); gx.gain.exponentialRampToValueAtTime(.001, at + 1.6);
        ox.connect(fx); fx.connect(gx); gx.connect(musicBus); ox.start(at); ox.stop(at + 1.7); }); });
    } else if (k === "whoosh") {
      s = nz(); f = ac.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(300, at); f.frequency.exponentialRampToValueAtTime(3200, at + .22); f.frequency.exponentialRampToValueAtTime(700, at + .45);
      gn = ac.createGain(); gn.gain.setValueAtTime(0, at); gn.gain.linearRampToValueAtTime(.28 * e[2], at + .2); gn.gain.exponentialRampToValueAtTime(.001, at + .48);
      s.connect(f); f.connect(gn); gn.connect(sfxBus); s.start(at, .1); s.stop(at + .5);
    } else if (k === "pop") {
      o = ac.createOscillator(); o.type = "sine"; var fq = mtof(e[2]);
      o.frequency.setValueAtTime(fq * 1.6, at); o.frequency.exponentialRampToValueAtTime(fq, at + .05);
      gn = ac.createGain(); gn.gain.setValueAtTime(0, at); gn.gain.linearRampToValueAtTime(.22 * (e[3] || 1), at + .006); gn.gain.exponentialRampToValueAtTime(.001, at + .16);
      o.connect(gn); gn.connect(sfxBus); o.start(at); o.stop(at + .18);
    } else if (k === "tick") {
      s = nz(); f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2600 + (Math.round(at * 1000) % 7) * 220; f.Q.value = 3;
      gn = ac.createGain(); gn.gain.setValueAtTime(.12 * e[2], at); gn.gain.exponentialRampToValueAtTime(.001, at + .025);
      s.connect(f); f.connect(gn); gn.connect(sfxBus); s.start(at, .3); s.stop(at + .03);
    } else if (k === "click") {
      s = nz(); f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 3000;
      gn = ac.createGain(); gn.gain.setValueAtTime(.3, at); gn.gain.exponentialRampToValueAtTime(.001, at + .02);
      s.connect(f); f.connect(gn); gn.connect(sfxBus); s.start(at, .4); s.stop(at + .03);
      o = ac.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(220, at); o.frequency.exponentialRampToValueAtTime(80, at + .06);
      var gk = ac.createGain(); gk.gain.setValueAtTime(.3, at); gk.gain.exponentialRampToValueAtTime(.001, at + .08);
      o.connect(gk); gk.connect(sfxBus); o.start(at); o.stop(at + .09);
    } else if (k === "ding") {
      [[88, 0], [93, .09]].forEach(function (nt) {
        o = ac.createOscillator(); o.type = "sine"; o.frequency.value = mtof(nt[0]);
        var g4 = ac.createGain(); g4.gain.setValueAtTime(0, at + nt[1]); g4.gain.linearRampToValueAtTime(.16 * e[2], at + nt[1] + .005); g4.gain.exponentialRampToValueAtTime(.001, at + nt[1] + .7);
        o.connect(g4); g4.connect(sfxBus); o.start(at + nt[1]); o.stop(at + nt[1] + .75);
      });
    } else if (k === "shimmer") {
      for (i = 0; i < 6; i++) {
        o = ac.createOscillator(); o.type = "sine"; o.frequency.value = mtof(84 + [0, 4, 7, 12, 16, 19][i]);
        var g5 = ac.createGain(); var d0 = at + i * .035;
        g5.gain.setValueAtTime(0, d0); g5.gain.linearRampToValueAtTime(.07, d0 + .005); g5.gain.exponentialRampToValueAtTime(.001, d0 + .5);
        o.connect(g5); g5.connect(sfxBus); o.start(d0); o.stop(d0 + .55);
      }
    } else if (k === "riser") {
      var dur = e[2]; s = nz(); s.loop = true; f = ac.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 2;
      f.frequency.setValueAtTime(300, at); f.frequency.exponentialRampToValueAtTime(6000, at + dur);
      gn = ac.createGain(); gn.gain.setValueAtTime(.001, at); gn.gain.exponentialRampToValueAtTime(.22, at + dur - .02); gn.gain.linearRampToValueAtTime(0, at + dur);
      s.connect(f); f.connect(gn); gn.connect(sfxBus); s.start(at); s.stop(at + dur + .01);
    }
  };
  var schedule = function () {
    var now = ac.currentTime, until = now + .3;
    if (schedUntil < now) schedUntil = now;
    var k0 = Math.floor((schedUntil - audioBase) / DUR);
    for (var k = k0; k <= k0 + 1; k++) EV.forEach(function (e) {
      var at = audioBase + k * DUR + e[0];
      if (at >= schedUntil && at < until) play(e, at);
    });
    schedUntil = until;
  };
  var graph = function (ctx) {                                                // mix: music bus + effects bus → compressor
    ac = ctx; var comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master = ac.createGain(); master.gain.value = .8; musicBus = ac.createGain(); musicBus.gain.value = .75; sfxBus = ac.createGain(); sfxBus.gain.value = .8;
    musicBus.connect(master); sfxBus.connect(master); master.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 1, ac.sampleRate);
    var ch = noiseBuf.getChannelData(0), seed = 7; for (var i = 0; i < ch.length; i++) { seed = (seed * 16807) % 2147483647; ch[i] = seed / 1073741823.5 - 1; }
  };
  // check: render one loop offline and report loudness per 100 ms (PROMO.measureAudio())
  var measureAudio = function () {
    var O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O) return Promise.resolve(null);
    var keep = [ac, master, musicBus, sfxBus, noiseBuf], oc = new O(1, Math.round(44100 * (DUR + 1)), 44100);
    graph(oc); EV.forEach(function (e) { play(e, e[0]); });
    ac = keep[0]; master = keep[1]; musicBus = keep[2]; sfxBus = keep[3]; noiseBuf = keep[4];
    return oc.startRendering().then(function (buf) {
      var d = buf.getChannelData(0), win = 4410, out = [];
      for (var w = 0; w + win <= 44100 * DUR; w += win) { var sum = 0, pk = 0; for (var j = w; j < w + win; j++) { sum += d[j] * d[j]; pk = Math.max(pk, Math.abs(d[j])); } out.push([+(w / 44100).toFixed(1), +(20 * Math.log10(Math.sqrt(sum / win) + 1e-9)).toFixed(1), +pk.toFixed(3)]); }
      return out;
    });
  };
  var soundStart = function (tNow) {
    if (!ac) {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      graph(new A());
    }
    if (ac.state === "suspended") ac.resume();
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(.8, ac.currentTime, .05);
    audioBase = ac.currentTime - tNow; schedUntil = ac.currentTime; clearInterval(timer); timer = setInterval(schedule, 70); schedule();
    return true;
  };
  var soundStop = function () { clearInterval(timer); if (master) master.gain.setTargetAtTime(0, ac.currentTime, .05); };

  /* ---------- playback clock (seek(t) is the only state) ---------- */
  var t0 = performance.now(), held = null, raf = 0, visible = true;
  var now = function () { return soundOn && ac ? ac.currentTime - audioBase : (performance.now() - t0) / 1000; };
  var tick = function () { raf = 0; if (held != null || !visible || document.hidden) return; draw(now()); raf = requestAnimationFrame(tick); };
  var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
  var setBtn = function () { btn.setAttribute("aria-pressed", soundOn ? "true" : "false"); btn.querySelector("span").textContent = soundOn ? "Sound off" : "Sound on"; };
  btn.addEventListener("click", function () {
    var tNow = held != null ? held : now();
    if (!soundOn) { soundOn = soundStart(tNow % DUR); } else { soundOn = false; soundStop(); t0 = performance.now() - tNow * 1000; }
    setBtn();
    if (held != null) { held = null; t0 = performance.now() - tNow * 1000; }
    kick();
  });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (!visible && soundOn) { var x = now(); soundOn = false; soundStop(); t0 = performance.now() - x * 1000; setBtn(); }
    if (visible) kick();
  }, { threshold: .15 }).observe(box);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); else if (soundOn) { var x = now(); soundOn = false; soundStop(); t0 = performance.now() - x * 1000; setBtn(); } });
  var redraw = function () { size(); draw(held != null ? held : now()); };
  if ("ResizeObserver" in window) new ResizeObserver(redraw).observe(box); else window.addEventListener("resize", redraw);
  size(); fitTitle();

  // page contract for checks: PROMO.seek(t) renders t and holds; PROMO.play() resumes
  window.PROMO = { DUR: DUR, FPS: 60, BPM: BPM, T: T, course: key, EV: EV, measureAudio: measureAudio,
    seek: function (t) { held = t; size(); draw(t); }, play: function () { var x = held || 0; held = null; t0 = performance.now() - x * 1000; kick(); },
    READY: (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { fitTitle(); redraw(); }) };
  if (reduce) { held = T.hero + 1.2; draw(held); } else kick();
})();
