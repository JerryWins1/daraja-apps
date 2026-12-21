# The Daraja app standard

How every Daraja app looks, talks, and is tested. Agreed with Jerry on Family Money Dashboard, 26–29 Nov 2026.
**Reference app:** Family Money v22.8 — https://jerrywins1.github.io/daraja-apps/familydash/ — copy its CSS and patterns
rather than re-inventing them. Each app's own chat fits this to its app; nothing here forces a screen an app doesn't need.

## 1 · The look: the cockpit

The page should feel like a control panel you're in charge of, not a form. Easy to read first, striking second.

- **Background:** slate grey (`#5B6B7A` → `#3E4C5A`, top to bottom) with a faint grid. Never black: the boxes must stand out.
- **Boxes:** solid deep navy (`#0F2233`), rounded (18px), soft shadow. Light text (`#EAF2F8`, softer `#A9BDCC`).
- **Labels and section names:** uppercase, letter-spaced, cyan (`#7FD3FF`).
  **Uppercase is for a label, never for a sentence.** "MY FIRST NAME" is a label; "Also send me news
  about the children and students in Kenya" is a sentence, and in capitals it shouts. The line above
  used to stop at the colour, so seven apps implemented it as a blanket `label { text-transform:
  uppercase }` — which catches every checkbox and every helper line that happens to sit in a
  `<label>`, including the house's own. My Circle had already worked around it with `:not(.switch)`.
  Put the rule on the label's own class, not on the `label` element, and keep it to about four words.
  (Raised 30 November by the My Circle chat.)
- **Colour carries meaning, and only these:** green `#3DDC97` fine / on track · gold `#F2B25B` needs you / near the limit ·
  red `#FF6B5A` over / wrong · orange `#FF9A4D` the next thing to do · blue `#1F6BA8` the main button.
- **The line rule — three weights of gold, nothing else.** Every box is outlined, so nothing floats.
  1. **1px gold** (`rgba(242,178,91,.85)`): something *inside* a box — a dial, a tile, a button, a status light, a typing box.
  2. **2px gold** (`#F2B25B`): a box that stands on its own — a section, a stand-alone button like "▶ Continue", the bottom bar's top edge.
  3. **3px glowing gold ring:** only what the AI does — the ✨ AI buttons and the co-pilot strip.

  A thicker line always means a bigger part of the page, or the AI. In CSS: `--gl1`, `--gl2`, `--glAI`.
- **At the top, in this order:**
  1. The title band, with the version number beside the title (e.g. *v22.5*), so anyone can see which version they have.
  2. **The co-pilot strip:** ✨ says how things stand in one plain sentence, above 3–4 **status lights** (green steady when
     fine, gold or red blinking when it needs you). Tap a light to go there.
  3. **The dials:** big coloured rings for the app's 2–3 key numbers — a coloured arc on a dark track inside a 1px gold edge.
     Not set yet shows a short gold arc and "tap to set", never a grey empty circle.
- **Tiles:** solid colour (green / gold / red by state), big white number, one tap opens it.
- **Your tiles:** under the app's own tiles, **＋ Add a tile** lets people pin anything already in the menus, or a question
  for the AI, as a named tile; a small × takes it off. Choices only from what the app already has — nothing to build.
