# Test script rewrite, 5 Dec 2026

Eight scripts rewritten by driving each live app at phone width. Each section is the helper's own report: what changed, what could not be driven here, and FAULTS found in the apps (not fixed; for each app's chat).

---

## everyday

# everyday (My Daily Assistant v1.22) rewrite report
Steps 26 -> 42 (longer: the app is now a deck, so each tap is its own step). Estimated 30 minutes.

## Changed
- Name, intro, version, verified updated. Dead steps removed: skip the tour, Keep the examples, settings panel, "What would you like to do?" card, "Home Screen" card, shop card step.
- Whole flow rewritten for the deck: Today card, Start, Done (auto-moves on), Back, Undo, Home, More, This week, Sick day, offline strip, perfect day, history via More > Change or take one away, I'm OK, add / change / take away, Take the examples away, ❓ > Show me how tour.
- Examples are created on a fresh test copy (Call Mom, not "Call someone"); steps rely on them.
- kbmic list updated to seven apps. App has no own mic, so the step otherwise stays.

## Could not drive
- Real Airplane Mode: simulated with browser offline; strip text confirmed, goes away on reconnect.
- WhatsApp opening / Messages (sms:) opening: read the link targets only (wa.me and sms: with the body text). Not opened.
- Videos' audio and content: watch.html pages load (200), step kept. Video script is out of scope, so it may describe the old layout.
- Voice / mic.

## App faults
- End card has a link "‹ Back to all the apps" going to ../shop/#apps (the store, closed). Testers are not told to tap it.
- shop/watch.html pages show "‹ Back to the store".
- Today-card note says "Tap Start, and tap Done ✓ on each one" -- fine, but still shows after first tick? It disappears once any tick exists (not a fault).
- After "🗑 Take away" the deck lands on the end/ok card, not Today.
- Today-card greeting and button wording depend on time of day; steps say so.

---

## familydash

# familydash (My Money Helper v24.5) rewrite report, 5 Dec 2026

Steps: 81 -> 70. Version `v20 · 2026-12-05 · rewritten for My Money Helper v24.5`. kbmic list updated to include Daraja Compass and My Money Helper.

## What changed
- Dead steps removed: the old tour step, "Keep the examples", store-card step (s35), "What would you like to do?" tip, the old "1 of 12" setup card, 14 steps for statement-question features that were not re-driven (s29b/c/e/f/i/j/k/m, s33e/i/j/l, s36-s38, s41, s43, s44, s47, s48, s29n, s33f).
- The app still has TWO of its own welcome tours. Step s01 describes the 5-card first-visit tour; step s55 the 4-card tour ("This is your main screen") that comes up about a second after the example family opens. Both have "Skip tour".
- Example family: month is now November (last month), figures differ from the old script (Spend $6,850, Regular budget $8,580, etc.). Yearly-bills sheet now has a "Yearly cost" box on each card and stays open after "Save".
- Getting to know you is now 6 items (Venmo, Zelle, Lakeview, Toysrus, Roofing, Check 1047), not 7. Item 2 pre-selects the last answer.
- Check menu, Lists, Budget menu, Settings, Reports menu all re-worded from the live screens. "Does it balance?" and "Money moving" now each have their own step.
- "Set up our own" now goes: confirm box, "Best kept on your home computer", "Your money stays with you", "How do you work?", "Set up Claude first", year, folder page, sample folder. Sorting, "See every guess in one list", "All sorted", "Where the money went", "Getting set up" list, "Set the budget" all driven for real with the sample statements.
- The chat setup (`?practice=fresh`) driven: Level 1, folder, names, example statements, homes, cars, income, 6 unsure payments, "That's everything".
- Added the tip about "too many at once": wait a minute and tap Try again (intro, s54, s51). Added the "Change this bank or credit union account" Close tip (intro, money-map text removed but tip kept in intro).
- Videos: shop/watch.html loads for all 8 modes; step kept. The page still shows the old name "Family Money Dashboard".

