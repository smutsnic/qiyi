# Qi Yi

**Qi** (气) is energy, the breath of life. **Yi** (意) is intention, the mind that guides it. Turn the words around and you hear *yìqǐ* (一起), together.

A personal practice app in the spirit of Headspace, built for a big-wave surfer who wants calmer breath holds, more flow, and less time on a screen.

**Use it:** https://smutsnic.github.io/qiyi/ . On iPhone, open it in Safari, tap Share, then *Add to Home Screen*. On Android, open it in Chrome and choose *Install app*. It then works offline.

## What's inside

| Tab | What it does |
| --- | --- |
| Today | A short plan for the time of day and your goals, an intention, the day's quote and a flow check-in after surfing. |
| Move | *Wake the body*: five one-minute movements from Chinese morning practice (shaking, arm swings, Hold up the sky, Hands climb the feet, one hundred jumps), voice-led with a beat. |
| Breathe | Balance (coherent 5.5/5.5), Reset (physiological sigh), Focus (box), Unwind (4-7-8), Breathe-up (before holds). |
| Hold | Breath-hold training on dry land: safety briefing, a personal-best test with first-contraction marking, CO2 and O2 tables built from your best, one table a day, alternating. |
| Sit | Arrive, Car park primer, Hold-down rehearsal, Breath by breath (anapanasati), Loving-kindness (metta), Greenlights, The Source, The Wave, Body scan, Open awareness, Silence. |
| Library | Short sourced quotes (Rick Rubin, Alan Watts, Matthew McConaughey), links to full talks, and your own snippets with YouTube timestamps. |

### Designed for less screen time
- Every session is rendered to one audio file before it starts, with the spoken guidance mixed in. The phone can be locked and the voice keeps guiding you.
- *Eyes closed* turns the screen black mid-session.
- Sessions end with "now put the phone down", not more suggestions. There is no feed.

### Safety
Breath-hold training can cause blackout. Qi Yi only runs holds after a safety briefing and a per-session checklist: dry land, sitting or lying, never in or near water, no hyperventilation. It does not replace in-person freediving or big-wave survival training.

## Privacy
All data stays on the device (localStorage). *Me → Back up* exports a JSON file.

## Develop

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests
npm run build
npm run preview  # http://localhost:4173
node e2e/devices.cjs   # smoke test across 25 device profiles (needs preview running)
```

Pushing to `main` runs the tests and deploys to GitHub Pages.

### Voice
Spoken lines are pre-recorded clips in `public/voice/`, one per line, named by a hash of the text. After changing any guidance text, re-record only the new lines:

```sh
pip install piper-tts            # plus ffmpeg
scripts/make-voice.sh path/to/en-us-ryan-medium.onnx 1.15
node --experimental-strip-types scripts/render-sample.ts sit:wave:8 wave.wav   # listen to a full session
```

The current voice (Piper, *Ryan*) is licensed CC BY-NC-SA 4.0: fine for personal use, not for a paid app. See `public/voice/ATTRIBUTION.txt`.

### Content
Guided meditations are original scripts inspired by Buddhist practice, Rick Rubin's *The Creative Act*, Alan Watts and Matthew McConaughey's *Greenlights*, with short attributed quotes only.
