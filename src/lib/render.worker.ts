import { encodeWav, renderSession, type VoiceClip } from './audio';
import type { Timeline } from './timeline';

self.onmessage = (e: MessageEvent<{ tl: Timeline; opts: { bed: boolean; cues: boolean }; voice: VoiceClip[] }>) => {
  const blob = encodeWav(renderSession(e.data.tl, e.data.opts, e.data.voice));
  (self as unknown as Worker).postMessage(blob);
};
