import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createLicenseDeps } from '../test-helpers.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import crypto from 'node:crypto';

// Load license.js with shims
const __dirname = dirname(fileURLToPath(import.meta.url));
const licenseSource = readFileSync(resolve(__dirname, '../../license.js'), 'utf-8');
const moduleShim = { exports: {} };
const licenseFactory = new Function('module', 'exports', 'chrome', 'crypto', licenseSource + '\nmodule.exports = module.exports;');
licenseFactory(moduleShim, moduleShim.exports, { storage: { local: null } }, crypto);
const { SnapLicense } = moduleShim.exports;

// The extension is fully free. These tests pin down that behavior:
// everyone is "Pro", nothing is gated, usage is still tracked, and
// getInstanceId is stable.

describe('License Module (free build)', () => {
  let deps;

  beforeEach(() => {
    deps = createLicenseDeps();
  });

  describe('getLicenseStatus()', () => {
    it('always reports Pro (everything unlocked)', async () => {
      const status = await SnapLicense.getLicenseStatus(deps);
      assert.equal(status.isPro, true);
    });
  });

  describe('Daily Usage Tracking', () => {
    it('returns fresh usage for a new day', async () => {
      const usage = await SnapLicense.getUsageToday(deps);
      assert.equal(usage.clips, 0);
      assert.equal(usage.prompts, 0);
      assert.equal(usage.sessions, 0);
      assert.equal(usage.bibliographies, 0);
      assert.equal(usage.date, new Date().toDateString());
    });

    it('returns existing usage for same day', async () => {
      const today = new Date().toDateString();
      await deps.storage.set({ dailyUsage: { date: today, clips: 3, prompts: 1, sessions: 0, bibliographies: 0 } });

      const usage = await SnapLicense.getUsageToday(deps);
      assert.equal(usage.clips, 3);
      assert.equal(usage.prompts, 1);
    });

    it('resets usage on new day', async () => {
      await deps.storage.set({ dailyUsage: { date: 'Wed Jan 01 2020', clips: 5, prompts: 1, sessions: 2, bibliographies: 1 } });

      const usage = await SnapLicense.getUsageToday(deps);
      assert.equal(usage.clips, 0);
    });

    it('incrementUsage bumps the correct type', async () => {
      await SnapLicense.getUsageToday(deps); // initialize
      const usage = await SnapLicense.incrementUsage('clips', deps);
      assert.equal(usage.clips, 1);
    });
  });

  describe('Feature access (all open)', () => {
    it('canClip always allows, with no daily limit', async () => {
      const today = new Date().toDateString();
      await deps.storage.set({ dailyUsage: { date: today, clips: 9999, prompts: 0, sessions: 0, bibliographies: 0 } });

      const result = await SnapLicense.canClip(deps);
      assert.equal(result.allowed, true);
    });

    it('canBuildPrompt always allows', async () => {
      const result = await SnapLicense.canBuildPrompt(deps);
      assert.equal(result.allowed, true);
    });

    it('canCaptureSession always allows', async () => {
      const result = await SnapLicense.canCaptureSession(deps);
      assert.equal(result.allowed, true);
    });

    it('canExportBibliography always allows', async () => {
      const result = await SnapLicense.canExportBibliography(deps);
      assert.equal(result.allowed, true);
    });

    it('canUseAutoCapture always allows', async () => {
      const result = await SnapLicense.canUseAutoCapture(deps);
      assert.equal(result.allowed, true);
    });

    it('canUseDeepCapture always allows', async () => {
      const result = await SnapLicense.canUseDeepCapture(deps);
      assert.equal(result.allowed, true);
    });

    it('canUseAutoDownload always allows', async () => {
      const result = await SnapLicense.canUseAutoDownload(deps);
      assert.equal(result.allowed, true);
    });

    it('canSummarize always allows', async () => {
      const result = await SnapLicense.canSummarize(deps);
      assert.equal(result.allowed, true);
    });
  });

  describe('getInstanceId()', () => {
    it('creates and stores a new instance ID', async () => {
      const id = await SnapLicense.getInstanceId(deps);
      assert.ok(id);
      assert.ok(typeof id === 'string');

      const stored = await deps.storage.get('instanceId');
      assert.equal(stored.instanceId, id);
    });

    it('returns existing instance ID', async () => {
      await deps.storage.set({ instanceId: 'existing-id' });
      const id = await SnapLicense.getInstanceId(deps);
      assert.equal(id, 'existing-id');
    });
  });
});
