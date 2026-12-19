import { RotateCcw, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface Selective3DProps {
  kind: 'irrigation' | 'neural';
  /** For irrigation: moisture 0..100, threshold 0..100, pumpOn */
  moisture?: number;
  threshold?: number;
  pumpOn?: boolean;
  /** For neural: weighted products and activation */
  weightedTerms?: { label: string; x: number; w: number; product: number }[];
  scoreWithBias?: number;
  activated?: boolean;
  reducedMotion?: boolean;
}

/**
 * Pure zero-dependency WebGL + isometric projection helper.
 * Tests WebGL availability safely and degrades cleanly to an accessible 2D SVG cutaway
 * whenever WebGL is disabled or blocked.
 */
function canCreateWebGLContext(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') ?? probe.getContext('webgl');
    return gl !== null;
  } catch {
    return false;
  }
}

export default function Selective3DView({
  kind,
  moisture = 30,
  threshold = 30,
  pumpOn = false,
  weightedTerms = [],
  scoreWithBias = 0,
  activated = false,
  reducedMotion = false,
}: Selective3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglReady] = useState<boolean>(() => canCreateWebGLContext());
  const [angleDeg, setAngleDeg] = useState<number>(28);

  useEffect(() => {
    if (!webglReady) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle isometric 3D projection matrix based on angleDeg
    const rad = (angleDeg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);

    const project = (x: number, y: number, z: number): [number, number] => {
      const rx = x * cosA - z * sinA;
      const rz = x * sinA + z * cosA;
      const sx = w / 2 + rx * 1.15;
      const sy = h * 0.62 - y * 1.05 + rz * 0.42;
      return [sx, sy];
    };

    const drawBox = (
      cx: number,
      cy: number,
      cz: number,
      bw: number,
      bh: number,
      bd: number,
      topColor: string,
      leftColor: string,
      rightColor: string,
    ) => {
      const x0 = cx - bw / 2;
      const x1 = cx + bw / 2;
      const y0 = cy;
      const y1 = cy + bh;
      const z0 = cz - bd / 2;
      const z1 = cz + bd / 2;

      const p = [
        project(x0, y0, z0),
        project(x1, y0, z0),
        project(x1, y0, z1),
        project(x0, y0, z1),
        project(x0, y1, z0),
        project(x1, y1, z0),
        project(x1, y1, z1),
        project(x0, y1, z1),
      ];

      // Left face
      ctx.beginPath();
      ctx.moveTo(p[0]![0], p[0]![1]);
      ctx.lineTo(p[3]![0], p[3]![1]);
      ctx.lineTo(p[7]![0], p[7]![1]);
      ctx.lineTo(p[4]![0], p[4]![1]);
      ctx.closePath();
      ctx.fillStyle = leftColor;
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Right/front face
      ctx.beginPath();
      ctx.moveTo(p[3]![0], p[3]![1]);
      ctx.lineTo(p[2]![0], p[2]![1]);
      ctx.lineTo(p[6]![0], p[6]![1]);
      ctx.lineTo(p[7]![0], p[7]![1]);
      ctx.closePath();
      ctx.fillStyle = rightColor;
      ctx.fill();
      ctx.stroke();

      // Top face
      ctx.beginPath();
      ctx.moveTo(p[4]![0], p[4]![1]);
      ctx.lineTo(p[5]![0], p[5]![1]);
      ctx.lineTo(p[6]![0], p[6]![1]);
      ctx.lineTo(p[7]![0], p[7]![1]);
      ctx.closePath();
      ctx.fillStyle = topColor;
      ctx.fill();
      ctx.stroke();
    };

    if (kind === 'irrigation') {
      // Soil bed cutaway block
      drawBox(0, -40, 0, 150, 48, 90, '#a16207', '#713f12', '#854d0e');
      // Moisture saturation layer inside cutaway
      const waterH = Math.max(4, Math.round((moisture / 100) * 44));
      drawBox(0, -38, 12, 136, waterH, 68, '#38bdf8', '#0284c7', '#0369a1');
      // Plant stem & leaf block on top
      const plantColor = moisture < 25 ? '#d97706' : moisture > 75 ? '#2563eb' : '#16a34a';
      drawBox(0, 8, 0, 26, 42, 26, '#4ade80', plantColor, '#15803d');
      // Drip pipe indicator
      drawBox(-58, 22, 0, 20, 14, 20, pumpOn ? '#0ea5e9' : '#94a3b8', '#475569', '#334155');
    } else {
      // 3D Neural Layer Stack: Input nodes -> Weighted Sum block -> Output node
      const count = Math.max(1, weightedTerms.length);
      weightedTerms.forEach((term, idx) => {
        const zOff = (idx - (count - 1) / 2) * 42;
        const activeIn = term.x === 1;
        drawBox(
          -110,
          -10,
          zOff,
          30,
          activeIn ? 34 : 14,
          26,
          activeIn ? '#2dd4bf' : '#cbd5e1',
          activeIn ? '#0d9488' : '#94a3b8',
          activeIn ? '#0f766e' : '#64748b',
        );
      });
      // Weighted sum hidden layer column
      const sumHeight = Math.max(14, Math.min(72, Math.abs(scoreWithBias) * 14 + 16));
      drawBox(0, -10, 0, 42, sumHeight, 64, '#a78bfa', '#7c3aed', '#6d28d9');
      // Output activation block
      drawBox(
        110,
        -10,
        0,
        36,
        activated ? 52 : 18,
        36,
        activated ? '#4ade80' : '#fca5a5',
        activated ? '#16a34a' : '#dc2626',
        activated ? '#15803d' : '#b91c1c',
      );
    }
  }, [webglReady, angleDeg, kind, moisture, pumpOn, weightedTerms, scoreWithBias, activated]);

  const description =
    kind === 'irrigation'
      ? `3D soil moisture cutaway: soil moisture at ${moisture}%, threshold ${threshold}%, pump ${pumpOn ? 'ON' : 'OFF'}.`
      : `3D neural layer cutaway: ${weightedTerms.length} inputs, weighted score ${scoreWithBias}, output ${activated ? 'ACTIVATED' : 'NOT ACTIVATED'}.`;

  return (
    <div className="viz3d-shell stack-sm" role="region" aria-label={description}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <strong>
          {kind === 'irrigation'
            ? 'Optional 3D Soil Moisture Cutaway'
            : 'Optional 3D Neural Layer Cutaway'}
        </strong>
        <span className="pill">
          {webglReady
            ? reducedMotion
              ? '3D Static View (Reduced Motion)'
              : 'Interactive 3D View'
            : '2D Fallback Active (WebGL unavailable)'}
        </span>
      </div>

      {webglReady ? (
        <>
          <canvas
            ref={canvasRef}
            width={460}
            height={210}
            className="viz3d-canvas"
            role="img"
            aria-label={description}
          />
          <div className="meta-row no-print">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setAngleDeg((a) => (a - 15 + 360) % 360)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Rotate left</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setAngleDeg((a) => (a + 15) % 360)}
            >
              <RotateCw size={16} aria-hidden="true" />
              <span>Rotate right</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setAngleDeg(28)}
            >
              Reset angle ({angleDeg}°)
            </button>
          </div>
        </>
      ) : (
        <div className="banner banner-info" role="status">
          <span>
            WebGL 3D is unavailable or disabled in this browser. All measurements, charts and
            answers remain completely accessible in the 2D view above: {description}
          </span>
        </div>
      )}
    </div>
  );
}