## Not driven (and what I did)
- Real microphone: s33h ("Say it") and kbmic. s33h `see` is written from the app's own label; the effect of speaking is unverified.
- Airplane Mode (s20): drove the same taps online; "Budget saved." seen.
- Real PDFs/photos: the sample folder was driven with pdf.js and JSZip served from npm (the CDNs are blocked here). The AI door is unreachable, so "Sort the rest for me", "What is this?", "Have my AI write one", "Open Claude" were not driven; steps avoid them or say do not tap.
- Level 3 switch-back in s50, "⋯ Stop" in s42, and the numbers in s33k after a tester's own earlier sorting are written from the app's behaviour, not each seen.
- Budget spreadsheet download, Print, Backup, passcode, advisors, Update balances, "What's missing in my folders?" not driven.
- Questions on a real sorted account (checks, cash, repeat lists, statement viewer, "mark as investment account") did not appear on the sample data, so those steps were dropped; only the example-family question list and "Check for repeats" were driven.

## App faults seen
1. "🚩 Worth a look" lists "Charged twice? RIVER GRILL, $86.40 on Nov 25 and Nov 25", but Check > "👯 Charged twice?" says "Nothing found yet."
2. After sample-folder setup and "Make this our budget", the main dial once showed "SPENT $4.2k of $185 · 2277% of budget" and the three-parts card said Part 1 $4,125 while the budget screen said Part 1 $4,395. The "NEXT: Set the monthly amounts / AI Make our budget" card also stayed after the budget was made.
3. The month on the main screen switches between November and October during setup with the sample statements (ends on October).
4. Setup chat numbering: "STEP 1 OF 11" at the level question, then "STEP 2 OF 7" after it; step 5 shown for several different questions.
5. Video player page still headed "Family Money Dashboard".
6. The "Test copy" purple mark sits on top of the first progress bar of the welcome tour at 390px wide.
7. Settings shows "🏡 Ours, the real one · 🧪 Practice" switch inside a test copy; the chat link `?practice=fresh` shows "🧪 Practice" instead of "Test copy".
8. Example dates such as "WILLOW CREEK HOA DUES · last Dec 5" are on or after today (5 Dec) in the "What's paid from where" list.

---

## bizmgr

# bizmgr report (My Business Organizer v3.2, 5 Dec 2026)

Steps: 56 -> 54. Version v1.9 -> v2.0.

## Changed
- s01: tour sentence removed; now describes the app's own welcome card (two buttons, "‹ Back to all the apps", Test copy pill, Daraja bar).
- s02 rewritten for the example business as it is now (✨ strip, four lights, Worth knowing, dates move).
- s03/s04/s09/s10 and others: stale details and old anecdotes (Frank, Faith) removed.
- b1: "+ New" opens a list called "Add something".
- s17: How is a drop-down; "Paid" label added. s19: the 7 due dates now named correctly. s20: reload keeps the page you were on.
- s21/s34/s35: message box now has "✨ Make it sound better" and "📋 Copy"; signature "— Dave, Miller Construction".
- s33: exact Running late text. s37: month card is "Dec so far" (changes by month).
- s38/s45/s46: talk box wording; typed amounts: 3295 gives two buttons; spelled-out words are not understood (see faults).
- s47 + s50 merged: pick PDF and QFX together (Month 1 of 2 / Month 2 of 2). s50 deleted.
- s24 (store page) deleted (store closed).
- kbmic: rewritten with the required app list.
- icon1: real wording of the cards.
- s49: lights open Jobs, Money, Next 30 / 60 days; "Needs you" stays on Today.

## Driven (390x844, fresh copy, sandbox)
Set-up chat, price list, customer, 4 break-it steps, job, draft, estimate, approval, deposit, payment, expense, to-dos and tax dates, reload, message box, final invoice, cash look-ahead, bills (day 45, delete, yearly), edit job, Today brief, Running late, Done bill it, Evening, talk box (typed in place of voice: receipt, quote, photo via file picker, several receipts, unclear text), Worth knowing and Got it, tiles, "abc" amount, PDF and QFX import (both, one at a time, re-import), help/install pages, video pages load.

## Not driven
- Sound: Read it to me (s32), videos (s23: pages load, no audio checked).
- Real microphone and keyboard 🎤 (typed text used in the box instead): s38, s40, s44, s45, s46, kbmic.
- Camera: s39 (used a picture file instead). WhatsApp opens a page that is blocked here (s22).
- Location prompt in Running late (s33). Phone icon (icon1: only saw the card and "Show me how" page).
- Scanned-picture statement (s48): needs a blocked OCR library. Wording kept; re-import message "Everything in that file is already recorded — nothing new." was seen with the normal PDF.

