# Aksharam · అక్షరం · अक्षरम्

**Try it: https://aksharam-teal.vercel.app**

Learn to read, write and speak Telugu and Sanskrit, a few minutes a day. It runs in the browser, works offline once installed, and needs no account.

Each language is its own track, with its own days, pace and world. Start with one and add the other whenever you like.

- **Telugu** is a red doorstep. Every practice day fills one more loop of a *muggu*, watched by a decorated festival calf (*gangireddu*).
- **Sanskrit** is a pond. Every practice day opens one more lotus petal, watched by the swan of learning (*haṃsa*).

A missed day never undoes anything.

## How it teaches

- **Handwriting.** You trace, then write from memory, and the app compares your strokes with the letter's shape. In a study of adults learning Arabic letters, the group that wrote by hand learned fastest ([Wiley and Rapp, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8641140)).
- **Speaking.** Listen, repeat, then check your speech or record yourself.
- **Spaced review.** [FSRS-6](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm) picks what to review. New items shrink when reviews pile up, so sessions keep their length.
- **Fading romanization.** Once you know every letter in a word, its English spelling disappears.
- **20 units per language**, with about 200 words, 100 sentences, 20 grammar patterns and 6 readings each. You can add your own words.

The full course is a solid beginner level, not fluency.

## Run it

There is no build step.

```sh
git clone https://github.com/SmaranKudapa/aksharam && cd aksharam
npx serve .
```

To install on iPhone: open the site in Safari, tap Share, then Add to Home Screen. After that it works offline.

## How it is organized

| Path | What it holds |
| --- | --- |
| `content/` | The course: letters, words, sentences, grammar, readings |
| `js/plan.js` | What today's practice contains and which question type each item gets |
| `js/fsrs.js` | The review scheduler |
| `js/ink.js` | The drawing pad and handwriting check |
| `js/voice.js` | Playback, speech check, recording |
| `js/scene.js` | The muggu, the lotus and the two companions |
| `js/fx.js` | Answer sounds, tuned to raga Mohanam |
| `audio/` | Bundled voice clips |

`npm test` checks the content. `npm run audio` rebuilds the voice clips.

## Known limits

- **Some audio is still a computer voice.** Every single letter and most Telugu words are real recordings. Sanskrit words, many verb forms and many sentences fall back to the device's Telugu voice or eSpeak NG. Human recordings are very welcome.
- **The course was drafted with AI help and needs review by fluent speakers.** Please open an issue for anything that sounds off.
- The handwriting check looks at shape, not stroke order.
- Speech checking uses the browser's Telugu recognizer, for Sanskrit as well, so treat it as a hint. It may be missing in an installed iPhone app.

Progress stays in your browser. Use Settings, then Copy backup, to move it between devices.

## Voices

Real voices come from [Lingua Libre](https://lingualibre.org) through Wikimedia Commons, all released under CC0: V Bhavya, Kasyap, Divya4232, వీరభద్రుడు (Veeven), Poonam (PashamPoonam), Tmamatha, Dollyrajupslp, Nikhila14 and ప్రశాంతి. Thank you. `audio/people.json` lists every clip. They are streamed from Commons and kept on the device after the first play.

## License

Code and course content: MIT. Anek fonts by Ek Type: SIL Open Font License (`fonts/OFL.txt`).
