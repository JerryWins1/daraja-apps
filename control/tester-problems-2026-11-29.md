# Tester problems: fixed or not? (checked 29 Nov 2026)

Every problem the testers reported was checked against the current app by driving it in a browser on a practice copy, or by reading the code and history where that was all that was possible. First names only. Full list with the evidence for each: `control/tester-problems-2026-11-29.json`.

## The short answer

**No, not all of them are fixed.** Most are either fixed, not a fault, or a mistake in our test instructions. A few real ones are open, and many could not be settled from here.

| | fixed | not a fault | our test instructions wrong | still open | could not tell |
| --- | --- | --- | --- | --- | --- |
| **Zuri**, 55 problems, 29 Oct to 7 Nov | 27 | 18 | (inside not a fault) | **5** | 5 |
| **The apps**, 109 problems from 84 reports, 9 to 28 Nov | 4 | 19 | 31 | **3** | 52 |

## Still open in Zuri (5)

- **Kevin** (d2-01 — is there a router in stock? — CONFIRMS A KNOWN GAP): Still no stock screen: I looked on Home, Jobs, Me, Admin, Money and Tasks and found no mention of stock. This is a decision for Jerry, not a defect fix.
- **Kevin** (d7-03 — nothing can be left half-finished): '💾 Save for later' exists (jobs.js:417) and keeps findings and work done. But if a payment type is ticked without an amount or M-Pesa code, Save for later refuses ('How much did they pay?', jobs.js:491-492), so a half-entered payment cannot be parked. No draft for a half-filled Log a job either. Kevin's exact click is unknown.
- **Fredrick** (f2-04 — the map pin — SECOND TIME, after the 5 Nov fix): With a phone accuracy of 120 m, Move pin still says 'Step outside, wait a minute and try again' even when the person is outside (jobs.js:566). Only the f2-04 step text now explains it. The words are unchanged since the report.
- **Emmanuel** (d2-01 and d4-05 — NOT failures. The steps score themselves wrong.): Steps d2-01, d3-04 and d4-05 still have no way to answer 'I looked and it is not there' without marking failed; nothing changed. Also d4-05 is out of date: Zuri does have a VAT card under Money > Report (money.js:774, v2.35) though the step says there is none. Zuri itself is fine.
- **Emmanuel** (d2-04 — OPEN, needs a look): Fresh practice Home already says '1 job has no tech yet' (a seeded job). Making Grace's install makes it 2; assigning Peter takes it back to 1, never zero. So d2-04's promise that the line drops to zero and disappears is wrong. It was not two Graces.

## Still open in the apps (3)

**Held, Jerry's word 29 Nov:** the Safety and The Key faults are NOT sent to their chats until the testing pause ends (Jerry's 28 Nov decision: no more testing until Family Money and the design spec are done). The tester pack chat sends them then.

- **safety**, Veronicah: At phone heights of about 640 or less, the fixed "Talk to someone now - 988" bar covers the welcome card's "Start with warning signs" button; a tap lands on the bar (elementFromPoint at 360x640 and 360x600, v1.9). After a small scroll the button is free.
- **safety**, Milka: Same cause: the Talk to someone now bar covers the button on shorter phone screens (360x640 reproduced, v1.9); the button is reachable only after scrolling the card a little.
- **thekey**, Milka: In v1.22 I typed in "My pictures live here" and "Anything else they should know"; both headings say started but the bar says "1 of 5 sections started - 20%", also after reload (should be 2 of 5, 40%). The counter is the dj-keymeter script, thekey/index.html:725-742. The "blue folder" is just the example words of step 12.

## Fixed, but the test script still says the old thing

The app is right and the instructions testers follow are out of date or wrong. These are 31 reports, listed in the JSON as `test script mistake`. Where the check found the script still uncorrected:
- **academy**, Zipporah: Steps 3 and 4 could not be done: the app already called her Brian, so there was no name box.
- **ahead**, Shamsuddin: Step 3: no Car registration under Overdue.
- **church**, ZZ: Unsure on steps 2, 8, 19, 24, 25, 26: no place to answer step 2; screen already dark; video hesitation.
- **church**, Milka: Step 2: where to write the answer; step 8: an extra 1 Peter 3:9 appears; step 20: says Demo app.
- **church**, Zipporah: Step 19: the words "Say what it does..." did not appear.
- **churchgameday**, Milka: The Home Screen card did not pop up after reload.
- **churchgameday**, Milka: Could not tap “Later” because the card never appeared.
- **churchgameday**, Faith: Footer said v1.7 but the script said it should say v1.4 · 2026-10-08.
- **churchgameday**, Jane: Footer said v1.7 but the script said it should say v1.4 · 2026-10-08.
- **churchgameday**, Jane: Footer said v1.7 but the script said it should say v1.4 · 2026-10-08.
- **everyday**, Milka: The price is nowhere in the app; she could not tell which shop card was this app.
- **nextstep**, Milka: The “✨ A new look” note did not appear.
- **ourtable**, Zipporah: Step 5: "No recipes match" did not show; step 9: a "Delete" button appeared on the recipe card.
- **ourtable**, Shamsuddin: Steps 14, 15: no "Yes - Level 2" or "Make my shopping list" button; step 30/32: prices show in KES not $.
- **pitwall**, Ruth: Step 20: could not find the app on the shop page.
- **pitwall**, Milka: Step 20: could not find the app on the shop page.
- **whoscoming**, Milka: Step 14: pressing return moves the cursor to the mobile box instead of sending.

## Could not be settled from here

- **Video voice:** hesitation, repeated words, "read it to me". Needs a real phone with sound.
- **Wordless screenshots:** testers marked a step failed and sent a picture with no words; the picture lives in the live log.
- **Needs the live database, a real signal, or Pit Wall's calendar** (blocked here).
- **Steps that work in the current app but failed for the tester:** probably a copy that was not fresh, but not provable.

## Side findings

- Pit Wall v2.6: the "Test copy" badge covers the top-right "Who are you?" button at phone width.
- `porchlight/manifest.webmanifest` still names the app "Porchlight".
- Feedback Studio: the "Show all 2" button sits about 1 px past the screen edge at 360 px wide.
