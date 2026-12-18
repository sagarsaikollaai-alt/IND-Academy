/* =====================================================================
   EDIT ONLY THIS FILE. Everything on the site reads from here.
   ===================================================================== */
window.SITE = {
  // --- REQUIRED before going live --------------------------------------
  // Demo video (https://youtu.be/Uf9xAlFJ5bM). Its thumbnail is also the hero image.
  youtubeId: "Uf9xAlFJ5bM",
  // Our own player for the demo video (no YouTube title, channel, logo or "more videos").
  // Put the MP4 in landing-page/assets/ and fill in src (and a poster image). While src is empty,
  // the YouTube embed above is used.
  demoVideo: { src: "", poster: "" },
  // Each course below has its own demoVideo. Empty src = no video for that course yet: the registration
  // page shows a "Course preview video coming soon" card instead (it never plays the Digital Marketing demo).

  // Razorpay Payment Page link for the ₹999 registration (see website-SETUP.md).
  // Empty = "Register" opens WhatsApp. The old Aaryan Media link (rzp.io/rzp/3QMEYq89) was a
  // single-use Payment Link under the old name, so it is removed until the Brightlume one exists.
  razorpayLink: "",

  // WhatsApp GROUP invite link. Students are sent here after paying ₹999.
  whatsappGroup: "https://chat.whatsapp.com/BloxlPhqwSJ409lCOvkoyM",
  // Seconds the thank-you page waits before opening the WhatsApp group (enough for Meta to count the Purchase).
  groupRedirectSeconds: 3,

  // Your WhatsApp number for questions, with country code, digits only (e.g. 919876543210)
  whatsapp: "917286042944",

  // Business details (footer + policies page). Razorpay checks these exist on your site.
  // Anything still containing PASTE / XXXX is hidden on the site, never shown.
  businessName: "IND Academy",
  legalName: "Brightlume Digital Media Private Limited",   // footer: "An initiative of …"
  email: "PASTE_SUPPORT_EMAIL",
  phone: "+91 72860 42944",
  phone2: "+91 63036 45689",       // second number, shown next to the main one (footer, campus, callback, menu). "" to hide.
  address: "H. No. 7-1-28/12/1, 1st floor above Naturals, Lal Bungalow, Ameerpet, Hyderabad, Telangana 500016",
  city: "Ameerpet, Hyderabad",   // short address shown in the footer (links to Google Maps)

  // Social profiles in the footer. Leave "" to hide an icon.
  social: {
    instagram: "https://www.instagram.com/ind_academy_official/",
    youtube: "https://www.youtube.com/channel/UCCwZQ9YdtisW8IGyF2DZ4fQ",
    linkedin: "https://www.linkedin.com/company/indacademy"
  },

  // Optional: where to send registration-form details (name, mobile, email) BEFORE payment,
  // so you can follow up with people who don't finish paying. e.g. a Google Apps Script web-app URL.
  leadWebhook: "https://script.google.com/macros/s/AKfycbxv6VPNSTXvkwi6vBBAZa3e-D-_QQXioroIqkvuRu5zTvk42e1nnh1qtZiREH5do1SvgA/exec",

  // Optional: your own hero photo instead of the video thumbnail, e.g. "assets/hero.jpg"
  heroImage: "",

  // --- Fee & dates -------------------------------------------------------
  courseFee: 35999,              // AI Growth Marketing founding fee (user, 2026-12-17). Scholarship up to 50% from a free test (shown in digital-marketing.html #fee)
  registrationFee: 999,          // charged in the registration pop-up only (not shown anywhere else on the site)
  // Launch price: the course fee above is the launch price for THIS batch only, and the next batch
  // is charged regularFee. The site shows "₹14,999 ~~₹24,999~~ Launch offer, only for the <batch> batch"
  // until the batch starts, then hides it. Only keep this if the next batch really costs regularFee
  // (a "regular" price that is never charged is a misleading price claim). null = hide.
  regularFee: 49999,             // REAL fee from the next intake: struck off next to ₹35,999 in digital-marketing.html. Only keep while the next intake pays it.
  courseDuration: "12 weeks",      // AI Growth Marketing (v23); course pages say "It runs for 12 weeks"
  batchStart: "January",          // January intake (user, 2026-12-17). No exact day yet: add it as "January 12" to show the countdown.
  balanceDueBy: "",   // full fee due by this date ("Fee payment deadline")
  year: 2027,
  seats: 15,
  // Seats still open in the December 17 batch. Type the REAL number (e.g. 4) and the site shows
  // "Only 4 seats left" in the hero and the top bar. Update it as seats fill. null = show "15 seats per batch".
  seatsLeft: null,
  // Limited-time offer (a ticking bar + a % off when paying in full). OFF: there is no discount,
  // the fee is ₹14,999 (user, 2026-12-08). To run one later: percent: 10, endsAt: "...", endsLabel: "...".
  offer: { percent: 0 },
  // (The fee, dates and links above are for AI Growth Marketing, the page digital-marketing.html.)

  // --- Paying the balance (register.html and the thank-you page) -------------------------
  // After the ₹999 booking, the balance is paid in full, or with
  // IND Academy's own 2-month EMI (same fee). The site only says
  // "2-month EMI available"; the team shares the instalment amounts. See website-SETUP.md.
  // Empty links fall back to a WhatsApp message, so nothing breaks before you set them up.
  emi: {
    enabled: true,
    months: 2,             // shown as "2-month EMI available"
    // Information only: ₹10,000 first, the rest (₹4,000) within a month. The team collects the balance.
  },

  // --- Online payment through the Razorpay API (Netlify Functions in /netlify) -----------------
  // api: true = the ₹999 form opens Razorpay Checkout on the page, the server decides the
  // amount and verifies every payment, and the WhatsApp group link is shown only after a verified
  // payment. Needs the site deployed on Netlify WITH functions (see website-SETUP.md → Razorpay API).
  // If the API can't be reached, the form shows "message us on WhatsApp" (or uses razorpayLink if set).
  payments: { api: true, apiBase: "/api" },

  // --- Other courses (software-development.html, video-editing.html; index.html is the home page) ----
  // Until courseFee, batchStart AND razorpayLink are all filled in, the course page shows
  // "Ask About Fee & Next Batch" (WhatsApp) instead of the ₹999 registration.
  // Only the Digital Marketing batch is running (user, 2026-12-08). Software Development and Video Editing
  // have no batchStart, so the site shows "Next batch: not started yet" and their Register buttons only show a
  // "call or WhatsApp us" message: no registration, no payment. To open one: set its batchStart and
  // onlineBooking: true, and its WhatsApp group link (GROUP_LINK_<COURSE> in Netlify or whatsappGroup below).
  // Without the API: each course needs its own ₹999 Razorpay Payment Page in razorpayLink that redirects
  // to thank-you.html?c=software-development  (or ?c=video-editing).
  courses: {
    "software-development": {
      name: "Full Stack AI Engineer",
      courseDuration: "6 months",
      demoVideo: { src: "", poster: "" },   // own preview video (MP4 in assets/); empty = "coming soon" card
      // Fee plan (user, 2026-12-17): founding batch ₹49,999; ₹79,999 is the REAL fee from the next batch on (batch moved to 1 February, user 2026-12-19).
      // Only keep regularFee while later batches really pay it. Scholarships (test-based, upfront plan only),
      // the ₹2,000 seat booking and "EMI is also available" are written out in software-development.html (#fee). Pay-after-placement plan removed (user, 2026-12-19).
      courseFee: 49999,
      regularFee: 79999,
      registrationFee: 2000,         // seat booking. NOT charged online yet (onlineBooking: false): the payment server still charges ₹999.
      batchStart: "February 1",
      balanceDueBy: "January 27",    // admissions close (moved after Sankranti, user 2026-12-19)
      year: 2027,                  // year of the batch start
      seats: 25,
      onlineBooking: false,      // applications + counselling call; the team collects the ₹2,000 booking until the server charges ₹2,000
      razorpayLink: "",          // Payment Page for this course (no-API mode)
      applicationsOpen: "January",
      whatsappGroup: "https://chat.whatsapp.com/BpPMSK656yY8FQ1dd7MoSL"   // Full Stack AI Engineer group: the form opens it after submit
    },
    "video-editing": {
      name: "Motion Systems Designer",
      courseDuration: "8 weeks",
      demoVideo: { src: "", poster: "" },   // own preview video (MP4 in assets/); empty = "coming soon" card
      courseFee: 17999,          // Motion Systems Designer (user, 2026-12-17); no scholarship, no struck-off price
      regularFee: null,
      registrationFee: 999,
      batchStart: "",                // not started yet: no date, no registration or payment. Set a date to open it.
      balanceDueBy: "January 4",
      year: 2027,
      seats: null,
      onlineBooking: false,      // no ₹999 payments until this batch is announced
      razorpayLink: "",
      applicationsOpen: "January",   // no start date yet, but the application form is open (v24)
      whatsappGroup: "https://chat.whatsapp.com/He17Tyo4md18bxxLN48Pz0"   // Motion Systems Designer group: the form opens it after submit
    }
  },

  // --- Real content only. Sections stay hidden while these are empty. ----
  // Student video testimonials (YouTube IDs of genuine students):
  //   { youtubeId: "abc123", name: "Student name", detail: "Batch 1 · now working at …" }
  testimonials: [],

  // Student projects (screenshots in assets/projects/):
  //   { image: "assets/projects/campaign.jpg", title: "Lead generation campaign", description: "…", label: "Meta Ads" }
  projects: [],
  projectsAreExamples: false,    // true = section is titled "Course Project Examples" instead of "Student Projects"

  // Founders and trainers ("Meet Your Mentors" on the home page). Hidden while empty.
  // Put photos in assets/team/ (square, at least 600×600). Example:
  //   { photo: "assets/team/name.jpg", name: "Full Name", role: "Founder · Digital Marketing Trainer",
  //     bio: "8 years running ads for brands in Hyderabad.", worked: ["Company A", "Company B"],
  //     linkedin: "https://www.linkedin.com/in/…" }
  team: [],

  // About Us gallery: real photos of trainers, workspace, sessions:
  //   { image: "assets/about/trainer.jpg", caption: "Live session" }
  aboutPhotos: [],

  // Meta Pixel (PRO Circle Academy pixel in your business account)
  pixelId: "1236990584810248"
};
