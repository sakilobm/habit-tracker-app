import { useEffect, useState, startTransition } from 'react';

interface ProgressiveMountOptions {
  /** Number of items to mount synchronously on first frame (default: 4) */
  initial?: number;
  /** Number of additional items mounted per subsequent frame (default: 5) */
  batchSize?: number;
}

/**
 * Architectural Performance Hook: Progressive Below-the-Fold Mounting
 * Ensures heavy screens (Stats, Analytics, Feeds, and upcoming feature views)
 * mount above-the-fold content in < 16ms so tab/screen transitions respond instantly,
 * then streams remaining items across subsequent animation frames via startTransition.
 */
export function useProgressiveMount(
  totalCount: number,
  options: ProgressiveMountOptions = {}
): number {
  const initial = options.initial ?? 4;
  const batchSize = options.batchSize ?? 5;
  const [limit, setLimit] = useState<number>(() => Math.min(totalCount, initial));

  useEffect(() => {
    if (limit >= totalCount) return;

    let cancelled = false;
    let rafId = requestAnimationFrame(function step() {
      if (cancelled) return;
      startTransition(() => {
        setLimit((prev) => {
          const next = Math.min(totalCount, prev + batchSize);
          if (next < totalCount) {
            rafId = requestAnimationFrame(step);
          }
          return next;
        });
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [limit, totalCount, batchSize]);

  return Math.min(totalCount, limit);
}
