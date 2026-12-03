import { useEffect, useState } from 'react';
import type { Manifest } from '../types';

export type ManifestState =
  | { status: 'loading' }
  | { status: 'ready'; manifest: Manifest }
  | { status: 'error'; message: string };

/** `?placeholder` memakai aset sementara dari `npm run assets:placeholder`. */
export function manifestUrl(search = window.location.search): string {
  const dir = new URLSearchParams(search).has('placeholder') ? '_placeholder/' : '';
  return `${import.meta.env.BASE_URL}${dir}manifest.json`;
}

export function useManifest(retryKey = 0): ManifestState {
  const [state, setState] = useState<ManifestState>({ status: 'loading' });
  useEffect(() => {
    const ctl = new AbortController();
    setState({ status: 'loading' });
    fetch(manifestUrl(), { signal: ctl.signal })
      .then(r => {
        if (!r.ok) throw new Error(`manifest ${r.status}`);
        return r.json() as Promise<Manifest>;
      })
      .then(manifest => setState({ status: 'ready', manifest }))
      .catch(e => {
        if (!ctl.signal.aborted) setState({ status: 'error', message: String(e.message ?? e) });
      });
    return () => ctl.abort();
  }, [retryKey]);
  return state;
}