- **Motion:** status lights blink, the ✨ pulses. All of it stops when the phone is set to reduce motion.
- **Two looks, and only two.** Jerry, 29 November: *"different people are gonna like different things ... let's
  decide on the two top UI versions and then have it in the set up be toggle."* Same layout, same gold line rule,
  only the colours swapped. Dark is the cockpit above. Light is the same cockpit in cream with white boxes.
  The house provides the setting, the question and the body class; an app only has to use the tokens.

  | token | `body.dj-dark` | `body.dj-light` |
  | --- | --- | --- |
  | `--dj-bg` | `#5B6B7A` to `#3E4C5A` | `#F7F4EC` to `#EFEADE` |
  | `--dj-box` | `#0F2233` | `#FFFFFF` |
  | `--dj-ink` | `#EAF2F8` | `#1F2622` |
  | `--dj-soft` | `#A9BDCC` | `#55605B` |
  | `--dj-label` | `#7FD3FF` | `#1F6391` |
  | `--dj-track` | `rgba(255,255,255,.18)` | `rgba(31,38,34,.14)` |
  | `--dj-btn` | `#1F6BA8` | `#1F6BA8` |

  **The gold is the same in both.** The line rule means the same thing whichever look you are in, and three
  weights of gold is the whole of it. The blue main button is the same in both for the same reason.

  **Do not lighten the blue.** It was `#2E8FD6` until 30 November, where white text on it measured 3.49:1 —
  enough for large text, not enough to be comfortable. Jerry, asked: *"yes make the blue darker."* `#1F6BA8`
  measures 5.63:1, which clears the bar for ordinary text as well, so a label on a main button can be any
  size. The house suite's `readable` group holds the line at 4.5:1 and will go red if it is lightened again.

  **The class and the tokens are on both `html` and `body`**, so they resolve wherever you read them.
  Until 30 November the two-look tokens were on `body` only while the line-rule gold was on `:root`, and an app
  probing `getComputedStyle(document.documentElement)` got the gold and nothing else -- which reads exactly like
  the tokens never having been built. That cost another chat two wrong measurements, so the two now match.

  It is **one setting for every Daraja app**, like the voice: `window.djLook.get()` / `.set('light'|'dark')`,
  stored as `dj_look`. Until the person chooses, it follows the phone's own light/dark mode, so nobody has to
  answer a question before they have seen anything. It is asked once as the fifth set-up question, and changed
  any time from the **?** menu. Older extra looks are retired: two, and only two.
- Keep text big and contrast high. If a look and readability disagree, readability wins.

## 2 · Levels: start simple

- If an app does a lot, it comes in levels. Level 1 is the one job most people came for; each level up adds to it.
- One screen picks the level, at first open and in Settings: one button per level with its one-line explanation on it.
  One tap chooses. Moving up starts that level's questions in the chat; moving down hides screens and keeps the data.
- Settings shows only the questions for the chosen level.

## 3 · The AI chat walks people through it

- Any job with steps runs as a chat on the shared engine `djGuide` (house layer): one question at a time, tap answers,
  and a box to type in.
- **One mark for the AI:** a dark-blue pill reading **✨ AI** in white, and the 3px gold ring. Never a bare ✨.
- The top bar of the chat has the version, **🏠 Dashboard** (a filled gold button) and **⏸ Pause**. Both keep the place;
  **▶ Continue where we left off** brings it back.
- **‹ Back** on every question rewinds — it removes everything from that answer on.
- A number box sits right under its question. Answer buttons sit right under the conversation.
- A step already answered is ticked and skipped; a step above the person's level is skipped silently.
- **Skip for now** is allowed; what was skipped is listed at the end with a ↩ button and stays under "Needs you" until done.
- **Done** goes back to the app. A chat never starts another job by itself.
- **Typed answers work without the AI:** typing a button's words taps that button ("level 2", "simple", "just me").
  Anything else, with no AI connected, gets "I didn't catch that — tap one of the answers below", never an error.
- A button that only opens a screen is not an answer; closing that screen doesn't repeat the question.
- **If your app has its own sheets, set `--djg-z` below them.** The chat's default is 1000, which sits above most
  apps' own sheets (My Circle's are at 50), so an answer that opens one of your screens opens it *behind* the chat.
- The house keeps the set-up offer, the greeting and the "Show me" pill off an open chat, so you don't have to turn
  them off yourself. An app that still needs to opt out has `window.DJ_MINE = false` and `window.DJ_INTRO = false`,
  and an app that knows its own set-up is finished says so with `window.DJ_SETUP = { done: () => true }`.

## 4 · Getting around

### Explaining the app the first time: read it to them

**This is the standard.** Jerry, 3 December, after hearing One Thing read its own welcome aloud:

> "I love your new way of reading and displaying text. That's really the way it should be. That should become
> the standard of all the places that we're teaching and want to explain something, especially for the first time."

