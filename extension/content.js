// TikTokFast Browser Extension v2.1.0 — Smart 2026 TikTok Video Detector & Direct In-Page HD Downloader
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
      feedReady: "Play any video to download",
      dlHd: "Download HD",
      extracting: "Preparing HD...",
      started: "Download Started!",
      openWeb: "Open on Site",
      mp3: "MP3 Audio",
      aiHook: "AI Transcript",
      studio: "Studio / Cover",
      analytics: "Creator Analytics",
      followers: "Follower Count",
      bulk: "Bulk Export",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Free • No Watermark",
      noVideoTip: "Open or play a video first",
    },
    ar: {
      dir: "rtl",
      videoReady: "الفيديو جاهز — هل تريد تحميله؟",
      profileReady: "تم اكتشاف حساب صانع محتوى",
      feedReady: "شغّل أي فيديو للتحميل الفوري",
      dlHd: "تحميل HD مباشر",
      extracting: "جارٍ تجهيز HD...",
      started: "بدأ التحميل بنجاح!",
      openWeb: "فتح في الموقع",
      mp3: "صوت MP3",
      aiHook: "تحليل AI ونص",
      studio: "استوديو / غلاف",
      analytics: "تحليل الحساب",
      followers: "عداد المتابعين",
      bulk: "تحميل جماعي",
      pillLabel: "تحميل HD",
      zeroAds: "مجاني 100% • بدون علامة مائية",
      noVideoTip: "افتح أو شغّل فيديو أولاً",
    },
    fr: {
      dir: "ltr",
      videoReady: "Vidéo prête — Télécharger HD ?",
      profileReady: "Profil créateur détecté",
      feedReady: "Lancez une vidéo pour télécharger",
      dlHd: "Télécharger HD",
      extracting: "Préparation HD...",
      started: "Téléchargement lancé !",
      openWeb: "Ouvrir sur le site",
      mp3: "Audio MP3",
      aiHook: "Script IA",
      studio: "Studio / Cover",
      analytics: "Analytics",
      followers: "Abonnés",
      bulk: "Lot ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Gratuit • Sans filigrane",
      noVideoTip: "Ouvrez ou lisez une vidéo",
    },
    es: {
      dir: "ltr",
      videoReady: "Video listo — ¿Descargar HD?",
      profileReady: "Perfil detectado",
      feedReady: "Reproduce un video para descargar",
      dlHd: "Descargar HD",
      extracting: "Preparando HD...",
      started: "¡Descarga iniciada!",
      openWeb: "Abrir en web",
      mp3: "Audio MP3",
      aiHook: "Guion IA",
      studio: "Estudio",
      analytics: "Analíticas",
      followers: "Seguidores",
      bulk: "Masivo ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Gratis • Sin marca de agua",
      noVideoTip: "Abre o reproduce un video",
    },
    pt: {
      dir: "ltr",
      videoReady: "Vídeo pronto — Baixar em HD?",
      profileReady: "Perfil detectado",
      feedReady: "Reproduza um vídeo para baixar",
      dlHd: "Baixar HD",
      extracting: "Preparando HD...",
      started: "Download iniciado!",
      openWeb: "Abrir no site",
      mp3: "Áudio MP3",
      aiHook: "Roteiro IA",
      studio: "Estúdio",
      analytics: "Analytics",
      followers: "Seguidores",
      bulk: "Lote ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Grátis • Sem marca d'água",
      noVideoTip: "Abra ou reproduza um vídeo",
    },
    id: {
      dir: "ltr",
      videoReady: "Video Siap — Download HD?",
      profileReady: "Profil Kreator Terdeteksi",
      feedReady: "Putar video untuk mengunduh",
      dlHd: "Download HD",
      extracting: "Menyiapkan HD...",
      started: "Unduhan Dimulai!",
      openWeb: "Buka di Web",
      mp3: "Audio MP3",
      aiHook: "Transkrip AI",
      studio: "Studio / Cover",
      analytics: "Analitik",
      followers: "Followers",
      bulk: "Massal ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Gratis • Tanpa Watermark",
      noVideoTip: "Buka atau putar video dulu",
    },
    vi: {
      dir: "ltr",
      videoReady: "Video sẵn sàng — Tải HD?",
      profileReady: "Đã phát hiện kênh TikTok",
      feedReady: "Phát video bất kỳ để tải xuống",
      dlHd: "Tải HD",
      extracting: "Đang chuẩn bị HD...",
      started: "Đã bắt đầu tải!",
      openWeb: "Mở trên web",
      mp3: "Nhạc MP3",
      aiHook: "Văn bản AI",
      studio: "Studio",
      analytics: "Phân tích",
      followers: "Follower",
      bulk: "Tải hàng loạt",
      pillLabel: "TikTokFast HD",
      zeroAds: "Miễn phí 100% • Không logo",
      noVideoTip: "Mở hoặc phát video trước",
    },
    tr: {
      dir: "ltr",
      videoReady: "Video Hazır — HD İndir?",
      profileReady: "İçerik Üreticisi Algılandı",
      feedReady: "İndirmek için bir video oynatın",
      dlHd: "HD İndir",
      extracting: "HD Hazırlanıyor...",
      started: "İndirme Başladı!",
      openWeb: "Sitede Aç",
      mp3: "MP3 Ses",
      aiHook: "AI Metin",
      studio: "Stüdyo",
      analytics: "Analiz",
      followers: "Takipçi",
      bulk: "Toplu ZIP",
      pillLabel: "TikTokFast HD",
      zeroAds: "100% Ücretsiz • Filigransız",
      noVideoTip: "Önce bir video açın",
    },
  };

  let settings = { autoPrompt: true, lang: "auto" };
  let isExpanded = false;
  let dismissedKey = "";
  let lastKey = "";
  let downloadState = "idle"; // "idle" | "loading" | "done" | "error"
  let downloadTimer = null;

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

  function parseHandleFromHref(href) {
    if (!href) return "";
    try {
      const u = new URL(href, window.location.origin);
      const m = u.pathname.match(/^\/@([a-zA-Z0-9._-]{2,})(?:\/|$)/);
      return m ? m[1] : "";
    } catch {
      const m = String(href).match(/\/@([a-zA-Z0-9._-]{2,})(?:\/|$)/);
      return m ? m[1] : "";
    }
  }

  function findActiveAuthorHandle(container) {
    // 1. 2026 TikTok For You fixed sibling overlay (verified live on tiktok.com!)
    const overlaySelectors = [
      '[data-e2e="anchoring-chrome-host"] a[data-e2e="video-author-avatar"][href^="/@"]',
      '[data-e2e="anchoring-chrome-host"] a[href^="/@"]',
      '[data-e2e="cinema-creator-identity"] a[href^="/@"]',
      '[data-e2e="browse-username"]',
      '[data-e2e="video-author-uniqueid"]',
    ];
    for (const sel of overlaySelectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      if (el.tagName === "A") {
        const h = parseHandleFromHref(el.getAttribute("href"));
        if (h) return h;
      } else {
        const txt = (el.textContent || "").trim().replace(/^@+/, "");
        if (/^[a-zA-Z0-9._-]{2,32}$/.test(txt)) return txt;
      }
    }

    // 2. Inside the active video's ancestor card
    if (container) {
      const links = container.querySelectorAll('a[href^="/@"], a[href*="tiktok.com/@"]');
      for (const a of links) {
        const h = parseHandleFromHref(a.getAttribute("href"));
        if (h) return h;
      }
    }

    return "tiktok";
  }

  function extractVideoIdFromElement(el) {
    if (!el) return "";
    // 1. 2026 TikTok For You <section data-e2e="feed-video" data-player-item-id="...">
    const playerSection = el.closest?.("[data-player-item-id]");
    const itemId = playerSection?.getAttribute("data-player-item-id");
    if (itemId && /^\d{15,22}$/.test(itemId)) return itemId;

    // 2. 2026 TikTok XGPlayer wrapper <div id="xgwrapper-0-7722887980469406996">
    const xgWrap = el.closest?.('[id^="xgwrapper-"]');
    const xgMatch = xgWrap?.id?.match(/(\d{15,22})$/);
    if (xgMatch?.[1]) return xgMatch[1];

    // 3. Ancestor walk checking classic links, data attributes & numeric IDs
    let node = el;
    for (let depth = 0; depth < 14 && node; depth++) {
      if (node.getAttribute) {
        const dataId =
          node.getAttribute("data-player-item-id") ||
          node.getAttribute("data-video-id") ||
          node.getAttribute("data-item-id");
        if (dataId && /^\d{15,22}$/.test(dataId)) return dataId;

        const idAttr = node.id || "";
        const idMatch = idAttr.match(/(?:xgwrapper-\d+-|video-|item-)(\d{15,22})/i);
        if (idMatch?.[1]) return idMatch[1];
      }

      if (node.querySelector) {
        const directLink = node.querySelector('a[href*="/video/"], a[href*="/photo/"]');
        if (directLink?.href) {
          const lm = directLink.href.match(/\/(?:video|photo)\/(\d{15,22})/);
          if (lm?.[1]) return lm[1];
        }
      }
      node = node.parentElement;
    }

    return "";
  }

  function findBestVisibleElement(candidates) {
    const vh = window.innerHeight || 800;
    let best = null;
    let bestScore = -1;
    for (const el of candidates) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 120) continue;
      const visibleTop = Math.max(0, rect.top);
      const visibleBottom = Math.min(vh, rect.bottom);
      const overlap = Math.max(0, visibleBottom - visibleTop);
      if (overlap < 80) continue;
      const playingBonus = el.tagName === "VIDEO" && !el.paused ? 1500 : 0;
      const centerDist = Math.abs((rect.top + rect.bottom) / 2 - vh / 2);
      const score = overlap + playingBonus - centerDist * 0.25;
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }
    return best;
  }

  // Smartly finds the exact active TikTok video URL (direct URL OR 2026 For You / Following / Explore feed item)
  function detectActiveTikTok() {
    const href = window.location.href;
    const pathname = window.location.pathname;

    // 1. Direct video, photo slideshow, or story URL
    const directMatch = pathname.match(/^\/@([a-zA-Z0-9._-]+)\/(video|photo|story)\/(\d+)/);
    if (directMatch) {
      const cleanUrl = `https://www.tiktok.com/@${directMatch[1]}/${directMatch[2]}/${directMatch[3]}`;
      return {
        kind: "video",
        url: cleanUrl,
        videoId: directMatch[3],
        username: directMatch[1],
        key: `${directMatch[2]}:${directMatch[3]}`,
      };
    }
    if (/\/(video|photo|story|v)\/\d+/.test(pathname) || /^\/t\/[a-zA-Z0-9_-]+/.test(pathname)) {
      return { kind: "video", url: href.split("?")[0], key: pathname };
    }

    // 2. Active visible video inside For You / Following / Explore / Modal player
    const bestVideo = findBestVisibleElement(Array.from(document.querySelectorAll("video")));
    if (bestVideo) {
      const vid = extractVideoIdFromElement(bestVideo);
      if (vid) {
        const cardRoot =
          bestVideo.closest?.('article, section[data-e2e="feed-video"], [data-e2e="recommend-list-item-container"]') ||
          bestVideo.parentElement;
        const handle = findActiveAuthorHandle(cardRoot);
        const constructedUrl = `https://www.tiktok.com/@${handle}/video/${vid}`;
        return {
          kind: "video",
          url: constructedUrl,
          videoId: vid,
          username: handle !== "tiktok" ? handle : "",
          key: `feed-video:${vid}`,
          fromFeed: true,
        };
      }
    }

    // 3. Fallback: visible 2026 feed section even while <video> element is mounting/buffering
    const bestSection = findBestVisibleElement(
      Array.from(document.querySelectorAll('section[data-e2e="feed-video"][data-player-item-id], [id^="xgwrapper-"]'))
    );
    if (bestSection) {
      const vid = extractVideoIdFromElement(bestSection);
      if (vid) {
        const handle = findActiveAuthorHandle(bestSection.closest?.("article") || bestSection);
        const constructedUrl = `https://www.tiktok.com/@${handle}/video/${vid}`;
        return {
          kind: "video",
          url: constructedUrl,
          videoId: vid,
          username: handle !== "tiktok" ? handle : "",
          key: `feed-video:${vid}`,
          fromFeed: true,
        };
      }
    }

    // 4. Creator @username profile URL (when no modal video is playing)
    const prof = pathname.match(/^\/@([a-zA-Z0-9._-]+)\/?$/);
    if (prof) {
      return { kind: "profile", username: prof[1], url: href.split("?")[0], key: `profile:${prof[1]}` };
    }

    return { kind: "feed", url: "", key: "feed" };
  }

  function triggerFileDownload(streamUrl, filename) {
    const a = document.createElement("a");
    a.href = streamUrl;
    a.download = filename || "tiktokfast-hd.mp4";
    a.rel = "noopener noreferrer";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 2500);
  }

  function openExternal(url) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function setTempDownloadState(state, ms) {
    downloadState = state;
    render();
    if (downloadTimer) clearTimeout(downloadTimer);
    if (ms > 0) {
      downloadTimer = setTimeout(() => {
        downloadState = "idle";
        render();
      }, ms);
    }
  }

  function startDirectDownload(format) {
    // Always re-detect fresh active video at exact click time!
    const ctx = detectActiveTikTok();
    if (ctx.kind !== "video" || !ctx.url) {
      openExternal(buildSiteUrl("/", ""));
      return;
    }

    const fallbackRoute = format === "mp3" ? "/mp3-downloader" : "/";
    const fallbackUrl = buildSiteUrl(fallbackRoute, `?url=${encodeURIComponent(ctx.url)}`);

    setTempDownloadState("loading", 0);

    try {
      API.runtime.sendMessage({ type: "DIRECT_EXTRACT", url: ctx.url, format }, (res) => {
        if (API.runtime.lastError || !res || !res.ok) {
          setTempDownloadState("idle", 0);
          openExternal(fallbackUrl);
          return;
        }
        if (res.isSlideshow) {
          setTempDownloadState("idle", 0);
          openExternal(buildSiteUrl("/slideshow-downloader", `?url=${encodeURIComponent(ctx.url)}`));
          return;
        }
        triggerFileDownload(res.streamUrl, res.filename);
        setTempDownloadState("done", 3200);
      });
    } catch {
      setTempDownloadState("idle", 0);
      openExternal(fallbackUrl);
    }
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
      width: 318px;
      background: rgba(9, 13, 24, 0.95);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(99, 102, 241, 0.45);
      border-radius: 18px;
      padding: 14px;
      color: #f8fafc;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.58), 0 0 26px rgba(6, 182, 212, 0.2);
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
    .tf-sub { font-size: 10.5px; color: #22d3ee; font-weight: 700; display: flex; align-items: center; gap: 5px; margin-top: 2px; max-width: 210px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tf-dot { width: 7px; height: 7px; border-radius: 999px; background: #10b981; box-shadow: 0 0 8px #10b981; display: inline-block; flex-shrink: 0; }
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
    .tf-primary.done { background: linear-gradient(135deg, #059669 0%, #10b981 100%); }
    .tf-primary:disabled { opacity: 0.75; cursor: wait; }
    .tf-primary:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.1); }
    .tf-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 8px; }
    .tf-sec {
      border: 1px solid rgba(255,255,255,0.11); background: rgba(255,255,255,0.05); color: #e2e8f0;
      border-radius: 10px; padding: 7px 6px; font-size: 11px; font-weight: 700; cursor: pointer;
      text-align: center; transition: background 140ms ease, border-color 140ms ease;
    }
    .tf-sec:hover { background: rgba(99, 102, 241, 0.24); border-color: rgba(34, 211, 238, 0.45); color: #fff; }
    .tf-foot { margin-top: 8px; display: flex; align-items: center; justify-content: space-between; font-size: 10px; color: #94a3b8; font-weight: 600; }
    .tf-foot-link { background: none; border: 0; color: #22d3ee; font-size: 10px; font-weight: 700; cursor: pointer; padding: 0; }
    .tf-foot-link:hover { text-decoration: underline; }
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

  function render() {
    const ctx = detectActiveTikTok();
    const lang = resolveLang();
    const t = COPY[lang] || COPY.en;
    root.dir = t.dir;

    if (ctx.key !== lastKey) {
      lastKey = ctx.key;
      downloadState = "idle";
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
        ? t.profileReady
        : ctx.kind === "video"
        ? t.videoReady
        : t.feedReady;
      const subText = isProfile
        ? `@${ctx.username}`
        : ctx.kind === "video" && ctx.username
        ? `@${ctx.username} • ${t.zeroAds}`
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
      primaryBtn.className = `tf-primary${downloadState === "done" ? " done" : ""}`;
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
        const hasVideo = ctx.kind === "video" && Boolean(ctx.url);
        const qs = hasVideo ? `?url=${encodeURIComponent(ctx.url)}` : "";

        if (downloadState === "loading") {
          primaryBtn.disabled = true;
          primaryBtn.textContent = `⏳ ${t.extracting}`;
        } else if (downloadState === "done") {
          primaryBtn.textContent = `✅ ${t.started}`;
        } else {
          primaryBtn.textContent = hasVideo ? `⚡ ${t.dlHd}` : `⚡ ${t.noVideoTip}`;
        }

        primaryBtn.addEventListener("click", () => startDirectDownload("hd"));

        const mp3Btn = document.createElement("button");
        mp3Btn.className = "tf-sec";
        mp3Btn.type = "button";
        mp3Btn.textContent = `🎵 ${t.mp3}`;
        mp3Btn.addEventListener("click", () => startDirectDownload("mp3"));
        grid.appendChild(mp3Btn);

        const aiBtn = document.createElement("button");
        aiBtn.className = "tf-sec";
        aiBtn.type = "button";
        aiBtn.textContent = `🧠 ${t.aiHook}`;
        aiBtn.addEventListener("click", () => openExternal(buildSiteUrl("/ai-transcript", qs)));
        grid.appendChild(aiBtn);

        const studioBtn = document.createElement("button");
        studioBtn.className = "tf-sec";
        studioBtn.type = "button";
        studioBtn.textContent = `🎬 ${t.studio}`;
        studioBtn.addEventListener("click", () => openExternal(buildSiteUrl("/studio", qs)));
        grid.appendChild(studioBtn);
      }

      card.appendChild(primaryBtn);
      card.appendChild(grid);

      const foot = document.createElement("div");
      foot.className = "tf-foot";
      const brandTxt = document.createElement("span");
      brandTxt.textContent = "tiktokfast.com • v2.1";
      foot.appendChild(brandTxt);

      if (ctx.kind === "video" && ctx.url) {
        const openBtn = document.createElement("button");
        openBtn.className = "tf-foot-link";
        openBtn.type = "button";
        openBtn.textContent = `${t.openWeb} ↗`;
        openBtn.addEventListener("click", () =>
          openExternal(buildSiteUrl("/", `?url=${encodeURIComponent(ctx.url)}`))
        );
        foot.appendChild(openBtn);
      }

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

  // Listen for requests from Popup & Background to get exact active scrolling video URL
  API.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "GET_ACTIVE_TIKTOK") {
      sendResponse(detectActiveTikTok());
      return true;
    }
    if (msg?.type === "SETTINGS_UPDATED") {
      settings = { ...settings, ...msg.settings };
      render();
    }
    return false;
  });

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

  // Watch TikTok SPA navigations & For You feed video switches smoothly
  let scrollDebounce = null;
  const scheduleSync = () => {
    if (scrollDebounce) clearTimeout(scrollDebounce);
    scrollDebounce = setTimeout(() => {
      const next = detectActiveTikTok();
      if (next.key !== lastKey) {
        render();
      }
    }, 260);
  };

  window.addEventListener("scroll", scheduleSync, { passive: true, capture: true });
  window.addEventListener("click", scheduleSync, { passive: true, capture: true });

  setInterval(() => {
    if (!document.getElementById("tiktokfast-shadow-host") && document.body) {
      document.body.appendChild(host);
    }
    const next = detectActiveTikTok();
    if (next.key !== lastKey) {
      render();
    }
  }, 850);
})();
