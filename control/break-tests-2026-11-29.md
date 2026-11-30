# Break tests on every app, 29 Nov 2026

Run by Daraja · tester pack (tools/walk/break_all.js), phone size, 46 apps, as part of the Daraja app standard section 7. It does what a careless person does: empty and spaces in every box, letters, a minus sign, a typed tag, 400 characters, a huge number, double taps on buttons, Back then Forward, reload.

## Found

- **A tap done twice breaks the name button in 3 pages.** Tapping the "that's me" style name button twice throws a page error ("cannot read value of null"), because the first tap already removed the box the second tap reads.
  - **Testers' List:** fixed (v1.12), this is my page.
  - **Who's Coming** (`whoscoming/index.html` line 576) and **Academy** (`academy/index.html` line 428): not fixed. They belong to those apps' chats. Same fix: check the box is still there before reading it.
- **Nothing else:** no app turned a typed tag into real markup, none showed "undefined" or "NaN", none scrolled sideways, and none went blank on its own.

## Not faults

- "The screen is blank" after a double tap, Forward or reload appeared on 17 apps. Every one was a link that leaves for another site (the store, Feedback Studio), which this run blocks. Not the apps.
- Drumbeat's "Copy" threw a clipboard permission error: a headless browser refuses the clipboard; a phone asks.

## Limits

Boxes were filled and Enter pressed; a tap on each app's own Save or Next button was not tried, so a bad number accepted by a Save button was not tested. That needs a script per app. The apps' real flows need the per-app scripts and then a person by screenshot, as the standard says.
