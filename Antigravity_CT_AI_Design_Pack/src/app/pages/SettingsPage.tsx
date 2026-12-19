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
    message: 'Checking whether offline lessons are ready...',
  });

  useEffect(() => {
    void inspectOfflineStatus().then(setOfflineStatus);
  }, []);

  const handleAliasSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAlias(aliasInput);
    setStatusMessage('Your nickname has been saved.');
  };

  const handleExportJson = () => {
    const json = exportEnvelopeToJson(envelope);
    triggerTextDownload(
      `ct-quest-progress-${envelope.profileId}.json`,
      json,
      'application/json;charset=utf-8',
    );
    setStatusMessage('Your progress file has been saved. Keep it somewhere safe.');
  };

  const handleExportCsv = () => {
    const csv = exportProgressToSafeCsv(envelope);
    triggerTextDownload(
      `ct-quest-progress-${envelope.profileId}.csv`,
      csv,
      'text/csv;charset=utf-8',
    );
    setStatusMessage('A progress summary has been downloaded for your teacher.');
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
    setStatusMessage('Your saved progress has been restored.');
  };

  const handlePrepareOffline = async () => {
    setOfflineStatus({
      state: 'preparing',
      cachedCount: 0,
      message: 'Preparing offline lessons...',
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
    setStatusMessage('Your saved progress and preferences have been removed from this device.');
  };

  return (
    <div className="stack-lg">
      <div className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </div>

      <section className="card stack-md" aria-labelledby="settings-heading">
        <div className="meta-row">
          <span className={`pill ${storageStatus === 'ready' ? 'pill-ok' : 'pill-warn'}`}>
            {storageStatus === 'ready'
              ? 'Progress saves on this device'
              : 'Progress may not be saved'}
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
          <h2 style={{ fontSize: '1.2rem' }}>My nickname</h2>
          <div className="form-field">
            <label htmlFor="alias-input" className="form-label">
              Choose a nickname. Do not use your real name or other private details.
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
              Save nickname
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
                    ? 'Progress will not be kept after this visit.'
                    : 'Progress will be saved on this device.',
                );
              }}
            >
              {envelope.guestMode ? 'Turn on saving' : 'Do not save on this device'}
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
          Save or restore my progress
        </h2>
        <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
          Progress stays in this browser on this device. Save a copy before moving to another
          device. Anyone with the file can see what it contains.
        </p>

        <div className="meta-row">
          <button type="button" className="btn btn-primary" onClick={handleExportJson}>
            <Download size={18} aria-hidden="true" />
            <span>Save My Progress</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <FileSpreadsheet size={18} aria-hidden="true" />
            <span>Download a teacher summary</span>
          </button>
        </div>

        <div className="sim-control-card stack-sm">
          <h3 style={{ fontSize: '1rem', marginBottom: 0 }}>
            Restore My Progress
          </h3>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="import-json-file" className="form-label">
              Choose a saved progress file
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
              Or paste saved progress to check it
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
              <span>Check saved progress</span>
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
              <strong>Saved progress is ready:</strong>
              <span>
                Alias: <strong>{importValidation.preview.alias}</strong> · Schema v
                {importValidation.preview.schemaVersion} ·{' '}
                {importValidation.preview.completedMissions} completed missions (
                {importValidation.preview.independentMasteryCount} independent mastery) ·{' '}
                {importValidation.preview.draftsCount} saved drafts.
              </span>
              <div className="meta-row">
                <button type="button" className="btn btn-primary" onClick={handleConfirmImport}>
                  Restore progress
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
            Learn offline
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
            {offlineStatus.state === 'ready'
              ? 'Offline copy ready'
              : offlineStatus.state === 'preparing'
                ? 'Preparing offline copy'
                : 'Offline copy not ready'}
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
                ? 'Update offline lessons'
                : 'Prepare lessons'}
            </span>
          </button>

          {offlineStatus.state === 'ready' && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void handleClearOffline()}
            >
              Remove offline lessons (keep progress)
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
          Your nickname, preferences and learning progress stay in this browser on this device.
          They are not sent to CT Quest or synced to another device. On a shared device, choose not
          to save or remove your progress when you finish. Save a copy first if you may want it
          later.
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
