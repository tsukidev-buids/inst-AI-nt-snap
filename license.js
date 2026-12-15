// Inst-AI-nt Snap - Feature access
// This extension is 100% free. Everything's unlocked. No keys, no limits.
// If you like it, there's a tip jar in the options page. That's it.

// Ko-fi tip page (optional donation, not required for anything)
const DONATE_URL = 'https://ko-fi.com/tsukidev';

// --- Default dependencies (chrome APIs) ---

function getDefaultDeps() {
  return {
    storage: chrome.storage.local,
    crypto: globalThis.crypto
  };
}

// --- "License" status ---
// Kept for backwards compatibility with callers. Everyone's unlocked.

async function getLicenseStatus() {
  return { isPro: true, key: null, validatedAt: null };
}

// --- Usage tracking ---
// Still counts clips per day so the UI can show a friendly "clips today"
// number if it wants. Never gates anything.

async function getUsageToday(deps) {
  const { storage } = deps || getDefaultDeps();
  const data = await storage.get('dailyUsage');
  const dailyUsage = data.dailyUsage || {};
  const today = new Date().toDateString();

  if (dailyUsage.date !== today) {
    const fresh = { date: today, clips: 0, prompts: 0, sessions: 0, bibliographies: 0 };
    await storage.set({ dailyUsage: fresh });
    return fresh;
  }

  return dailyUsage;
}

async function incrementUsage(type, deps) {
  const { storage } = deps || getDefaultDeps();
  const usage = await getUsageToday(deps);
  usage[type] = (usage[type] || 0) + 1;
  await storage.set({ dailyUsage: usage });
  return usage;
}

// --- Feature gating ---
// All open. Every one of these returns allowed. Kept as functions so the
// rest of the codebase doesn't need to know the gates are gone.

async function canClip() { return { allowed: true }; }
async function canBuildPrompt() { return { allowed: true }; }
async function canCaptureSession() { return { allowed: true }; }
async function canExportBibliography() { return { allowed: true }; }
async function canUseAutoCapture() { return { allowed: true }; }
async function canUseDeepCapture() { return { allowed: true }; }
async function canUseAutoDownload() { return { allowed: true }; }
async function canSummarize() { return { allowed: true }; }

// --- Helpers ---

async function getInstanceId(deps) {
  const { storage, crypto: cryptoImpl } = deps || getDefaultDeps();
  const data = await storage.get('instanceId');
  if (data.instanceId) return data.instanceId;

  const id = cryptoImpl.randomUUID();
  await storage.set({ instanceId: id });
  return id;
}

// --- Exports for testing (CJS-compatible) ---

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SnapLicense: {
      DONATE_URL,
      getLicenseStatus,
      getUsageToday,
      incrementUsage,
      canClip,
      canBuildPrompt,
      canCaptureSession,
      canExportBibliography,
      canUseAutoCapture,
      canUseDeepCapture,
      canUseAutoDownload,
      canSummarize,
      getInstanceId
    }
  };
}
