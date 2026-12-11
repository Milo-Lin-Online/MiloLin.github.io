import { useEffect, useRef } from 'react';
import { CursorTip } from '../services/CursorTip.js';

/**
 * Mounts the single tip element that follows the pointer. Any element with a
 * `data-tip` attribute anywhere on the page will use it.
 */
export default function CursorTipLayer() {
  const tipRef = useRef(null);

  useEffect(() => {
    if (!tipRef.current) return undefined;
    const tip = new CursorTip(tipRef.current).attach();
    return () => tip.detach();
  }, []);

  return <div className="cursor-tip" ref={tipRef} aria-hidden="true" />;
}
