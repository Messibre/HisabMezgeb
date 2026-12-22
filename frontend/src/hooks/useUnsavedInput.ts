import { useEffect } from 'react';
import { useDirtyStore } from '@/store/dirty.store';

/** While a form holds typed input, the "new version" banner waits so a reload cannot lose it. */
export function useUnsavedInput(hasInput: boolean) {
  const setDirty = useDirtyStore((s) => s.setDirty);
  useEffect(() => {
    if (!hasInput) return;
    setDirty(true);
    return () => setDirty(false);
  }, [hasInput, setDirty]);
}