One Thing built it (adapted from WhyGolf) and handed it to the house, so every app gets the same thing rather
than five chats each inventing one. A few short lines, spoken, each word lighting as it is said; the line being
read big, the one before it shrinking and fading up and away; a soft orb that pulses while the voice talks;
**Skip** and **Sound** always on screen; and one button at the end.

An app switches it on and supplies its own words. Nothing else:

```js
window.DJ_READ = true                                  // reads welcome.json beside the page
window.DJ_READ = { src:'...', label:'...', go:'...', auto:false }
```

Record the words with `shop/voicemaker.py`'s own `build()`/`encode()`, the way
`Apps (installable site)/nownext/make_welcome.py` does, so the voice matches that app's store videos and the
words live in one place. It writes `welcome.json` — `{lines, cues:[[from,to]...], h}` — beside `welcome.m4a`.

What the house does for you, so no app should build it again:

- opens it **once**, on a first visit, and remembers
- puts **"🔊 Hear the welcome again"** in the ❓ menu. Don't add a footer link or a floating pill for it;
  a person looking for something the house gave them should find it where the rest of the house is
- holds its own first-run screens back while it reads — no setup card, no Home Screen card, no notice,
  and the Daraja bar steps aside. One screen at a time
- keeps it on top of anything the app draws over it

**The words move on with no sound, and that is the ordinary case, not the unhappy one.** A phone refuses to
play audio before the person has tapped anything, so most first runs are silent until they tap **Sound**. The
clock comes from the audio when it is really playing and from a plain timer otherwise, so the reading never
stalls waiting for a voice that was refused. Write the lines so they still read well in silence.

**Only Jerry can sign off the voice.** A cloud chat has no audio and cannot play an m4a, so it can check the
reading — lines, timing, words lighting, Skip, the end — and nothing about how it sounds. Send him the app
and ask.


- **Opening the app: one screen, steady.** The first thing drawn is the screen the person will use, and it stays put:
  - a first-time visitor → the first page (what it does, and the ✨ AI "set it up with me" button)
  - someone set up → the dashboard, with the co-pilot strip and dials already there
  - someone mid-setup → the first page with ▶ Continue where we left off

  Nothing flashes up and then jumps back, and no welcome or "updated" box opens over it first.

  **The greeting is part of a normal opening, not a change of screen.** Settled house-wide on 29 November, because
  the entry check was reporting a returning visitor as changing, and app chats were starting to suppress the
  greeting one app at a time - which would have removed it everywhere without anyone deciding to. The house's own
  small self-dismissing notes (the daily hello, the saved tick) sit at the top, cover nothing and go away by
  themselves, so they do not count as the screen moving and the entry check should ignore them. A full screen over
  the app still counts, and still is not allowed.
 Check it by screenshotting
  at 0.15, 0.4, 0.8, 1.5 and 3 seconds after opening, fresh and returning: all five must show the same screen.
  Jerry, 29 Nov: *"All of them seem to go to a screen, then they go back to the first screen."*
- **The background is the same on every screen** of an app: the slate page behind, navy boxes on it. No screen falls back
  to white or black.
- **A bar always at the bottom** with the 4–5 places used most. Nothing important at the foot of a long page.
- **Every screen has a one-tap way back:** Close, Done or Looks right. ← Back steps back one screen.
- **The most direct way:** a button never opens a screen with only one thing on it — open that thing.
- No helper boxes that follow you around. Small "✓ saved" notes show at the top and go away.
- One way to do each thing. A second, older way to set up (an old checklist beside the chat) is removed, not kept.

## 5 · Words and numbers

- **Instructions are a short list, one item per line, never a paragraph.** Key word in bold; numbered when order matters.
- Show only what applies to this person now (their level, their folders).
- Explain setup on the first page, before it's needed: a short "What to get ready" list, for their level.
- Money always shows as money ($2,150). Never $0 for something not entered — say what's missing and offer it.
- Names read like a person wrote them ("Tesla Subscription"), not a bank's capitals and town codes.
- A warning is said once per screen. Dates already past don't appear in "coming up".
- **Every box that takes a number checks it.** Letters, a minus sign, a blank, or something absurd (over $100,000 a month)
  turns the box red with "Type it as a number, like 250" — nothing is saved silently as $0.
