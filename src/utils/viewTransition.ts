import { flushSync } from 'react-dom';

/**
 * Clean synchronous DOM route update with zero crossfade ghosting.
 * Previous view-transition root crossfades caused outgoing page headers to briefly bleed
 * behind incoming routes; synchronous flushSync guarantees immediate, razor-clean transitions.
 */
export function navigateWithTransition(updateDom: () => void): void {
  flushSync(() => {
    updateDom();
  });
}
