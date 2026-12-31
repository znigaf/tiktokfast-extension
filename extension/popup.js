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

function isSpecificVideoUrl(rawUrl) {
  if (!rawUrl) return false;
  return (
    /\/(video|photo|story|v)\/\d+/i.test(rawUrl) ||
    /\/t\/[a-zA-Z0-9_-]+/i.test(rawUrl) ||
    /(vm|vt)\.tiktok\.com\/.+/i.test(rawUrl) ||
    /douyin\.com\/.+/i.test(rawUrl)
  );
}

function getLangPrefix() {
  const chosen = langSelect.value;
  if (chosen && chosen !== "auto") return chosen === "en" ? "" : `/${chosen}`;
  const uiLang = (API.i18n?.getUILanguage?.() || "en").toLowerCase().split("-")[0];
  return SUPPORTED_PREFIXES.includes(uiLang) ? `/${uiLang}` : "";
}

function getBestVideoUrl() {
  const typed = (urlInput.value || "").trim();
  if (isSpecificVideoUrl(typed)) return typed;
  if (isSpecificVideoUrl(detectedContext.url)) return detectedContext.url;
  return "";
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

  const targetUrl = getBestVideoUrl();
  const qs = targetUrl ? `?url=${encodeURIComponent(targetUrl)}` : "";
  return `${BASE_URL}${path}${qs}`;
}

function applyDetected(ctx) {
  detectedContext = ctx || { kind: "none", url: "", username: "" };
  if (ctx?.kind === "video" && isSpecificVideoUrl(ctx.url)) {
    statusBox.classList.remove("idle");
    const authorPart = ctx.username ? ` (@${ctx.username})` : "";
    statusText.textContent = ctx.fromFeed
      ? `Active For You video detected${authorPart} — Ready!`
      : `TikTok Video Detected${authorPart} — Ready for HD!`;
    urlInput.value = ctx.url;
    primaryBtn.textContent = "⚡ Download HD Now (1-Click)";
  } else if (ctx?.kind === "profile" && ctx.username) {
    statusBox.classList.remove("idle");
    statusText.textContent = `Creator @${ctx.username} detected — Ready to analyze!`;
    if (ctx.url) urlInput.value = ctx.url;
    primaryBtn.textContent = `📊 Analyze @${ctx.username} Analytics`;
  } else {
    statusBox.classList.add("idle");
    statusText.textContent = "Play any TikTok video or paste a direct video link";
    // Never pre-fill bare https://www.tiktok.com/ homepage URL into the box!
    if (!isSpecificVideoUrl(urlInput.value)) {
      urlInput.value = "";
    }
    primaryBtn.textContent = "⚡ Download HD Video (No Watermark)";
  }
}

// Load saved settings
API.storage?.local?.get(["autoPrompt", "lang"], (cfg) => {
  if (cfg) {
    if (typeof cfg.autoPrompt === "boolean") autoPromptToggle.checked = cfg.autoPrompt;
    if (typeof cfg.lang === "string") langSelect.value = cfg.lang;
  }
});

// Detect active TikTok tab + ask content script for exact 2026 For You playing video URL
API.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs?.[0];
  if (!tab) return;
  activeTabId = tab.id;
  const tabUrl = tab.url || "";

  if (tabUrl.includes("tiktok.com")) {
    if (isSpecificVideoUrl(tabUrl)) {
      applyDetected({ kind: "video", url: tabUrl.split("?")[0] });
    } else {
      const m = tabUrl.match(/tiktok\.com\/@([a-zA-Z0-9._-]+)\/?$/);
      if (m) applyDetected({ kind: "profile", username: m[1], url: tabUrl.split("?")[0] });
      else applyDetected({ kind: "feed", url: "" });
    }

    // Ask content.js for exact active playing video in For You / Following / Explore feed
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

function triggerDirectFromPopup(format) {
  const videoUrl = getBestVideoUrl();
  if (!videoUrl) {
    API.tabs.create({ url: buildTargetUrl(format === "mp3" ? "/mp3-downloader" : "/") });
    return;
  }

  const prevLabel = primaryBtn.textContent;
  primaryBtn.disabled = true;
  primaryBtn.textContent = format === "mp3" ? "⏳ Extracting MP3..." : "⏳ Extracting HD MP4...";

  API.runtime.sendMessage({ type: "DIRECT_EXTRACT", url: videoUrl, format }, (res) => {
    primaryBtn.disabled = false;
    if (API.runtime.lastError || !res || !res.ok) {
      primaryBtn.textContent = prevLabel;
      API.tabs.create({ url: buildTargetUrl(format === "mp3" ? "/mp3-downloader" : "/") });
      return;
    }
    if (res.isSlideshow) {
      primaryBtn.textContent = prevLabel;
      API.tabs.create({ url: buildTargetUrl("/slideshow-downloader") });
      return;
    }

    const a = document.createElement("a");
    a.href = res.streamUrl;
    a.download = res.filename || "tiktokfast-hd.mp4";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1500);

    primaryBtn.textContent = "✅ Download Started!";
    statusBox.classList.remove("idle");
    statusText.textContent = `Saved ${res.filename}`;
    setTimeout(() => {
      primaryBtn.textContent = prevLabel;
    }, 3000);
  });
}

primaryBtn.addEventListener("click", () => {
  if (detectedContext.kind === "profile" && !getBestVideoUrl()) {
    API.tabs.create({ url: buildTargetUrl("/analytics") });
    return;
  }
  triggerDirectFromPopup("hd");
});

document.querySelectorAll(".tile").forEach((btn) => {
  btn.addEventListener("click", () => {
    const route = btn.getAttribute("data-route") || "/";
    if (route === "/mp3-downloader" && getBestVideoUrl()) {
      triggerDirectFromPopup("mp3");
      return;
    }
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
