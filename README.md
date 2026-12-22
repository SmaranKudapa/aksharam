# Aksharam · అక్షరం · अक्षरम्

Learn to read, write and speak Telugu and Sanskrit, a few minutes a day. It runs in the browser, works offline once installed, and needs no account.

Each day you practice joins one more dot of a *muggu*, the rice-flour drawing made at the doorstep in Telugu homes. A missed day never undoes it.

## What is inside

- **Both scripts together.** Telugu and Devanagari share one sound order, so each sound is taught once with both letters.
- **Handwriting.** You trace, then write from memory. The app compares your strokes with the letter's shape.
- **Speaking.** Listen, repeat, then check your speech or record yourself next to the voice.
- **A schedule that adapts.** [FSRS-6](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm) picks reviews. New items shrink when reviews pile up, so sessions keep their length.
- **Fading romanization.** Once you know every letter in a word, its romanization disappears.
- **20 units per language**, with about 200 words, 100 sentences, 20 grammar notes and 6 readings each. You can add your own words.

The full course is a solid beginner level, not fluency.

## Run it

There is no build step.

```sh
git clone https://github.com/SmaranKudapa/aksharam && cd aksharam
npx serve .
```

On iPhone, open the site in Safari, tap Share, then Add to Home Screen.

## How it is organized

| Path | What it holds |
| --- | --- |
| `content/` | The course: letters, words, sentences, grammar, readings |
| `js/plan.js` | What today's practice contains and which question type each item gets |
| `js/fsrs.js` | The review scheduler |
| `js/ink.js` | The drawing pad and handwriting check |
| `js/voice.js` | Playback, speech check, recording |
| `js/muggu.js` | The daily drawing |
| `audio/` | Bundled voice clips |

`npm test` checks the content. `npm run audio` rebuilds the voice clips.

## Known limits

- **The bundled voice is a computer voice** (eSpeak NG). It is used only when the device has no Telugu voice. Human recordings are very welcome.
- **The course was drafted with AI help and needs review by fluent speakers.** Please open an issue for anything that sounds off.
- The handwriting check looks at shape, not stroke order.
- Speech checking uses the browser's Telugu recognizer, for Sanskrit as well, so treat it as a hint. It may be missing in an installed iPhone app.

Progress stays in your browser. Use Settings, then Copy a backup, to move it between devices.

## License

Code and course content: MIT. Anek fonts by Ek Type: SIL Open Font License (`fonts/OFL.txt`).
