import { CheckCircle2, Grid3x3, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  convolve3x3,
  EDGE_KERNELS,
  evaluatePixelsEdges,
  type KernelId,
  type PixelsEdgesAnswer,
} from '@/features/engines/pixelsEdges/pixelsEdgesEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { PixelsEdgesTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface PixelsEdgesTaskProps {
  task: PixelsEdgesTaskConfig;
  mode: WorksheetMode;
  savedValue: PixelsEdgesAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: PixelsEdgesAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function PixelsEdgesTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: PixelsEdgesTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const [inspectCell, setInspectCell] = useState<{ r: number; c: number }>({ r: 1, c: 1 });

  const value: PixelsEdgesAnswer = savedValue ?? {
    grid: task.config.initialGrid.map((row) => [...row]),
    kernelId: task.config.defaultKernel,
    editedAnyPixel: false,
    selectedOptionId: null,
  };

  const kernel = EDGE_KERNELS[value.kernelId] ?? EDGE_KERNELS.vertical;
  const outputMatrix = useMemo(
    () => convolve3x3(value.grid, kernel.weights),
    [value.grid, kernel.weights],
  );

  const cyclePixel = (r: number, c: number) => {
    const nextGrid = value.grid.map((row, ri) =>
      row.map((cell, ci) => (ri === r && ci === c ? (cell >= 9 ? 0 : cell === 0 ? 9 : 0) : cell)),
    );
    onChange({ ...value, grid: nextGrid, editedAnyPixel: true });
  };

  const setKernel = (kernelId: KernelId) => {
    onChange({ ...value, kernelId });
  };

  const handleReset = () => {
    setInspectCell({ r: 1, c: 1 });
    onChange({
      grid: task.config.initialGrid.map((row) => [...row]),
      kernelId: task.config.defaultKernel,
      editedAnyPixel: false,
      selectedOptionId: null,
    });
  };

  const handleCheck = () => {
    const res = evaluatePixelsEdges(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  // Compute formula breakdown for the inspected 3x3 patch
  const terms: string[] = [];
  let sum = 0;
  for (let kr = 0; kr < 3; kr += 1) {
    for (let kc = 0; kc < 3; kc += 1) {
      const p = value.grid[inspectCell.r + kr]?.[inspectCell.c + kc] ?? 0;
      const w = kernel.weights[kr]?.[kc] ?? 0;
      if (w !== 0) {
        terms.push(`(${p}×${w})`);
      }
      sum += p * w;
    }
  }

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <Grid3x3 size={14} aria-hidden="true" />
          <span>Pixel Matrix & 3×3 Edge Filter Lab ({task.id.toUpperCase()})</span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed
              ? checkRecord.assisted
                ? 'Verified (Assisted)'
                : 'Verified Independently'
              : 'Needs Revision'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      {/* Kernel selector */}
      <div className="meta-row" role="group" aria-label="Choose 3 by 3 edge filter kernel">
        {(Object.values(EDGE_KERNELS) as (typeof EDGE_KERNELS)[KernelId][]).map((k) => {
          const active = value.kernelId === k.id;
          return (
            <button
              key={k.id}
              type="button"
              className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={active}
              onClick={() => setKernel(k.id)}
            >
              {k.name}
            </button>
          );
        })}
      </div>

      <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
        <strong>{kernel.name}:</strong> {kernel.description} Tap any pixel in the 5×5 input grid
        to toggle brightness (0 = dark, 9 = bright), or tap any cell in the 3×3 output matrix to
        inspect its exact multiply-and-add calculation!
      </p>

      {/* Side-by-side matrices */}
      <div className="matrix-lab-grid">
        {/* 5x5 Input Pixel Matrix */}
        <div className="matrix-panel stack-sm">
          <h4 style={{ marginBottom: 0 }}>1. Input Pixels (5×5)</h4>
          <div className="pixel-matrix-5x5" role="group" aria-label="5 by 5 editable pixel grid">
            {value.grid.map((row, r) =>
              row.map((val, c) => {
                const inPatch =
                  r >= inspectCell.r &&
                  r < inspectCell.r + 3 &&
                  c >= inspectCell.c &&
                  c < inspectCell.c + 3;
                const shade = Math.round(255 - (val / 9) * 200);
                const textColor = val >= 5 ? '#ffffff' : '#0f172a';
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={`matrix-cell-btn ${inPatch ? 'matrix-cell-patch' : ''}`}
                    style={{ background: `rgb(${shade},${shade},${shade})`, color: textColor }}
                    aria-label={`Row ${r + 1} Column ${c + 1} brightness ${val} — tap to toggle`}
                    onClick={() => cyclePixel(r, c)}
                  >
                    {val}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        {/* 3x3 Kernel Matrix */}
        <div className="matrix-panel stack-sm">
          <h4 style={{ marginBottom: 0 }}>2. Filter Kernel (3×3)</h4>
          <div className="pixel-matrix-3x3" aria-label="3 by 3 filter weights">
            {kernel.weights.map((row, r) =>
              row.map((w, c) => (
                <div
                  key={`${r}-${c}`}
                  className={`matrix-static-cell ${
                    w > 0 ? 'cm-diag' : w < 0 ? 'cm-offdiag' : ''
                  }`}
                >
                  {w > 0 ? `+${w}` : w}
                </div>
              )),
            )}
          </div>
        </div>

        {/* 3x3 Output Edge Response Matrix */}
        <div className="matrix-panel stack-sm">
          <h4 style={{ marginBottom: 0 }}>3. Edge Response (3×3)</h4>
          <div className="pixel-matrix-3x3" role="group" aria-label="3 by 3 computed edge response">
            {outputMatrix.map((row, r) =>
              row.map((val, c) => {
                const selected = inspectCell.r === r && inspectCell.c === c;
                const strong = Math.abs(val) >= 9;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={`matrix-cell-btn ${strong ? 'matrix-edge-strong' : ''} ${
                      selected ? 'matrix-cell-selected' : ''
                    }`}
                    aria-pressed={selected}
                    aria-label={`Output cell (${r + 1},${c + 1}) response ${val}`}
                    onClick={() => setInspectCell({ r, c })}
                  >
                    {val > 0 ? `+${val}` : val}
                  </button>
                );
              }),
            )}
          </div>
        </div>
      </div>

      {/* Live Multiply-and-Add Formula Bar */}
      <div className="code-rule-box" aria-live="polite">
        <strong>
          Inspecting Output Cell ({inspectCell.r + 1}, {inspectCell.c + 1}):
        </strong>
        <code>
          {terms.join(' + ')} = <strong>{sum}</strong>
        </code>
      </div>

      {/* Concept Check */}
      <fieldset className="stack-sm" style={{ border: 'none', padding: 0, margin: 0 }}>
        <legend className="form-label">{task.config.questionPrompt}</legend>
        <div className="stack-sm">
          {task.config.questionOptions.map((opt) => {
            const selected = value.selectedOptionId === opt.id;
            return (
              <label
                key={opt.id}
                className={`choice-option ${selected ? 'choice-option-selected' : ''}`}
              >
                <input
                  type="radio"
                  name={`pe-q-${task.id}`}
                  checked={selected}
                  onChange={() => onChange({ ...value, selectedOptionId: opt.id })}
                />
                <span>{opt.text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Verify Matrix Filter & Answer</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Pixels</span>
        </button>
      </div>

      {checkRecord && (
        <div
          className={`banner ${checkRecord.passed ? 'banner-ok' : 'banner-warn'}`}
          role="status"
          aria-live="polite"
        >
          <span>{checkRecord.feedback}</span>
        </div>
      )}

      <HintLadderBox
        hint={task.hint}
        hintLadder={task.hintLadder}
        mode={mode}
        onRevealWorkedExample={() => setAssisted(true)}
      />
    </div>
  );
}
