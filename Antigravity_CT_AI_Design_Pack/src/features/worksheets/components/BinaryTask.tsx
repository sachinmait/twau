import { Binary, CheckCircle2, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import {
  BIT_WEIGHTS_5,
  bits5ToDecimal,
  evaluateBinary,
  parsePixelRows8x8,
  type BinaryAnswer,
} from '@/features/engines/binary/binaryEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { BinaryTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface BinaryTaskProps {
  task: BinaryTaskConfig;
  mode: WorksheetMode;
  savedValue: BinaryAnswer | null;
  checkRecord?: TaskCheckRecord;
  replayActive: boolean;
  onToggleReplay: (active: boolean) => void;
  onChange: (next: BinaryAnswer) => void;
  onCheck: (record: TaskCheckRecord, isReplay: boolean) => void;
}

const EMPTY_ROWS_8X8 = Array.from({ length: 8 }, () => '00000000');

export function BinaryTask({
  task,
  mode,
  savedValue,
  checkRecord,
  replayActive,
  onToggleReplay,
  onChange,
  onCheck,
}: BinaryTaskProps) {
  const activeCfg = replayActive && task.replayVariant ? task.replayVariant.config : task.config;
  const activePrompt = replayActive && task.replayVariant ? task.replayVariant.prompt : task.prompt;
  const activeHint = replayActive && task.replayVariant ? task.replayVariant.hint : task.hint;
  const value = savedValue ?? {};

  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted) && !replayActive);

  const bits5 = value.bits5 ?? [0, 0, 0, 0, 0];
  const pixelRows = value.pixelRows && value.pixelRows.length === 8 ? value.pixelRows : EMPTY_ROWS_8X8;
  const rawCodeInput = value.rawCodeInput ?? '';

  const toggleBit5 = (idx: number) => {
    const next = [...bits5] as (0 | 1)[];
    next[idx] = next[idx] === 1 ? 0 : 1;
    onChange({ ...value, bits5: next });
  };

  const togglePixel = (r: number, c: number) => {
    const next = pixelRows.map((row, rowIdx) => {
      if (rowIdx !== r) return row;
      const chars = row.split('');
      chars[c] = chars[c] === '1' ? '0' : '1';
      return chars.join('');
    });
    onChange({ ...value, pixelRows: next });
  };

  const handleCheck = () => {
    const res = evaluateBinary(
      { ...value, bits5, pixelRows, rawCodeInput },
      activeCfg,
    );
    onCheck(
      {
        passed: res.passed,
        assisted,
        feedback: res.feedback.text,
        status: res.passed ? 'checked' : 'needs-revision',
      },
      replayActive,
    );
  };

  const decodedPreview =
    activeCfg.mode === 'pixel8x8' && activeCfg.subMode === 'decode'
      ? parsePixelRows8x8(rawCodeInput)
      : null;

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <Binary size={14} aria-hidden="true" />
          <span>
            {activeCfg.mode === 'bits5' ? '5-Bit Binary Cards' : '8×8 Pixel Studio'} (
            {task.id.toUpperCase()})
          </span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Exact Match!' : 'Keep Adjusting'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {activePrompt}
      </h3>

      {activeCfg.mode === 'bits5' ? (
        <div className="stack-md">
          <div className="bit-cards-row" role="group" aria-label="Five binary place-value cards">
            {BIT_WEIGHTS_5.map((weight, idx) => {
              const on = bits5[idx] === 1;
              return (
                <button
                  key={weight}
                  type="button"
                  className={`bit-card ${on ? 'bit-card-on' : ''}`}
                  aria-pressed={on}
                  onClick={() => toggleBit5(idx)}
                >
                  <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Place {weight}</span>
                  <span style={{ fontSize: '1.75rem', fontWeight: 800 }}>{on ? '1' : '0'}</span>
                  <span style={{ fontSize: '0.8rem' }}>{on ? 'ON' : 'OFF'}</span>
                </button>
              );
            })}
          </div>

          <div className="banner banner-info">
            <span>
              <strong>Binary string:</strong> <code>{bits5.join('')}</code> ·{' '}
              <strong>Decimal total:</strong> <strong>{bits5ToDecimal(bits5)}</strong> (Target:{' '}
              <strong>{activeCfg.targetDecimal}</strong>)
              {activeCfg.explainZeroNote ? ` — ${activeCfg.explainZeroNote}` : ''}
            </span>
          </div>
        </div>
      ) : activeCfg.subMode === 'encode' ? (
        <div className="grid-workbench">
          <div className="stack-sm">
            <span className="form-label">8×8 Pixel Grid (Click or press Space/Enter to toggle)</span>
            <div className="pixel-grid-8x8" role="group" aria-label="8 by 8 pixel art grid">
              {pixelRows.map((row, r) =>
                row.split('').map((bit, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={`pixel-cell ${bit === '1' ? 'pixel-cell-on' : ''}`}
                    aria-label={`Row ${r + 1} Column ${c + 1}: ${bit === '1' ? 'On (1)' : 'Off (0)'}`}
                    aria-pressed={bit === '1'}
                    onClick={() => togglePixel(r, c)}
                  />
                )),
              )}
            </div>
          </div>

          <div className="stack-sm">
            <span className="form-label">Live Encoded Binary Rows (8 rows × 8 bits)</span>
            <pre className="binary-code-box" aria-label="Encoded 8 by 8 binary rows">
              {pixelRows.join('\n')}
            </pre>
            {activeCfg.targetRows && (
              <details>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
                  Show Target Reference Pattern Code
                </summary>
                <pre className="binary-code-box" style={{ marginTop: 8 }}>
                  {activeCfg.targetRows.join('\n')}
                </pre>
              </details>
            )}
          </div>
        </div>
      ) : (
        <div className="stack-md">
          {activeCfg.partnerCodeHint && (
            <div className="banner banner-info">
              <div>
                <strong>Partner&rsquo;s Binary Postcard Code (enter or copy into the decoder below):</strong>
                <pre className="binary-code-box" style={{ marginTop: 8, marginBottom: 0 }}>
                  {activeCfg.partnerCodeHint}
                </pre>
              </div>
            </div>
          )}

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`bin-decode-${task.id}`} className="form-label">
              Enter 8 rows of 8 bits (only 0 and 1):
            </label>
            <textarea
              id={`bin-decode-${task.id}`}
              className="text-input"
              rows={8}
              style={{ fontFamily: 'monospace', maxWidth: 320 }}
              value={rawCodeInput}
              onChange={(e) => onChange({ ...value, rawCodeInput: e.target.value })}
            />
          </div>

          {decodedPreview?.valid && (
            <div className="stack-sm">
              <span className="form-label">Decoded 8×8 Picture Preview</span>
              <div
                className="pixel-grid-8x8"
                role="img"
                aria-label="Decoded 8 by 8 pixel picture"
              >
                {decodedPreview.rows.map((row, r) =>
                  row.split('').map((bit, c) => (
                    <div
                      key={`d-${r}-${c}`}
                      className={`pixel-cell ${bit === '1' ? 'pixel-cell-on' : ''}`}
                    />
                  )),
                )}
              </div>
            </div>
          )}

          {activeCfg.decodeOptions && (
            <div className="stack-sm">
              <span className="form-label">What picture appeared on the decoded postcard?</span>
              <div className="choice-grid" role="radiogroup" aria-label="Decoded picture identity">
                {activeCfg.decodeOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={value.decodedChoiceId === opt.id}
                    className={`choice-card ${
                      value.decodedChoiceId === opt.id ? 'choice-card-selected' : ''
                    }`}
                    onClick={() => onChange({ ...value, decodedChoiceId: opt.id })}
                  >
                    <span className="choice-dot" aria-hidden="true" />
                    <span>{opt.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Binary</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            onChange({
              bits5: [0, 0, 0, 0, 0],
              pixelRows: EMPTY_ROWS_8X8,
              rawCodeInput: '',
              decodedChoiceId: null,
            })
          }
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset</span>
        </button>
        {task.replayVariant && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onToggleReplay(!replayActive)}
          >
            <RefreshCw size={18} aria-hidden="true" />
            <span>{replayActive ? 'Back to Main' : 'Try Replay Variant'}</span>
          </button>
        )}
      </div>

      {checkRecord && (
        <div
          className={`banner ${checkRecord.passed ? 'banner-ok' : 'banner-warn'}`}
          role="status"
          aria-live="polite"
        >
          {checkRecord.passed ? (
            <CheckCircle2 size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
          ) : (
            <XCircle size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
          )}
          <span>{checkRecord.feedback}</span>
        </div>
      )}

      <HintLadderBox
        hint={activeHint}
        hintLadder={replayActive ? undefined : task.hintLadder}
        mode={mode}
        onRevealWorkedExample={() => setAssisted(true)}
      />
    </div>
  );
}
