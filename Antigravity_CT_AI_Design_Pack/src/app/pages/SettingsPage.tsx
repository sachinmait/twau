import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  HardDriveDownload,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANION_LIST } from '@/features/companions/companions';
import {
  clearOfflineCache,
  inspectOfflineStatus,
  prepareOfflineMode,
  type OfflineStatusSummary,
} from '@/features/offline/offlineManager';
import { useProgress } from '@/features/progress/ProgressContext';
import {
  exportEnvelopeToJson,
  exportProgressToSafeCsv,
  parseAndValidateImportJson,
  triggerTextDownload,
  type ImportValidationResult,
} from '@/features/progress/exportImport';
import type { FontScale } from '@/features/progress/storage';

export function SettingsPage() {
  const {
    envelope,
    storageStatus,
    setCompanion,
    setAlias,
    setGuestMode,
    setFontScale,
    setContrastMode,
    setReducedMotion,
    setAudioEnabled,
    importEnvelope,
    clearAllLocalData,
  } = useProgress();

  const [aliasInput, setAliasInput] = useState(envelope.alias);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [importText, setImportText] = useState('');
  const [importValidation, setImportValidation] = useState<ImportValidationResult | null>(null);
  const [offlineStatus, setOfflineStatus] = useState<OfflineStatusSummary>({
    state: 'not-prepared',
    cachedCount: 0,
    message: 'Checking local offline cache status...',
  });

  useEffect(() => {
    void inspectOfflineStatus().then(setOfflineStatus);
  }, []);

  const handleAliasSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAlias(aliasInput);
    setStatusMessage('Local explorer alias updated on this browser.');
  };

  const handleExportJson = () => {
    const json = exportEnvelopeToJson(envelope);
    triggerTextDownload(
      `ct-quest-backup-${envelope.profileId}.json`,
      json,
      'application/json;charset=utf-8',
    );
    setStatusMessage('Versioned JSON backup downloaded (anonymous local data only).');
  };

  const handleExportCsv = () => {
    const csv = exportProgressToSafeCsv(envelope);
    triggerTextDownload(
      `ct-quest-progress-${envelope.profileId}.csv`,
      csv,
      'text/csv;charset=utf-8',
    );
    setStatusMessage('Safe CSV progress summary exported.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      setImportValidation({
        ok: false,
        error: 'Backup file exceeds the 512 KiB safety limit.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportText(content);
      setImportValidation(parseAndValidateImportJson(content));
    };
    reader.readAsText(file);
  };

  const handlePreviewImport = () => {
    setImportValidation(parseAndValidateImportJson(importText));
  };

  const handleConfirmImport = () => {
    if (!importValidation?.ok || !importValidation.envelope) return;
    importEnvelope(importValidation.envelope);
    setAliasInput(importValidation.envelope.alias);
    setImportText('');
    setImportValidation(null);
    setStatusMessage('Validated backup restored to this browser.');
  };

  const handlePrepareOffline = async () => {
    setOfflineStatus({
      state: 'preparing',
      cachedCount: 0,
      message: 'Caching same-origin app files for offline use...',
    });
    const res = await prepareOfflineMode();
    setOfflineStatus(res);
    setStatusMessage(res.message);
  };

  const handleClearOffline = async () => {
    const res = await clearOfflineCache();
    setOfflineStatus(res);
    setStatusMessage(res.message);
  };

  const handleClear = () => {
    clearAllLocalData();
    setAliasInput('Explorer 1');
    setConfirmClear(false);
    setStatusMessage('All local CT Quest preferences and saved records have been cleared.');
  };

  return (
    <div className="stack-lg">
      <div className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </div>

      <section className="card stack-md" aria-labelledby="settings-heading">
        <div className="meta-row">
          <span className="pill pill-world">Settings, Accessibility &amp; Local Data</span>
          <span className={`pill ${storageStatus === 'ready' ? 'pill-ok' : 'pill-warn'}`}>
            Storage: {storageStatus}
          </span>
        </div>

        <h1 id="settings-heading">Preferences, Accessibility, Backup &amp; Offline</h1>

        {statusMessage && (
          <div className="banner banner-ok" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Explorer Alias & Guest Mode */}
        <form onSubmit={handleAliasSubmit} className="stack-sm">
          <h2 style={{ fontSize: '1.2rem' }}>Local Explorer Alias (No Personal Details)</h2>
          <div className="form-field">
            <label htmlFor="alias-input" className="form-label">
              Anonymous nickname for this browser (never enter your real full name, roll number,
              email or address)
            </label>
            <input
              id="alias-input"
              type="text"
              className="text-input"
              maxLength={24}
              value={aliasInput}
              disabled={envelope.guestMode}
              onChange={(e) => setAliasInput(e.target.value)}
            />
          </div>
          <div className="meta-row">
            <button type="submit" className="btn btn-primary" disabled={envelope.guestMode}>
              Save Alias Locally
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              aria-pressed={envelope.guestMode}
              onClick={() => {
                const next = !envelope.guestMode;
                setGuestMode(next);
                setStatusMessage(
                  next
                    ? 'Guest mode enabled: changes stay in memory only.'
                    : 'Local browser saving enabled.',
                );
              }}
            >
              {envelope.guestMode ? 'Guest Mode: ON (Click to Save Locally)' : 'Switch to Guest Mode'}
            </button>
          </div>
        </form>
      </section>

      {/* Preferred Virtual Mentor */}
      <section className="card stack-md" aria-labelledby="companion-pref-heading">
        <h2 id="companion-pref-heading" style={{ fontSize: '1.2rem' }}>
          Preferred Virtual Mentor
        </h2>
        <div className="companion-picker-grid" role="group" aria-label="Preferred mentor choice">
          {COMPANION_LIST.map((comp) => (
            <button
              key={comp.id}
              type="button"
              className="companion-btn"
              aria-pressed={envelope.preferences.companionId === comp.id}
              onClick={() => {
                setCompanion(comp.id);
                setStatusMessage(`Preferred mentor set to ${comp.name}.`);
              }}
            >
              <CompanionAvatar companionId={comp.id} size={52} decorative />
              <span>{comp.name}</span>
              <span style={{ fontWeight: 600, color: 'var(--ink-secondary)' }}>
                {comp.mentorTitle}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Accessibility Controls */}
      <section className="card stack-md" aria-labelledby="a11y-pref-heading">
        <h2 id="a11y-pref-heading" style={{ fontSize: '1.2rem' }}>
          Display, Motion &amp; Audio
        </h2>

        <div className="stack-sm">
          <span className="form-label" id="font-scale-label">
            Text size
          </span>
          <div className="segmented-bar" role="group" aria-labelledby="font-scale-label">
            {(
              [
                ['normal', 'Standard'],
                ['large', 'Large (+15%)'],
                ['xlarge', 'Extra Large (+30%)'],
              ] as [FontScale, string][]
            ).map(([scale, label]) => (
              <button
                key={scale}
                type="button"
                className="segmented-btn"
                aria-pressed={envelope.preferences.fontScale === scale}
                onClick={() => {
                  setFontScale(scale);
                  setStatusMessage(`Text size set to ${label}.`);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="meta-row">
          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={envelope.preferences.contrastMode === 'high'}
            onClick={() => {
              const next = envelope.preferences.contrastMode === 'high' ? 'standard' : 'high';
              setContrastMode(next);
              setStatusMessage(`Contrast mode set to ${next}.`);
            }}
          >
            High Contrast: {envelope.preferences.contrastMode === 'high' ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={envelope.preferences.reducedMotion}
            onClick={() => {
              const next = !envelope.preferences.reducedMotion;
              setReducedMotion(next);
              setStatusMessage(`Reduced motion ${next ? 'enabled' : 'disabled'}.`);
            }}
          >
            Reduced Motion: {envelope.preferences.reducedMotion ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={envelope.preferences.audioEnabled}
            onClick={() => {
              const next = !envelope.preferences.audioEnabled;
              setAudioEnabled(next);
              setStatusMessage(`Optional sound effects ${next ? 'enabled' : 'muted'}.`);
            }}
          >
            Sound Effects (Default Off): {envelope.preferences.audioEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </section>

      {/* Local Backup Export & Safe Validated Import */}
      <section className="card stack-md" aria-labelledby="backup-heading">
        <h2 id="backup-heading" style={{ fontSize: '1.2rem', marginBottom: 0 }}>
          Local Backup Export &amp; Import (JSON / CSV)
        </h2>
        <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
          Progress is saved only on this browser and is never synced automatically. Export a
          versioned JSON backup to move progress to another device, or export a safe CSV progress
          summary for teacher review.
        </p>

        <div className="meta-row">
          <button type="button" className="btn btn-primary" onClick={handleExportJson}>
            <Download size={18} aria-hidden="true" />
            <span>Export JSON Backup (v1)</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <FileSpreadsheet size={18} aria-hidden="true" />
            <span>Export Safe CSV Summary</span>
          </button>
        </div>

        <div className="sim-control-card stack-sm">
          <h3 style={{ fontSize: '1rem', marginBottom: 0 }}>
            Import Validated JSON Backup (Preview Before Applying)
          </h3>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="import-json-file" className="form-label">
              Choose a CT Quest JSON backup file (max 512 KiB)
            </label>
            <input
              id="import-json-file"
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="import-json-text" className="form-label">
              Or paste backup JSON to validate
            </label>
            <textarea
              id="import-json-text"
              className="text-area"
              rows={3}
              placeholder='{"exportFormat":"ct-quest-backup","schemaVersion":1,...}'
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                setImportValidation(null);
              }}
            />
          </div>
          <div className="meta-row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={!importText.trim()}
              onClick={handlePreviewImport}
            >
              <Upload size={16} aria-hidden="true" />
              <span>Validate &amp; Preview Backup</span>
            </button>
          </div>

          {importValidation && !importValidation.ok && (
            <div className="banner banner-warn" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <span>{importValidation.error}</span>
            </div>
          )}

          {importValidation?.ok && importValidation.preview && (
            <div className="banner banner-info stack-sm" role="status">
              <strong>Valid backup ready to restore:</strong>
              <span>
                Alias: <strong>{importValidation.preview.alias}</strong> · Schema v
                {importValidation.preview.schemaVersion} ·{' '}
                {importValidation.preview.completedMissions} completed missions (
                {importValidation.preview.independentMasteryCount} independent mastery) ·{' '}
                {importValidation.preview.draftsCount} saved drafts.
              </span>
              <div className="meta-row">
                <button type="button" className="btn btn-primary" onClick={handleConfirmImport}>
                  Confirm &amp; Restore Backup
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setImportValidation(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Opt-In Offline Readiness (Same-Origin PWA Cache) */}
      <section className="card stack-md" aria-labelledby="offline-heading">
        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <h2 id="offline-heading" style={{ fontSize: '1.2rem', marginBottom: 0 }}>
            Opt-In Offline Mode (Same-Origin Cache)
          </h2>
          <span
            className={`pill ${
              offlineStatus.state === 'ready'
                ? 'pill-ok'
                : offlineStatus.state === 'unsupported' || offlineStatus.state === 'error'
                  ? 'pill-warn'
                  : ''
            }`}
          >
            Offline status: {offlineStatus.state}
          </span>
        </div>

        <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>{offlineStatus.message}</p>

        <div className="meta-row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={offlineStatus.state === 'unsupported' || offlineStatus.state === 'preparing'}
            onClick={() => void handlePrepareOffline()}
          >
            <HardDriveDownload size={18} aria-hidden="true" />
            <span>
              {offlineStatus.state === 'ready'
                ? 'Refresh Offline Cache'
                : 'Prepare Offline Mode'}
            </span>
          </button>

          {offlineStatus.state === 'ready' && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void handleClearOffline()}
            >
              Clear Offline Cache (Keep Progress)
            </button>
          )}
        </div>
      </section>

      {/* What We Store & Reset */}
      <section className="card stack-md" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading" style={{ fontSize: '1.2rem' }}>
          <ShieldCheck
            size={20}
            aria-hidden="true"
            style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 8 }}
          />
          What this browser stores
        </h2>
        <p style={{ marginBottom: 0 }}>
          CT Quest runs entirely inside your browser from static files. It stores only your
          anonymous alias, mentor preference, display settings and worksheet progress in{' '}
          <code>localStorage</code>. Nothing is uploaded or synchronised automatically. On shared
          school devices, use Guest Mode or clear local data when finished. No camera, microphone,
          analytics or external AI APIs are used.
        </p>

        <div style={{ paddingTop: 12, borderTop: '2px solid var(--border-subtle)' }}>
          {!confirmClear ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 size={18} aria-hidden="true" />
              <span>Clear Local Data on This Browser</span>
            </button>
          ) : (
            <div className="banner banner-warn stack-sm" role="alert">
              <div className="meta-row">
                <AlertTriangle size={20} aria-hidden="true" />
                <strong>Confirm local data reset</strong>
              </div>
              <p style={{ marginBottom: 0 }}>
                This clears your saved alias, mentor preference, display settings and local mission
                progress in this browser.
              </p>
              <div className="meta-row">
                <button type="button" className="btn btn-danger" onClick={handleClear}>
                  Yes, Clear Local Data
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
