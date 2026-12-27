import React, { useEffect, useRef } from 'react';

interface SpotlightSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Interactive card surface with cached bounding rect & rAF-coalesced pointer tracking
 * (zero per-frame getBoundingClientRect layout thrash, disabled on coarse/touch pointers).
 */
export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  children,
  className = '',
  onPointerEnter,
  onPointerMove,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const latestPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      rectRef.current = null;
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && ref.current) {
      rectRef.current = ref.current.getBoundingClientRect();
    }
    onPointerEnter?.(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && ref.current) {
      const rect = rectRef.current ?? ref.current.getBoundingClientRect();
      rectRef.current = rect;
      latestPointRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          if (ref.current && latestPointRef.current) {
            ref.current.style.setProperty('--spot-x', `${latestPointRef.current.x}px`);
            ref.current.style.setProperty('--spot-y', `${latestPointRef.current.y}px`);
          }
        });
      }
    }
    onPointerMove?.(e);
  };

  return (
    <div
      ref={ref}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      className={`spotlight-surface axiom-surface ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
