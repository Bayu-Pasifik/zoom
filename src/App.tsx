import { useEffect, useState } from 'react';
import LoadingScreen from './components/LoadingScreen';
import ZoomCanvas from './components/ZoomCanvas';
import type { ZoomEngine } from './engine';
import { useManifest } from './hooks/useManifest';
import { useReducedMotion } from './hooks/useReducedMotion';
import { store } from './store';

export default function App() {
  const [retry, setRetry] = useState(0);
  const state = useManifest(retry);
  const reduced = useReducedMotion();
  const [, setEngine] = useState<ZoomEngine | null>(null);

  const onRetry = () => { store.set({ error: null, isLoading: true, progress: 0 }); setRetry(n => n + 1); };

  useEffect(() => { if (state.status === 'error') store.set({ error: state.message, isLoading: false }); }, [state]);

  if (state.status === 'error') return <LoadingScreen onRetry={onRetry} />;
  return (
    <>
      {state.status === 'ready' && <ZoomCanvas key={retry} manifest={state.manifest} reducedMotion={reduced} onEngine={setEngine} />}
      <LoadingScreen onRetry={onRetry} />
    </>
  );
}
