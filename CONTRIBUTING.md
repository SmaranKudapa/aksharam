# Contributing

You do not need to code to help. The course is plain text in `content/`.

## Fix or add words

Edit `content/telugu.js` or `content/sanskrit.js`. A word is `['నది', 'river']`, with an optional note as a third entry. Never type romanization: the app makes it from the script. Then run `npm test`.

Changing the native spelling of an item starts it fresh for people who already learned it, so do that only to fix an error.

## Record a real voice

1. Record one word or sentence per MP3, trimmed, in a quiet room.
2. Put it in `audio/human/`, for example `audio/human/te-nadi.mp3`.
3. List it in `audio/human.json`: `{"te": {"నది": "human/te-nadi.mp3"}}`. The text must match the course exactly.
4. Run `npm run audio`. Human clips replace the computer voice everywhere.

Only submit recordings you made or have the right to share.

## Add another Indic language

Telugu and Devanagari sit in Unicode blocks with the same layout, so `js/script.js` can cover most Brahmi-family scripts with small changes. Open an issue first so we can plan it together.
