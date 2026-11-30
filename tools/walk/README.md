# Walk-through and break tests for every app

Part of the Daraja app standard, section 7 (docs/app-design.md). No per-app script needed.

```
python3 -m http.server 8731                                   # from the repo root
node tools/walk/walk_all.js  <app-folder> <out> phone|ipad     # taps what a person can see, screenshots every tap
node tools/walk/break_all.js <app-folder> <out>                # what a careless person does
```

- **walk_all.js** starts on the first page, taps only visible buttons (and only what no pop-up covers), and flags page errors, missing files, taps that change nothing, loops, "undefined"/"NaN", sideways scrolling, broken pictures.
- **break_all.js** puts empty, spaces, letters, minus signs, a typed tag, 400 characters and a huge number into every box, double-taps buttons, then Back, Forward and reload. It flags page errors, a blank screen, "undefined"/"NaN", a typed tag that turns into real markup, sideways scrolling.
- Both run with outside websites blocked. A tap that leaves for another site then looks blank; that is the test, not the app.
- An app with real flows needs a script on top (see `familydash/test/walk_jerry.json`). Then a person, one step at a time, by screenshot.
- Results of the first run on all apps: `control/walk-2026-11-28.md` and `control/break-tests-2026-11-29.md`.