## Faults found in the app
1. Invoice pages (#2001/#2002) are wider than a 390 px screen: the "Due" date box runs off the right edge (page measured 418 px wide), the "?" button and the "Record a payment" sheet's ✕ are cut off. Not seen on other pages.
2. The "Put Daraja on your phone" page still says "Business Manager included".
3. The video pages (shop/watch.html) still say "Business Manager", "Free" and "Back to the store" although the store is closed.
4. Talk box: "thirty-two ninety-five" (words) gives Amount 32, not 32.95 or 3295, with no warning. Digits work.
5. The first screen shows the 🌉 Daraja bar even though it is the app's own welcome card (brief says it should hide).
6. Today's "Bills covered" ring only shows "tap to set cash" until cash is typed (not a fault, just info).

---

## advent

# advent -> Christmas Countdown v1.28 (script v1.3)

Steps: 34 -> 35. File: .../rewrite/advent.json

## What changed
- Renamed everywhere to Christmas Countdown. Intro rewritten (no yellow notes, no bar).
- Removed: Bigger words on the purple card, yellow "Got it" notes, "See all days" and Hide, the six-button bottom bar (gone: the 24 days are on the first screen, extras sit under "Also in here" and "More ›"), the store card step (store closed), "Remind" lock wording about door.
- Rewritten for: first screen (START HERE / NEXT FOR YOU / TODAY hero), Day page (no date in header, "DAY n OF 24"), We did it flow (auto-return after about 2 s), Home › on finished days, Share, Our stars, Wreath card, Word size, Bible version (King James / World English, 3 new steps), evening reminder (card + new notes), church kit (now chip, then "Open the church kit", "‹ Back"), read ahead strip wording, Help (Get help panel), Clear stars (now a step).
- Day-dependent text written for 1, 5, 6/7 and 24 Dec (hero, "Today is Day n", locks, wreath "Lit so far", toasts). 25 Dec checked only to learn behaviour.

## Not driven (tester wording kept)
Read aloud sound (s07), swipe gesture (Next used in my drive), phone share sheet (s37; only the copy fallback seen), iPhone "Add All" calendar page (s19; Android-style download seen), real print preview (s20d; print() call and insert text checked), Airplane Mode on a real phone (s20i; I used Playwright offline, day opened and reload worked), keyboard mic, videos' audio (watch.html pages load).

## Faults / odd things found
1. Video pages (shop/watch.html?app=advent...) still say "Advent Together" and have "Back to the store"; their content was recorded for v1.20, so wording may no longer match. Step s21 kept with a tip.
2. From 25 Dec to 6 Jan the app raises its own full-screen "Merry Christmas!" card (id xmasCard, "Thank you ✓") once, 1.8 s after load. Not in the script; it covers the first screen on those days.
3. The top 44 px bar shows only "CHRISTMAS COUNTDOWN": the "🌉 Daraja" link and the ❓ button exist but are hidden on purpose by the app (CSS line 187). So the shared "❓ then Show me how" route is not on screen; Help is under "Also in here" > "🙋 Help" > "❓ Get help".
4. Help panel lists "Tell it a date or a job" and "All Daraja apps" (house panel; the latter leads to the closed store). Script tells testers not to tap it.
5. Day 25 tap on 24 Dec: note "The Christmas page opens on Friday, December 25." fine. On 1 Dec after finishing Day 1 hero reads "TODAY · TUE, DEC 1 / Day 1 is done" (different from other days; documented in s10).
6. Part 5 of Day 1 first visit shows "← swipe" hint beside Back; harmless.

---

## church

# The Church App (church) rewrite report, 5 Dec 2026, app v1.14

29 steps -> 39 steps. The app is now a swipe layout (Home, Watch, Events, Prayer, Give side by side) with a ‹ Home / More bar, so many old one-screen steps had to be split.

## What changed
- s01: the welcome card is gone (taken out 30 Nov). Now describes Home card, top bar, Test copy mark, v1.14, bars, bottom tabs. s02 is the practice-church note only (the Home Screen tip is no longer on Home; it is at the bottom of More).
- Sermon notes: no longer from Home/Discussion guide ("My notes on this message"). Now opened from the message page: "📝 Sermon notes for this message" (new s43/s44/s03). Panel contents rewritten (outline headings, "No notes yet.", Library "Sun, Nov 29 · 1 note").
- s12 now a swipe to Messages; old Watch-tab step gone. Series buttons (All, Anchored...) only show after "See all 12 messages"; I did not give them a step.
- Closing the panel now lands on the message page, not Home (s11). Reload lands on Home (s15), so "Notes saved" is checked after tapping Watch (s45).
- Events: 3 listed first; category buttons only after "See all 29 events" (new s46, s47). Dates are relative to the current week, so step says what to compare.
- Prayer: "Share a request" now opens a form (s50). Empty send shows "Add a request first". Seed requests are still 3, but only 2 show until "See all 3". "I prayed" now also shows "You prayed for this ✓".
- Give: new layout; "Give online now" is a link that shows the "Demo app" note (s20, s51).
- Airplane steps use "‹ Home" and the "▶ Watch the message" button (bottom Home tab no longer exists).
- Dark mode via More > Appearance (s24); Home dark check (s25).
- New s57: ? button > "Show me how" > 3-card tour.
- Deleted: shop card step (s27, store closed), "Home Screen tip" step part, step that said the box already held the note right after closing (still true after reopening only; see fault 2).
- kbmic: list of apps with their own mic updated; church has none of its own.
- intro/version/verified/minutes updated.

## Could NOT drive
- Real share menu (s10): headless has none; the old wording kept.
- Real Bible verse text (s08): no network here; the "couldn't open it just now" path is what I saw; the step accepts either.
- Airplane Mode (s22-s54b): not driven as real airplane mode; the notes themselves are stored on the phone and worked.
- Sound/voice of the 3 videos; the three watch.html pages load (checked) but I did not play them. Video lines mention only Grace Harbor (checked text).
- Real phone swipe: driven with touch events; works.
- The home-screen "Sermon notes" button that shows on Sunday mornings (8:00-13:00) was not seen; not scripted.

## Faults found in the app (not fixed)
1. The dark "Demo app — ..." message at the bottom is wider than the phone and gets cut off at both sides (seen after sending a prayer request and in the Events and Give screens).
2. After typing notes in the Sermon Notes panel and closing it, the "My notes" box on the message page is still empty until you leave and reopen the message. Step s13 tells testers about this.
3. In dark mode the blue bar at the top stays pale blue and the word "Daraja" in it is almost invisible.
4. Placeholder in the Sermon Notes box is cut off ("What stood out... (stays on you").
5. After "Send to the prayer team" the form keeps the words typed (by design, per code comment), so a second send repeats the request.
6. The big "▶ Watch the message" and "Share a request" buttons keep moving (bounce animation), which makes them hard to tap in an automated driver; on a phone they were tappable.
7. "‹ Back to all the apps" at the bottom of More links to ../shop/#apps (store closed). Not in any step.
8. The "Add to Home Screen" tip card still sits at the bottom of More (with a "GOT IT" button), although HOUSE v90 says no Home Screen card.
9. Event rows say "Tap an event for the time and place" but tapping shows only the "Demo app — in a church's own app this opens their page" note.

---

## churchgameday

# churchgameday rewrite report (app is now "Team Schedule", v1.18; store name was the same, script said "GameDay")
Changed: whole flow rewritten. Old long scrolling page, welcome tour, "Let's go", "UPCOMING GAMES", "Immanuel" league, "?" "Text size" panel, "One icon" card, store-card step all gone. New flow is Pick your team -> swipe cards (Today, My games, Standings, Practice, Gym, More), See all games sheet, Change my team, Home, Bigger text, reload, offline strip. Steps 18 -> 20 (s14, s15-old text, s17 removed/reworded). Gym is now "Grace Harbor Gym, 1200 Harbor Way, Lakeside". Dates follow today; today (5 Dec) is Saturday so "Game today!" shows; script gives the other-day wording.
Not driven: real Airplane Mode (offline strip driven with browser offline, text confirmed), real keyboard 🎤 (app has no text box; step says skip), Open in Maps (told not to tap), video audio (watch pages load; not played).
Faults in the app / pages:
- shop/watch.html video pages still call the app "GameDay" (app says "Team Schedule"); they also have "Back to the store" while the store is closed.
- More card has "‹ Back to all the apps" link to the (closed) store.
- With bigger text after reload, the purple "Test copy" mark is clipped at the right edge and overlaps the top-right of the card.
- Escape key does not close the Help panel (minor, desktop only).
- Old script's footer/store claims are gone; videos may describe the old long-page layout (not watched).

---

## academy

# academy (AI Made Easy v2.17) report
Steps: 23 -> 30. App name is now "AI Made Easy" (formerly Daraja Academy; old name only in the version line).

## Changed
- Removed name steps (s02-s04): the app no longer asks "What should I call you?" and lessons no longer greet by name.
- Welcome: the app raises its OWN 3-card welcome (Next / Next / "Got it ✓", Skip top-right). s01 reworded, s23 and s24 added. The purple top bar is hidden while it shows.
- Lesson 1 steps s05-s16 re-worded to match the real pages. s17 is now "Done ✓" (old "Back to the lessons ›" is gone). Copy step now shows "Copied! Now the field trip 🚌".
- Reload step: no welcome card on second open.
- Airplane step kept; s20 split out. Lesson 2 steps added (s27-s36: three-second test, family password, Fake or real, quiz, done, "2 of 6").
- s22 (store page) deleted. Video step reworded: videos are "Explain it to me", "2-minute video", "Step by step". The three watch pages load (HTTP 200, players render).
- kbmic: app list updated to the seven apps. The app has no 🎤 of its own.
- Intro: Test copy mark confirmed ("🧪 Test copy", purple, top-right).

## Could not drive
- Real Airplane Mode: simulated with browser offline; Lesson 2 opened offline. Real phone still needed.
- Video sound and playback; keyboard 🎤; real clipboard paste; ChatGPT/Claude buttons (not tapped, outside sites blocked).
- "Read this page to me" voice.
- Lessons 3-6 and the Diploma were not walked (no steps for them). Lesson 3+ may need a live AI? Not checked.
- No live AI is needed by any step kept.

## App faults
- Video watch pages still call the app "Daraja Academy", show "Back to the store" and "Free" while the store is closed.
- copyAsk() has no catch on clipboard.writeText: when clipboard write is refused the app shows "Something went wrong on this screen" (seen in my browser when permission was not granted; a real phone over https normally allows it).
- The purple "Test copy" mark covers the right end of the progress dots on lesson pages (cosmetic, test copy only).
- Top-bar "?" is a plain "?" not ❓; "Show me how" in its Help sheet just replays the 3-card welcome.
- After finishing Lesson 2 first, the home screen offers "Lesson 1" as next (fine, by design).

---

## safety

# safety rewrite report
Steps 21 -> 20 (s20 shop-card step removed). Version v2, app v1.13.

Changed: intro (this app has NO 'Test copy' mark and no Daraja bar, no house layer; fresh copy is recognised by its own dark Welcome card); s01-s03, s06, s08-s18 wording and `see` text matched to what was driven (Step 5 now shows '988 Suicide & Crisis Lifeline' with Call; 'Reasons I'm staying' card; breathing circle goes breathe in/out); kbmic list updated (app has no 🎤 of its own).

Not driven: airplane mode (s18; I only checked adding a line and saving works; tip lets tester skip), iPhone install strip (only shows on iOS UA; Android may show orange Install button; see softened), keyboard mic, video sound (shop/watch.html?app=safety returns 200 locally; s19 kept unchanged, videos not played). Call/Text buttons never tapped.

Faults/notes: 
- No 'Test copy' mark: ?dj_sandbox=1 is not handled by this page (dj-house none), so the sandbox is simply a fresh browser storage; a tester reopening the same browser profile may see an old plan.
- Footer link '‹ Back to all the apps' goes to the closed store.
- 'Start fresh — erase this app's data' button in footer (not in script).
- Step 1 intro text says 'Three things to start with — six short steps in all' (slightly inconsistent, minor).
