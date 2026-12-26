# Aksharam · అక్షరం · अक्षरम्

**Try it: https://aksharam-teal.vercel.app**

Learn to read, write and speak Telugu and Sanskrit, a few minutes a day. It runs in the browser, works offline once installed, and needs no account.

Each language is its own track, with its own days, pace and world. Start with one and add the other whenever you like.

- **Telugu** is a red doorstep. Every practice day fills one more loop of a *muggu*, watched by a decorated festival calf (*gangireddu*).
- **Sanskrit** is a pond. Every practice day opens one more lotus petal, watched by the swan of learning (*haṃsa*).

A missed day never undoes anything.

## How it teaches

- **Letters first, slowly.** Two or three new letters a day at the 5 and 10 minute settings. Each one is watched, traced, traced again on a fainter guide, written from memory, heard, and picked out of a crowd, nine turns spread over the session. New letters wait if the last ones have not settled.
- **No word before its letters.** A word appears only once you have learned every letter in it, and you read it before you hear it. The letter order is chosen to open up real words early.
- **Stuck? It gets taught again.** Miss something twice in a session and the quiz stops to re-teach it, next to whatever you mistook it for. If it keeps going wrong across days it opens the next session, new letters wait, and Home lists it under “Tricky for you”.
- **Watch the pen.** Every letter and vowel sign has an animation of how it is drawn. The pencil button shows it at any time.
- **Handwriting.** You trace, then write from memory, and the app compares your strokes with the letter's shape. In a study of adults learning Arabic letters, the group that wrote by hand learned fastest ([Wiley and Rapp, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8641140)).
- **On paper.** In Play, the app says letters or words one at a time and you write them on real paper. Then take a photo of the page and it marks each answer, right on the phone. The photo never leaves your device. You can change any mark it gets wrong, and the results go into your reviews.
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
| `js/ink.js` | The drawing pad, pen animation and handwriting check |
| `js/paper.js` | Finds the writing in a photo of a page and checks each answer |
| `js/papertest.js` | The On paper screens: dictation, photo, marks |
| `content/strokes.json` | Pen paths for each letter, built by `scripts/strokes/` |
| `js/voice.js` | Playback, speech check, recording |
| `js/scene.js` | The muggu, the lotus and the two companions |
| `js/fx.js` | Answer sounds, tuned to raga Mohanam |
| `audio/` | Bundled voice clips |

`npm test` checks the content. `npm run audio` rebuilds the voice clips.

## Known limits

- **Some audio is still a computer voice.** Every single letter and most Telugu words are real recordings. Sanskrit words, many verb forms and many sentences fall back to the device's Telugu voice or eSpeak NG. Human recordings are very welcome.
- **The course was drafted with AI help and needs review by fluent speakers.** Please open an issue for anything that sounds off.
- **Stroke order needs a teacher's eye.** The pen paths were routed by hand along common lines (for Devanagari: body, vertical, headline). Schools and families differ, and no fluent writer has reviewed them yet. Joined letters are shown as their separate letters.
- The handwriting check looks at shape, not stroke order.
- The photo check knows what you were asked to write and only checks that, so it is not a general reader of handwriting. It works best on plain paper with a dark pen, letters written large with a gap between them, and one word per line. Close look-alikes (న and వ, for example) can slip through, and very free handwriting can be marked wrong, so tap a mark to fix it.
- Speech checking uses the browser's Telugu recognizer, for Sanskrit as well, so treat it as a hint. It may be missing in an installed iPhone app.

Progress stays in your browser. Use Settings, then Copy backup, to move it between devices.

## Voices

Real voices come from [Lingua Libre](https://lingualibre.org) through Wikimedia Commons, all released under CC0: V Bhavya, Kasyap, Divya4232, వీరభద్రుడు (Veeven), Poonam (PashamPoonam), Tmamatha, Dollyrajupslp, Nikhila14 and ప్రశాంతి. Thank you. `audio/people.json` lists every clip. They are streamed from Commons and kept on the device after the first play.

## License

Code and course content: MIT. Tiro Telugu and Tiro Devanagari Sanskrit (traditional book type) by Tiro Typeworks, and Anek Latin by Ek Type: SIL Open Font License (`fonts/OFL.txt`).
