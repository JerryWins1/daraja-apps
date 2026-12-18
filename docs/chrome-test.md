# Testing an app before the testers (one tester: Jerry · Home)

Jerry, 5 Dec 2026: there is one tester, not two. **Jerry · Home** is the chat on Jerry's Mac. It already tests the apps in
a real browser on that Mac, and it keeps the rule in its own notes. A second "Chrome test" chat was proposed on 3 Dec and
dropped on 5 Dec; the chats it named are archived. Do not start another.

Read `daraja-apps/CLAUDE.md` first and follow it. Do not work from a paraphrase.

## The rule Jerry · Home keeps

- **Press like a person.** Mouse down, hold about 110 to 200 milliseconds, mouse up. Instant test clicks miss buttons that
  redraw under a real finger. (Found on 5 Dec: Our Table's "show more" row redrew itself about nine times a second, so real
  presses were dropped while every instant-click test passed. Fixed in Our Table v1.29.)
- **Phone size and Mac size**, every control, more than once.
- **Do not say an app passed** until that test is clean.

## The simulator walk

For a screen-by-screen test where Jerry comments at the end of every screen, see `docs/simulator-walk.md`.

## What an app chat does

- Your tester script stays in `testers/scripts/<app>.json` (one per app, with `do` and `see` for each step). Keep it true.
- After a change that moves a screen, a button or a field, say so on your card in `control/apps.json`, so Jerry · Home
  tests it. It reports faults to the app's chat; the app's chat fixes them.
- A machine pass never counts as a tester pass in Ready to Sell. That count is real people on real phones.

## What is not tested by a machine

Sound and voice, the feel on a real phone, a slow network, and anything that needs the Mac's own file window or a camera.
Say so; never mark those as passed.
