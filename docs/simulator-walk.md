# The simulator walk

Jerry, 18 Dec 2026, describing the way he wants an app tested with Claude: run the app in the iPhone simulator, operate it
like a person, and **stop at the end of every screen** so he can comment before anything moves on. This file writes his
words down so every chat uses the same rule. It sits beside `docs/chrome-test.md` (the real-browser test) and does not
replace it.

Read `daraja-apps/CLAUDE.md` first and follow it. Do not work from a paraphrase.

## The rule

1. **Where it runs:** the iPhone simulator on Jerry's Mac. A cloud chat cannot run it; the Mac chat (Jerry · Home, see
   `docs/chrome-test.md`) does.
2. **What it follows:** the app's tester script, `testers/scripts/<app>.json`, one step at a time (`do`, then `see`).
3. **Operate it like a person.** Real presses (hold about 110 to 200 ms), phone size, every control.
4. **Stop at the end of every screen.** Say what the screen showed and what was done on it. Wait for Jerry's comment. Do
   not move on by yourself.
5. **Then Jerry decides, for each comment:** go back and change it now, or keep it on a list.
   - *Change now:* fix it, bump the version stamp, re-record any video that shows the screen (CLAUDE.md, "An app is not just
     the app"), then show the same screen again.
   - *Keep on a list:* write it on the app's card in `control/apps.json` (`next`), in plain words, so it is not lost.
6. **Never say the app passed** from this walk alone. A machine or simulator pass does not count as a tester pass in Ready
   to Sell, and sound, voice, the camera and the feel of a real phone are Jerry's to judge on a real phone. Say so.

## In Daraja HQ

A test item on the Today list has a **Start the test** button. It opens that app's script in HQ one step at a time, with
Passed, Something's different and Skip on each step. At the end it gives a short summary Jerry can send to the app's chat.
The simulator walk is the same steps with a chat doing the pressing; ask the Mac chat for it by app name.
