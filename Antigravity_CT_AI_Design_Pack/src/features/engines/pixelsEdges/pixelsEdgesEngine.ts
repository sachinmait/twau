import type { EngineResult } from '@/features/engines/types';

export type KernelId = 'vertical' | 'horizontal' | 'outline';

export interface KernelSpec {
  id: KernelId;
  name: string;
  description: string;
  weights: number[][]; // 3x3
}

export const EDGE_KERNELS: Record<KernelId, KernelSpec> = {
  vertical: {
    id: 'vertical',
    name: 'Vertical Edge Filter',
    description: 'Subtracts left pixels from right pixels to highlight vertical borders.',
    weights: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
  },
  horizontal: {
    id: 'horizontal',
    name: 'Horizontal Edge Filter',
    description: 'Subtracts top pixels from bottom pixels to highlight horizontal borders.',
    weights: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
  },
  outline: {
    id: 'outline',
    name: 'Center-Surround Outline',
    description: 'Emphasizes sharp brightness jumps between a center pixel and its 4 neighbors.',
    weights: [
      [0, -1, 0],
      [-1, 4, -1],
      [0, -1, 0],
    ],
  },
};

/**
 * Computes exact valid-padding 3x3 convolution response for any N×M matrix (N,M >= 3).
 */
export function convolve3x3(input: readonly (readonly number[])[], kernel: readonly (readonly number[])[]): number[][] {
  const rows = input.length;
  const cols = input[0]?.length ?? 0;
  if (rows < 3 || cols < 3) return [];

  const out: number[][] = [];
  for (let r = 0; r <= rows - 3; r += 1) {
    const outRow: number[] = [];
    for (let c = 0; c <= cols - 3; c += 1) {
      let sum = 0;
      for (let kr = 0; kr < 3; kr += 1) {
        for (let kc = 0; kc < 3; kc += 1) {
          sum += (input[r + kr]?.[c + kc] ?? 0) * (kernel[kr]?.[kc] ?? 0);
        }
      }
      outRow.push(sum);
    }
    out.push(outRow);
  }
  return out;
}

export interface PixelsEdgesConfig {
  initialGrid: number[][]; // 5x5 values 0..9
  defaultKernel: KernelId;
  requiredKernel?: KernelId;
  requireEdit?: boolean;
  questionPrompt: string;
  questionOptions: { id: string; text: string }[];
  expectedOptionId: string;
}

export interface PixelsEdgesAnswer {
  grid: number[][];
  kernelId: KernelId;
  editedAnyPixel: boolean;
  selectedOptionId: string | null;
}

export function evaluatePixelsEdges(
  answer: PixelsEdgesAnswer,
  config: PixelsEdgesConfig,
): EngineResult {
  const kernel = EDGE_KERNELS[answer.kernelId] ?? EDGE_KERNELS.vertical;
  const output = convolve3x3(answer.grid, kernel.weights);
  const maxAbsResponse = output.flat().reduce((m, v) => Math.max(m, Math.abs(v)), 0);

  if (config.requiredKernel && answer.kernelId !== config.requiredKernel) {
    return {
      objectiveChecks: { kernelApplied: false, conceptCorrect: false },
      feedback: {
        text: `Switch the filter to "${EDGE_KERNELS[config.requiredKernel].name}" and inspect the 3×3 numeric output matrix.`,
        tone: 'warn',
      },
      evidence: { kernelId: answer.kernelId, maxAbsResponse },
      passed: false,
    };
  }

  if (config.requireEdit && !answer.editedAnyPixel) {
    return {
      objectiveChecks: { editedPixel: false, conceptCorrect: false },
      feedback: {
        text: 'Tap at least one pixel in the 5×5 input matrix to change its brightness and watch the filtered edge response update live!',
        tone: 'warn',
      },
      evidence: { editedAnyPixel: false },
      passed: false,
    };
  }

  if (answer.selectedOptionId !== config.expectedOptionId) {
    return {
      objectiveChecks: { kernelApplied: true, conceptCorrect: false },
      feedback: {
        text: 'Inspect the 3×3 convolution output numbers carefully: uniform regions produce 0, while sharp brightness jumps produce large positive or negative edge responses.',
        tone: 'warn',
      },
      evidence: { kernelId: answer.kernelId, maxAbsResponse },
      passed: false,
    };
  }

  return {
    objectiveChecks: { kernelApplied: true, conceptCorrect: true },
    feedback: {
      text: `3×3 ${kernel.name} verified! Peak edge magnitude = ${maxAbsResponse}. Computers detect edges via numeric multiply-and-add filters across pixel grids.`,
      tone: 'ok',
    },
    evidence: { kernelId: answer.kernelId, maxAbsResponse },
    passed: true,
  };
}