- A required answer left blank says what to do ("Tap who's in the household first") instead of moving on.

### Fun: a little delight, never in the way

Jerry, 21 December: fun is *"fun to learn that an app does something you didn't expect... a quirky little pop-up here and there... when it knows something about the person it gives them an interesting fact... maybe a joke in the middle of something, but be careful with that... Life's kinda hard sometimes, and it's fun to just be positive about somebody"*, and kind when something goes wrong: *"I'm sorry that happened to you."*

- **Four kinds:** a small surprise the app does that nobody told you about · a short true fact it has earned from what is already on the phone · warm words (celebrate a win, be kind about bad news) · a light line, now and then.
- **Kind comes first.** After bad news the app is sympathetic, never funny. No jokes about money owed, mistakes, health, loss, or any person or team.
- **Clean, and never at anyone's expense.** Nothing crude, nothing that mocks.
- **At most one per screen, and never in the way.** A small note that goes away by itself. Never while someone is typing, paying or in a hurry. Stops when the phone is set to reduce motion.
- **Always true.** A fact comes from real data and is checked. Never invented.
- **Can be turned off:** one "Fun: on / off" setting in the **?** menu, the same in every app, like the look.
- **The words live in one list per app**, so they can be read and changed in one place. Jerry reads them before they ship: they are words a customer sees.
- **Every test script asks two things:** did a fun line show up, and did one ever show up at a bad moment?

Example, My Scores: after a win "Nice one, that's 3 in a row!"; after a loss "Ouch. There's always next week."; now and then a fact from the person's own league.

## 6 · Reading files: every record once

1. **Same ID** (transaction ID, FITID, confirmation number) already recorded → the same item. Skip it silently.
2. **Already recorded** from another file or an overlapping period → skip it silently.
3. **Identical, no ID** → can both be real (two coffees): keep both, ask the user once, one tap removes the copy.
   A line that carries its own running balance is a separate real line, never a copy (ten 529 contributions on one
   day, one per grandchild). Only identical lines with no ID and no balance are asked about.

**One month at a time — standard procedure** (Jerry, 29 Nov: "we force the user to do 1 month at a time … just do
1 month at a time, straight through everything, and then go to the next month"). The picker takes several files at
once; every file is read first, then the lines are sorted into months. The review opens the oldest month first
("📅 Month 1 of N: October 2026. Check this month, then Save."), Save goes straight on to the next month, and a month
with nothing new is skipped. Reference: Business Manager v2.9 (#870).

Watch for one file holding two views of the same activity (PayPal's PDF repeats balance payments in a second section) —
read one view only. A file that can't be read (a PDF that needs the AI) never vanishes: it shows, named, with
"Read it with AI".

## 7 · Testing, before Jerry sees it

- **The walk-through tester** (`familydash/test/walk.js`) taps only visible buttons by their words, on phone and iPad,
  and screenshots every step. Two clean runs in a row. It flags loops, repeated lines, dead taps and screens with no way out.
- **The break tests** (`familydash/test/break.js`, `break2.js`) do what a careless person does: Next with nothing filled
  in, letters in number boxes, Back then change, Pause then Continue, double taps, the wrong file.
- **Every screen read by eye** after any change to the look.
- **Then a person, one step at a time, by screenshot.** One step (which screen, one thing to do), a screenshot, Claude reads
  it, then the next. Some steps deliberately try to break it. Real statements stay on the person's device; anything a
  tester sends is read, never committed.

## 8 · Videos and training

- **Not on hold any more (Jerry, 17 Dec).** When an app's screens or words change, its videos are re-recorded in the same
  piece of work, BY NAME, and `python3 shop/voicemaker.py --check` must show them current. The steps are in
  `CLAUDE.md`, "An app is not just the app". The launch board's "videos current" check counts on it. (The 29 Nov hold,
  "until Jerry picks one common format", is over.) Family Money's scripts are in `familydash/VIDEO-SCRIPTS.md`.
- Recorded once, at the end, from the real app with the pretend family. Every video says the app uses AI.
