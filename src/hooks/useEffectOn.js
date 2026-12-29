import { useEffect, useRef } from 'react';

/* Runs one of the scroll animations in src/effects on an element. They write to the page directly instead of
   through React state, because they change something on every frame. The signal tells them to stop. */
export function useEffectOn(effect, options) {
  const ref = useRef(null);
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });
  useEffect(() => {
    const stop = new AbortController();
    effect(ref.current, stop.signal, latest.current);
    return () => stop.abort();
  }, [effect]);
  return ref;
}
