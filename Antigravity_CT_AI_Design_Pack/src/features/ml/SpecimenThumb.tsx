import { useMemo } from 'react';
import { renderSpecimenPixels, type ObjectSpecimenSpec } from './localObjectDatasets';

interface SpecimenThumbProps {
  specimen: ObjectSpecimenSpec;
  size?: number;
}

/**
 * Renders the exact 24×24 RGBA pixel buffer used by `extractPixelFeatures`
 * as a crisp, self-contained inline SVG (zero remote URLs, crisp at any zoom & A4 print).
 */
export function SpecimenThumb({ specimen, size = 56 }: SpecimenThumbProps) {
  const rects = useMemo(() => {
    const rgba = renderSpecimenPixels(specimen);
    const out: { x: number; y: number; w: number; fill: string }[] = [];
    // Run-length merge horizontal identical pixels per row for lightweight SVG
    for (let y = 0; y < 24; y += 1) {
      let runStart = 0;
      let runColor = '';
      for (let x = 0; x <= 24; x += 1) {
        let color = '';
        if (x < 24) {
          const idx = (y * 24 + x) * 4;
          color = `rgb(${rgba[idx]},${rgba[idx + 1]},${rgba[idx + 2]})`;
        }
        if (color !== runColor) {
          if (runColor) {
            out.push({ x: runStart, y, w: x - runStart, fill: runColor });
          }
          runStart = x;
          runColor = color;
        }
      }
    }
    return out;
  }, [specimen]);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${specimen.title} (${specimen.label})`}
      style={{
        borderRadius: 8,
        border: '1px solid var(--border-subtle)',
        flexShrink: 0,
        display: 'block',
      }}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  );
}
