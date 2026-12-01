import { encodeWav, renderSession } from './audio';
import type { Timeline } from './timeline';

self.onmessage = (e: MessageEvent<{ tl: Timeline; opts: { bed: boolean; cues: boolean } }>) => {
  const blob = encodeWav(renderSession(e.data.tl, e.data.opts));
  (self as unknown as Worker).postMessage(blob);
};
