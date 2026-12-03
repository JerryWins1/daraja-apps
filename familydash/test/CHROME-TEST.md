# My Money Helper — the Chrome test (for a chat on Jerry's Mac)

For a Claude chat that can drive Jerry's own Chrome (the "Claude in Chrome" extension). It runs the test the way Jerry
does by hand: one step, look at the screen, check it against what should be there, then the next. Jerry, 3 Dec: "the Claude
chat can now run a page in Chrome, look at it, know what to do, and the next one. So can you start doing these tests on your own?"

Read `daraja-apps/CLAUDE.md` first and follow it. Do not work from a paraphrase.

## Rules

- **Use the built-in browser if you have one** (at 360×780), not Jerry's own Chrome, unless he asks: all the apps share one web address and his real data. The folder step still needs his Chrome or his hand.

- **Practice only.** Open https://jerrywins1.github.io/daraja-apps/familydash/ . The purple band must say **Practice**. If it
  doesn't, tap **Switch** and choose Practice. Never touch "Ours", which is Jerry's real household.
- **His statements never leave the Mac.** Never copy a figure, a payee or a file into the repo, a pull request, or another chat.
  Report faults in words, like "the income list counted one deposit twice", not with the numbers.
- **The one thing to ask Jerry for:** the Mac's own file window (choosing the Family Money folder). The extension cannot click it.
  Ask him in one line, wait, then carry on.
- **Screenshot every step,** compare it with "should see", and note anything different. Don't fix the app from here: the
  Family Money chat owns the code (https://claude.ai/code/session_01SneDTbsK4SkYWEXXimsAkK).
- **When finished,** send the findings to that chat as a one-shot scheduled task (create_trigger with persistent_session_id
  session_01SneDTbsK4SkYWEXXimsAkK, run_once_at two minutes ahead). If you can't, give Jerry the list in your reply.

## The run (start setup over in Practice, then all the way to the dashboard)

| # | do | should see |
| --- | --- | --- |
| 1 | Reload until the footer says v24.4 or later. | The version beside the title. |
| 2 | Open https://jerrywins1.github.io/daraja-apps/familydash/?practice=fresh — it empties the Practice copy only (Settings › Start over is there only once setup is finished). | The first screen: "My Money Helper", a big ✨ AI "Set it up with me", "Show me an example family first". A five-card tour may open first; tap Skip tour. |
| 3 | Tap ✨ AI Set it up with me. | A chat. The header says "Set up our money · step 1 of …". The level question, with three buttons. |
| 4 | Tap Level 3 · The whole family picture. | One blue bubble for the answer, with "✎ Change". Then "What to get ready", a list of 8 folders. |
| 5 | Tap I have them ready. | "Who is in the household". |
| 6 | Tap Just me, then Next ›. | "Now bring in your statements". |
| 7 | Tap My folder is ready — pick it. Ask Jerry to choose his Family Money folder, then Select, then Allow. | A count of lines read. If PDFs need the AI: "Reading … with AI · account 1 of N", and the chat says "Still reading your statements with the AI…" with only ‹ Back until it's finished. If the AI asks for a pause, a box counts down and tries again by itself. |
| 8 | When reading ends, read the homes, cars and income questions. | Account names have no repeated digits. Lists read "A, B and C". Note any income line Jerry wouldn't recognise (on 3 Dec a "State Of Ill" deposit was wrong). |
| 9 | Answer each with the choice Jerry gave on 3 Dec: two homes, one car, Pension and Social Security only (remove any other line with ✕). | Each answer becomes a blue bubble with ✎ Change. Tapping a bubble reopens that question. Check that the saved answer matches the tap: on 3 Dec "One car" once came back as "2 cars". |
| 10 | Sort what the app couldn't: answer five, then Not sure — keep it for later on the rest. | One payment at a time, with a guess. "Not sure" goes to the waiting list. |
| 11 | Go on through the budget steps to "You're set up", then Done. | The dashboard: the co-pilot line, four lights, three dials. No box opens over it except the one-time main-screen tour. |
| 12 | Tap each light: Income, Spending, Books, Statements. Close each one. | Each opens its own screen (income list, Reports, Check the books, folder read). No error box. |
| 13 | Check → 👯 Charged twice?. | No PayPal doubles that are really one payment. |

Report: each step ✓ or what was different, plus anything that read badly.
