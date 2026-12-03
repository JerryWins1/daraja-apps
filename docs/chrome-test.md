# The Chrome test (standard procedure for testing an app)

For a Claude chat that can drive Jerry's own Chrome (the "Claude in Chrome" extension), running on his Mac.
Jerry, 3 Dec 2026: the Mac chat opens a page, looks at it, does the step, checks the answer, and goes to the next one.
This is now how an app is tested before real testers see it. It does not replace the Kenya testers (real phones, real
networks, real people); it makes sure they do not find what a machine could have found.

Read `daraja-apps/CLAUDE.md` first and follow it. Do not work from a paraphrase.

## What to run

The app's own tester script: `testers/scripts/<app>.json` (one per app; `steps[]`, each with `id`, `do` and `see`).
There is no second copy. If a step is wrong, the script is wrong, and the owning chat fixes the script.
Fetch it from https://raw.githubusercontent.com/JerryWins1/daraja-apps/main/testers/scripts/<app>.json
and open the app at the `url` in the file, with a real browser tab (not an embedded view).

An app may also have `<app>/test/CHROME-TEST.md` for things the script cannot cover (for example My Money Helper's
folder step). Run that too if it exists.

## Rules

- **Practice or test data only.** Never real household, church or customer data. If an app has a real mode, stay out of it.
- **Nothing outward.** Do not send, post, pay, publish or sign in anywhere. Stop and ask Jerry.
- **One step at a time.** Do the `do`, take a screenshot, compare with `see`, note a tick or the difference, go on.
- **A fault is recorded, never fixed from here.** The app's own chat owns the code (`control/apps.json` names it).
- **Say what you could not judge.** Sound and voice, real phone feel, slow networks, and anything that needs the Mac's own
  file window or a camera. Say so; never mark those as passed.
- **Do not click Save, Submit, Publish or Buy in any account page** unless the script step says to and Jerry has said so.

## The report

One list, same shape every time:

| step id | expected (`see`) | what happened | screenshot | how bad |
| --- | --- | --- | --- | --- |

"How bad" is one of: **blocks** (cannot continue), **wrong** (does not match the words), **reads badly** (works, but the
words or look confuse), **note**. Then one line: *N of M steps matched; version tested; date.*

## Where it goes

Send the report to the app's own chat (named in `control/apps.json`) as a one-shot scheduled task: `create_trigger` with
`persistent_session_id` set to that chat and `run_once_at` two minutes ahead. Say it is from the Chrome test and not from
Jerry. If the tool is not available on the Mac chat, give Jerry the list in the reply and say so.

## What a Chrome pass is not

A Chrome pass does **not** count as a tester pass in Ready to Sell. That count is real people on real phones. The Chrome
test is the first gate, not the last.

## When to run it

After any change that moves a screen, a button or a field, before the change is called done, and before an app goes to
the testers. The app chat ends its message to Jerry with one line: "Chrome test ready: say *Chrome test <app>*." Jerry
says it to the Mac chat; nothing else is needed.
