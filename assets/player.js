/* =====================================================================
   IND Academy video player: plays the demo video from our own site, with no YouTube title,
   channel name, logo or "more videos". Brand colours, our own controls and an end screen
   with the Register button.
   Settings: config.js → demoVideo: { src: "assets/demo.mp4", poster: "assets/demo-poster.jpg" }.
   While src is empty, the page keeps the YouTube embed (main.js).
   Load AFTER config.js and BEFORE main.js (it takes the #video box before main.js sees it).
   ===================================================================== */
(function () {
  var S = window.SITE || {};
  var boxes = Array.prototype.slice.call(document.querySelectorAll("#video"));
  if (!boxes.length) return;
  // Which course? (register.html?c=…, or a page with data-course). A course with its own demoVideo uses ONLY
  // that one, never the Digital Marketing demo. Empty src = a "Course preview video coming soon" card.
  var m = location.search.match(/[?&]c=([\w-]+)/);
  var key = document.body.getAttribute("data-course") || (m ? m[1] : "");
  var C = key && key !== "digital-marketing" && S.courses ? S.courses[key] : null;
  var own = !!(C && C.demoVideo);
  var V = (own ? C.demoVideo : S.demoVideo) || {};
  if (own && !V.src) {
    var sc = document.createElement("style");
    sc.textContent = ".player.vsoon{cursor:default;display:grid;place-items:center;text-align:center;color:#fff;" +
      "background:radial-gradient(60% 80% at 85% 100%,rgba(79,139,255,.45),transparent 70%),radial-gradient(50% 70% at 10% 0%,rgba(29,91,216,.5),transparent 70%),linear-gradient(135deg,#0d1a3d,#0a1230)}" +
      ".vsoon-in{display:flex;flex-direction:column;align-items:center;gap:clamp(8px,1.6vw,14px);padding:20px}" +
      ".vsoon .mi{width:clamp(52px,7vw,72px);height:clamp(52px,7vw,72px);border-radius:18px;background-size:58%;animation:none;box-shadow:0 10px 30px rgba(0,0,0,.25)}" +
      ".vsoon-name{font-size:clamp(20px,3.4vw,34px);font-weight:900;letter-spacing:-.01em;line-height:1.15}" +
      ".vsoon-k{display:inline-block;padding:7px 14px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);font-size:clamp(12px,1.5vw,14px);font-weight:700}" +
      ".vsoon .player-tag{display:none}";
    document.head.appendChild(sc);
    var icon = { "software-development": "mi-sd", "video-editing": "mi-ve" }[key] || "mi-dm";
    var esc = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    boxes.forEach(function (box) {
      box.id = "video-soon";                    // main.js looks for #video; nothing plays here
      box.className = "player vsoon";
      ["role", "tabindex"].forEach(function (a) { box.removeAttribute(a); });
      box.setAttribute("role", "img");
      box.setAttribute("aria-label", (C.name || "Course") + ": course preview video coming soon");
      box.innerHTML = '<div class="vsoon-in" aria-hidden="true"><i class="mi ' + icon + '"></i>' +
        '<span class="vsoon-name">' + esc(C.name) + '</span><span class="vsoon-k">Course preview video coming soon</span></div>';
    });
    return;
  }
  if (!V.src) return;                           // Digital Marketing with no MP4 yet: main.js uses the YouTube embed

  var css = [
    ".vp{position:absolute;inset:0;background:#000;color:#fff;font-family:inherit;-webkit-tap-highlight-color:transparent;user-select:none}",
    ".vp video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}",
    ".vp-shade{position:absolute;left:0;right:0;bottom:0;height:42%;background:linear-gradient(transparent,rgba(5,12,30,.78));pointer-events:none;transition:opacity .3s}",
    ".vp-big{position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px 0 0 -38px;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:#fff;",
    "background:var(--brand,#1d5bd8);box-shadow:0 10px 30px rgba(29,91,216,.45),0 0 0 8px rgba(255,255,255,.14);transition:transform .2s,opacity .3s}",
    ".vp-big:hover{transform:scale(1.07)}.vp-big svg{width:30px;height:30px;margin-left:4px}.vp.on .vp-big{opacity:0;pointer-events:none}",
    ".vp-bar{position:absolute;left:0;right:0;bottom:0;padding:0 14px 10px;display:flex;flex-direction:column;gap:6px;transition:opacity .3s,transform .3s}",
    ".vp.on.idle .vp-bar,.vp.on.idle .vp-shade{opacity:0;transform:translateY(6px)}.vp.on.idle{cursor:none}",
    ".vp-seek{position:relative;height:18px;display:flex;align-items:center;cursor:pointer;touch-action:none}",
    ".vp-track{position:relative;width:100%;height:4px;border-radius:4px;background:rgba(255,255,255,.28);transition:height .15s}",
    ".vp-seek:hover .vp-track,.vp-seek.drag .vp-track{height:6px}",
    ".vp-buf{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:rgba(255,255,255,.35)}",
    ".vp-fill{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:linear-gradient(90deg,var(--brand,#1d5bd8),var(--brand-2,#4f8bff))}",
    ".vp-knob{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px var(--brand,#1d5bd8);transform:scale(0);transition:transform .15s}",
    ".vp-seek:hover .vp-knob,.vp-seek.drag .vp-knob{transform:scale(1)}",
    ".vp-row{display:flex;align-items:center;gap:6px}",
    ".vp-btn{width:38px;height:38px;border:0;border-radius:10px;background:transparent;color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}",
    ".vp-btn:hover{background:rgba(255,255,255,.14)}.vp-btn svg{width:22px;height:22px}",
    ".vp-btn:focus-visible,.vp-big:focus-visible,.vp-seek:focus-visible{outline:2px solid var(--brand-2,#4f8bff);outline-offset:2px}",
    ".vp-time{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;opacity:.92;margin-left:4px}",
    ".vp-brand{margin-left:auto;margin-right:4px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.75}",
    ".vp-spin{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid rgba(255,255,255,.25);border-top-color:#fff;animation:vpspin .8s linear infinite;display:none}",
    ".vp.wait .vp-spin{display:block}@keyframes vpspin{to{transform:rotate(360deg)}}",
    ".vp-end{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:20px;",
    "background:radial-gradient(70% 90% at 50% 100%,rgba(29,91,216,.5),transparent 70%),rgba(6,14,34,.86)}",
    ".vp.done .vp-end{display:flex}.vp.done .vp-bar,.vp.done .vp-shade{display:none}",
    ".vp-end h3{font-size:clamp(18px,3vw,26px);font-weight:900;margin:0;color:#fff}",
    ".vp-end .vp-acts{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}",
    ".vp-cta{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 22px;border-radius:999px;background:var(--brand,#1d5bd8);color:#fff;font-weight:800;text-decoration:none;box-shadow:0 10px 24px rgba(29,91,216,.4)}",
    ".vp-again{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 20px;border-radius:999px;border:1.5px solid rgba(255,255,255,.5);background:transparent;color:#fff;font:inherit;font-weight:700;cursor:pointer}",
    ".vp-again svg{width:18px;height:18px}",
    ".vp:fullscreen,.vp:-webkit-full-screen{border-radius:0}",
    "@media (max-width:560px){.vp-big{width:62px;height:62px;margin:-31px 0 0 -31px}.vp-big svg{width:24px;height:24px}.vp-brand{display:none}.vp-bar{padding:0 8px 6px}.vp-btn{width:34px;height:34px}}"
  ].join("");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var I = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>',
    vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    exit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    again: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>'
  };
  var fmt = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); };
  var cta = document.getElementById("book") ? "#book" : document.getElementById("fee") ? "#fee" : "";

  boxes.forEach(function (box) {
    box.id = "video-own";                       // main.js looks for #video; this box is ours now
    box.setAttribute("data-own-player", "");
    var thumb = box.querySelector(".thumb");
    if (V.poster && thumb) { thumb.removeAttribute("data-thumb"); thumb.classList.remove("poster"); thumb.innerHTML = ""; thumb.style.backgroundImage = "url(" + V.poster + ")"; }

    var started = false;
    var start = function () {
      if (started) return; started = true;
      box.classList.add("playing");
      box.removeAttribute("role"); box.removeAttribute("tabindex");
      box.insertAdjacentHTML("beforeend",
        '<div class="vp" tabindex="0" aria-label="Course demo video player">' +
          '<video playsinline preload="auto"' + (V.poster ? ' poster="' + V.poster + '"' : "") + ' disablepictureinpicture controlslist="nodownload noplaybackrate"></video>' +
          '<div class="vp-shade"></div><div class="vp-spin" aria-hidden="true"></div>' +
          '<button class="vp-big" type="button" aria-label="Play">' + I.play + '</button>' +
          '<div class="vp-bar">' +
            '<div class="vp-seek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="vp-track"><div class="vp-buf"></div><div class="vp-fill"></div><div class="vp-knob"></div></div></div>' +
            '<div class="vp-row">' +
              '<button class="vp-btn vp-pp" type="button" aria-label="Pause">' + I.pause + '</button>' +
              '<button class="vp-btn vp-mu" type="button" aria-label="Mute">' + I.vol + '</button>' +
              '<span class="vp-time"><span class="vp-cur">0:00</span> / <span class="vp-dur">0:00</span></span>' +
              '<span class="vp-brand">IND Academy</span>' +
              '<button class="vp-btn vp-fs" type="button" aria-label="Full screen">' + I.full + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="vp-end"><h3>' + (V.endTitle || "Ready to start your career?") + '</h3><div class="vp-acts">' +
            (cta ? '<a class="vp-cta" href="' + cta + '">Register Your Seat</a>' : "") +
            '<button class="vp-again" type="button">' + I.again + ' Watch again</button></div></div>' +
        '</div>');
      var vp = box.querySelector(".vp"), v = vp.querySelector("video");
      var q = function (s) { return vp.querySelector(s); };
      var big = q(".vp-big"), pp = q(".vp-pp"), mu = q(".vp-mu"), fs = q(".vp-fs"), seek = q(".vp-seek");
      var fill = q(".vp-fill"), buf = q(".vp-buf"), knob = q(".vp-knob"), cur = q(".vp-cur"), dur = q(".vp-dur");
      v.src = V.src;
      v.addEventListener("contextmenu", function (e) { e.preventDefault(); });

      var toggle = function () { if (v.paused || v.ended) v.play().catch(function () {}); else v.pause(); };
      var idleT;
      var wake = function () {
        vp.classList.remove("idle"); clearTimeout(idleT);
        if (!v.paused) idleT = setTimeout(function () { vp.classList.add("idle"); }, 2500);
      };
      var paint = function () {
        var d = v.duration || 0, p = d ? v.currentTime / d * 100 : 0;
        fill.style.width = p + "%"; knob.style.left = p + "%";
        cur.textContent = fmt(v.currentTime); seek.setAttribute("aria-valuenow", Math.round(p));
        if (v.buffered.length && d) buf.style.width = v.buffered.end(v.buffered.length - 1) / d * 100 + "%";
      };
      v.addEventListener("loadedmetadata", function () { dur.textContent = fmt(v.duration); paint(); });
      v.addEventListener("timeupdate", paint);
      v.addEventListener("progress", paint);
      v.addEventListener("play", function () { vp.classList.add("on"); vp.classList.remove("done"); pp.innerHTML = I.pause; pp.setAttribute("aria-label", "Pause"); wake(); });
      v.addEventListener("pause", function () { vp.classList.remove("on"); pp.innerHTML = I.play; pp.setAttribute("aria-label", "Play"); wake(); });
      v.addEventListener("waiting", function () { vp.classList.add("wait"); });
      v.addEventListener("playing", function () { vp.classList.remove("wait"); });
      v.addEventListener("canplay", function () { vp.classList.remove("wait"); });
      v.addEventListener("ended", function () {
        vp.classList.add("done"); vp.classList.remove("on");
        if (window.fbq) window.fbq("trackCustom", "DemoVideoComplete");
      });
      v.addEventListener("volumechange", function () { var m = v.muted || v.volume === 0; mu.innerHTML = m ? I.mute : I.vol; mu.setAttribute("aria-label", m ? "Unmute" : "Mute"); });

      v.addEventListener("click", toggle);
      big.addEventListener("click", toggle);
      pp.addEventListener("click", toggle);
      mu.addEventListener("click", function () { v.muted = !v.muted; });
      q(".vp-again").addEventListener("click", function () { v.currentTime = 0; v.play().catch(function () {}); });
      var endCta = q(".vp-cta");
      if (endCta) endCta.addEventListener("click", function () { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); });
      vp.addEventListener("mousemove", wake);
      vp.addEventListener("touchstart", wake, { passive: true });

      // Full screen (iPhone Safari only allows it on the <video> itself)
      var isFs = function () { return document.fullscreenElement === vp || document.webkitFullscreenElement === vp; };
      fs.addEventListener("click", function () {
        if (isFs()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
        if (vp.requestFullscreen) vp.requestFullscreen().catch(function () {});
        else if (vp.webkitRequestFullscreen) vp.webkitRequestFullscreen();
        else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      });
      var fsIcon = function () { fs.innerHTML = isFs() ? I.exit : I.full; fs.setAttribute("aria-label", isFs() ? "Exit full screen" : "Full screen"); };
      document.addEventListener("fullscreenchange", fsIcon);
      document.addEventListener("webkitfullscreenchange", fsIcon);

      // Seeking: click or drag on the bar
      var seekTo = function (e) {
        var r = seek.getBoundingClientRect(), x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
        if (v.duration) { v.currentTime = Math.min(Math.max(x / r.width, 0), 1) * v.duration; paint(); }
      };
      var dragging = false;
      seek.addEventListener("pointerdown", function (e) { dragging = true; seek.classList.add("drag"); seek.setPointerCapture(e.pointerId); seekTo(e); });
      seek.addEventListener("pointermove", function (e) { if (dragging) seekTo(e); });
      seek.addEventListener("pointerup", function () { dragging = false; seek.classList.remove("drag"); });

      // Keyboard: Space/K play-pause, ←/→ 5 s, M mute, F full screen
      vp.addEventListener("keydown", function (e) {
        var k = e.key.toLowerCase();
        if (k === " " || k === "k") { if (e.target.tagName === "BUTTON" && k === " ") return; e.preventDefault(); toggle(); }
        else if (k === "arrowright") { v.currentTime = Math.min(v.currentTime + 5, v.duration || 0); }
        else if (k === "arrowleft") { v.currentTime = Math.max(v.currentTime - 5, 0); }
        else if (k === "m") { v.muted = !v.muted; }
        else if (k === "f") { fs.click(); }
        else return;
        wake();
      });

      v.play().catch(function () { vp.classList.remove("on"); });   // started by the visitor's tap, so sound is allowed
      vp.focus({ preventScroll: true });
      if (window.fbq) window.fbq("track", "ViewContent", { content_name: "Demo video" });
    };
    box.addEventListener("click", start);
    box.addEventListener("keydown", function (e) { if (!started && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); start(); } });
  });
})();
