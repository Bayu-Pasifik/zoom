import { useEffect, useState } from 'react';
import DepthIndicator from './components/DepthIndicator';
import Grain from './components/Grain';
import Header from './components/Header';
import HelpDialog from './components/HelpDialog';
import Hint from './components/Hint';
import LayerRail from './components/LayerRail';
import LoadingScreen from './components/LoadingScreen';
import StepButtons from './components/StepButtons';
import ZoomCanvas from './components/ZoomCanvas';
import type { ZoomEngine } from './engine';
import { useHashLayer } from './hooks/useHashLayer';
import { useManifest } from './hooks/useManifest';
import { useReducedMotion } from './hooks/useReducedMotion';
import { store } from './store';

const GRAIN_KEY = 'ztb-grain';

export default function App() {
  const [retry, setRetry] = useState(0);
  const state = useManifest(retry);
  const reduced = useReducedMotion();
  const [engine, setEngine] = useState<ZoomEngine | null>(null);
  const [help, setHelp] = useState(false);
  const [grain, setGrain] = useState(() => localStorage.getItem(GRAIN_KEY) !== 'off');
  const layers = state.status === 'ready' ? state.manifest.layers : [];
  useHashLayer(engine, layers.length);

  useEffect(() => { if (state.status === 'error') store.set({ error: state.message, isLoading: false }); }, [state]);
  const onRetry = () => { store.set({ error: null, isLoading: true, progress: 0 }); setRetry(n => n + 1); };
  const onGrain = (on: boolean) => { setGrain(on); localStorage.setItem(GRAIN_KEY, on ? 'on' : 'off'); };

  if (state.status === 'error') return <LoadingScreen onRetry={onRetry} />;
  return (
    <>
      {state.status === 'ready' && (
        <>
          <ZoomCanvas key={retry} manifest={state.manifest} reducedMotion={reduced} onEngine={setEngine} />
          <Grain enabled={grain} />
          <Header onHelp={() => setHelp(true)} />
          <DepthIndicator layers={layers} />
          <LayerRail layers={layers} engine={engine} />
          <StepButtons engine={engine} reducedMotion={reduced} />
          <Hint />
          <HelpDialog open={help} onClose={() => setHelp(false)} grain={grain} onGrain={onGrain} />
        </>
      )}
      <LoadingScreen onRetry={onRetry} />
    </>
  );
}
