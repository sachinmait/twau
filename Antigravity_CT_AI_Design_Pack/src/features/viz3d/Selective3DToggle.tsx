import { Box } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import type { Selective3DProps } from './Selective3DView';

const LazySelective3DView = lazy(() => import('./Selective3DView'));

export function Selective3DToggle(props: Selective3DProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="stack-sm no-print">
      <div>
        <button
          type="button"
          className="btn btn-secondary"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Box size={16} aria-hidden="true" />
          <span>
            {open ? 'Hide optional 3D cutaway' : 'Explore optional 3D cutaway (2D equivalent above)'}
          </span>
        </button>
      </div>

      {open && (
        <Suspense
          fallback={
            <div className="banner banner-info" role="status">
              Loading optional 3D cutaway view...
            </div>
          }
        >
          <LazySelective3DView {...props} />
        </Suspense>
      )}
    </div>
  );
}
