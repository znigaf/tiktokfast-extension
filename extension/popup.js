const API = typeof browser !== "undefined" ? browser : chrome;
const BASE_URL = "https://tiktokfast.com";
const SUPPORTED_PREFIXES = ["ar", "fr", "es", "pt", "id", "vi", "tr"];

const urlInput = document.getElementById("urlInput");
const statusBox = document.getElementById("statusBox");
const statusText = document.getElementById("statusText");
const primaryBtn = document.getElementById("primaryBtn");
const autoPromptToggle = document.getElementById("autoPromptToggle");
const langSelect = document.getElementById("langSelect");

let activeTabId = null;
let detectedContext = { kind: "none", url: "", username: "" };

function getLangPrefix() {
  const chosen = langSelect.value;
  if (chosen && chosen !== "auto") return chosen === "en" ? "" : `/${chosen}`;
  const uiLang = (API.i18n?.getUILanguage?.() || "en").toLowerCase().split("-")[0];
  return SUPPORTED_PREFIXES.includes(uiLang) ? `/${uiLang}` : "";
}

function buildTargetUrl(route) {
  const prefix = getLangPrefix();
  const path = route === "/" ? (prefix || "/") : `${prefix}${route}`;
  const typed = (urlInput.value || "").trim();

  if (route === "/analytics" || route === "/tiktok-follower-counter" || route === "/tiktok-money-calculator") {
    const userMatch = typed.match(/tiktok\.com\/@([a-zA-Z0-9._-]+)/);
    const uname = detectedContext.username || (userMatch ? userMatch[1] : "");
    return uname ? `${BASE_URL}${path}?user=${encodeURIComponent(uname)}` : `${BASE_URL}${path}`;
  }

  const targetUrl = typed.includes("tiktok.com") ? typed : detectedContext.url;
  const qs = targetUrl && targetUrl.includes("tiktok.com") ? `?url=${encodeURIComponent(targetUrl)}` : "";
  return `${BASE_URL}${path}${qs}`;
}

function applyDetected(ctx) {
  detectedContext = ctx || { kind: "none", url: "", username: "" };
  if (ctx?.kind === "video") {
    statusBox.classList.remove("idle");
    statusText.textContent = ctx.fromFeed
      ? "Active TikTok feed video detected — Ready for HD!"
      : "TikTok Video Detected — Ready for 1-Click HD!";
    if (ctx.url) urlInput.value = ctx.url;
    primaryBtn.textContent = "⚡ Download Detected Video (HD)";
  } else if (ctx?.kind === "profile" && ctx.username) {
    statusBox.classList.remove("idle");
    statusText.textContent = `Creator @${ctx.username} detected — Ready to analyze!`;
    if (ctx.url) urlInput.value = ctx.url;
    primaryBtn.textContent = `📊 Analyze @${ctx.username} Analytics`;
  } else if (ctx?.url && ctx.url.includes("tiktok.com")) {
    statusBox.classList.remove("idle");
    statusText.textContent = "TikTok open — Click a video or paste a link";
    urlInput.value = ctx.url;
  }
}

// Load saved settings
API.storage?.local?.get(["autoPrompt", "lang"], (cfg) => {
  if (cfg) {
    if (typeof cfg.autoPrompt === "boolean") autoPromptToggle.checked = cfg.autoPrompt;
    if (typeof cfg.lang === "string") langSelect.value = cfg.lang;
  }
});

// Detect active TikTok tab + ask content script for viewport scrolling video URL
API.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs?.[0];
  if (!tab) return;
  activeTabId = tab.id;
  const tabUrl = tab.url || "";

  if (tabUrl.includes("tiktok.com")) {
    // Fallback detection from URL immediately
    if (/\/(video|photo)\/\d+/.test(tabUrl)) {
      applyDetected({ kind: "video", url: tabUrl });
    } else {
      const m = tabUrl.match(/tiktok\.com\/@([a-zA-Z0-9._-]+)\/?$/);
      if (m) applyDetected({ kind: "profile", username: m[1], url: tabUrl });
      else applyDetected({ kind: "feed", url: tabUrl });
    }

    // Ask content.js for exact active playing video in feed
    try {
      API.tabs.sendMessage(tab.id, { type: "GET_ACTIVE_TIKTOK" }, (resp) => {
        if (API.runtime.lastError || !resp) return;
        applyDetected(resp);
      });
    } catch {
      // ignore
    }
  }
});

primaryBtn.addEventListener("click", () => {
  const route = detectedContext.kind === "profile" ? "/analytics" : "/";
  API.tabs.create({ url: buildTargetUrl(route) });
});

document.querySelectorAll(".tile").forEach((btn) => {
  btn.addEventListener("click", () => {
    const route = btn.getAttribute("data-route") || "/";
    API.tabs.create({ url: buildTargetUrl(route) });
  });
});

function saveSettings() {
  const next = { autoPrompt: autoPromptToggle.checked, lang: langSelect.value };
  API.storage?.local?.set(next);
  if (activeTabId) {
    try {
      API.tabs.sendMessage(activeTabId, { type: "SETTINGS_UPDATED", settings: next });
    } catch {
      // ignore
    }
  }
}

autoPromptToggle.addEventListener("change", saveSettings);
langSelect.addEventListener("change", saveSettings);
