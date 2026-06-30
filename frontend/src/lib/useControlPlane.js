import { useEffect, useState, useCallback } from 'react';
import { getControlPlane } from './simulation';

/**
 * useControlPlane
 * Subscribes a component to the live simulation snapshot stream and exposes
 * the action methods (sync, rollback, chaos, etc.). Returns `[snapshot, actions]`.
 */
export default function useControlPlane() {
  const cp = getControlPlane();
  const [snapshot, setSnapshot] = useState(() => cp.snapshot());

  useEffect(() => {
    const unsub = cp.subscribe(setSnapshot);
    return unsub;
  }, [cp]);

  const actions = {
    syncNow: useCallback(() => cp.syncNow(), [cp]),
    rollback: useCallback((hash) => cp.rollback(hash), [cp]),
    simulateDrift: useCallback(() => cp.simulateDrift(), [cp]),
    injectChaos: useCallback((type, params) => cp.injectChaos(type, params), [cp]),
    abortChaos: useCallback((id) => cp.abortChaos(id), [cp]),
  };

  return [snapshot, actions];
}
