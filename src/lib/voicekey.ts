// Shared by the app and scripts/voice-lines.ts: each spoken line maps to a
// pre-recorded clip at voice/<key>.mp3. Plain code with no imports so Node
// can run it directly.

export function voiceKey(text: string): string {
  let h = 0x811c9dc5;
  const s = text.trim();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).padStart(7, '0');
}
