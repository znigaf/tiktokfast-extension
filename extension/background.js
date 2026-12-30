// TikTokFast Browser Extension v2.0.0 — Background Service Worker (Chrome / Edge / Brave / Firefox)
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

function detectTikTokContext(rawUrl) {
  if (!rawUrl || !rawUrl.includes("tiktok.com")) return { kind: "none" };
  try {
    const u = new URL(rawUrl);
    if (/\/(video|photo)\/\d+/.test(u.pathname) || /\/t\//.test(u.pathname)) {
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

API.contextMenus?.onClicked.addListener((info, tab) => {
  const targetLink = info.linkUrl || info.pageUrl || tab?.url || "";
  if (!targetLink) return;

  API.storage?.local?.get(["lang"], (cfg) => {
    const lang = cfg?.lang || "auto";
    const qs = `?url=${encodeURIComponent(targetLink)}`;
    let route = "/";
    if (info.menuItemId === "tf-download-mp3") route = "/mp3-downloader";
    else if (info.menuItemId === "tf-ai-transcript") route = "/ai-transcript";
    API.tabs.create({ url: buildTargetUrl(route, qs, lang) });
  });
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

API.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type === "TIKTOK_CONTEXT_UPDATE" && sender?.tab?.id) {
    const tabId = sender.tab.id;
    if (msg.kind === "video") {
      API.action.setBadgeText({ tabId, text: "HD" });
      API.action.setBadgeBackgroundColor({ tabId, color: "#06b6d4" });
    } else if (msg.kind === "profile") {
      API.action.setBadgeText({ tabId, text: "PRO" });
      API.action.setBadgeBackgroundColor({ tabId, color: "#6366f1" });
    }
  }
});
