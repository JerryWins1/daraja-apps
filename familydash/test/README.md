# Walk-through tester

It tests Family Money the way Jerry does: it taps only the buttons a person can see, by their words, starting from the real first page. It takes a screenshot at every step for Claude to read.

It also flags what a person would notice on their own:
- a screen that keeps coming back (a loop)
- the same line twice in a row
- a helper box floating on screen
- a tap that changes nothing
- an expected word that never shows up

```
python3 -m http.server 8731            # from the repo root
node familydash/test/walk.js familydash/test/walk_jerry.json /tmp/walk ipad    # or: phone, mac
```

The script for Jerry's walk-through of 28 Nov is `walk_jerry.json`. It covers:
1. Level 1 setup
2. Check the books
3. Level 2 budget
4. the month chat
5. Level 3 balances

To read the screenshots in a few looks, put six on a sheet:

```
montage /tmp/walk/0[1-6].png -tile 3x2 -geometry 900x+8+8 sheet.jpg
```

Each step is one of:
- `{"tap": "words on the button"}`
- `{"type": "text", "into": "#css"}`
- `{"click": "#css"}`
- `{"tap": "...", "until": "regex", "max": 20}`

Any step can also carry `expect` (a regex that must show up), `never` (a regex that must not), and `same: true` (the tap isn't expected to change the screen).

## The screenshot training

`train.js` walks `train_family.json` on an iPhone 13 and, before each step that has a `teach` line, saves a screenshot and the tapped button's box (as fractions of the screen) to `<outdir>/steps.json`. The pointer in the training is drawn from those boxes, so it always lands on the real button.

    node familydash/test/train.js familydash/test/train_family.json <outdir>   # server on :8731

## Trying to break it

`break.js` does what a careless person would do in the setup chat and saves a screenshot after each. It:
- taps Next with nothing chosen, or with blank names
- goes Back, then double-taps a button
- Pauses and Continues
- saves a blank or HTML category name
- types letters, negative numbers and huge numbers into amount boxes

It prints the last lines of each screen and any line shown twice. Read the screenshots too.

    node familydash/test/break.js <outdir>

## The sweep (`sweep.js`)

Taps everything there is to tap — every co-pilot light, dial, tile, bottom-bar button, every row in the four menus and every
Settings question — at levels 1, 2 and 3, with the pretend family. It reports any error and any screen with no way out.
29 Nov: 143 taps, 0 problems (after fixing the one it found).
