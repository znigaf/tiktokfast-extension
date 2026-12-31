// TikTokFast Browser Extension v2.1.0 — Background Service Worker (Chrome / Edge / Brave / Firefox / Opera)
const API = typeof browser !== "undefined" ? browser : chrome;
const BASE_URL = "https://tiktokfast.com";

const SUPPORTED_PREFIXES = ["ar", "fr", "es", "pt", "id", "vi", "tr"];

function getLangPrefix(preferred) {
  if (preferred && preferred !== "auto") {
    return preferred === "en" ? "" : `/${preferred}`;
  }
  const uiLang = (API.i18n?.getUILanguage?.() || "en").toLowerCase().split("-")[0];
  return SUPPORTED_PREFIXES.includes(uiLang) ? `/${uiLang}` : "";
}

function buildTargetUrl(route, query, preferredLang) {
  const prefix = getLangPrefix(preferredLang);
  const path = route === "/" ? (prefix || "/") : `${prefix}${route}`;
  return `${BASE_URL}${path}${query || ""}`;
}

function isSpecificVideoUrl(rawUrl) {
  if (!rawUrl) return false;
  return (
    /\/(video|photo|story|v)\/\d+/i.test(rawUrl) ||
    /\/t\/[a-zA-Z0-9_-]+/i.test(rawUrl) ||
    /(vm|vt)\.tiktok\.com\/.+/i.test(rawUrl)
  );
}

function detectTikTokContext(rawUrl) {
  if (!rawUrl || !rawUrl.includes("tiktok.com")) return { kind: "none" };
  try {
    const u = new URL(rawUrl);
    if (isSpecificVideoUrl(rawUrl)) {
      return { kind: "video", url: rawUrl };
    }
    const profileMatch = u.pathname.match(/^\/@([a-zA-Z0-9._-]+)\/?$/);
    if (profileMatch) {
      return { kind: "profile", username: profileMatch[1], url: rawUrl };
    }
    return { kind: "feed", url: rawUrl };
  } catch {
    return { kind: "none" };
  }
}

function updateBadgeForTab(tabId, rawUrl) {
  if (!tabId || !API.action?.setBadgeText) return;
  const ctx = detectTikTokContext(rawUrl || "");
  if (ctx.kind === "video") {
    API.action.setBadgeText({ tabId, text: "HD" });
    API.action.setBadgeBackgroundColor({ tabId, color: "#06b6d4" });
  } else if (ctx.kind === "profile") {
    API.action.setBadgeText({ tabId, text: "PRO" });
    API.action.setBadgeBackgroundColor({ tabId, color: "#6366f1" });
  } else if (ctx.kind === "feed") {
    API.action.setBadgeText({ tabId, text: "ON" });
    API.action.setBadgeBackgroundColor({ tabId, color: "#10b981" });
  } else {
    API.action.setBadgeText({ tabId, text: "" });
  }
}

function registerContextMenus() {
  if (!API.contextMenus) return;
  API.contextMenus.removeAll(() => {
    API.contextMenus.create({
      id: "tf-download-hd",
      title: "⚡ TikTokFast — Download HD (No Watermark)",
      contexts: ["page", "link"],
      documentUrlPatterns: ["https://*.tiktok.com/*", "https://tiktok.com/*"],
    });
    API.contextMenus.create({
      id: "tf-download-mp3",
      title: "🎵 TikTokFast — Extract MP3 Audio",
      contexts: ["page", "link"],
      documentUrlPatterns: ["https://*.tiktok.com/*", "https://tiktok.com/*"],
    });
    API.contextMenus.create({
      id: "tf-ai-transcript",
      title: "🧠 TikTokFast — AI Transcript & Viral Hook",
      contexts: ["page", "link"],
      documentUrlPatterns: ["https://*.tiktok.com/*", "https://tiktok.com/*"],
    });
    API.contextMenus.create({
      id: "tf-link-anywhere",
      title: "⚡ Open Link in TikTokFast (HD / AI)",
      contexts: ["link"],
      targetUrlPatterns: [
        "https://*.tiktok.com/*",
        "https://tiktok.com/*",
        "https://vm.tiktok.com/*",
        "https://vt.tiktok.com/*",
      ],
    });
  });
}

API.runtime.onInstalled.addListener((details) => {
  registerContextMenus();
  if (details.reason === "install") {
    API.storage?.local?.set({ autoPrompt: true, lang: "auto" });
    API.tabs?.create({ url: `${BASE_URL}/extensions?installed=1` });
  }
});

API.runtime.onStartup?.addListener(() => {
  registerContextMenus();
});

