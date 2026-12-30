// TikTokFast Browser Extension v2.0.0 — Smart In-Page TikTok Video Detector & Shadow DOM Companion
(() => {
  if (window.__TIKTOKFAST_V2_LOADED__) return;
  window.__TIKTOKFAST_V2_LOADED__ = true;

  const API = typeof browser !== "undefined" ? browser : chrome;
  const BASE_URL = "https://tiktokfast.com";
  const ICON_URL = API.runtime.getURL("icons/icon48.png");

  const COPY = {
    en: {
      dir: "ltr",
      videoReady: "Video Ready — Download HD?",
      profileReady: "Creator Profile Detected",
      feedReady: "TikTokFast Ready",
      dlHd: "Download HD",
      mp3: "MP3 Audio",
      aiHook: "AI Transcript",
      studio: "Studio / Cover",
      analytics: "Creator Analytics",
      followers: "Follower Count",
      bulk: "Bulk Export",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Free • No Watermark",
    },
    ar: {
      dir: "rtl",
      videoReady: "الفيديو جاهز — هل تريد تحميله؟",
      profileReady: "تم اكتشاف حساب صانع محتوى",
      feedReady: "TikTokFast جاهز",
      dlHd: "تحميل HD",
      mp3: "صوت MP3",
      aiHook: "تحليل AI ونص",
      studio: "استوديو / غلاف",
      analytics: "تحليل الحساب",
      followers: "عداد المتابعين",
      bulk: "تحميل جماعي",
      pillLabel: "تحميل HD",
      zeroAds: "مجاني 100% • بدون علامة مائية",
    },
    fr: {
      dir: "ltr",
      videoReady: "Vidéo prête — Télécharger HD ?",
      profileReady: "Profil créateur détecté",
      feedReady: "TikTokFast prêt",
      dlHd: "Télécharger HD",
      mp3: "Audio MP3",
      aiHook: "Script IA",
      studio: "Studio / Cover",
      analytics: "Analytics",
      followers: "Abonnés",
      bulk: "Lot ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Gratuit • Sans filigrane",
    },
    es: {
      dir: "ltr",
      videoReady: "Video listo — ¿Descargar HD?",
      profileReady: "Perfil detectado",
      feedReady: "TikTokFast listo",
      dlHd: "Descargar HD",
      mp3: "Audio MP3",
      aiHook: "Guion IA",
      studio: "Estudio",
      analytics: "Analíticas",
      followers: "Seguidores",
      bulk: "Masivo ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Gratis • Sin marca de agua",
    },
    pt: {
      dir: "ltr",
      videoReady: "Vídeo pronto — Baixar em HD?",
      profileReady: "Perfil detectado",
      feedReady: "TikTokFast pronto",
      dlHd: "Baixar HD",
      mp3: "Áudio MP3",
      aiHook: "Roteiro IA",
      studio: "Estúdio",
      analytics: "Analytics",
      followers: "Seguidores",
      bulk: "Lote ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Grátis • Sem marca d'água",
    },
    id: {
      dir: "ltr",
      videoReady: "Video Siap — Download HD?",
      profileReady: "Profil Kreator Terdeteksi",
      feedReady: "TikTokFast Siap",
      dlHd: "Download HD",
      mp3: "Audio MP3",
      aiHook: "Transkrip AI",
      studio: "Studio / Cover",
      analytics: "Analitik",
      followers: "Followers",
      bulk: "Massal ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Gratis • Tanpa Watermark",
    },
    vi: {
      dir: "ltr",
      videoReady: "Video sẵn sàng — Tải HD?",
      profileReady: "Đã phát hiện kênh TikTok",
      feedReady: "TikTokFast sẵn sàng",
      dlHd: "Tải HD",
      mp3: "Nhạc MP3",
      aiHook: "Văn bản AI",
      studio: "Studio",
      analytics: "Phân tích",
      followers: "Follower",
      bulk: "Tải hàng loạt",
      pillLabel: "TikTokFast HD",
      zeroAds: "Miễn phí 100% • Không logo",
    },
    tr: {
      dir: "ltr",
      videoReady: "Video Hazır — HD İndirilsin mi?",
      profileReady: "İçerik Üretici Profili",
      feedReady: "TikTokFast Hazır",
      dlHd: "HD İndir",
      mp3: "MP3 Ses",
      aiHook: "AI Metin",
      studio: "Stüdyo",
      analytics: "Analitik",
      followers: "Takipçi",
      bulk: "Toplu ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "%100 Ücretsiz • Filigransız",
    },
  };

  let settings = { autoPrompt: true, lang: "auto" };
  let isExpanded = false;
  let dismissedKey = "";
  let lastKey = "";

  function resolveLang() {
    if (settings.lang && settings.lang !== "auto" && COPY[settings.lang]) {
      return settings.lang;
    }
    const nav = (API.i18n?.getUILanguage?.() || navigator.language || "en")
      .toLowerCase()
      .split("-")[0];
    return COPY[nav] ? nav : "en";
  }

  function buildSiteUrl(route, query) {
    const lang = resolveLang();
    const prefix = lang === "en" ? "" : `/${lang}`;
    const path = route === "/" ? (prefix || "/") : `${prefix}${route}`;
    return `${BASE_URL}${path}${query || ""}`;
  }

  // Smartly finds the exact active TikTok video URL (direct URL OR visible For You feed item)
  function detectActiveTikTok() {
    const href = window.location.href;
    const pathname = window.location.pathname;

    // 1. Direct video or photo slideshow URL
    if (/\/(video|photo)\/\d+/.test(pathname)) {
      return { kind: "video", url: href, key: pathname };
    }

    // 2. Creator @username profile URL
    const prof = pathname.match(/^\/@([a-zA-Z0-9._-]+)\/?$/);
    if (prof) {
      return { kind: "profile", username: prof[1], url: href, key: `profile:${prof[1]}` };
    }

    // 3. Active visible video inside For You / Following / Explore feed
    const videos = Array.from(document.querySelectorAll("video"));
    let bestVideo = null;
    let bestScore = -1;
    const vh = window.innerHeight || 800;

    for (const v of videos) {
      const rect = v.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 120) continue;
      const visibleTop = Math.max(0, rect.top);
      const visibleBottom = Math.min(vh, rect.bottom);
      const overlap = Math.max(0, visibleBottom - visibleTop);
      const playingBonus = !v.paused ? 1000 : 0;
      const score = overlap + playingBonus;
      if (score > bestScore && overlap > 100) {
        bestScore = score;
        bestVideo = v;
      }
    }

    if (bestVideo) {
      let node = bestVideo.parentElement;
      for (let depth = 0; depth < 12 && node; depth++) {
        const link = node.querySelector('a[href*="/video/"], a[href*="/photo/"]');
        if (link && link.href && /\/(video|photo)\/\d+/.test(link.href)) {
          return { kind: "video", url: link.href, key: link.pathname, fromFeed: true };
        }
        node = node.parentElement;
      }
    }

    return { kind: "feed", url: href, key: "feed" };
  }

  // Create isolated Shadow DOM host
  const host = document.createElement("div");
  host.id = "tiktokfast-shadow-host";
  Object.assign(host.style, {
    position: "fixed",
    bottom: "22px",
    right: "22px",
    zIndex: "2147483647",
    pointerEvents: "none",
  });
  const shadow = host.attachShadow({ mode: "open" });

  const styleEl = document.createElement("style");
  styleEl.textContent = `
    * { box-sizing: border-box; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .tf-wrap { pointer-events: auto; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
    .tf-card {
      width: 312px;
      background: rgba(9, 13, 24, 0.94);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(99, 102, 241, 0.42);
      border-radius: 18px;
      padding: 14px;
      color: #f8fafc;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55), 0 0 26px rgba(6, 182, 212, 0.18);
      animation: tfSlideIn 220ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes tfSlideIn {
      from { opacity: 0; transform: translateY(14px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .tf-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
    .tf-brand { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .tf-brand img { width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0; }
    .tf-title { font-size: 13px; font-weight: 800; line-height: 1.25; color: #ffffff; }
    .tf-sub { font-size: 10.5px; color: #22d3ee; font-weight: 700; display: flex; align-items: center; gap: 5px; margin-top: 2px; }
    .tf-dot { width: 7px; height: 7px; border-radius: 999px; background: #10b981; box-shadow: 0 0 8px #10b981; display: inline-block; }
    .tf-close {
      border: 0; background: rgba(255,255,255,0.08); color: #cbd5e1; width: 26px; height: 26px;
      border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 700; display: grid; place-items: center;
      flex-shrink: 0;
    }
    .tf-close:hover { background: rgba(255,255,255,0.16); color: #fff; }
    .tf-primary {
      width: 100%; border: 0; border-radius: 12px; padding: 10px 14px; cursor: pointer;
      background: linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%);
      color: #fff; font-size: 13px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 7px;
      box-shadow: 0 8px 22px rgba(6, 182, 212, 0.32); transition: transform 140ms ease, filter 140ms ease;
    }
    .tf-primary:hover { transform: translateY(-1px); filter: brightness(1.1); }
    .tf-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 8px; }
    .tf-sec {
      border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); color: #e2e8f0;
      border-radius: 10px; padding: 7px 6px; font-size: 11px; font-weight: 700; cursor: pointer;
      text-align: center; transition: background 140ms ease, border-color 140ms ease;
    }
    .tf-sec:hover { background: rgba(99, 102, 241, 0.22); border-color: rgba(34, 211, 238, 0.45); color: #fff; }
    .tf-foot { margin-top: 8px; text-align: center; font-size: 10px; color: #94a3b8; font-weight: 600; }
    .tf-pill {
      display: inline-flex; align-items: center; gap: 8px; border-radius: 999px;
      padding: 9px 15px 9px 10px; border: 1px solid rgba(99, 102, 241, 0.55);
      background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 27, 75, 0.95));
      color: #fff; font-size: 12.5px; font-weight: 800; cursor: pointer;
      box-shadow: 0 12px 30px rgba(6, 182, 212, 0.32); transition: transform 150ms ease, box-shadow 150ms ease;
    }
    .tf-pill:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 16px 36px rgba(6, 182, 212, 0.45); }
    .tf-pill img { width: 22px; height: 22px; border-radius: 6px; }
    .tf-badge {
      font-size: 9.5px; font-weight: 900; padding: 2px 6px; border-radius: 999px;
      background: linear-gradient(90deg, #4f46e5, #06b6d4); color: #fff;
    }
  `;
  shadow.appendChild(styleEl);

  const root = document.createElement("div");
  root.className = "tf-wrap";
  shadow.appendChild(root);

  function openExternal(url) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function render() {
    const ctx = detectActiveTikTok();
    const lang = resolveLang();
    const t = COPY[lang] || COPY.en;
    root.dir = t.dir;

    // Auto-expand smoothly when user opens a direct video page (if enabled & not dismissed)
    if (ctx.key !== lastKey) {
      lastKey = ctx.key;
      if (ctx.kind === "video" && !ctx.fromFeed && settings.autoPrompt && dismissedKey !== ctx.key) {
        isExpanded = true;
      } else if (ctx.kind === "profile" && settings.autoPrompt && dismissedKey !== ctx.key) {
        isExpanded = true;
      }
      try {
        API.runtime.sendMessage({ type: "TIKTOK_CONTEXT_UPDATE", kind: ctx.kind });
      } catch {
        // Ignore disconnected worker
      }
    }

    root.innerHTML = "";

    if (isExpanded) {
      const card = document.createElement("div");
      card.className = "tf-card";

      const isProfile = ctx.kind === "profile";
      const headerTitle = isProfile
        ? `${t.profileReady}`
        : ctx.kind === "video"
        ? t.videoReady
        : t.feedReady;
      const subText = isProfile
        ? `@${ctx.username}`
        : t.zeroAds;

      card.innerHTML = `
        <div class="tf-top">
          <div class="tf-brand">
            <img src="${ICON_URL}" alt="TikTokFast" />
            <div>
              <div class="tf-title">${headerTitle}</div>
              <div class="tf-sub"><span class="tf-dot"></span><span>${subText}</span></div>
            </div>
          </div>
          <button class="tf-close" type="button" title="Minimize">×</button>
        </div>
      `;

      card.querySelector(".tf-close").addEventListener("click", () => {
        dismissedKey = ctx.key;
        isExpanded = false;
        render();
      });

      const primaryBtn = document.createElement("button");
      primaryBtn.className = "tf-primary";
      primaryBtn.type = "button";

      const grid = document.createElement("div");
      grid.className = "tf-grid";

      if (isProfile) {
        primaryBtn.textContent = `📊 ${t.analytics} (@${ctx.username})`;
        primaryBtn.addEventListener("click", () =>
          openExternal(buildSiteUrl("/analytics", `?user=${encodeURIComponent(ctx.username)}`))
        );

        const actions = [
          { label: `👥 ${t.followers}`, url: buildSiteUrl("/tiktok-follower-counter", `?user=${encodeURIComponent(ctx.username)}`) },
          { label: `💰 RPM`, url: buildSiteUrl("/tiktok-money-calculator", `?user=${encodeURIComponent(ctx.username)}`) },
          { label: `📦 ${t.bulk}`, url: buildSiteUrl("/bulk-downloader", "") },
        ];
        for (const a of actions) {
          const b = document.createElement("button");
          b.className = "tf-sec";
          b.type = "button";
          b.textContent = a.label;
          b.addEventListener("click", () => openExternal(a.url));
          grid.appendChild(b);
        }
      } else {
        const qs = ctx.url && ctx.url.includes("tiktok.com") ? `?url=${encodeURIComponent(ctx.url)}` : "";
        primaryBtn.textContent = `⚡ ${t.dlHd}`;
        primaryBtn.addEventListener("click", () => openExternal(buildSiteUrl("/", qs)));

        const actions = [
          { label: `🎵 ${t.mp3}`, url: buildSiteUrl("/mp3-downloader", qs) },
          { label: `🧠 ${t.aiHook}`, url: buildSiteUrl("/ai-transcript", qs) },
          { label: `🎬 ${t.studio}`, url: buildSiteUrl("/studio", qs) },
        ];
        for (const a of actions) {
          const b = document.createElement("button");
          b.className = "tf-sec";
          b.type = "button";
          b.textContent = a.label;
          b.addEventListener("click", () => openExternal(a.url));
          grid.appendChild(b);
        }
      }

      card.appendChild(primaryBtn);
      card.appendChild(grid);

      const foot = document.createElement("div");
      foot.className = "tf-foot";
      foot.textContent = "tiktokfast.com";
      card.appendChild(foot);
      root.appendChild(card);
    } else {
      const pill = document.createElement("button");
      pill.className = "tf-pill";
      pill.type = "button";
      pill.innerHTML = `
        <img src="${ICON_URL}" alt="TikTokFast" />
        <span>${t.pillLabel}</span>
        <span class="tf-badge">${ctx.kind === "profile" ? "PRO" : "HD"}</span>
      `;
      pill.addEventListener("click", () => {
        isExpanded = true;
        render();
      });
      root.appendChild(pill);
    }
  }

  // Listen for requests from Popup to get exact active scrolling video URL
  API.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "GET_ACTIVE_TIKTOK") {
      sendResponse(detectActiveTikTok());
      return true;
    }
    if (msg?.type === "SETTINGS_UPDATED") {
      settings = { ...settings, ...msg.settings };
      render();
    }
  });

  // Load saved preferences & attach to DOM
  function mount() {
    if (!document.body) return;
    if (!document.getElementById("tiktokfast-shadow-host")) {
      document.body.appendChild(host);
    }
    render();
  }

  API.storage?.local?.get(["autoPrompt", "lang"], (cfg) => {
    if (cfg) {
      if (typeof cfg.autoPrompt === "boolean") settings.autoPrompt = cfg.autoPrompt;
      if (typeof cfg.lang === "string") settings.lang = cfg.lang;
    }
    mount();
  });

  // Watch TikTok SPA navigations & feed scroll changes smoothly
  let lastObservedHref = window.location.href;
  setInterval(() => {
    if (!document.getElementById("tiktokfast-shadow-host") && document.body) {
      document.body.appendChild(host);
    }
    if (window.location.href !== lastObservedHref) {
      lastObservedHref = window.location.href;
      render();
    }
  }, 900);
})();
