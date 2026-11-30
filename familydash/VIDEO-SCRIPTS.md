# Family Money — video scripts, ready to record

**Status: waiting for Jerry's one common video format (hold, 29 Nov).** These are the words and what the screen points
at, written for v22.5. When the format is chosen, they go into `shop/apps_data.js` under `familydash` (replacing the
old `lines`, `setup` and `train`) and are recorded **by name**:
`python3 shop/voicemaker.py familydash <mode>` — then `node shop/checkvideos.js familydash`.

Rules followed: short lines, one thing each; every point is something on screen at that moment; each video says the
app uses AI; the pretend Henderson family only.

## 1 · `lines` — what it is (about 60 seconds)

| # | says | points at |
| --- | --- | --- |
| 1 | This is Family Money. Every month it answers three questions: what came in, what went out, and what needs you. | `#fmPilot` |
| 2 | At the top, the AI co-pilot says how the month stands in one sentence. | `#fmPilot .say` |
| 3 | Under it, four lights. Green means fine. Gold or red blinks when something needs you. Tap one to go there. | `#fmPilot .lights` |
| 4 | The dials show income, spending, and the money set aside for yearly bills. | `.fmDials` |
| 5 | Each tile is one kind of spending — green on track, gold near the limit, red over. | `.gtiles` |
| 6 | Pin anything you use often with Add a tile — a report, a chat, or a question for the AI. | `#fmPins` |
| 7 | It works from the statement files your bank already gives you. No bank login, and nothing leaves this device. | `#sumCard` |
| 8 | Set it up with the AI in a chat, one question at a time. | `#chatBtn` (first page) |

## 2 · `setup` — set it up with me (about 90 seconds)

| # | says | points at |
| --- | --- | --- |
| 1 | Tap Set it up with me, in a chat. The AI asks one question at a time. | `#chatBtn` |
| 2 | First, how much should the app do. Most families start at Level 1. | `.gdc .lvb` |
| 3 | Then a short list of what to get ready — only the folders your level needs. | `.gdc ol` |
| 4 | Make the empty folders for me builds the Family Money folder for you. | button "Make the empty folders for me" |
| 5 | Who's in the household, then your folder. It reads every statement on this device. | `#tp_ppl` |
| 6 | It shows what it found — your home, your cars, your income — and you say if that's right. | last chat message |
| 7 | Anything it couldn't sort, it asks about once. Pick what it was, and it remembers. | sort card |
| 8 | Back changes any answer. Pause, or Dashboard, keeps your place. | `.gdcH` |

## 3 · `month` — once a month (about 60 seconds)

| # | says | points at |
| --- | --- | --- |
| 1 | Once a month, save the new statements in your Family Money folder. | `#addBtn` |
| 2 | Tap Reports, then Go through the month with me. | `#repBtn` |
| 3 | The AI reads what's new, sorts it, and asks only about what it can't. | chat |
| 4 | Then a short check-up: over or under, and anything worth a look. | check-up message |
| 5 | Done takes you back to the dashboard, with the lights green again. | `#fmPilot .lights` |

## Before recording

- Check each `point` selector on v22.5+ with the example family (`videoReady()`).
- The voice is Jerry's ElevenLabs clone at EL_SPEED 1.0 (the house default). A cloud chat can record but never hear it;
  Jerry listens on a phone.