function openRouteForTab(route, rawLink, tabId) {
  API.storage?.local?.get(["lang"], (cfg) => {
    const lang = cfg?.lang || "auto";
    if (isSpecificVideoUrl(rawLink)) {
      const qs = `?url=${encodeURIComponent(rawLink)}`;
      API.tabs.create({ url: buildTargetUrl(route, qs, lang) });
      return;
    }

    // If user right-clicked on the For You feed, ask content.js for the exact active video URL first
    if (tabId) {
      try {
        API.tabs.sendMessage(tabId, { type: "GET_ACTIVE_TIKTOK" }, (resp) => {
          const detectedUrl = !API.runtime.lastError && resp?.kind === "video" ? resp.url : "";
          const qs = detectedUrl ? `?url=${encodeURIComponent(detectedUrl)}` : "";
          API.tabs.create({ url: buildTargetUrl(route, qs, lang) });
        });
        return;
      } catch {
        // fallback below
      }
    }
    API.tabs.create({ url: buildTargetUrl(route, "", lang) });
  });
}

API.contextMenus?.onClicked.addListener((info, tab) => {
  const targetLink = info.linkUrl || info.pageUrl || tab?.url || "";
  if (!targetLink) return;
  let route = "/";
  if (info.menuItemId === "tf-download-mp3") route = "/mp3-downloader";
  else if (info.menuItemId === "tf-ai-transcript") route = "/ai-transcript";
  openRouteForTab(route, targetLink, tab?.id);
});

API.tabs?.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === "complete") {
    updateBadgeForTab(tabId, changeInfo.url || tab?.url);
  }
});

API.tabs?.onActivated.addListener(({ tabId }) => {
  API.tabs.get(tabId, (tab) => {
    if (API.runtime.lastError) return;
    updateBadgeForTab(tabId, tab?.url);
  });
});

async function handleDirectExtract(url, format) {
  const resp = await fetch(`${BASE_URL}/api/v1/extract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url,
      hd: true,
      mode: format === "mp3" ? "audio" : "auto",
    }),
  });
  const json = await resp.json().catch(() => ({}));
  if (!resp.ok || !json?.ok || !json?.data) {
    throw new Error(json?.error || `Extraction failed (${resp.status})`);
  }

  const data = json.data;
  const author = (data.author?.uniqueId || "tiktok").replace(/[^a-zA-Z0-9._-]/g, "");
  const id = String(data.id || Date.now());
  const baseName = `tiktokfast-${author}-${id}`;

  // Multi-photo slideshows are best opened on the web app for 1-click ZIP gallery
  if (format !== "mp3" && Array.isArray(data.images) && data.images.length > 0 && !data.video?.noWatermarkUrl) {
    return { ok: true, isSlideshow: true, id, author };
  }

  let mediaUrl = "";
  let ext = "mp4";
  let filename = `${baseName}-hd`;

  if (format === "mp3") {
    mediaUrl = data.music?.url || "";
    ext = "mp3";
    filename = `${baseName}-audio`;
  } else {
    mediaUrl = data.video?.hdNoWatermarkUrl || data.video?.noWatermarkUrl || "";
    ext = "mp4";
    filename = data.video?.hdNoWatermarkUrl ? `${baseName}-hd` : `${baseName}-clean`;
  }

  if (!mediaUrl) {
    throw new Error("No direct media stream found for this post.");
  }

  const params = new URLSearchParams({ url: mediaUrl, filename, ext });
  return {
    ok: true,
    isSlideshow: false,
    streamUrl: `${BASE_URL}/api/v1/stream?${params.toString()}`,
    filename: `${filename}.${ext}`,
    id,
    author,
    title: data.title || "",
  };
}

API.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === "TIKTOK_CONTEXT_UPDATE" && sender?.tab?.id) {
    const tabId = sender.tab.id;
    if (msg.kind === "video") {
      API.action.setBadgeText({ tabId, text: "HD" });
      API.action.setBadgeBackgroundColor({ tabId, color: "#06b6d4" });
    } else if (msg.kind === "profile") {
      API.action.setBadgeText({ tabId, text: "PRO" });
      API.action.setBadgeBackgroundColor({ tabId, color: "#6366f1" });
    }
    return false;
  }

  if (msg?.type === "DIRECT_EXTRACT" && msg.url) {
    handleDirectExtract(msg.url, msg.format || "hd")
      .then((res) => sendResponse(res))
      .catch((err) =>
        sendResponse({
          ok: false,
          error: err instanceof Error ? err.message : "Extraction failed",
        })
      );
    return true; // keep async message channel open
  }

  return false;
});
