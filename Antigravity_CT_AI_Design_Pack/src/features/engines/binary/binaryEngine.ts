import type { EngineResult } from '@/features/engines/types';

export const BIT_WEIGHTS_5 = [16, 8, 4, 2, 1] as const;

export function bits5ToDecimal(bits: readonly (0 | 1)[]): number {
  if (bits.length !== 5) return -1;
  return bits.reduce<number>((sum, bit, i) => sum + bit * BIT_WEIGHTS_5[i]!, 0);
}

export function decimalToBits5(n: number): (0 | 1)[] {
  const clamped = Math.max(0, Math.min(31, Math.floor(n)));
  return BIT_WEIGHTS_5.map((w) => ((clamped & w) !== 0 ? 1 : 0));
}

export function parsePixelRows8x8(raw: string): { valid: boolean; rows: string[]; error?: string } {
  const lines = raw
    .trim()
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ''))
    .filter((line) => line.length > 0);

  if (lines.length !== 8) {
    return {
      valid: false,
      rows: [],
      error: `Expected exactly 8 rows of 8 bits, but found ${lines.length} row(s).`,
    };
  }

  for (let i = 0; i < lines.length; i += 1) {
    const row = lines[i]!;
    if (!/^[01]{8}$/.test(row)) {
      return {
        valid: false,
        rows: [],
        error: `Row ${i + 1} must contain exactly 8 characters of 0 or 1 (found length ${row.length}).`,
      };
    }
  }

  return { valid: true, rows: lines };
}

export interface BinaryBitsConfig {
  mode: 'bits5';
  targetDecimal: number;
  explainZeroNote?: string;
}

export interface BinaryPixelConfig {
  mode: 'pixel8x8';
  subMode: 'encode' | 'decode';
  /** Optional target 8x8 pattern (8 strings of 8 bits) for guided exact match or decoding */
  targetRows?: string[];
  /** For encode-freeform postcard: require at least minOnPixels toggled */
  minOnPixels?: number;
  partnerCodeHint?: string;
  /** Expected decode label if subMode === 'decode' */
  expectedLabel?: string;
  decodeOptions?: { id: string; text: string }[];
}

export type BinaryConfig = BinaryBitsConfig | BinaryPixelConfig;

export interface BinaryAnswer {
  bits5?: (0 | 1)[];
  pixelRows?: string[];
  rawCodeInput?: string;
  decodedChoiceId?: string | null;
}

export function evaluateBinary(answer: BinaryAnswer, config: BinaryConfig): EngineResult {
  if (config.mode === 'bits5') {
    const bits = answer.bits5 ?? [0, 0, 0, 0, 0];
    const value = bits5ToDecimal(bits);
    const bitString = bits.join('');
    const passed = value === config.targetDecimal;

    if (!passed) {
      return {
        objectiveChecks: { exactValue: false },
        feedback: {
          text: `Your cards ${bitString} add up to ${value}, not ${config.targetDecimal}. Add the active place values (16, 8, 4, 2, 1) to reach ${config.targetDecimal}.`,
          tone: 'warn',
        },
        evidence: { bitString, decimal: value },
        passed: false,
      };
    }

    return {
      objectiveChecks: { exactValue: true },
      feedback: {
        text: `Exact match! Binary ${bitString} equals decimal ${value} (${BIT_WEIGHTS_5.filter((_, i) => bits[i] === 1).join(' + ') || '0'}).`,
        tone: 'ok',
      },
      evidence: { bitString, decimal: value },
      passed: true,
    };
  }

  // 8x8 pixel mode
  if (config.subMode === 'decode') {
    const parsed = parsePixelRows8x8(answer.rawCodeInput ?? '');
    if (!parsed.valid) {
      return {
        objectiveChecks: { validGrid: false, decodedCorrectly: false },
        feedback: { text: parsed.error ?? 'Enter 8 valid rows of 8 binary digits (0 or 1).', tone: 'warn' },
        evidence: { validGrid: false },
        passed: false,
      };
    }

    if (config.targetRows) {
      const exactRows = config.targetRows.every((r, idx) => parsed.rows[idx] === r);
      if (!exactRows) {
        return {
          objectiveChecks: { validGrid: true, decodedCorrectly: false },
          feedback: {
            text: 'Your binary code is 8×8, but one or more rows do not match the partner postcard string. Double-check each row.',
            tone: 'warn',
          },
          evidence: { validGrid: true },
          passed: false,
        };
      }
    }

    if (config.expectedLabel && answer.decodedChoiceId !== config.expectedLabel) {
      return {
        objectiveChecks: { validGrid: true, decodedCorrectly: false },
        feedback: {
          text: 'The 8×8 picture appeared! Now choose which landmark or symbol the decoded pixels show.',
          tone: 'warn',
        },
        evidence: { validGrid: true },
        passed: false,
      };
    }

    return {
      objectiveChecks: { validGrid: true, decodedCorrectly: true },
      feedback: {
        text: 'Decoded cleanly! Every row of 8 bits turned back into the exact 8×8 pixel postcard.',
        tone: 'ok',
      },
      evidence: { validGrid: true, rowsCount: 8 },
      passed: true,
    };
  }

  // Encode 8x8 pixel art
  const rows = answer.pixelRows ?? Array.from({ length: 8 }, () => '00000000');
  const parsed = parsePixelRows8x8(rows.join('\n'));
  if (!parsed.valid) {
    return {
      objectiveChecks: { validGrid: false, patternReady: false },
      feedback: { text: parsed.error ?? 'Pixel grid must be exactly 8×8 bits.', tone: 'warn' },
      evidence: { validGrid: false },
      passed: false,
    };
  }

  if (config.targetRows) {
    const mismatchIdx = config.targetRows.findIndex((r, idx) => parsed.rows[idx] !== r);
    if (mismatchIdx >= 0) {
      return {
        objectiveChecks: { validGrid: true, patternReady: false },
        feedback: {
          text: `Check Row ${mismatchIdx + 1}: its bits (${parsed.rows[mismatchIdx]}) do not match the target landmark row (${config.targetRows[mismatchIdx]}).`,
          tone: 'warn',
        },
        evidence: { mismatchRow: mismatchIdx + 1 },
        passed: false,
      };
    }
    return {
      objectiveChecks: { validGrid: true, patternReady: true },
      feedback: {
        text: 'Exact 8×8 pixel encoding! All 64 bits match the landmark pattern.',
        tone: 'ok',
      },
      evidence: { validGrid: true, bits: 64 },
      passed: true,
    };
  }

  const onPixels = parsed.rows.join('').split('').filter((c) => c === '1').length;
  const minRequired = config.minOnPixels ?? 8;
  if (onPixels < minRequired) {
    return {
      objectiveChecks: { validGrid: true, patternReady: false },
      feedback: {
        text: `Turn on at least ${minRequired} pixels to create a recognizable 8×8 picture (currently ${onPixels} pixels on).`,
        tone: 'warn',
      },
      evidence: { onPixels },
      passed: false,
    };
  }

  return {
    objectiveChecks: { validGrid: true, patternReady: true },
    feedback: {
      text: `Encoded your 8×8 pixel picture (${onPixels} active pixels) into 8 rows of 8 bits!`,
      tone: 'ok',
    },
    evidence: { onPixels, rowsCount: 8 },
    passed: true,
  };
}
